// Note Selection Module
// Handles instrument selection, octave selection, and note selection

import { audioFiles } from './audioFileConstants.js';

// Constants
const instruments = ['piano', 'guitar', 'sax'];
const baseNotes = ['C', 'D', 'E', 'F', 'G', 'A', 'B'];
const baseSharpNotes = ['CSharp', 'DSharp', 'FSharp', 'GSharp', 'ASharp'];
const allBaseNotes = [...baseNotes, ...baseSharpNotes];

// State variables
let selectedInstruments = ['piano']; // Default to piano
let selectedNoteType = 'all'; // 'all', 'naturals', or 'sharps'
const instrumentStatus = {};

// Initialize instrument status
export function initializeInstrumentStatus() {
    instruments.forEach(instrument => {
        instrumentStatus[instrument] = { naturals: 0, sharps: 0, total: 0 };
    });
    return instrumentStatus;
}

// Update instrument status based on loaded files
export function updateInstrumentStatus(audioFiles) {
    instruments.forEach(instrument => {
        for (const octave in audioFiles[instrument]) {
            for (const note in audioFiles[instrument][octave]) {
                if (audioFiles[instrument][octave][note].audio) {
                    // Track instrument status
                    if (baseNotes.includes(note.replace(/\d+$/, ''))) {
                        instrumentStatus[instrument].naturals++;
                    } else {
                        instrumentStatus[instrument].sharps++;
                    }
                    instrumentStatus[instrument].total++;
                }
            }
        }
    });
    return instrumentStatus;
}

// Update loading status in UI
export function updateLoadingStatus(loadingStatus, instrumentSelector) {
    const totalLoaded = Object.values(instrumentStatus).reduce((sum, status) => sum + status.total, 0);

    // Check which instruments are fully loaded
    const fullyLoadedInstruments = instruments.filter(instrument =>
        instrumentStatus[instrument].naturals >= 7 && instrumentStatus[instrument].sharps >= 5
    );

    console.log('Loading complete. Total loaded:', totalLoaded);
    console.log('Instruments with complete octaves:', fullyLoadedInstruments);

    if (fullyLoadedInstruments.length > 0) {
        // Hide loading status when files are loaded successfully
        loadingStatus.style.display = 'none';

        instrumentSelector.classList.add('show');
        setupInstrumentButtons();

        // Auto-select first available instrument if none selected
        if (selectedInstruments.length === 0 || !selectedInstruments.some(inst => fullyLoadedInstruments.includes(inst))) {
            selectInstrument(fullyLoadedInstruments[0]);
        }

        // Show octave selector by default since we have at least one instrument selected
        const octaveSelector = document.getElementById('octaveSelector');
        octaveSelector.classList.add('show');
        updateOctaveAvailability();

        // Show note selector
        const noteSelector = document.getElementById('noteSelector');
        noteSelector.classList.add('show');
    } else if (totalLoaded > 0) {
        loadingStatus.className = 'loading-status error';
        loadingStatus.innerHTML = `⚠️ Partial loading: ${totalLoaded} files. No complete octaves available.`;
    } else {
        loadingStatus.className = 'loading-status error';
        loadingStatus.innerHTML = '❌ No audio files found. Please check file structure.';
    }
}

// Setup instrument checkboxes
export function setupInstrumentButtons() {
    instruments.forEach(instrument => {
        const checkbox = document.querySelector(`.instrument-checkbox[value="${instrument}"]`);
        const label = checkbox.parentElement;
        const status = instrumentStatus[instrument];

        if (status.naturals >= 7 && status.sharps >= 5) {
            label.classList.remove('unavailable');
            checkbox.disabled = false;
            checkbox.addEventListener('change', () => handleInstrumentSelection(instrument, checkbox.checked));
        } else {
            label.classList.add('unavailable');
            checkbox.disabled = true;
            label.title = `Missing files: ${7 - status.naturals} naturals, ${5 - status.sharps} sharps`;
        }
    });

    // Initialize with the default selection
    updateMultiInstrumentLabel();
}

// Handle instrument selection
export function handleInstrumentSelection(instrument, isChecked) {
    if (isChecked) {
        // Add instrument to the selected list if not already there
        if (!selectedInstruments.includes(instrument)) {
            selectedInstruments.push(instrument);
        }
    } else {
        // Remove instrument from the selected list
        selectedInstruments = selectedInstruments.filter(inst => inst !== instrument);

        // Ensure at least one instrument is selected
        if (selectedInstruments.length === 0) {
            // Find the first available instrument
            const availableInstrument = instruments.find(inst => {
                const status = instrumentStatus[inst];
                return status.naturals >= 7 && status.sharps >= 5;
            });

            if (availableInstrument) {
                selectedInstruments.push(availableInstrument);
                const checkbox = document.querySelector(`.instrument-checkbox[value="${availableInstrument}"]`);
                if (checkbox) checkbox.checked = true;
            }
        }
    }

    // Update the multi-instrument label
    updateMultiInstrumentLabel();

    // Update octave availability
    updateOctaveAvailability();

    console.log(`Selected instruments: ${selectedInstruments.join(', ')}`);

    return selectedInstruments;
}

// Update multi-instrument label
export function updateMultiInstrumentLabel() {
    const multiInstrumentLabel = document.getElementById("multiInstrumentLabel");

    if (selectedInstruments.length > 1) {
        multiInstrumentLabel.textContent = "Multi-Instrument Mode Enabled";
    } else {
        multiInstrumentLabel.textContent = "";
    }
}

// Legacy function for backward compatibility
export function selectInstrument(instrument) {
    // Clear all current selections
    selectedInstruments = [];

    // Add the single instrument
    selectedInstruments.push(instrument);

    // Update checkbox states
    instruments.forEach(inst => {
        const checkbox = document.querySelector(`.instrument-checkbox[value="${inst}"]`);
        if (checkbox) checkbox.checked = inst === instrument;
    });

    // Update the multi-instrument label
    updateMultiInstrumentLabel();

    // Update octave availability
    updateOctaveAvailability();

    console.log(`Selected instrument (legacy): ${instrument}`);

    return selectedInstruments[0];
}

// Update octave availability
export function updateOctaveAvailability() {
    const checkboxes = document.querySelectorAll('.octave-checkbox');

    checkboxes.forEach(checkbox => {
        const octave = checkbox.value;

        // Check if the octave is complete for any of the selected instruments
        let isCompleteForAnyInstrument = false;

        for (const instrument of selectedInstruments) {
            // Check if notes exist in the audioFiles structure with audio property
            const octaveNaturals = baseNotes.filter(note => {
                return audioFiles[instrument] && 
                       audioFiles[instrument][octave] && 
                       audioFiles[instrument][octave][note + octave] && 
                       audioFiles[instrument][octave][note + octave].audio;
            }).length;

            const octaveSharps = baseSharpNotes.filter(note => {
                return audioFiles[instrument] && 
                       audioFiles[instrument][octave] && 
                       audioFiles[instrument][octave][note + octave] && 
                       audioFiles[instrument][octave][note + octave].audio;
            }).length;

            const isComplete = octaveNaturals === 7 && octaveSharps === 5;

            if (isComplete) {
                isCompleteForAnyInstrument = true;
                console.log(`${instrument} octave ${octave}: ${octaveNaturals} naturals, ${octaveSharps} sharps, complete: ${isComplete}`);
                break; // No need to check other instruments if one is complete
            }
        }

        checkbox.disabled = !isCompleteForAnyInstrument;
        checkbox.parentElement.style.opacity = isCompleteForAnyInstrument ? '1' : '0.5';

        if (!isCompleteForAnyInstrument && checkbox.checked) {
            checkbox.checked = false;
        }
    });

    updateMultiOctaveLabel();
}

// Get selected octaves
export function getSelectedOctaves() {
    return Array.from(document.querySelectorAll('.octave-checkbox:checked')).map(cb => cb.value);
}

// Get selected instruments
export function getSelectedInstruments() {
    return selectedInstruments;
}

// Handle note selection
export function handleNoteSelection(checkbox) {
    const value = checkbox.value;
    
    // Uncheck other note checkboxes
    document.querySelectorAll('.note-checkbox').forEach(cb => {
        if (cb !== checkbox) {
            cb.checked = false;
        }
    });
    
    // Update selected note type
    selectedNoteType = value;
    
    console.log(`Selected note type: ${selectedNoteType}`);
}

// Get selected notes
export function getSelectedNotes() {
    if (selectedNoteType === 'all') {
        return allBaseNotes;
    } else if (selectedNoteType === 'naturals') {
        return baseNotes;
    } else if (selectedNoteType === 'sharps') {
        return baseSharpNotes;
    }
    return allBaseNotes; // Default to all
}

// Update multi-octave label
export function updateMultiOctaveLabel() {
    const selectedOctaves = getSelectedOctaves();
    const multiOctaveLabel = document.getElementById("multiOctaveLabel");

    if (selectedOctaves.length > 1) {
        multiOctaveLabel.textContent = "Multi-Octave Mode Enabled";
    } else {
        multiOctaveLabel.textContent = "";
    }
}

// Export constants
export { instruments, baseNotes, baseSharpNotes, allBaseNotes };