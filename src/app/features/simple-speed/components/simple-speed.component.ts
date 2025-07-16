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

    // For sequential mode, sort the base notes in chromatic order
    if (!this.isRandomized) {
      // Define the chromatic order
      const chromaticOrder = ['C', 'CSharp', 'D', 'DSharp', 'E', 'F', 'FSharp', 'G', 'GSharp', 'A', 'ASharp', 'B'];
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

    // Repeat the sequence to match the expected total trials
    this.trialOrder = [];
    while (this.trialOrder.length < this.totalTrials) {
      this.trialOrder = [...this.trialOrder, ...baseTrialOrder];
    }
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
    setTimeout(() => {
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

      setTimeout(() => {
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
    // Implementation will be added in the trial execution component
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

  // Handle user response during trial
  handleResponse(): void {
    if (!this.isSequencePlaying) {
      return;
    }

    // This will be implemented with the trial execution functionality
    console.log('User response received');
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
    this.isSequencePlaying = false;
    // Stop all audio and reset for next trial
  }
}