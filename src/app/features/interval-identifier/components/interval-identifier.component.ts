import { Component, OnInit, ViewChild, ElementRef, HostListener } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AudioLoaderService } from '../../../shared/services/audio-loader.service';
import { InstrumentSelectionComponent } from '../../../shared/components/instrument-selection/instrument-selection.component';
import { DoubleGrandStaffComponent } from '../../../shared/components/double-grand-staff/double-grand-staff.component';
import { GrandStaffContextService } from '../../../shared/components/grand-staff/grand-staff-context.service';

interface Interval {
  name: string;
  shortName: string;
  semitones: number;
  combinations: string[][];
}

@Component({
  selector: 'app-interval-identifier',
  templateUrl: './interval-identifier.component.html',
  styleUrls: ['./interval-identifier.component.css'],
  standalone: true,
  imports: [CommonModule, FormsModule, InstrumentSelectionComponent, DoubleGrandStaffComponent]
})
export class IntervalIdentifierComponent implements OnInit {
  @ViewChild(DoubleGrandStaffComponent) doubleGrandStaff!: DoubleGrandStaffComponent;
  
  // Screen state
  showSettingsScreen = true;
  showGameScreen = false;

  // Audio state
  audioFiles: any;
  loadingStatus = 'loading';

  // Constants
  baseNotes = ['C', 'D', 'E', 'F', 'G', 'A', 'B'];
  baseSharpNotes = ['CSharp', 'DSharp', 'FSharp', 'GSharp', 'ASharp'];
  allBaseNotes = [...this.baseNotes, ...this.baseSharpNotes];

  // Interval definitions
  intervals: Interval[] = [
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

  // Selection state
  selectedInstruments: string[] = ['piano'];
  selectedOctaves: string[] = ['4'];
  selectedInterval: Interval | null = null;
  totalRounds = 20;
  endlessMode = false;
  isHarmonicMode = false; // false = melodic, true = harmonic
  
  // Game state
  currentRound = 0;
  correctAnswers = 0;
  currentInterval: any = null;
  userGuesses: any[] = [null, null]; // [firstNote, secondNote]
  isGuessSubmitted = false;
  isCorrectGuess = false;
  isSharpMode = false;
  isRandomNotesMode = false; // Toggle for random notes sequence
  isPlayingRandomSequence = false; // Flag to track if a random notes sequence is in progress
  editingFirstNote = true; // Flag to track which note is being edited

  // Note display mapping
  noteDisplayNames: { [key: string]: string } = {
    'C': 'C', 'CSharp': 'C#', 'D': 'D', 'DSharp': 'D#', 'E': 'E', 'F': 'F',
    'FSharp': 'F#', 'G': 'G', 'GSharp': 'G#', 'A': 'A', 'ASharp': 'A#', 'B': 'B'
  };

  constructor(
    private audioLoaderService: AudioLoaderService,
    private grandStaffContextService: GrandStaffContextService
  ) {}

  ngOnInit(): void {
    // Load audio files
    this.audioLoaderService.loadAudioFiles().then(files => {
      this.audioFiles = files;
      this.loadingStatus = 'loaded';
      console.log('Audio files loaded successfully');
      
      // Log all interval combinations for verification
      this.logIntervalCombinations();
    }).catch(error => {
      this.loadingStatus = 'error';
      console.error('Error loading audio files:', error);
    });
    
    // Default to Major 2nd interval
    this.selectedInterval = this.intervals[0];
  }

  // Log all interval combinations for verification
  logIntervalCombinations(): void {
    console.log('=== INTERVAL COMBINATIONS ===');
    this.intervals.forEach(interval => {
      console.log(`${interval.name} (${interval.semitones} semitones):`);
      interval.combinations.forEach(combo => {
        console.log(`  ${this.noteDisplayNames[combo[0]]} - ${this.noteDisplayNames[combo[1]]}`);
      });
    });
    console.log('============================');
  }

  // Handle instrument selection from shared component
  onInstrumentSelected(instruments: string[]): void {
    this.selectedInstruments = instruments;
  }

  // Handle octave selection from shared component
  onOctaveSelected(octaves: string[]): void {
    this.selectedOctaves = octaves;
  }

  // Toggle interval selection
  selectInterval(interval: Interval): void {
    this.selectedInterval = interval;
    console.log(`Selected interval: ${interval.name} (${interval.semitones} semitones)`);
  }

  // Check if an interval is selected
  isIntervalSelected(interval: Interval): boolean {
    return this.selectedInterval === interval;
  }

  // Toggle harmonic/melodic mode
  toggleHarmonicMode(): void {
    this.isHarmonicMode = !this.isHarmonicMode;
    console.log(`Mode: ${this.isHarmonicMode ? 'Harmonic' : 'Melodic'}`);
  }

  // Toggle endless mode
  toggleEndlessMode(): void {
    this.endlessMode = !this.endlessMode;
  }

  // Toggle sharp mode
  toggleSharpMode(): void {
    this.isSharpMode = !this.isSharpMode;
  }

  // Toggle random notes mode
  toggleRandomNotesMode(): void {
    this.isRandomNotesMode = !this.isRandomNotesMode;
  }

  // Start the game
  startGame(): void {
    if (!this.selectedInterval) {
      alert('Please select an interval first.');
      return;
    }
    
    this.showSettingsScreen = false;
    this.showGameScreen = true;
    this.currentRound = 0;
    this.correctAnswers = 0;
    this.nextRound();
  }

  // Go back to settings screen
  backToSettings(): void {
    this.showSettingsScreen = true;
    this.showGameScreen = false;
    this.grandStaffContextService.clearNote();
  }

  // Start the next round
  nextRound(): void {
    if (!this.endlessMode && this.currentRound >= this.totalRounds) {
      // Game over
      alert(`Game Over! Your score: ${this.correctAnswers} out of ${this.totalRounds}`);
      this.backToSettings();
      return;
    }

    this.currentRound++;
    this.isGuessSubmitted = false;
    this.userGuesses = [null, null];
    this.isCorrectGuess = false;
    this.editingFirstNote = true; // Reset to editing first note
    this.grandStaffContextService.clearNote();
    
    // Redraw the staff to clear any feedback or correct note display
    if (this.doubleGrandStaff) {
      this.doubleGrandStaff.reset();
    }

    // Select a random interval combination
    if (this.selectedInterval && this.selectedInterval.combinations.length > 0) {
      const randomIndex = Math.floor(Math.random() * this.selectedInterval.combinations.length);
      const randomCombination = this.selectedInterval.combinations[randomIndex];
      
      // Get the base notes
      const firstNote = randomCombination[0];
      const secondNote = randomCombination[1];
      
      // Select a random octave from the selected octaves
      const octaveIndex = Math.floor(Math.random() * this.selectedOctaves.length);
      const firstOctave = this.selectedOctaves[octaveIndex];
      
      // For the second note, we need to handle octave boundaries
      // If the interval crosses into the next octave, adjust accordingly
      let secondOctave = firstOctave;
      if (this.selectedInterval.name === 'Octave') {
        // For octaves, the second note is always one octave higher
        secondOctave = (parseInt(firstOctave) + 1).toString();
      } else if (this.needsOctaveAdjustment(firstNote, secondNote)) {
        // For intervals that might cross octave boundaries
        secondOctave = (parseInt(firstOctave) + 1).toString();
      }
      
      // Store the current interval
      this.currentInterval = {
        firstNote: {
          note: firstNote,
          octave: firstOctave,
          displayName: this.noteDisplayNames[firstNote] + firstOctave
        },
        secondNote: {
          note: secondNote,
          octave: secondOctave,
          displayName: this.noteDisplayNames[secondNote] + secondOctave
        },
        interval: this.selectedInterval
      };
      
      console.log(`Current interval: ${this.currentInterval.firstNote.displayName} - ${this.currentInterval.secondNote.displayName} (${this.selectedInterval.name})`);
      
      // If random notes mode is enabled, play a sequence of random notes
      if (this.isRandomNotesMode) {
        // Set flag to indicate a random sequence is in progress
        this.isPlayingRandomSequence = true;
        
        // Disable UI during the sequence
        const playButton = document.querySelector('.play-button') as HTMLButtonElement;
        if (playButton) playButton.disabled = true;
        
        // Play the sequence of random notes
        this.playRandomNote() // First note
          .then(() => this.playRandomNote()) // Second note
          .then(() => this.playRandomNote()) // Third note
          .then(() => this.playNoiseSound()) // Noise sound
          .then(() => this.playRandomNote()) // Fourth note
          .then(() => this.playRandomNote()) // Fifth note
          .then(() => {
            // Wait 1500ms before playing the actual interval
            return new Promise<void>(resolve => {
              setTimeout(() => {
                resolve();
              }, 1500);
            });
          })
          .then(() => {
            // Play the actual interval after the random sequence
            this.playCurrentInterval();
            
            // Reset flag and re-enable UI
            this.isPlayingRandomSequence = false;
            if (playButton) playButton.disabled = false;
          });
      } else {
        // Play the interval directly if random notes mode is disabled
        this.playCurrentInterval();
      }
    }
  }

  // Check if the interval needs octave adjustment
  needsOctaveAdjustment(firstNote: string, secondNote: string): boolean {
    const firstIndex = this.allBaseNotes.indexOf(firstNote);
    const secondIndex = this.allBaseNotes.indexOf(secondNote);
    return secondIndex < firstIndex;
  }

  // Play the current interval
  playCurrentInterval(): void {
    if (this.currentInterval && this.audioFiles) {
      const { firstNote, secondNote } = this.currentInterval;
      const instrument = this.selectedInstruments.length > 0 ? this.selectedInstruments[0] : 'piano';
      
      try {
        // Get the audio files for both notes
        const firstNoteAudio = this.getAudioForNote(instrument, firstNote.note, firstNote.octave);
        const secondNoteAudio = this.getAudioForNote(instrument, secondNote.note, secondNote.octave);
        
        if (firstNoteAudio && secondNoteAudio) {
          if (this.isHarmonicMode) {
            // In harmonic mode, play notes one after the other
            firstNoteAudio.currentTime = 0;
            firstNoteAudio.play();
            
            // Play the second note after a delay
            setTimeout(() => {
              secondNoteAudio.currentTime = 0;
              secondNoteAudio.play();
            }, 1500); // 1500ms delay as specified
          } else {
            // In melodic mode, play both notes simultaneously
            firstNoteAudio.currentTime = 0;
            secondNoteAudio.currentTime = 0;
            firstNoteAudio.play();
            secondNoteAudio.play();
          }
        } else {
          console.warn('Audio not found for one or both notes in the interval');
        }
      } catch (error) {
        console.error('Error playing audio:', error);
      }
    }
  }

  // Get audio for a specific note
  getAudioForNote(instrument: string, note: string, octave: string): HTMLAudioElement | null {
    const noteWithOctave = note + octave;
    
    if (this.audioFiles[instrument] && 
        this.audioFiles[instrument][octave] && 
        this.audioFiles[instrument][octave][noteWithOctave] && 
        this.audioFiles[instrument][octave][noteWithOctave].audio) {
      return this.audioFiles[instrument][octave][noteWithOctave].audio;
    }
    
    return null;
  }
  
  // Play a random note (used in random notes mode)
  playRandomNote(duration: number = 650): Promise<void> {
    return new Promise((resolve) => {
      if (this.audioFiles) {
        const instrument = this.selectedInstruments.length > 0 ? this.selectedInstruments[0] : 'piano';
        
        // Get all available notes for the selected instrument and octaves
        const availableNotes: { note: string, octave: string }[] = [];
        
        this.selectedOctaves.forEach(octave => {
          this.allBaseNotes.forEach(note => {
            const noteWithOctave = note + octave;
            if (this.audioFiles[instrument] && 
                this.audioFiles[instrument][octave] && 
                this.audioFiles[instrument][octave][noteWithOctave] && 
                this.audioFiles[instrument][octave][noteWithOctave].audio) {
              availableNotes.push({ note, octave });
            }
          });
        });
        
        if (availableNotes.length > 0) {
          // Select a random note
          const randomIndex = Math.floor(Math.random() * availableNotes.length);
          const randomNote = availableNotes[randomIndex];
          
          // Get the audio for the random note
          const audio = this.getAudioForNote(instrument, randomNote.note, randomNote.octave);
          
          if (audio) {
            // Play the random note
            audio.currentTime = 0;
            audio.play();
            
            // Resolve the promise after the specified duration
            setTimeout(() => {
              resolve();
            }, duration);
          } else {
            resolve(); // Resolve immediately if audio not found
          }
        } else {
          resolve(); // Resolve immediately if no available notes
        }
      } else {
        resolve(); // Resolve immediately if no audio files
      }
    });
  }
  
  // Play a noise sound (used in random notes mode)
  playNoiseSound(duration: number = 500): Promise<void> {
    return new Promise((resolve) => {
      try {
        const audio = new Audio('assets/sounds/Pnoise1500ms.wav');
        audio.play();
        
        // Resolve after the sound finishes (approximately 1500ms)
        setTimeout(() => {
          resolve();
        }, 1500);
      } catch (error) {
        console.error('Error playing noise sound:', error);
        resolve();
      }
    });
  }

  // Handle note selection from grand staff
  onNoteSelected(note: any): void {
    if (!this.isGuessSubmitted) {
      // If first guess is null, set it as first note
      if (this.userGuesses[0] === null) {
        this.userGuesses[0] = note;
        this.editingFirstNote = false; // Switch to editing second note
      } 
      // If first guess is set but second is null, set as second note
      else if (this.userGuesses[1] === null) {
        this.userGuesses[1] = note;
      }
      // If both are set, update based on which note is being edited
      else {
        if (this.editingFirstNote) {
          this.userGuesses[0] = note;
        } else {
          this.userGuesses[1] = note;
        }
      }
      
      // Update the staff to show both notes
      if (this.userGuesses[0] !== null) {
        this.doubleGrandStaff.showUserNote(this.userGuesses[0], 0);
      }
      if (this.userGuesses[1] !== null) {
        this.doubleGrandStaff.showUserNote(this.userGuesses[1], 1);
      }
    }
  }
  
  // Handle note clicks from grand staff
  onNoteClicked(note: any): void {
    // Only play sound if the guess has been submitted or we're in the result phase
    if (this.isGuessSubmitted && note && this.audioFiles) {
      const instrument = this.selectedInstruments.length > 0 ? this.selectedInstruments[0] : 'piano';
      const octave = note.octave.toString();
      const noteName = note.note + (note.isSharp ? 'Sharp' : '') + octave;
      
      try {
        // Check if the audio file exists for this note
        if (this.audioFiles[instrument] && 
            this.audioFiles[instrument][octave] && 
            this.audioFiles[instrument][octave][noteName] && 
            this.audioFiles[instrument][octave][noteName].audio) {
          
          // Play the audio
          const audio = this.audioFiles[instrument][octave][noteName].audio;
          audio.currentTime = 0; // Reset to start
          audio.play();
        } else {
          console.warn(`Audio not found for note: ${noteName}`);
        }
      } catch (error) {
        console.error('Error playing audio:', error);
      }
    }
  }

  // Submit the user's guess
  submitGuess(): void {
    if (this.userGuesses[0] === null || this.userGuesses[1] === null) {
      alert('Please select both notes of the interval on the staff first.');
      return;
    }

    this.isGuessSubmitted = true;
    
    // Check if the guess is correct
    const correctFirstNote = this.currentInterval.firstNote.note;
    const correctFirstOctave = this.currentInterval.firstNote.octave;
    const correctSecondNote = this.currentInterval.secondNote.note;
    const correctSecondOctave = this.currentInterval.secondNote.octave;
    
    const userFirstNote = this.userGuesses[0].note + (this.userGuesses[0].isSharp ? 'Sharp' : '');
    const userFirstOctave = this.userGuesses[0].octave.toString();
    const userSecondNote = this.userGuesses[1].note + (this.userGuesses[1].isSharp ? 'Sharp' : '');
    const userSecondOctave = this.userGuesses[1].octave.toString();
    
    const isFirstNoteCorrect = (userFirstNote === correctFirstNote && userFirstOctave === correctFirstOctave);
    const isSecondNoteCorrect = (userSecondNote === correctSecondNote && userSecondOctave === correctSecondOctave);
    
    this.isCorrectGuess = isFirstNoteCorrect && isSecondNoteCorrect;
    
    if (this.isCorrectGuess) {
      this.correctAnswers++;
    }

    if (!this.isCorrectGuess) {
      // Show both correct notes on the staff in green
      this.doubleGrandStaff.showUserNote({
        note: correctFirstNote,
        octave: correctFirstOctave,
        isSharp: correctFirstNote.includes('Sharp'),
        isCorrect: true  // Mark as correct to display in green
      }, 0);
      
      this.doubleGrandStaff.showUserNote({
        note: correctSecondNote,
        octave: correctSecondOctave,
        isSharp: correctSecondNote.includes('Sharp'),
        isCorrect: true  // Mark as correct to display in green
      }, 1);
    }
    
    // Play the correct interval after submission
    this.playCurrentInterval();
  }

  // Get the score as a string
  getScore(): string {
    return `${this.correctAnswers} of ${this.currentRound} correct`;
  }

  // Get the rounds display text
  getRoundsText(): string {
    if (this.endlessMode) {
      return 'Endless Mode';
    }
    return `Round ${this.currentRound} of ${this.totalRounds}`;
  }
  
  // Toggle between editing first and second note
  toggleEditingNote(editFirst: boolean): void {
    if (!this.isGuessSubmitted) {
      this.editingFirstNote = editFirst;
    }
  }

  // Handle keyboard events
  @HostListener('window:keydown', ['$event'])
  handleKeyboardEvent(event: KeyboardEvent): void {
    // If spacebar is pressed and a guess has been submitted, go to next round
    if (event.code === 'Space' && this.isGuessSubmitted) {
      event.preventDefault(); // Prevent page scrolling
      this.nextRound();
    }
  }
}