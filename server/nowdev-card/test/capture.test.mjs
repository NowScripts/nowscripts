import test from 'node:test';
import assert from 'node:assert/strict';
import { createCollector, isDashboardResponse } from '../lib/capture.cjs';
import { canFillCredentials } from '../lib/runner.cjs';

test('capture merges separate real-format responses and preserves zero counts', () => {
  const capture = createCollector();
  assert.equal(capture.add(JSON.stringify({ result: { learnerDashboardCounts: {
    mainline: 2, micro: 1, accreditation: 0, suite: 0, badge: 9,
    inprogress: 1, completed: 6, achievementSectionCount: 12
  } } })), true);
  assert.equal(capture.data.points, null);
  assert.equal(capture.complete, false);
  const body = JSON.stringify({ result: { gamificationSummary: { points: 14208, keys: 2, level: 'Challenger - Level 3' },
    gamificationLevelUp: { points: 15792, keys: 0, nextLevel: 'Champion - Level 1' } } });
  capture.add(JSON.stringify({ serviced_requests: [{ body }], headers: [{ name: 'X-UserToken', value: 'test-token-that-must-not-be-retained' }] }));
  assert.equal(capture.complete, true);
  assert.equal(capture.data.points, 14208);
  assert.equal(capture.data.achievements, 12);
  assert.equal(capture.data.accreditation, 0);
  assert.equal(capture.data.remainingKeys, 0);
  assert.equal(JSON.stringify(capture.data).includes('test-token'), false);
  const clone = capture.data; clone.points = 123;
  assert.equal(capture.data.points, 14208);
});

test('unrelated, malformed or invalid responses cannot fabricate card totals', () => {
  const capture = createCollector();
  for (const text of ['not json', '{"result":{"url":"https://www.credly.com"}}', '{"gamificationSummary":{"points":-1}}', '{"gamificationSummary":{"points":true}}']) {
    assert.equal(capture.add(text), false);
  }
  assert.equal(capture.hasData, false);
  assert.equal(capture.data.achievements, null);
});

test('credentials and response capture are limited to exact official HTTPS origins', () => {
  assert.equal(canFillCredentials('https://signon.servicenow.com/x_snc_sso_auth.do?pageId=login'), true);
  for (const url of ['http://signon.servicenow.com/login', 'https://signon.servicenow.com.attacker.test/', 'https://attacker.test/?next=https://signon.servicenow.com', 'https://learning.servicenow.com/login']) assert.equal(canFillCredentials(url), false);
  assert.equal(isDashboardResponse('https://learning.servicenow.com/api/now/v1/batch'), true);
  for (const url of ['https://learning.servicenow.com.attacker.test/api/now/v1/batch', 'http://learning.servicenow.com/api/now/v1/batch', 'https://signon.servicenow.com/api/login', 'https://learning.servicenow.com/assets/data.json']) assert.equal(isDashboardResponse(url), false);
});
