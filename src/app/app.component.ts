import { Component, ViewChild, OnInit } from '@angular/core';
import { GrandStaffComponent } from './shared/components/grand-staff/grand-staff.component';
import { AudioLoaderService } from './shared/services/audio-loader.service';

@Component({
    selector: 'app-root',
    templateUrl: './app.component.html',
    styleUrls: ['./app.component.css'],
    standalone: false
})
export class AppComponent implements OnInit {
  title = 'Simple Speed - Absolute Pitch Trainer';

  @ViewChild(GrandStaffComponent) grandStaffComponent!: GrandStaffComponent;

  // Game selection properties
  selectedGame: string | null = null;

  // Grand staff properties
  showNoteNames = false;
  clefType: 'treble' | 'bass' = 'treble'; // Default to treble clef
  selectedNote: any = null;
  audioFiles: any = null;

  // Properties for instrument selection
  selectedInstruments: string[] = ['piano'];
  selectedOctaves: string[] = ['4'];

	public isSharpMode: boolean = false;

  constructor(private audioLoaderService: AudioLoaderService) { }

  ngOnInit(): void {
    // Load audio files when the component initializes
    this.audioLoaderService.loadAudioFiles().then(files => {
      this.audioFiles = files;
      console.log('Audio files loaded successfully');
    });
  }

	toggleSharpMode(): void {
		this.isSharpMode = !this.isSharpMode;
	}

  // Game selection methods
  onGameSelected(gameId: string): void {
    console.log('Game selected:', gameId);
    this.selectedGame = gameId;
    // Here we would load the specific game component
  }

  backToGameSelection(): void {
    this.selectedGame = null;
  }

  // Toggle note names
  toggleNoteNames(): void {
    if (this.grandStaffComponent) {
      this.grandStaffComponent.toggleNoteNames(this.showNoteNames);
    }
  }

  // Reset the staff
  resetStaff(): void {
    if (this.grandStaffComponent) {
      this.grandStaffComponent.reset();
      this.selectedNote = null;
    }
  }

  // Handle note selection
  onNoteSelected(note: any): void {
    this.selectedNote = note;
    console.log('Selected note:', note);
  }

  // Handle note click
  onNoteClicked(note: any): void {
    console.log('Clicked note:', note);

    // Play the note sound if audio files are loaded
    if (this.audioFiles && note) {
      // Use the first selected instrument or default to piano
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

  // Handle instrument selection
  onInstrumentSelected(instruments: string[]): void {
    this.selectedInstruments = instruments;
    console.log('Selected instruments:', instruments);
  }

  // Handle octave selection
  onOctaveSelected(octaves: string[]): void {
    this.selectedOctaves = octaves;
    console.log('Selected octaves:', octaves);
  }
}
