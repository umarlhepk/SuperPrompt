#!/usr/bin/env node
/**
 * Verify Chrome Extension ID from public key
 * 
 * Chrome generates extension IDs by:
 * 1. Taking the public key from manifest.json
 * 2. Computing SHA256 hash
 * 3. Taking first 128 bits (16 bytes)
 * 4. Encoding as lowercase a-p characters
 */

import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// Read manifest
const manifestPath = path.join(__dirname, '.output/chrome-mv3/manifest.json');
const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));

if (!manifest.key) {
  console.error('❌ No key found in manifest.json');
  process.exit(1);
}

// Decode base64 public key
const publicKeyDer = Buffer.from(manifest.key, 'base64');

// Hash with SHA256
const hash = crypto.createHash('sha256').update(publicKeyDer).digest();

// Take first 16 bytes
const extensionIdBytes = hash.slice(0, 16);

// Encode as a-p (Chrome's custom base16 using letters)
const extensionId = Array.from(extensionIdBytes)
  .map(byte => {
    const low = byte & 0x0f;
    const high = (byte >> 4) & 0x0f;
    return String.fromCharCode(97 + high) + String.fromCharCode(97 + low);
  })
  .join('');

console.log('\n🔍 Extension ID Verification\n');
console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
console.log('Calculated Extension ID:', extensionId);
console.log('Your Current ID:        ', 'cjcmhadgefpbdehdocldgonhnleabibc');
console.log('Match:                  ', extensionId === 'cjcmhadgefpbdehdocldgonhnleabibc' ? '✅ YES' : '❌ NO');
console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');

if (extensionId !== 'cjcmhadgefpbdehdocldgonhnleabibc') {
  console.log('\n⚠️  MISMATCH DETECTED!\n');
  console.log('This means Chrome is loading a different extension than expected.');
  console.log('Most likely causes:');
  console.log('  1. You have multiple versions of the extension loaded');
  console.log('  2. The extension key changed between builds');
  console.log('  3. Chrome is using a different extension folder\n');
  console.log('Fix:');
  console.log('  1. Go to chrome://extensions');
  console.log('  2. Remove ALL instances of your extension');
  console.log('  3. Click "Load unpacked"');
  console.log('  4. Select: ' + path.join(__dirname, '.output/chrome-mv3'));
  console.log('  5. Note the new Extension ID');
  console.log('  6. Update Google Cloud Console Item ID to:', extensionId);
} else {
  console.log('\n✅ Extension ID matches!\n');
  console.log('Next step: Verify Google Cloud Console');
  console.log('  1. Go to: https://console.cloud.google.com/apis/credentials');
  console.log('  2. Find your Chrome Extension OAuth client');
  console.log('  3. Click EDIT');
  console.log('  4. Verify "Item ID" field contains EXACTLY:');
  console.log('     ' + extensionId);
  console.log('  5. Save changes');
  console.log('  6. Wait 5-10 minutes for propagation');
}

console.log('\n');

