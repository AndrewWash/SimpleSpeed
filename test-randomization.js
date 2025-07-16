// Test script to verify the randomization functionality
// Run this in the browser console after loading the SimpleSpeed app

// Function to test randomization
function testRandomization() {
  console.log("=== TESTING RANDOMIZATION ===");
  
  // Get the randomize toggle element
  const randomizeToggle = document.getElementById('randomizeToggle');
  
  // Test with randomization OFF
  if (randomizeToggle.classList.contains('active')) {
    randomizeToggle.click(); // Turn off randomization if it's on
  }
  console.log("Randomization OFF");
  
  // Generate trial order with randomization OFF
  const trialOrderFixed1 = window.TrialSelection.generateTrialOrder();
  console.log("Fixed trial order 1:", trialOrderFixed1);
  
  // Generate another trial order with randomization OFF
  const trialOrderFixed2 = window.TrialSelection.generateTrialOrder();
  console.log("Fixed trial order 2:", trialOrderFixed2);
  
  // Compare the two fixed trial orders - they should be identical
  const fixedOrdersMatch = JSON.stringify(trialOrderFixed1) === JSON.stringify(trialOrderFixed2);
  console.log("Fixed orders match:", fixedOrdersMatch);
  
  // Turn ON randomization
  randomizeToggle.click();
  console.log("Randomization ON");
  
  // Generate trial order with randomization ON
  const trialOrderRandom1 = window.TrialSelection.generateTrialOrder();
  console.log("Random trial order 1:", trialOrderRandom1);
  
  // Generate another trial order with randomization ON
  const trialOrderRandom2 = window.TrialSelection.generateTrialOrder();
  console.log("Random trial order 2:", trialOrderRandom2);
  
  // Compare the two random trial orders - they should be different
  const randomOrdersMatch = JSON.stringify(trialOrderRandom1) === JSON.stringify(trialOrderRandom2);
  console.log("Random orders match:", randomOrdersMatch);
  console.log("Random orders should NOT match if randomization is working correctly");
  
  // Summary
  console.log("=== TEST RESULTS ===");
  console.log("Fixed orders match (expected: true):", fixedOrdersMatch);
  console.log("Random orders match (expected: false):", randomOrdersMatch);
  console.log("Randomization is " + (!randomOrdersMatch ? "WORKING CORRECTLY" : "NOT WORKING"));
}

// Instructions for running the test
console.log("To test randomization, run the following in the browser console:");
console.log("1. Make sure you're on the mode selection screen");
console.log("2. Run the testRandomization() function");
console.log("3. Check the console output to verify randomization is working");

// Export the test function to the global scope
window.testRandomization = testRandomization;