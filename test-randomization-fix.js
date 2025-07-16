// Test script to verify the fixed randomization functionality
// Run this in the browser console after loading the SimpleSpeed app

// Function to test randomization
function testRandomizationFix() {
  console.log("=== TESTING FIXED RANDOMIZATION ===");
  
  // Get the randomize toggle element
  const randomizeToggle = document.getElementById('randomizeToggle');
  
  // Test with randomization OFF
  if (randomizeToggle.classList.contains('active')) {
    randomizeToggle.click(); // Turn off randomization if it's on
  }
  console.log("Randomization OFF");
  
  // Generate trial order with randomization OFF
  const trialOrderFixed = window.TrialSelection.generateTrialOrder();
  console.log("Fixed trial order:", trialOrderFixed);
  
  // Turn ON randomization
  randomizeToggle.click();
  console.log("Randomization ON");
  
  // Generate trial order with randomization ON
  const trialOrderRandom = window.TrialSelection.generateTrialOrder();
  console.log("Random trial order:", trialOrderRandom);
  
  // Check if the first half of the random trial order is repeated in the second half
  const halfLength = Math.floor(trialOrderRandom.length / 2);
  const firstHalf = trialOrderRandom.slice(0, halfLength);
  const secondHalf = trialOrderRandom.slice(halfLength, halfLength * 2);
  
  // Compare the two halves - they should be identical
  const halvesMatch = JSON.stringify(firstHalf) === JSON.stringify(secondHalf);
  console.log("First half:", firstHalf);
  console.log("Second half:", secondHalf);
  console.log("Halves match:", halvesMatch);
  
  // Check if the random order is different from the fixed order
  const randomDiffersFromFixed = JSON.stringify(firstHalf) !== JSON.stringify(trialOrderFixed.slice(0, halfLength));
  console.log("Random differs from fixed:", randomDiffersFromFixed);
  
  // Summary
  console.log("=== TEST RESULTS ===");
  console.log("Halves match (expected: true):", halvesMatch);
  console.log("Random differs from fixed (expected: true):", randomDiffersFromFixed);
  console.log("Randomization fix is " + (halvesMatch ? "WORKING CORRECTLY" : "NOT WORKING"));
  console.log("Randomization is " + (randomDiffersFromFixed ? "ACTUALLY RANDOMIZING" : "NOT RANDOMIZING"));
}

// Instructions for running the test
console.log("To test the fixed randomization, run the following in the browser console:");
console.log("1. Make sure you're on the mode selection screen");
console.log("2. Run the testRandomizationFix() function");
console.log("3. Check the console output to verify randomization is working correctly");

// Export the test function to the global scope
window.testRandomizationFix = testRandomizationFix;