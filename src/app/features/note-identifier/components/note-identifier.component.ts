import { Component, OnInit, ViewChild, ElementRef, HostListener } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AudioLoaderService } from '../../../shared/services/audio-loader.service';
import { InstrumentSelectionComponent } from '../../../shared/components/instrument-selection/instrument-selection.component';
import { DoubleGrandStaffComponent } from '../../../shared/components/double-grand-staff/double-grand-staff.component';
import { GrandStaffContextService } from '../../../shared/components/grand-staff/grand-staff-context.service';

@Component({
  selector: 'app-note-identifier',
  templateUrl: './note-identifier.component.html',
  styleUrls: ['./note-identifier.component.css'],
  standalone: true,
  imports: [CommonModule, FormsModule, InstrumentSelectionComponent, DoubleGrandStaffComponent]
})
export class NoteIdentifierComponent implements OnInit {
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

  // Selection state
  selectedInstruments: string[] = ['piano'];
  selectedOctaves: string[] = ['4'];
  selectedNotes: string[] = ['C', 'D']; // Default to only C and D
  totalRounds = 20;
  endlessMode = false;
  activeNotes: string[] = [];
  
  // Game state
  currentRound = 0;
  correctAnswers = 0;
  currentNote: any = null;
  userGuess: any = null;
  isGuessSubmitted = false;
  isCorrectGuess = false;
  isSharpMode = false;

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
    }).catch(error => {
      this.loadingStatus = 'error';
      console.error('Error loading audio files:', error);
    });

    // Initialize with all notes selected
    this.updateActiveNotes();
  }

  // Handle instrument selection from shared component
  onInstrumentSelected(instruments: string[]): void {
    this.selectedInstruments = instruments;
    this.updateActiveNotes();
  }

  // Handle octave selection from shared component
  onOctaveSelected(octaves: string[]): void {
    this.selectedOctaves = octaves;
    this.updateActiveNotes();
  }

  // Toggle note selection
  toggleNote(note: string): void {
    const index = this.selectedNotes.indexOf(note);
    if (index > -1) {
      // Only remove if there will still be at least one note selected
      if (this.selectedNotes.length > 1) {
        this.selectedNotes.splice(index, 1);
      }
    } else {
      this.selectedNotes.push(note);
    }
    this.updateActiveNotes();
  }

  // Check if a note is selected
  isNoteSelected(note: string): boolean {
    return this.selectedNotes.includes(note);
  }

  // Toggle endless mode
  toggleEndlessMode(): void {
    this.endlessMode = !this.endlessMode;
  }

  // Toggle sharp mode
  toggleSharpMode(): void {
    this.isSharpMode = !this.isSharpMode;
  }

  // Update active notes based on selected instruments, octaves, and notes
  updateActiveNotes(): void {
    const activeNotes: string[] = [];

    this.selectedInstruments.forEach(instrument => {
      this.selectedNotes.forEach(note => {
        this.selectedOctaves.forEach(octave => {
          // Check if the note exists in the audioFiles structure with audio property
          if (this.audioFiles && 
              this.audioFiles[instrument] && 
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

    this.activeNotes = activeNotes;
    console.log("Active Notes:", this.activeNotes);
  }

  // Start the game
  startGame(): void {
    // Ensure active notes are updated with the selected octaves before starting the game
    this.updateActiveNotes();
    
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
    this.userGuess = null;
    this.isCorrectGuess = false;
    this.grandStaffContextService.clearNote();
    
    // Redraw the staff to clear any feedback or correct note display
    if (this.doubleGrandStaff) {
      this.doubleGrandStaff.reset();
    }

    // Select a random note from active notes
    if (this.activeNotes.length > 0) {
      const randomIndex = Math.floor(Math.random() * this.activeNotes.length);
      const randomNoteKey = this.activeNotes[randomIndex];
      
      // Parse the note key to get instrument, note, and octave
      const [instrument, noteOctave] = randomNoteKey.split('_');
      const note = noteOctave.replace(/\d+$/, ''); // Remove the octave number
      const octave = noteOctave.slice(-1); // Get the last character (octave number)
      
      this.currentNote = {
        instrument,
        note,
        octave,
        displayName: this.noteDisplayNames[note] + octave
      };
      
      // Play the note
      this.playCurrentNote();
    }
  }

  // Play the current note
  playCurrentNote(): void {
    if (this.currentNote && this.audioFiles) {
      const { instrument, note, octave } = this.currentNote;
      const noteWithOctave = note + octave;
      
      try {
        // Check if the audio file exists for this note
        if (this.audioFiles[instrument] && 
            this.audioFiles[instrument][octave] && 
            this.audioFiles[instrument][octave][noteWithOctave] && 
            this.audioFiles[instrument][octave][noteWithOctave].audio) {
          
          // Play the audio
          const audio = this.audioFiles[instrument][octave][noteWithOctave].audio;
          audio.currentTime = 0; // Reset to start
          audio.play();
        } else {
          console.warn(`Audio not found for note: ${noteWithOctave}`);
        }
      } catch (error) {
        console.error('Error playing audio:', error);
      }
    }
  }

  // Handle note selection from grand staff
  onNoteSelected(note: any): void {
    if (!this.isGuessSubmitted) {
      this.userGuess = note;
    }
  }
  
  // Handle note clicks from grand staff
  onNoteClicked(note: any): void {
    // Only play sound if the guess has been submitted or we're in the result phase
    // This prevents cheating during the guessing phase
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
    if (!this.userGuess) {
      alert('Please select a note on the staff first.');
      return;
    }

    this.isGuessSubmitted = true;
    
    // Check if the guess is correct
    const correctNote = this.currentNote.note;
    const correctOctave = this.currentNote.octave;
    const userNote = this.userGuess.note + (this.userGuess.isSharp ? 'Sharp' : '');
    const userOctave = this.userGuess.octave.toString();
    
    this.isCorrectGuess = (userNote === correctNote && userOctave === correctOctave);
    
    if (this.isCorrectGuess) {
      this.correctAnswers++;
    }

    if (!this.isCorrectGuess) {
      // Show the correct note on the staff
      this.doubleGrandStaff.showCorrectNote({
        note: correctNote,
        octave: correctOctave,
        isSharp: correctNote.includes('Sharp')
      });
    }
    
    // Play the correct note sound after submission
    this.playCurrentNote();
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
  
  // Check if notes are being shown
  areNotesShown(): boolean {
    return this.doubleGrandStaff && this.doubleGrandStaff.showNoteNames;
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