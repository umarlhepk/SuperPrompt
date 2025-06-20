const crypto = require('crypto');

const publicKey = 'MIIBIjANBgkqhkiG9w0BAQEFAAOCAQ8AMIIBCgKCAQEA4f5wg5l2hKsTeNem/V41fGnJm6gOdrj8ym3rFkEjWT2btf06kkEXxiAAu3WtVpKQOmOmK4H9lnwCgHxZmCJ0VSUyQHp0XPgN5YvppJdHKXhQGMJNjI9/HrMl1VWQOyOFhXD6X/sGjytCOxtMcT4dqmcyXHqCxZuVGM7gjzMfBS9LL8y2UhqJotuGcQXvtWVBQnGQRQjVoGxHAQp+odlZEmleiuHwoFBdHI6h+F2JOAhyoGTiLltGEeAUeqfVrT6zAwXSWVtjfRSj/wg+f/Ms2+GtZGEAoOOLlynXI3WLBIez5Rxy6GYYdGDFZd91pgjTOBKFjrjN1M3KI4M8j2n5nQ==';

// Calculate extension ID from public key
const hash = crypto.createHash('sha256').update(Buffer.from(publicKey, 'base64')).digest();
const extensionId = Array.from(hash.slice(0, 16)).map(b => String.fromCharCode(97 + (b % 26))).join('');

console.log('🔑 Extension ID:', extensionId);
console.log('📋 Use this ID in Google Cloud Console');
console.log('🌐 Redirect URI:', `https://${extensionId}.chromiumapp.org/`); 