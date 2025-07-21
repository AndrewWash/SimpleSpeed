/**
 * Test runner for interval verification
 * 
 * This script compiles and runs the test-intervals.ts script to verify
 * that the interval combinations are correctly defined.
 */

const { exec } = require('child_process');
const path = require('path');

// Path to the test script
const testScriptPath = path.join(__dirname, 'test-intervals.ts');

// Compile and run the TypeScript file
console.log('Compiling and running interval test script...');
exec(`npx ts-node "${testScriptPath}"`, (error, stdout, stderr) => {
  if (error) {
    console.error(`Error executing test script: ${error.message}`);
    return;
  }
  
  if (stderr) {
    console.error(`Test script stderr: ${stderr}`);
  }
  
  // Display the output
  console.log(stdout);
  
  // Check if there were any errors in the output
  if (stdout.includes('Error:')) {
    console.error('Interval verification failed! See errors above.');
    process.exit(1);
  } else {
    console.log('Interval verification passed successfully!');
  }
});