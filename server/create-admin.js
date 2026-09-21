const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const { randomBytes } = require("node:crypto");

async function createAdmin() {
  const uri = process.argv[2];

  if (
    !uri ||
    !/^mongodb:\/\/(?:127\.0\.0\.1|localhost):\d+\/test$/.test(uri)
  ) {
    console.error(
      'Usage: node create-admin.js "mongodb://127.0.0.1:PORT/test"'
    );
    process.exitCode = 1;
    return;
  }

  try {
    await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 5000,
    });

    const email = "nowadmin@gmail.com";
    const password = randomBytes(18).toString("base64url") + "Aa1!";
    const hashedPassword = await bcrypt.hash(password, 12);

    await mongoose.connection.collection("users").updateOne(
      { email },
      {
        $set: {
          email,
          name: "Now Admin",
          password: hashedPassword,
          isVerified: true,
          isActive: true,
          role: "Admin",
          authProviders: ["password"],
          updatedAt: new Date(),
        },
        $setOnInsert: {
          bio: "",
          avatar: "",
          lists: [],
          intrests: ["ServiceNow", "Administration"],
          createdAt: new Date(),
        },
      },
      { upsert: true }
    );

    console.log("\nLocal admin account created/updated.");
    console.log("Email:", email);
    console.log("Password:", password);
    console.log("\nUse these credentials to sign in.");
  } catch (error) {
    console.error("Could not create admin:", error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

createAdmin();