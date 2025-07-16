// Main Application Module for Simple Note Player
// Coordinates between selection and player modules

import { audioFiles } from './audioFileConstants.js';
import { loadAudioFiles } from './audioLoader.js';
import * as InstrumentSelection from './instrumentSelection.js';
import * as GrandStaff from './grandStaff.js';
import * as NotePlayer from './notePlayer.js';

// Screen elements
const modeSelectionScreen = document.getElementById('modeSelectionScreen');
const playerScreen = document.getElementById('playerScreen');
const loadingStatus = document.getElementById('loadingStatus');
const instrumentSelector = document.getElementById('instrumentSelector');
const octaveSelector = document.getElementById('octaveSelector');
const startBtn = document.getElementById('startBtn');
const backToModesBtn = document.getElementById('backToModes');
const quickInstrumentSelector = document.getElementById('quickInstrumentSelector');
const grandStaffElement = document.getElementById('grandStaff');
const showNoteNamesCheckbox = document.getElementById('showNoteNames');
const lastPlayedNoteElement = document.getElementById('lastPlayedNote');
const modeBadge = document.getElementById('modeBadge');

// State variables
let currentInstrument = 'piano';

// Auto-load files on page load
window.addEventListener('load', initializeAudio);

// Initialize audio and track loading status
async function initializeAudio() {
    console.log('Starting automatic file loading for all instruments and octaves...');

    // Initialize instrument status
    InstrumentSelection.initializeInstrumentStatus();

    try {
        // Load all audio files
        await loadAudioFiles();

        // Update instrument status based on loaded files
        InstrumentSelection.updateInstrumentStatus(audioFiles);

        // Update loading status
        InstrumentSelection.updateLoadingStatus(loadingStatus, instrumentSelector);
    } catch (error) {
        console.error('Error loading audio files:', error);
        loadingStatus.className = 'loading-status error';
        loadingStatus.innerHTML = '❌ Error loading audio files. Please check your connection.';
    }
}

// Event listeners for UI elements
startBtn.addEventListener('click', startNotePlayer);
backToModesBtn.addEventListener('click', switchToModeSelection);
showNoteNamesCheckbox.addEventListener('change', toggleNoteNames);

// Add event listeners for octave and instrument checkboxes
document.addEventListener('change', function(e) {
    if (e.target.classList.contains('octave-checkbox')) {
        InstrumentSelection.updateMultiOctaveLabel();
    } else if (e.target.classList.contains('instrument-checkbox')) {
        const instrument = e.target.value;
        const isChecked = e.target.checked;
        InstrumentSelection.handleInstrumentSelection(instrument, isChecked);
    }
});

// Add event listeners for quick instrument buttons
document.querySelectorAll('.instrument-btn').forEach(button => {
    button.addEventListener('click', function() {
        const instrument = this.getAttribute('data-instrument');
        changeInstrument(instrument);
    });
});

// Start note player
function startNotePlayer() {
    // Get settings from UI
    const selectedInstruments = InstrumentSelection.getSelectedInstruments();
    const selectedOctaves = InstrumentSelection.getSelectedOctaves();
    
    if (selectedInstruments.length === 0 || selectedOctaves.length === 0) {
        alert('Please select at least one instrument and octave.');
        return;
    }
    
    // Set current instrument to the first selected instrument
    currentInstrument = selectedInstruments[0];
    
    // Initialize the grand staff
    GrandStaff.initialize(grandStaffElement, showNoteNamesCheckbox.checked);
    
    // Initialize the note player
    NotePlayer.initialize(currentInstrument, selectedOctaves, updateLastPlayedNote);
    
    // Set up the grand staff click handler
    GrandStaff.setNoteClickHandler(handleNoteClick);
    
    // Update the active instrument button
    updateActiveInstrumentButton();
    
    // Switch to player screen
    switchToPlayerScreen();
}

// Switch to player screen
function switchToPlayerScreen() {
    modeSelectionScreen.style.display = 'none';
    playerScreen.style.display = 'block';
    playerScreen.classList.add('active');
    
    // Update UI elements
    modeBadge.textContent = currentInstrument.toUpperCase();
}

// Switch to mode selection
function switchToModeSelection() {
    modeSelectionScreen.style.display = 'block';
    playerScreen.style.display = 'none';
    playerScreen.classList.remove('active');
    
    // Stop any playing audio
    NotePlayer.stopAllAudio();
}

// Handle note click on the grand staff
function handleNoteClick(noteInfo) {
    if (!noteInfo) return;
    
    // Play the note
    const noteKey = `${currentInstrument}_${noteInfo.note}${noteInfo.octave}`;
    NotePlayer.playNote(noteKey);
}

// Change instrument
function changeInstrument(instrument) {
    // Check if the instrument is available
    if (!InstrumentSelection.isInstrumentAvailable(instrument)) {
        alert(`${instrument} is not available. Please select a different instrument.`);
        return;
    }
    
    // Update current instrument
    currentInstrument = instrument;
    
    // Update the active instrument button
    updateActiveInstrumentButton();
    
    // Update the mode badge
    modeBadge.textContent = currentInstrument.toUpperCase();
    
    console.log(`Changed instrument to: ${currentInstrument}`);
}

// Update active instrument button
function updateActiveInstrumentButton() {
    document.querySelectorAll('.instrument-btn').forEach(button => {
        const buttonInstrument = button.getAttribute('data-instrument');
        if (buttonInstrument === currentInstrument) {
            button.classList.add('active');
        } else {
            button.classList.remove('active');
        }
    });
}

// Toggle note names
function toggleNoteNames() {
    GrandStaff.toggleNoteNames(showNoteNamesCheckbox.checked);
}

// Update last played note display
function updateLastPlayedNote(noteKey) {
    if (!noteKey) {
        lastPlayedNoteElement.textContent = 'Click on the staff to play a note';
        return;
    }
    
    const [instrument, noteOctave] = noteKey.split('_');
    const octave = noteOctave.slice(-1);
    const note = noteOctave.slice(0, -1);
    
    // Format the note name
    const noteMap = {
        'CSharp': 'C#', 'DSharp': 'D#', 'FSharp': 'F#', 'GSharp': 'G#', 'ASharp': 'A#'
    };
    const displayNote = noteMap[note] || note;
    
    lastPlayedNoteElement.textContent = `${displayNote}${octave} (${instrument})`;
}