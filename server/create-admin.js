const fs = require('node:fs');
const path = require('node:path');
const readline = require('node:readline');
const dotenv = require('dotenv');
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const HOST = 'nowscriptsdb.oc4ote4.mongodb.net';
const DATABASE = 'nowscripts_dev';

function loadTarget() {
  // Read this file explicitly, independent of cwd or inherited MONGO_URI.
  const local = dotenv.parse(fs.readFileSync(path.join(__dirname, '.env')));
  if (process.env.NODE_ENV === 'production' || local.NODE_ENV === 'production') {
    throw new Error('Development provisioning is disabled in production.');
  }
  const uri = local.MONGO_URI;
  let target;
  try { target = new URL(uri); } catch {
    throw new Error('Local database configuration is invalid.');
  }
  if (target.protocol !== 'mongodb+srv:' || target.hostname !== HOST ||
      target.port || target.pathname !== `/${DATABASE}` || target.hash ||
      !target.username || !target.password || /<[^>]+>/.test(uri) ||
      [...target.searchParams.keys()].some((key) => key.toLowerCase() === 'dbname')) {
    throw new Error('Local database target is not the permitted development Atlas database.');
  }
  return uri;
}

// Both entries are masked so neither credential is echoed or logged.
function promptMasked(label) {
  return new Promise((resolve, reject) => {
    const input = process.stdin;
    const output = process.stdout;
    if (!input.isTTY || !output.isTTY || !input.setRawMode) {
      reject(new Error('Run this script in an interactive terminal.'));
      return;
    }
    readline.emitKeypressEvents(input);
    const wasRaw = Boolean(input.isRaw);
    let value = '';
    const finish = (error) => {
      input.removeListener('keypress', onKey);
      input.setRawMode(wasRaw);
      input.pause();
      output.write('\n');
      if (error) reject(error); else resolve(value);
      value = '';
    };
    const onKey = (character, key = {}) => {
      if (key.ctrl && (key.name === 'c' || key.name === 'd')) {
        finish(new Error('Provisioning cancelled.'));
      } else if (key.name === 'return' || key.name === 'enter') {
        finish();
      } else if (key.name === 'backspace') {
        if (value) {
          value = Array.from(value).slice(0, -1).join('');
          output.write('\b \b');
        }
      } else if (!key.ctrl && !key.meta && character && !/[\x00-\x1f\x7f]/.test(character)) {
        value += character;
        output.write('*'.repeat(Array.from(character).length));
      }
    };
    output.write(label);
    input.setRawMode(true);
    input.on('keypress', onKey);
    input.resume();
  });
}

async function createAdmin() {
  let password;
  let confirmation;
  try {
    const uri = loadTarget();
    const email = (await promptMasked('Development admin email (masked): ')).trim().toLowerCase();
    if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      console.error('Enter a valid email address. Nothing was created.');
      process.exitCode = 1;
      return;
    }
    password = await promptMasked('Password (masked, at least 12 characters): ');
    confirmation = await promptMasked('Confirm password (masked): ');
    if (password !== confirmation || password.length < 12 || Buffer.byteLength(password, 'utf8') > 72) {
      console.error('Passwords must match, contain at least 12 characters, and fit within 72 UTF-8 bytes. Nothing was created.');
      process.exitCode = 1;
      return;
    }
    confirmation = undefined;

    // Import only the user schema; never import app startup or authentication.
    mongoose.set('autoCreate', false);
    mongoose.set('autoIndex', false);
    require('ts-node').register({ project: path.join(__dirname, 'tsconfig.json'), transpileOnly: true });
    const User = require('./src/models/user').default;
    await mongoose.connect(uri, {
      dbName: DATABASE, autoCreate: false, autoIndex: false,
      serverSelectionTimeoutMS: 10000, connectTimeoutMS: 10000,
    });
    if (mongoose.connection.name !== DATABASE) throw new Error('Unexpected database.');
    const users = mongoose.connection.collection('users');
    const escapedEmail = email.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    if (await users.findOne({ email: { $regex: `^${escapedEmail}$`, $options: 'i' } }, { projection: { _id: 1 } })) {
      console.error('That email already exists. Nothing was changed.');
      process.exitCode = 1;
      return;
    }
    const hashedPassword = await bcrypt.hash(password, 12);
    password = undefined;
    const admin = new User({
      email, name: 'Development Admin', password: hashedPassword,
      authProviders: ['password'], role: 'Admin', isActive: true, isVerified: true,
      bio: '', avatar: '', intrests: ['ServiceNow', 'Administration'],
      lists: [{ name: 'Reading list', posts: [], images: [] }],
      createdAt: new Date(), updatedAt: new Date(),
    });
    await admin.validate();
    // Enforce email uniqueness even on a new database, including concurrent inserts.
    await users.createIndex({ email: 1 }, { unique: true });
    await users.insertOne(admin.toObject());
    console.log('One active, verified Admin created in nowscripts_dev. No credentials are displayed.');
  } catch (error) {
    // Never log driver errors: their messages may contain connection credentials.
    console.error(error && error.code === 11000
      ? 'Duplicate account detected. No account was overwritten.'
      : 'Admin creation failed or was cancelled. Check the local target, terminal input, Atlas access, and database permissions.');
    process.exitCode = 1;
  } finally {
    password = undefined;
    confirmation = undefined;
    try { await mongoose.disconnect(); } catch {
      console.error('Database disconnect failed.');
      process.exitCode = 1;
    }
  }
}

module.exports = { loadTarget, promptMasked, createAdmin };
if (require.main === module) void createAdmin();
