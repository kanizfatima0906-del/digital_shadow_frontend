import test from 'node:test';
import assert from 'node:assert/strict';

import { maskValue } from '../src/scanner/masking.js';
import { detectPatterns } from '../src/scanner/patternDetector.js';
import { getFileExtension, validateSelectedFile } from '../src/utils/scanValidation.js';
import {
  getPasswordStrength,
  validateLogin,
  validateRegistration,
} from '../src/utils/authValidation.js';
import {
  GUIDED_BROWSER_CHECKS,
  detectBrowserFamily,
  detectSafeRuntimeChecks,
} from '../src/utils/browserPosture.js';
import { getLocalSourceIdentifier } from '../src/utils/sourceIdentity.js';

test('maskValue hides middle characters without exposing raw values', () => {
  assert.equal(maskValue('abcd'), '****');
  assert.equal(maskValue('secret123456'), 'se********56');
});

test('detectPatterns identifies categories and masks every match', () => {
  const sample = [
    'Contact: jane.doe@example.com',
    'Phone: 9876543210',
    'Aadhaar: 1234-5678-9012',
    'api_key: sk_live_1234567890abcdef',
    'password=SuperSecretValue99',
  ].join('\n');

  const findings = detectPatterns(sample);
  const categories = new Set(findings.map((item) => item.category));
  assert.ok(categories.has('email'));
  assert.ok(categories.has('phone'));
  assert.ok(categories.has('aadhaar-like'));
  assert.ok(categories.has('api-key-like'));
  assert.ok(categories.has('credential-label'));

  for (const finding of findings) {
    assert.ok(finding.maskedValue.includes('*'));
    assert.ok(!finding.maskedValue.includes('jane.doe@example.com'));
    assert.ok(!finding.maskedValue.includes('SuperSecretValue99'));
    assert.ok(!finding.maskedValue.includes('sk_live_1234567890abcdef'));
  }
});

test('scanValidation enforces allowed extensions and 2 MB size cap', () => {
  assert.equal(validateSelectedFile(null), 'Choose a file to scan.');
  assert.equal(
    validateSelectedFile({ name: 'script.js', size: 100 }),
    'Only .txt, .csv, and .md files are supported.',
  );
  assert.equal(
    validateSelectedFile({ name: 'huge.txt', size: 3 * 1024 * 1024 }),
    'The selected file exceeds the 2 MB limit.',
  );
  assert.equal(validateSelectedFile({ name: 'notes.md', size: 512 }), '');
  assert.equal(getFileExtension('Report.CSV'), 'csv');
});

test('authValidation checks login, registration, and password strength', () => {
  assert.ok(validateLogin({ email: 'bad', password: '' }).email);
  assert.deepEqual(validateLogin({ email: 'user@example.com', password: 'pw' }), {});

  const weakReg = validateRegistration({ name: 'A', email: 'x', password: 'short' });
  assert.ok(weakReg.name && weakReg.email && weakReg.password);
  assert.deepEqual(
    validateRegistration({ name: 'Jane Doe', email: 'jane@example.com', password: 'Password1!' }),
    {},
  );

  assert.equal(getPasswordStrength('Password1!').label, 'Strong');
});

test('browserPosture defines guided checks and safely handles non-DOM runtime', () => {
  assert.ok(GUIDED_BROWSER_CHECKS.length >= 6);
  for (const item of GUIDED_BROWSER_CHECKS) {
    assert.equal(item.category, 'guided');
    assert.ok(['pass', 'warn', 'fail'].includes(item.defaultStatus));
  }
  assert.equal(typeof detectBrowserFamily(), 'string');
  assert.ok(Array.isArray(detectSafeRuntimeChecks()));
});

test('getLocalSourceIdentifier returns stable per-user file identifier', () => {
  const store = new Map();
  globalThis.localStorage = {
    getItem: (key) => store.get(key) ?? null,
    setItem: (key, val) => store.set(key, String(val)),
  };
  const file = { name: 'sample.txt', size: 120, lastModified: 1700000000000 };
  const id1 = getLocalSourceIdentifier(file, 'user-1');
  const id2 = getLocalSourceIdentifier(file, 'user-1');
  const idOtherUser = getLocalSourceIdentifier(file, 'user-2');
  assert.equal(id1, id2);
  assert.notEqual(id1, idOtherUser);
});
