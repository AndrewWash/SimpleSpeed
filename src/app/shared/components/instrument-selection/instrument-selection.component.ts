import { Component, OnInit, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AudioLoaderService } from '../../services/audio-loader.service';

// Constants
const INSTRUMENTS = ['piano', 'guitar', 'sax'];
const BASE_NOTES = ['C', 'D', 'E', 'F', 'G', 'A', 'B'];
const BASE_SHARP_NOTES = ['CSharp', 'DSharp', 'FSharp', 'GSharp', 'ASharp'];
const ALL_BASE_NOTES = [...BASE_NOTES, ...BASE_SHARP_NOTES];

@Component({
  selector: 'app-instrument-selection',
  templateUrl: './instrument-selection.component.html',
  styleUrls: ['./instrument-selection.component.css'],
  standalone: true,
  imports: [CommonModule, FormsModule]
})
export class InstrumentSelectionComponent implements OnInit {
  @Output() instrumentSelected = new EventEmitter<string[]>();
  @Output() octaveSelected = new EventEmitter<string[]>();

  // Public properties
  instruments = INSTRUMENTS;
  selectedInstruments: string[] = ['piano']; // Default to piano
  instrumentStatus: { [key: string]: { naturals: number, sharps: number, total: number } } = {};
  audioFiles: any = {}; // This would be populated from a service in a real implementation

  // Octave-related properties
  octaves: string[] = ['2', '3', '4', '5'];
  selectedOctaves: string[] = ['4']; // Default to octave 4

  constructor(private readonly audioLoaderService: AudioLoaderService) { }

  ngOnInit(): void {
    this.initializeInstrumentStatus();
		this.audioLoaderService.loadAudioFiles().then(files => {
			this.audioFiles = files;
			this.updateInstrumentStatus(this.audioFiles);
		});
  }

  // Initialize instrument status
  initializeInstrumentStatus(): void {
    this.instruments.forEach(instrument => {
      this.instrumentStatus[instrument] = { naturals: 0, sharps: 0, total: 0 };
    });
  }

  // Update instrument status based on loaded files
  updateInstrumentStatus(audioFiles: any): void {
    this.instruments.forEach(instrument => {
      for (const octave in audioFiles[instrument]) {
        for (const note in audioFiles[instrument][octave]) {
          if (audioFiles[instrument][octave][note].audio) {
            // Track instrument status
            if (BASE_NOTES.includes(note.replace(/\d+$/, ''))) {
              this.instrumentStatus[instrument].naturals++;
            } else {
              this.instrumentStatus[instrument].sharps++;
            }
            this.instrumentStatus[instrument].total++;
          }
        }
      }
    });

    // Check which instruments are fully loaded
    const fullyLoadedInstruments = this.instruments.filter(instrument =>
      this.instrumentStatus[instrument].naturals >= 7 && this.instrumentStatus[instrument].sharps >= 5
    );

    console.log('Loading complete. Total loaded:', Object.values(this.instrumentStatus).reduce((sum: number, status) => sum + status.total, 0));
    console.log('Instruments with complete octaves:', fullyLoadedInstruments);

    if (fullyLoadedInstruments.length > 0) {
      // Hide loading status
      const loadingStatus = document.getElementById('loadingStatus');
      if (loadingStatus) {
        loadingStatus.style.display = 'none';
      }

      // Show instrument selector
      const instrumentSelector = document.getElementById('instrumentSelector');
      if (instrumentSelector) {
        instrumentSelector.classList.add('show');
      }

      // Show octave selector
      const octaveSelector = document.getElementById('octaveSelector');
      if (octaveSelector) {
        octaveSelector.classList.add('show');
      }

      // Update octave availability
      this.updateOctaveAvailability();
    }
  }

  // Handle instrument selection
  onInstrumentChange(instrument: string, event: Event): void {
    if ((event.target as HTMLInputElement).checked) {
      // Add instrument to the selected list if not already there
      if (!this.selectedInstruments.includes(instrument)) {
        this.selectedInstruments.push(instrument);
      }
    } else {
      // Remove instrument from the selected list
      this.selectedInstruments = this.selectedInstruments.filter(inst => inst !== instrument);

      // Ensure at least one instrument is selected
      if (this.selectedInstruments.length === 0) {
        // Find the first available instrument
        const availableInstrument = this.instruments.find(inst => {
          const status = this.instrumentStatus[inst];
          return status.naturals >= 7 && status.sharps >= 5;
        });

        if (availableInstrument) {
          this.selectedInstruments.push(availableInstrument);
        }
      }
    }

    // Emit the selected instruments
    this.instrumentSelected.emit(this.selectedInstruments);

    // Update octave availability
    this.updateOctaveAvailability();
  }

  // Handle octave selection
  onOctaveChange(octave: string, event: Event): void {
    if ((event.target as HTMLInputElement).checked) {
      if (!this.selectedOctaves.includes(octave)) {
        this.selectedOctaves.push(octave);
      }
    } else {
      this.selectedOctaves = this.selectedOctaves.filter(oct => oct !== octave);

      // Ensure at least one octave is selected
      if (this.selectedOctaves.length === 0) {
        this.selectedOctaves.push('4'); // Default to octave 4
      }
    }

    // Emit the selected octaves
    this.octaveSelected.emit(this.selectedOctaves);
  }

  // Check if instrument is available
  isInstrumentAvailable(instrument: string): boolean {
    const status = this.instrumentStatus[instrument];
    return status && status.naturals >= 7 && status.sharps >= 5;
  }

  // Update octave availability
  updateOctaveAvailability(): void {
    // This would check if the octave is complete for any of the selected instruments
    // For now, we'll just assume all octaves are available
  }

  // Get selected instruments
  getSelectedInstruments(): string[] {
    return this.selectedInstruments;
  }

  // Get selected octaves
  getSelectedOctaves(): string[] {
    return this.selectedOctaves;
  }
}
