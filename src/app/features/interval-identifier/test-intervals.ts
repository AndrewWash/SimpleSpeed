/**
 * Test script to verify interval combinations
 * 
 * This script logs all interval combinations to the console for verification.
 * Run this script to check that the interval combinations are correctly defined.
 */

interface Interval {
  name: string;
  shortName: string;
  semitones: number;
  combinations: string[][];
}

// Note display mapping
const noteDisplayNames: { [key: string]: string } = {
  'C': 'C', 'CSharp': 'C#', 'D': 'D', 'DSharp': 'D#', 'E': 'E', 'F': 'F',
  'FSharp': 'F#', 'G': 'G', 'GSharp': 'G#', 'A': 'A', 'ASharp': 'A#', 'B': 'B'
};

// Interval definitions
const intervals: Interval[] = [
  {
    name: 'Major 2nd',
    shortName: 'M2',
    semitones: 2,
    combinations: [
      ['C', 'D'], ['CSharp', 'DSharp'], ['D', 'E'], ['DSharp', 'F'], 
      ['E', 'FSharp'], ['F', 'G'], ['FSharp', 'GSharp'], ['G', 'A'], 
      ['GSharp', 'ASharp'], ['A', 'B'], ['ASharp', 'C'], ['B', 'CSharp']
    ]
  },
  {
    name: 'Minor 2nd',
    shortName: 'm2',
    semitones: 1,
    combinations: [
      ['C', 'CSharp'], ['CSharp', 'D'], ['D', 'DSharp'], ['DSharp', 'E'], 
      ['E', 'F'], ['F', 'FSharp'], ['FSharp', 'G'], ['G', 'GSharp'], 
      ['GSharp', 'A'], ['A', 'ASharp'], ['ASharp', 'B'], ['B', 'C']
    ]
  },
  {
    name: 'Major 3rd',
    shortName: 'M3',
    semitones: 4,
    combinations: [
      ['C', 'E'], ['CSharp', 'F'], ['D', 'FSharp'], ['DSharp', 'G'], 
      ['E', 'GSharp'], ['F', 'A'], ['FSharp', 'ASharp'], ['G', 'B'], 
      ['GSharp', 'C'], ['A', 'CSharp'], ['ASharp', 'D'], ['B', 'DSharp']
    ]
  },
  {
    name: 'Minor 3rd',
    shortName: 'm3',
    semitones: 3,
    combinations: [
      ['C', 'DSharp'], ['CSharp', 'E'], ['D', 'F'], ['DSharp', 'FSharp'], 
      ['E', 'G'], ['F', 'GSharp'], ['FSharp', 'A'], ['G', 'ASharp'], 
      ['GSharp', 'B'], ['A', 'C'], ['ASharp', 'CSharp'], ['B', 'D']
    ]
  },
  {
    name: 'Perfect 4th',
    shortName: 'P4',
    semitones: 5,
    combinations: [
      ['C', 'F'], ['CSharp', 'FSharp'], ['D', 'G'], ['DSharp', 'GSharp'], 
      ['E', 'A'], ['F', 'ASharp'], ['FSharp', 'B'], ['G', 'C'], 
      ['GSharp', 'CSharp'], ['A', 'D'], ['ASharp', 'DSharp'], ['B', 'E']
    ]
  },
  {
    name: 'Perfect 5th',
    shortName: 'P5',
    semitones: 7,
    combinations: [
      ['C', 'G'], ['CSharp', 'GSharp'], ['D', 'A'], ['DSharp', 'ASharp'], 
      ['E', 'B'], ['F', 'C'], ['FSharp', 'CSharp'], ['G', 'D'], 
      ['GSharp', 'DSharp'], ['A', 'E'], ['ASharp', 'F'], ['B', 'FSharp']
    ]
  },
  {
    name: 'Major 6th',
    shortName: 'M6',
    semitones: 9,
    combinations: [
      ['C', 'A'], ['CSharp', 'ASharp'], ['D', 'B'], ['DSharp', 'C'], 
      ['E', 'CSharp'], ['F', 'D'], ['FSharp', 'DSharp'], ['G', 'E'], 
      ['GSharp', 'F'], ['A', 'FSharp'], ['ASharp', 'G'], ['B', 'GSharp']
    ]
  },
  {
    name: 'Minor 6th',
    shortName: 'm6',
    semitones: 8,
    combinations: [
      ['C', 'GSharp'], ['CSharp', 'A'], ['D', 'ASharp'], ['DSharp', 'B'], 
      ['E', 'C'], ['F', 'CSharp'], ['FSharp', 'D'], ['G', 'DSharp'], 
      ['GSharp', 'E'], ['A', 'F'], ['ASharp', 'FSharp'], ['B', 'G']
    ]
  },
  {
    name: 'Major 7th',
    shortName: 'M7',
    semitones: 11,
    combinations: [
      ['C', 'B'], ['CSharp', 'C'], ['D', 'CSharp'], ['DSharp', 'D'], 
      ['E', 'DSharp'], ['F', 'E'], ['FSharp', 'F'], ['G', 'FSharp'], 
      ['GSharp', 'G'], ['A', 'GSharp'], ['ASharp', 'A'], ['B', 'ASharp']
    ]
  },
  {
    name: 'Minor 7th',
    shortName: 'm7',
    semitones: 10,
    combinations: [
      ['C', 'ASharp'], ['CSharp', 'B'], ['D', 'C'], ['DSharp', 'CSharp'], 
      ['E', 'D'], ['F', 'DSharp'], ['FSharp', 'E'], ['G', 'F'], 
      ['GSharp', 'FSharp'], ['A', 'G'], ['ASharp', 'GSharp'], ['B', 'A']
    ]
  },
  {
    name: 'Octave',
    shortName: 'P8',
    semitones: 12,
    combinations: [
      ['C', 'C'], ['CSharp', 'CSharp'], ['D', 'D'], ['DSharp', 'DSharp'], 
      ['E', 'E'], ['F', 'F'], ['FSharp', 'FSharp'], ['G', 'G'], 
      ['GSharp', 'GSharp'], ['A', 'A'], ['ASharp', 'ASharp'], ['B', 'B']
    ]
  }
];

// Log all interval combinations for verification
console.log('=== INTERVAL COMBINATIONS ===');
intervals.forEach(interval => {
  console.log(`${interval.name} (${interval.semitones} semitones):`);
  interval.combinations.forEach(combo => {
    console.log(`  ${noteDisplayNames[combo[0]]} - ${noteDisplayNames[combo[1]]}`);
  });
});
console.log('============================');

// Verify that each interval has the correct number of combinations
intervals.forEach(interval => {
  if (interval.combinations.length !== 12) {
    console.error(`Error: ${interval.name} has ${interval.combinations.length} combinations, expected 12`);
  }
});

// Verify that each interval has the correct semitone count
intervals.forEach(interval => {
  const baseNotes = ['C', 'CSharp', 'D', 'DSharp', 'E', 'F', 'FSharp', 'G', 'GSharp', 'A', 'ASharp', 'B'];
  
  interval.combinations.forEach(combo => {
    const firstNoteIndex = baseNotes.indexOf(combo[0]);
    let secondNoteIndex = baseNotes.indexOf(combo[1]);
    
    // Special handling for octaves
    if (interval.name === 'Octave') {
      // For octaves, we're comparing the same note across different octaves
      // So the semitone count should always be 12
      if (combo[0] === combo[1] && interval.semitones !== 12) {
        console.error(`Error: ${interval.name} combination ${noteDisplayNames[combo[0]]} - ${noteDisplayNames[combo[1]]} should have 12 semitones`);
      }
      return; // Skip the regular semitone calculation for octaves
    }
    
    // Adjust for octave wrap-around
    if (secondNoteIndex < firstNoteIndex) {
      secondNoteIndex += 12;
    }
    
    const calculatedSemitones = secondNoteIndex - firstNoteIndex;
    
    if (calculatedSemitones !== interval.semitones) {
      console.error(`Error: ${interval.name} combination ${noteDisplayNames[combo[0]]} - ${noteDisplayNames[combo[1]]} has ${calculatedSemitones} semitones, expected ${interval.semitones}`);
    }
  });
});

console.log('Interval verification complete');