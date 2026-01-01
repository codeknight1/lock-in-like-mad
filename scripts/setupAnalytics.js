const { exec } = require('child_process');
const path = require('path');

async function runScript(scriptName) {
  return new Promise((resolve, reject) => {
    console.log(`\n🔄 Running ${scriptName}...`);
    const scriptPath = path.join(__dirname, scriptName);
    
    exec(`node "${scriptPath}"`, (error, stdout, stderr) => {
      if (error) {
        console.error(`❌ Error running ${scriptName}:`, error);
        reject(error);
        return;
      }
      
      if (stderr) {
        console.warn(`⚠️  Warnings from ${scriptName}:`, stderr);
      }
      
      console.log(`✅ ${scriptName} completed successfully`);
      console.log(stdout);
      resolve();
    });
  });
}

async function setupAnalytics() {
  try {
    console.log('🚀 Setting up analytics data...\n');
    
    // Run scripts in order
    await runScript('createAdmin.js');
    await runScript('seedDemoProducts.js');
    await runScript('generateUsers.js');
    await runScript('generateAnalyticsData.js');
    
    console.log('\n🎉 Analytics setup complete!');
    console.log('\n📊 Your analytics dashboard should now show:');
    console.log('   • Sample products across different categories');
    console.log('   • Multiple users for customer analytics');
    console.log('   • 90 days of realistic order data');
    console.log('   • Revenue, customer, and product metrics');
    console.log('\n🔗 You can now access the analytics dashboard at:');
    console.log('   http://localhost:3000/admin/dashboard');
    console.log('\n👤 Test admin login:');
    console.log('   Email: admin@flooka.com');
    console.log('   Password: admin123');
    
  } catch (error) {
    console.error('\n❌ Setup failed:', error);
    process.exit(1);
  }
}

// Run the setup
setupAnalytics(); 