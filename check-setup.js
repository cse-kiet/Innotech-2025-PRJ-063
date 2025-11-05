import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

console.log('\n🔍 Safe Route Finder - Environment Check\n');
console.log('========================================\n');

let hasErrors = false;

// Check .env file
console.log('📄 Checking .env file...');
const envPath = path.join(__dirname, '.env');
if (fs.existsSync(envPath)) {
    console.log('✅ .env file exists');

    const envContent = fs.readFileSync(envPath, 'utf8');
    const requiredVars = [
        'VITE_MAPBOX_TOKEN',
        'VITE_FIREBASE_API_KEY',
        'VITE_FIREBASE_AUTH_DOMAIN',
        'VITE_FIREBASE_PROJECT_ID',
        'VITE_FIREBASE_STORAGE_BUCKET',
        'VITE_FIREBASE_MESSAGING_SENDER_ID',
        'VITE_FIREBASE_APP_ID',
        'VITE_FIREBASE_MEASUREMENT_ID'
    ];

    requiredVars.forEach(varName => {
        if (envContent.includes(varName)) {
            console.log(`  ✅ ${varName} found`);
        } else {
            console.log(`  ❌ ${varName} missing`);
            hasErrors = true;
        }
    });
} else {
    console.log('❌ .env file not found');
    hasErrors = true;
}

// Check node_modules
console.log('\n📦 Checking dependencies...');
const nodeModulesPath = path.join(__dirname, 'node_modules');
if (fs.existsSync(nodeModulesPath)) {
    console.log('✅ node_modules exists');

    const requiredPackages = [
        'mapbox-gl',
        'firebase',
        'react',
        'react-dom',
        'framer-motion'
    ];

    requiredPackages.forEach(pkg => {
        const pkgPath = path.join(nodeModulesPath, pkg);
        if (fs.existsSync(pkgPath)) {
            console.log(`  ✅ ${pkg} installed`);
        } else {
            console.log(`  ❌ ${pkg} not installed`);
            hasErrors = true;
        }
    });
} else {
    console.log('❌ node_modules not found');
    console.log('   Run: npm install');
    hasErrors = true;
}

// Check source files
console.log('\n📁 Checking source files...');
const requiredFiles = [
    'src/App.jsx',
    'src/main.jsx',
    'src/components/MapboxMap.jsx',
    'src/pages/Dashboard.jsx',
    'src/components/Auth/Login.jsx',
    'src/config/firebase.js'
];

requiredFiles.forEach(file => {
    const filePath = path.join(__dirname, file);
    if (fs.existsSync(filePath)) {
        console.log(`  ✅ ${file}`);
    } else {
        console.log(`  ❌ ${file} missing`);
        hasErrors = true;
    }
});

// Summary
console.log('\n========================================\n');
if (hasErrors) {
    console.log('❌ Setup incomplete. Please fix the errors above.\n');
    console.log('📚 For Mapbox setup, visit:');
    console.log('   https://account.mapbox.com/access-tokens/\n');
    process.exit(1);
} else {
    console.log('✅ All checks passed!\n');
    console.log('⚠️  IMPORTANT: Make sure Mapbox access token is valid');
    console.log('   Get yours at: https://account.mapbox.com/access-tokens/\n');
    console.log('🚀 Run: npm run dev\n');
    process.exit(0);
}
