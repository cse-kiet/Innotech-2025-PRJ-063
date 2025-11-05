// Quick API Key Verification Script
// Run this in browser console or as a standalone test

console.log('=== MAPPLS API KEY TEST ===');
console.log('Testing key: blverixhchglcrjspwlknzvliqjcwtedppjx');

// Test the key by trying to load the SDK
const testKey = 'blverixhchglcrjspwlknzvliqjcwtedppjx';
const testScript = document.createElement('script');
testScript.src = `https://sdk.mappls.com/map/sdk/web?v=3.0&access_token=${testKey}&callback=testMapplsKey`;

window.testMapplsKey = function () {
    console.log('✅ SUCCESS: API Key is VALID!');
    console.log('✅ Mappls SDK loaded successfully');
    console.log('✅ Available:', window.mappls ? 'Yes' : 'No');
};

testScript.onerror = function () {
    console.error('❌ FAILED: API Key is INVALID or Domain not whitelisted');
    console.error('Key tested:', testKey);
    console.error('Current domain:', window.location.hostname);
};

document.head.appendChild(testScript);

console.log('⏳ Loading Mappls SDK... (wait 2-3 seconds)');
