import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AudioLoaderService } from '../../../shared/services/audio-loader.service';
import { InstrumentSelectionComponent } from '../../../shared/components/instrument-selection/instrument-selection.component';

@Component({
  selector: 'app-simple-speed',
  templateUrl: './simple-speed.component.html',
  styleUrls: ['./simple-speed.component.css'],
  standalone: true,
  imports: [CommonModule, FormsModule, InstrumentSelectionComponent]
})
export class SimpleSpeedComponent implements OnInit {
  // Screen state
  showModeSelection = true;
  showGameScreen = false;

  // Audio state
  audioFiles: any;
  loadingStatus = 'loading';

  // Constants
  baseNotes = ['C', 'D', 'E', 'F', 'G', 'A', 'B'];
  baseSharpNotes = ['CSharp', 'DSharp', 'FSharp', 'GSharp', 'ASharp'];
  allBaseNotes = [...this.baseNotes, ...this.baseSharpNotes];

  // Selection state
  selectedInstruments: string[] = ['piano'];
  selectedOctaves: string[] = ['3'];
  currentMode = 'naturals';
  isRandomized = false;
  isExtremeMode = false;
  isNoDelayMode = false;
  activeNotes: string[] = [];
  totalTrials = 14;
  trialOrder: string[] = [];

  // Game state
  currentTrial = 0;
  correctHits = 0;
  totalHits = 0;
  targetNote = '';
  reactionTimes: number[] = [];
  isSequencePlaying = false;
  currentNoteIndex = 0;
  noteSequence: string[] = [];
  targetPositions: number[] = [];
  
  // Timeout IDs
  private sequenceStartTimeout: any;
  private notePlayTimeout: any;
  private audioStopTimeout: any;
  private nextNoteTimeout: any;
  private playNextNoteTimeout: any;
  private nextTrialTimeout: any;

  // Note display mapping
  noteDisplayNames: { [key: string]: string } = {
    'C': 'C', 'CSharp': 'C#', 'D': 'D', 'DSharp': 'D#', 'E': 'E', 'F': 'F',
    'FSharp': 'F#', 'G': 'G', 'GSharp': 'G#', 'A': 'A', 'ASharp': 'A#', 'B': 'B'
  };

  constructor(private audioLoaderService: AudioLoaderService) {}

  ngOnInit(): void {
    // Load audio files
    this.audioLoaderService.loadAudioFiles().then(files => {
      this.audioFiles = files;
      this.loadingStatus = 'loaded';
      console.log('Audio files loaded successfully');
    }).catch(error => {
      this.loadingStatus = 'error';
      console.error('Error loading audio files:', error);
    });
  }

  // Handle instrument selection from shared component
  onInstrumentSelected(instruments: string[]): void {
    this.selectedInstruments = instruments;
    console.log('Selected instruments:', instruments);
  }

  // Handle octave selection from shared component
  onOctaveSelected(octaves: string[]): void {
    this.selectedOctaves = octaves;
    console.log('Selected octaves:', octaves);
  }

  // Get selected octaves
  getSelectedOctaves(): string[] {
    return this.selectedOctaves;
  }

  // Build active notes based on selected instruments, octaves, and mode
  buildActiveNotes(mode: string): string[] {
    const activeNotes: string[] = [];
    const notesToUse = mode === 'naturals' ? this.baseNotes : this.allBaseNotes;

    this.selectedInstruments.forEach(instrument => {
      notesToUse.forEach(note => {
        this.selectedOctaves.forEach(octave => {
          // Check if the note exists in the audioFiles structure with audio property
          if (this.audioFiles[instrument] && 
              this.audioFiles[instrument][octave] && 
              this.audioFiles[instrument][octave][note + octave] && 
              this.audioFiles[instrument][octave][note + octave].audio) {
            // Create a key in the format instrument_noteOctave (e.g., piano_C3)
            const key = `${instrument}_${note}${octave}`;
            activeNotes.push(key);
          }
        });
      });
    });

    return activeNotes;
  }

  // Start mode
  startMode(mode: string): void {
    this.currentMode = mode;

    if (mode === 'naturals') {
      this.activeNotes = this.buildActiveNotes('naturals');
      this.totalTrials = 14;
    } else if (mode === 'chromatic') {
      this.activeNotes = this.buildActiveNotes('chromatic');
      this.totalTrials = 24;
    }

    // Apply extreme mode settings if enabled
    if (this.isExtremeMode) {
      this.currentMode = 'extreme';
    }

    console.log("Active Notes:", this.activeNotes);

    // Switch to game screen
    this.showModeSelection = false;
    this.showGameScreen = true;

    // Generate trial order
    this.generateTrialOrder();
  }

  // Toggle randomization
  toggleRandomization(): void {
    this.isRandomized = !this.isRandomized;
    // Regenerate trial order when randomization setting changes
    this.generateTrialOrder();
  }

  // Toggle extreme mode
  toggleExtremeMode(): void {
    this.isExtremeMode = !this.isExtremeMode;
  }

  // Toggle no delay mode
  toggleNoDelay(): void {
    this.isNoDelayMode = !this.isNoDelayMode;
  }

  // Generate trial order
  generateTrialOrder(): void {
    // Get unique base notes (without instrument or octave)
    const getBaseNote = (noteKey: string) => {
      const [instrument, noteOctave] = noteKey.split('_');
      return noteOctave.slice(0, -1); // Remove the octave number
    };

    // Group notes by their base note (C, C#, D, etc.)
    const notesByBaseNote: { [key: string]: string[] } = {};
    this.activeNotes.forEach(note => {
      const baseNote = getBaseNote(note);
      if (!notesByBaseNote[baseNote]) {
        notesByBaseNote[baseNote] = [];
      }
      notesByBaseNote[baseNote].push(note);
    });

    // Get the list of unique base notes
    const uniqueBaseNotes = Object.keys(notesByBaseNote);

    // Define the chromatic order
    const chromaticOrder = ['C', 'CSharp', 'D', 'DSharp', 'E', 'F', 'FSharp', 'G', 'GSharp', 'A', 'ASharp', 'B'];
    
    // For sequential mode, sort the base notes in chromatic order
    if (!this.isRandomized) {
      uniqueBaseNotes.sort((a, b) => chromaticOrder.indexOf(a) - chromaticOrder.indexOf(b));
    } else {
      // For random mode, shuffle the unique base notes
      for (let i = uniqueBaseNotes.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [uniqueBaseNotes[i], uniqueBaseNotes[j]] = [uniqueBaseNotes[j], uniqueBaseNotes[i]];
      }
    }

    // Create the trial order using one note for each unique base note
    let baseTrialOrder: string[] = [];
    uniqueBaseNotes.forEach(baseNote => {
      // Randomly select one note from each base note group
      const notesForThisBase = notesByBaseNote[baseNote];
      const randomIndex = Math.floor(Math.random() * notesForThisBase.length);
      baseTrialOrder.push(notesForThisBase[randomIndex]);
    });

    // Create the final trial order by repeating the base trial order
    // This ensures each note appears exactly once in the first set,
    // and the second set is an exact repeat of the first set
    const firstSet = baseTrialOrder.slice();
    const secondSet = baseTrialOrder.slice();
    this.trialOrder = [...firstSet, ...secondSet];
    
    // Trim to exact totalTrials if needed
    this.trialOrder = this.trialOrder.slice(0, this.totalTrials);

    console.log(this.isRandomized ? 'Randomized trial order generated:' : 'Fixed trial order:', this.trialOrder);
  }

  // Start training
  startTraining(): void {
    this.currentTrial = 0;
    this.correctHits = 0;
    this.totalHits = 0;
    this.reactionTimes = [];

    this.nextTrial();
  }

  // Next trial
  nextTrial(): void {
    if (this.currentTrial >= this.totalTrials) {
      this.endTraining();
      return;
    }

    this.currentTrial++;
    this.targetNote = this.trialOrder[this.currentTrial - 1];

    // Set isSequencePlaying to true at the beginning of the trial
    this.isSequencePlaying = true;

    // Play the target note
    this.playTargetNote();

    // Start note sequence after a delay
    this.sequenceStartTimeout = setTimeout(() => {
      // Only proceed if not canceled
      if (this.isSequencePlaying) {
        this.startNoteSequence();
      }
    }, 2000);
  }

  // Play target note
  playTargetNote(): void {
    // Extract note information
    const [instrument, noteOctave] = this.targetNote.split('_');
    const note = noteOctave.slice(0, -1);

    // Always use octave 3 for the target note demonstration
    // Create a key for the same note but in octave 3
    const note3 = note + '3';
    const demoKey = `${instrument}_${note3}`;

    // Try to get the audio for the octave 3 version
    let audio = this.getAudioFromKey(demoKey);

    // If the octave 3 version isn't available, fall back to the original note
    if (!audio) {
      console.warn(`Octave 3 version of ${note} not available for ${instrument}, using original note`);
      audio = this.getAudioFromKey(this.targetNote);
    }

    if (audio) {
      console.log('playing note from octave 3');
      audio.currentTime = 0;
      audio.play();

      this.notePlayTimeout = setTimeout(() => {
        if (this.isSequencePlaying) { // Only pause if not canceled
          console.log('pausing note');
          audio.pause();
          audio.currentTime = 0;
        }
      }, 1500);
    } else {
      console.error(`Failed to play audio for target note: ${this.targetNote}`);
    }
  }

  // Get audio from key
  getAudioFromKey(key: string): HTMLAudioElement | null {
    const [instrument, noteOctave] = key.split('_');
    const octave = noteOctave.slice(-1);
    const note = noteOctave.slice(0, -1);

    if (this.audioFiles[instrument] && 
        this.audioFiles[instrument][octave] && 
        this.audioFiles[instrument][octave][noteOctave] && 
        this.audioFiles[instrument][octave][noteOctave].audio) {
      return this.audioFiles[instrument][octave][noteOctave].audio;
    }
    return null;
  }

  // Start note sequence
  startNoteSequence(): void {
    // Extract just the note name without octave
    const [instrument, noteOctave] = this.targetNote.split('_');
    const note = noteOctave.slice(0, -1);
    
    this.isSequencePlaying = true;
    this.currentNoteIndex = 0;

    // Generate a sequence of notes
    this.generateNoteSequence();

    // Extract the base note (without instrument or octave) from the target
    const [targetInstrument, targetNoteOctave] = this.targetNote.split('_');
    const targetNoteBase = targetNoteOctave.slice(0, -1); // Remove the octave number

    // Function to determine if a note is a target note
    const isTargetNote = (noteKey: string) => {
      const [noteInstrument, noteWithOctave] = noteKey.split('_');
      const noteWithoutOctave = noteWithOctave.slice(0, -1); // Remove the octave number
      return noteWithoutOctave === targetNoteBase;
    };

    // Find target positions in the sequence
    this.targetPositions = [];
    this.noteSequence.forEach((note, index) => {
      if (isTargetNote(note)) {
        this.targetPositions.push(index + 1);
      }
    });

    const targetCount = this.noteSequence.filter(note => isTargetNote(note)).length;
    console.log(`Target note appears ${targetCount} times`);
    console.log(`Target positions: ${this.targetPositions.join(', ')}`);
    console.log(`Full sequence: ${this.noteSequence.join(', ')}`);

    // Start playing the sequence
    this.playNextNote();
  }

  // Generate a sequence of notes
  generateNoteSequence(): void {
    // Determine sequence length based on mode
    const isExtremeMode = this.currentMode === 'extreme';
    const sequenceLength = isExtremeMode ? 32 : 16;

    // Extract the base note (without instrument or octave) from the target
    const [targetInstrument, targetNoteOctave] = this.targetNote.split('_');
    const targetNoteBase = targetNoteOctave.slice(0, -1); // Remove the octave number

    // Function to determine if a note is a target note
    const isTargetNote = (noteKey: string) => {
      const [noteInstrument, noteWithOctave] = noteKey.split('_');
      const noteWithoutOctave = noteWithOctave.slice(0, -1); // Remove the octave number
      return noteWithoutOctave === targetNoteBase;
    };

    // Filter available notes
    const nonTargetNotes = this.activeNotes.filter(note => !isTargetNote(note));
    const targetNotes = this.activeNotes.filter(note => isTargetNote(note));

    // Determine target count
    let targetCount: number;
    if (isExtremeMode) {
      // Extreme mode: 5-7 targets
      const rand = Math.random();
      if (rand < 1/3) targetCount = 5;
      else if (rand < 2/3) targetCount = 6;
      else targetCount = 7;
    } else {
      // Normal mode: 3-5 targets
      const rand = Math.random();
      if (rand < 1/3) targetCount = 3;
      else if (rand < 2/3) targetCount = 4;
      else targetCount = 5;
    }

    // Try to generate a sequence with constraints
    const maxAttempts = 100;
    for (let attempts = 0; attempts < maxAttempts; attempts++) {
      // Create a new sequence
      const sequence: string[] = [];
      
      // First note is always non-target
      if (nonTargetNotes.length > 0) {
        const firstNote = nonTargetNotes[Math.floor(Math.random() * nonTargetNotes.length)];
        sequence.push(firstNote);
      } else {
        console.warn('No non-target notes available for first position');
        break;
      }
      
      // Create a pool of remaining notes to place
      const remainingNotes: string[] = [];
      
      // Add target notes to the pool
      for (let i = 0; i < targetCount && targetNotes.length > 0; i++) {
        const randomTarget = targetNotes[Math.floor(Math.random() * targetNotes.length)];
        remainingNotes.push(randomTarget);
      }
      
      // Add non-target notes to the pool
      const nonTargetNeeded = sequenceLength - 1 - targetCount;
      for (let i = 0; i < nonTargetNeeded && nonTargetNotes.length > 0; i++) {
        const randomNote = nonTargetNotes[Math.floor(Math.random() * nonTargetNotes.length)];
        remainingNotes.push(randomNote);
      }
      
      // Shuffle the remaining notes pool
      for (let i = remainingNotes.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [remainingNotes[i], remainingNotes[j]] = [remainingNotes[j], remainingNotes[i]];
      }
      
      let placementSuccess = true;
      
      // Place notes one by one, respecting constraints
      for (let pos = 1; pos < sequenceLength; pos++) {
        if (remainingNotes.length === 0) {
          placementSuccess = false;
          break;
        }
        
        let availableForPosition = [...remainingNotes];
        
        // Check for potential TN->non-TN->TN pattern (not allowed in any mode)
        if (pos >= 2) {
          // If we have a TN followed by a non-TN, don't allow another TN
          if (isTargetNote(sequence[pos - 2]) && !isTargetNote(sequence[pos - 1])) {
            availableForPosition = availableForPosition.filter(note => !isTargetNote(note));
          }
        }
        
        // Prevent consecutive target notes (TN->TN pattern, not allowed in any mode)
        if (pos >= 1 && isTargetNote(sequence[pos - 1])) {
          availableForPosition = availableForPosition.filter(note => !isTargetNote(note));
        }
        
        // For extreme mode, no TN with same octave/instrument within 5 notes of each other
        if (isExtremeMode && pos > 1) {
          const recentNotes = sequence.slice(Math.max(0, pos - 5), pos);
          
          availableForPosition = availableForPosition.filter(note => {
            if (!isTargetNote(note)) return true;
            
            const [noteInstrument, noteWithOctave] = note.split('_');
            const noteOctave = noteWithOctave.slice(-1);
            
            // Check if there's a target note with the same instrument and octave in recent notes
            for (const recentNote of recentNotes) {
              if (isTargetNote(recentNote)) {
                const [recentInstrument, recentWithOctave] = recentNote.split('_');
                const recentOctave = recentWithOctave.slice(-1);
                
                if (noteInstrument === recentInstrument && noteOctave === recentOctave) {
                  return false;
                }
              }
            }
            return true;
          });
        }
        
        if (availableForPosition.length === 0) {
          placementSuccess = false;
          break;
        }
        
        const randomIndex = Math.floor(Math.random() * availableForPosition.length);
        const selectedNote = availableForPosition[randomIndex];
        
        sequence.push(selectedNote);
        const removeIndex = remainingNotes.indexOf(selectedNote);
        remainingNotes.splice(removeIndex, 1);
      }
      
      // For extreme mode, ensure the final target note is within the last 7 notes
      if (isExtremeMode && placementSuccess) {
        const lastSevenNotes = sequence.slice(-7);
        const hasTargetInLastSeven = lastSevenNotes.some(note => isTargetNote(note));
        
        if (!hasTargetInLastSeven) {
          placementSuccess = false;
        }
      }
      
      const finalTargetCount = sequence.filter(note => isTargetNote(note)).length;
      if (placementSuccess && finalTargetCount === targetCount) {
        console.log(`Sequence generated successfully in ${attempts + 1} attempts with ${targetCount} target notes`);
        this.noteSequence = sequence;
        return;
      }
    }
    
    // Fallback method if constraints can't be satisfied
    console.warn('Constraint generation failed, using fallback method');
    this.generateFallbackSequence(targetCount, isExtremeMode, sequenceLength, isTargetNote, nonTargetNotes, targetNotes);
  }
  
  // Generate fallback sequence with minimal constraints
  private generateFallbackSequence(
    targetCount: number, 
    isExtremeMode: boolean, 
    sequenceLength: number, 
    isTargetNote: (note: string) => boolean,
    nonTargetNotes: string[],
    targetNotes: string[]
  ): void {
    // Create a simple sequence
    this.noteSequence = [];
    
    // First note is always non-target
    if (nonTargetNotes.length > 0) {
      const firstNote = nonTargetNotes[Math.floor(Math.random() * nonTargetNotes.length)];
      this.noteSequence.push(firstNote);
    }
    
    // Create a pool of remaining positions (excluding the first position)
    const positions = Array.from({ length: sequenceLength - 1 }, (_, i) => i + 1);
    
    // Randomly select positions for target notes
    const targetPositions = [];
    for (let i = 0; i < targetCount; i++) {
      if (positions.length === 0) break;
      
      const randomIndex = Math.floor(Math.random() * positions.length);
      const position = positions[randomIndex];
      
      // Remove this position and adjacent positions to avoid consecutive targets
      const indexToRemove = positions.indexOf(position);
      positions.splice(indexToRemove, 1);
      
      // Also remove position-1 and position+1 if they exist (to avoid consecutive targets)
      const prevIndex = positions.indexOf(position - 1);
      if (prevIndex !== -1) positions.splice(prevIndex, 1);
      
      const nextIndex = positions.indexOf(position + 1);
      if (nextIndex !== -1) positions.splice(nextIndex, 1);
      
      targetPositions.push(position);
    }
    
    // For extreme mode, ensure at least one target is in the last 7 positions
    if (isExtremeMode && targetPositions.length > 0) {
      const hasTargetInLastSeven = targetPositions.some(pos => pos >= sequenceLength - 7);
      
      if (!hasTargetInLastSeven && targetPositions.length > 0) {
        // Move one target to the last 7 positions
        const randomLastPosition = sequenceLength - Math.floor(Math.random() * 7) - 1;
        targetPositions[targetPositions.length - 1] = randomLastPosition;
      }
    }
    
    // Fill the sequence with non-targets initially
    for (let i = 0; i < sequenceLength - 1; i++) {
      const randomNonTarget = nonTargetNotes[Math.floor(Math.random() * nonTargetNotes.length)];
      this.noteSequence.push(randomNonTarget);
    }
    
    // Replace with target notes at the selected positions
    for (const position of targetPositions) {
      const randomTarget = targetNotes[Math.floor(Math.random() * targetNotes.length)];
      this.noteSequence[position] = randomTarget;
    }
  }

  // Calculate and return accuracy percentage
  getAccuracyPercentage(): number {
    return this.totalHits > 0 ? Math.round((this.correctHits / this.totalHits) * 100) : 0;
  }

  // Calculate and return average reaction time
  getAverageReactionTime(): number {
    return this.reactionTimes.length > 0 ? 
      Math.round(this.reactionTimes.reduce((a, b) => a + b, 0) / this.reactionTimes.length) : 0;
  }

  // Get display note for the target note
  getDisplayNote(): string {
    if (!this.targetNote) {
      return 'Press Start to Begin';
    }
    
    const [instrument, noteOctave] = this.targetNote.split('_');
    const note = noteOctave.slice(0, -1);
    
    // Replace "Sharp" with "#" in the note name
    return note.replace('Sharp', '#');
  }

  // Play next note in the sequence
  playNextNote(): void {
    // Determine sequence length based on mode
    const sequenceLength = this.currentMode === 'extreme' ? 32 : 16;

    // Check if we've reached the end of the sequence or if playback has been canceled
    if (this.currentNoteIndex >= this.noteSequence.length || !this.isSequencePlaying) {
      this.endSequence();
      return;
    }

    // Get the next note to play
    const noteToPlay = this.noteSequence[this.currentNoteIndex];
    const positionNumber = this.currentNoteIndex + 1;

    // Extract the base note (without instrument or octave) from the target
    const [targetInstrument, targetNoteOctave] = this.targetNote.split('_');
    const targetNoteBase = targetNoteOctave.slice(0, -1); // Remove the octave number

    // Determine if the note to play is a target note
    const [playInstrument, playNoteOctave] = noteToPlay.split('_');
    const playNoteBase = playNoteOctave.slice(0, -1); // Remove the octave number
    const isTargetNote = playNoteBase === targetNoteBase;

    console.log(`Playing note ${positionNumber}/${sequenceLength}: ${noteToPlay} ${isTargetNote ? '(TARGET!)' : ''}`);

    // Play the audio
    const audio = this.getAudioFromKey(noteToPlay);
    if (audio) {
      audio.currentTime = 0;
      audio.play();
    } else {
      console.error(`Failed to play audio for note: ${noteToPlay}`);
    }

    // Record the start time for reaction time calculation
    const noteStartTime = Date.now();

    // Set up event listener for user responses
    const responseHandler = (e: KeyboardEvent) => {
      // Accept both Space and Backspace keys
      if (e.code === 'Space' || e.code === 'Backspace') {
        // Prevent default browser behavior
        e.preventDefault();

        const reactionTime = Date.now() - noteStartTime;
        console.log(`Response detected! RT: ${reactionTime}ms, Target: ${isTargetNote}`);

        if (reactionTime <= 1750) {
          this.totalHits++;
          if (isTargetNote) {
            this.correctHits++;
            this.reactionTimes.push(reactionTime);
            // Show feedback (would be implemented in a real app)
            console.log('Correct hit!');
          } else {
            // Show negative feedback
            console.log('Incorrect hit!');
          }
        }
      }
    };

    // Add the event listener
    document.addEventListener('keydown', responseHandler);

    // Stop the audio after 1500ms
    this.audioStopTimeout = setTimeout(() => {
      if (audio) {
        audio.pause();
        audio.currentTime = 0;
      }
    }, 1500);

    // Determine the delay before the next note
    const nextDelay = this.isNoDelayMode ? 0 : 500;
    console.log(`Next note delay: ${nextDelay}ms`);

    // Schedule the next note
    this.nextNoteTimeout = setTimeout(() => {
      // Remove the event listener
      document.removeEventListener('keydown', responseHandler);
      this.currentNoteIndex++;

      // Schedule the next note with proper parameter passing
      this.playNextNoteTimeout = setTimeout(() => {
        this.playNextNote();
      }, nextDelay);
    }, 1500);
  }

  // End the sequence
  endSequence(): void {
    this.isSequencePlaying = false;
    console.log(`Trial ${this.currentTrial} complete. Moving to next trial in 1500ms...`);

    // Schedule the next trial
    this.nextTrialTimeout = setTimeout(() => {
      this.nextTrial();
    }, 1500);
  }

  // Handle user response during trial
  handleResponse(): void {
    if (!this.isSequencePlaying) {
      return;
    }

    // Simulate a spacebar press
    const event = new KeyboardEvent('keydown', { code: 'Space' });
    document.dispatchEvent(event);
  }

  // End training
  endTraining(): void {
    this.isSequencePlaying = false;
    // Show results and reset UI
  }

  // Back to mode selection
  backToModeSelection(): void {
    this.showGameScreen = false;
    this.showModeSelection = true;
  }

  // Cancel trial
  cancelTrial(): void {
    // Stop the sequence playback
    this.isSequencePlaying = false;
    
    // Stop any currently playing audio
    if (this.audioFiles) {
      // Iterate through all instruments, octaves, and notes to pause any playing audio
      for (const instrument in this.audioFiles) {
        for (const octave in this.audioFiles[instrument]) {
          for (const note in this.audioFiles[instrument][octave]) {
            const audioObj = this.audioFiles[instrument][octave][note].audio;
            if (audioObj) {
              audioObj.pause();
              audioObj.currentTime = 0;
            }
          }
        }
      }
      console.log('All audio playback stopped');
    }
    
    // Clear all scheduled timeouts
    if (this.sequenceStartTimeout) clearTimeout(this.sequenceStartTimeout);
    if (this.notePlayTimeout) clearTimeout(this.notePlayTimeout);
    if (this.audioStopTimeout) clearTimeout(this.audioStopTimeout);
    if (this.nextNoteTimeout) clearTimeout(this.nextNoteTimeout);
    if (this.playNextNoteTimeout) clearTimeout(this.playNextNoteTimeout);
    if (this.nextTrialTimeout) clearTimeout(this.nextTrialTimeout);
    
    // Reset game state for the next trial
    this.currentTrial = 0;
    this.correctHits = 0;
    this.totalHits = 0;
    this.reactionTimes = [];
    this.currentNoteIndex = 0;
    this.noteSequence = [];
    this.targetPositions = [];
    
    console.log('Trial cancelled and game reset');
  }
}