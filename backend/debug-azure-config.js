const dotenv = require('dotenv');

// Load environment variables
dotenv.config({ path: './config.env' });

console.log('🔍 Debugging Azure Configuration...\n');

console.log('📋 Environment Variables:');
console.log(`   AZURE_TENANT_ID: ${process.env.AZURE_TENANT_ID || 'UNDEFINED'}`);
console.log(`   AZURE_CLIENT_ID: ${process.env.AZURE_CLIENT_ID || 'UNDEFINED'}`);
console.log(`   AZURE_CLIENT_SECRET: ${process.env.AZURE_CLIENT_SECRET ? 'SET' : 'UNDEFINED'}`);
console.log(`   AZURE_SCOPE: ${process.env.AZURE_SCOPE || 'UNDEFINED'}`);
console.log(`   AZURE_CALLBACK_URL: ${process.env.AZURE_CALLBACK_URL || 'UNDEFINED'}`);
console.log(`   AZURE_DATAVERSE_URL: ${process.env.AZURE_DATAVERSE_URL || 'UNDEFINED'}`);

console.log('\n🔍 Checking for undefined values:');
const undefinedVars = [];

if (!process.env.AZURE_TENANT_ID) undefinedVars.push('AZURE_TENANT_ID');
if (!process.env.AZURE_CLIENT_ID) undefinedVars.push('AZURE_CLIENT_ID');
if (!process.env.AZURE_CLIENT_SECRET) undefinedVars.push('AZURE_CLIENT_SECRET');
if (!process.env.AZURE_SCOPE) undefinedVars.push('AZURE_SCOPE');
if (!process.env.AZURE_CALLBACK_URL) undefinedVars.push('AZURE_CALLBACK_URL');
if (!process.env.AZURE_DATAVERSE_URL) undefinedVars.push('AZURE_DATAVERSE_URL');

if (undefinedVars.length > 0) {
  console.log(`❌ Undefined variables: ${undefinedVars.join(', ')}`);
} else {
  console.log('✅ All Azure variables are defined');
}

console.log('\n🔍 Testing scope format:');
const scope = process.env.AZURE_SCOPE;
if (scope) {
  if (scope.endsWith('/.default')) {
    console.log('✅ Scope format is correct (ends with /.default)');
  } else {
    console.log('⚠️  Scope format may be incorrect (should end with /.default)');
    console.log(`   Current scope: ${scope}`);
    console.log(`   Expected format: ${process.env.AZURE_DATAVERSE_URL}/.default`);
  }
} else {
  console.log('❌ AZURE_SCOPE is undefined');
}

console.log('\n🔍 Testing Dataverse URL format:');
const dataverseUrl = process.env.AZURE_DATAVERSE_URL;
if (dataverseUrl) {
  if (dataverseUrl.startsWith('https://')) {
    console.log('✅ Dataverse URL format is correct (starts with https://)');
  } else {
    console.log('⚠️  Dataverse URL format may be incorrect (should start with https://)');
    console.log(`   Current URL: ${dataverseUrl}`);
  }
} else {
  console.log('❌ AZURE_DATAVERSE_URL is undefined');
}

console.log('\n🔍 Testing environment file loading:');
try {
  const fs = require('fs');
  const configPath = './config.env';
  if (fs.existsSync(configPath)) {
    console.log('✅ config.env file exists');
    const content = fs.readFileSync(configPath, 'utf8');
    const lines = content.split('\n');
    console.log(`   File has ${lines.length} lines`);
    
    // Check if scope line exists
    const scopeLine = lines.find(line => line.startsWith('AZURE_SCOPE='));
    if (scopeLine) {
      console.log('✅ AZURE_SCOPE line found in config.env');
      console.log(`   Line content: ${scopeLine.trim()}`);
    } else {
      console.log('❌ AZURE_SCOPE line not found in config.env');
    }
  } else {
    console.log('❌ config.env file does not exist');
  }
} catch (error) {
  console.log('❌ Error reading config.env:', error.message);
}

console.log('\n🔍 Current working directory:');
console.log(`   ${process.cwd()}`);

console.log('\n🔍 Full config.env content:');
try {
  const fs = require('fs');
  const configPath = './config.env';
  if (fs.existsSync(configPath)) {
    const content = fs.readFileSync(configPath, 'utf8');
    console.log('   File content:');
    content.split('\n').forEach((line, index) => {
      if (line.trim() && !line.startsWith('#')) {
        console.log(`   ${index + 1}: ${line.trim()}`);
      }
    });
  }
} catch (error) {
  console.log('   Error reading file:', error.message);
}
