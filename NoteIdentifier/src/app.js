// Main Application Module for Note Identifier
// Coordinates between selection and execution modules

import { audioFiles } from './audioFileConstants.js';
import { loadAudioFiles } from './audioLoader.js';
import * as NoteSelection from './noteSelection.js';
import * as NoteIdentification from './noteIdentification.js';
import * as GrandStaff from './grandStaff.js';

// Screen elements
const modeSelectionScreen = document.getElementById('modeSelectionScreen');
const gameScreen = document.getElementById('gameScreen');
const loadingStatus = document.getElementById('loadingStatus');
const instrumentSelector = document.getElementById('instrumentSelector');
const octaveSelector = document.getElementById('octaveSelector');
const noteSelector = document.getElementById('noteSelector');
const roundSettings = document.getElementById('roundSettings');
const startBtn = document.getElementById('startBtn');
const backToModesBtn = document.getElementById('backToModes');
const replayNoteBtn = document.getElementById('replayNote');
const submitBtn = document.getElementById('submitBtn');
const nextBtn = document.getElementById('nextBtn');
const grandStaffElement = document.getElementById('grandStaff');
const showNoteNamesCheckbox = document.getElementById('showNoteNames');

// State variables
let currentRound = 0;
let totalRounds = 20;
let correctAnswers = 0;
let currentNote = '';
let endlessMode = false;

// Auto-load files on page load
window.addEventListener('load', initializeAudio);

// Initialize audio and track loading status
async function initializeAudio() {
    console.log('Starting automatic file loading for all instruments and octaves...');

    // Initialize instrument status
    NoteSelection.initializeInstrumentStatus();

    try {
        // Load all audio files
        await loadAudioFiles();

        // Update instrument status based on loaded files
        NoteSelection.updateInstrumentStatus(audioFiles);

        // Update loading status
        NoteSelection.updateLoadingStatus(loadingStatus, instrumentSelector);
    } catch (error) {
        console.error('Error loading audio files:', error);
        loadingStatus.className = 'loading-status error';
        loadingStatus.innerHTML = '❌ Error loading audio files. Please check your connection.';
    }
}

// Event listeners for UI elements
startBtn.addEventListener('click', startTraining);
backToModesBtn.addEventListener('click', switchToModeSelection);
replayNoteBtn.addEventListener('click', replayCurrentNote);
submitBtn.addEventListener('click', submitAnswer);
nextBtn.addEventListener('click', nextRound);
showNoteNamesCheckbox.addEventListener('change', toggleNoteNames);

// Add event listeners for octave and instrument checkboxes
document.addEventListener('change', function(e) {
    if (e.target.classList.contains('octave-checkbox')) {
        NoteSelection.updateMultiOctaveLabel();
    } else if (e.target.classList.contains('instrument-checkbox')) {
        const instrument = e.target.value;
        const isChecked = e.target.checked;
        NoteSelection.handleInstrumentSelection(instrument, isChecked);
    } else if (e.target.classList.contains('note-checkbox')) {
        NoteSelection.handleNoteSelection(e.target);
    } else if (e.target.id === 'endlessMode') {
        endlessMode = e.target.checked;
        const roundCountInput = document.getElementById('roundCount');
        roundCountInput.disabled = endlessMode;
    }
});

// Start training
function startTraining() {
    // Get settings from UI
    const selectedInstruments = NoteSelection.getSelectedInstruments();
    const selectedOctaves = NoteSelection.getSelectedOctaves();
    const selectedNotes = NoteSelection.getSelectedNotes();
    
    if (selectedInstruments.length === 0 || selectedOctaves.length === 0 || selectedNotes.length === 0) {
        alert('Please select at least one instrument, octave, and note type.');
        return;
    }
    
    // Get round count from input
    const roundCountInput = document.getElementById('roundCount');
    totalRounds = endlessMode ? Infinity : parseInt(roundCountInput.value, 10);
    
    // Reset state
    currentRound = 0;
    correctAnswers = 0;
    
    // Initialize the grand staff
    GrandStaff.initialize(grandStaffElement, showNoteNamesCheckbox.checked);
    
    // Switch to game screen
    switchToGameScreen();
    
    // Start the first round
    nextRound();
}

// Switch to game screen
function switchToGameScreen() {
    modeSelectionScreen.style.display = 'none';
    gameScreen.style.display = 'block';
    gameScreen.classList.add('active');
    
    // Update UI elements
    updateStats();
    
    const modeBadge = document.getElementById('modeBadge');
    const selectedInstruments = NoteSelection.getSelectedInstruments();
    const instrumentText = selectedInstruments.length > 1 
        ? 'MULTI-INSTRUMENT' 
        : selectedInstruments[0].toUpperCase();
    
    modeBadge.textContent = `${instrumentText}`;
}

// Switch to mode selection
function switchToModeSelection() {
    modeSelectionScreen.style.display = 'block';
    gameScreen.style.display = 'none';
    gameScreen.classList.remove('active');
    
    // Stop any playing audio
    NoteIdentification.stopAllAudio();
}

// Update stats
function updateStats() {
    document.getElementById('roundCount').textContent = currentRound;
    document.getElementById('correctCount').textContent = correctAnswers;
    
    const accuracy = currentRound > 0 ? Math.round((correctAnswers / currentRound) * 100) : 0;
    document.getElementById('accuracy').textContent = accuracy + '%';
}

// Next round
function nextRound() {
    if (currentRound >= totalRounds && !endlessMode) {
        endTraining();
        return;
    }
    
    currentRound++;
    updateStats();
    
    // Reset the grand staff for the new round
    GrandStaff.reset();
    
    // Get a random note to identify
    currentNote = NoteIdentification.getRandomNote(
        NoteSelection.getSelectedInstruments(),
        NoteSelection.getSelectedOctaves(),
        NoteSelection.getSelectedNotes()
    );
    
    // Play the note
    NoteIdentification.playNote(currentNote);
    
    // Show submit button, hide next button
    submitBtn.style.display = 'block';
    nextBtn.style.display = 'none';
}

// Replay current note
function replayCurrentNote() {
    if (currentNote) {
        NoteIdentification.playNote(currentNote);
    }
}

// Submit answer
function submitAnswer() {
    // Get the selected note from the grand staff
    const selectedNote = GrandStaff.getSelectedNote();
    
    if (!selectedNote) {
        alert('Please select a note on the grand staff.');
        return;
    }
    
    // Check if the answer is correct
    const isCorrect = NoteIdentification.checkAnswer(currentNote, selectedNote);
    
    if (isCorrect) {
        correctAnswers++;
        GrandStaff.showFeedback(true);
    } else {
        GrandStaff.showFeedback(false, NoteIdentification.getNoteInfo(currentNote));
    }
    
    updateStats();
    
    // Show the correct note on the grand staff
    GrandStaff.showCorrectNote(NoteIdentification.getNoteInfo(currentNote));
    
    // Hide submit button, show next button
    submitBtn.style.display = 'none';
    nextBtn.style.display = 'block';
}

// Toggle note names
function toggleNoteNames() {
    GrandStaff.toggleNoteNames(showNoteNamesCheckbox.checked);
}

// End training
function endTraining() {
    alert(`Training complete! You got ${correctAnswers} out of ${currentRound} correct (${Math.round((correctAnswers / currentRound) * 100)}% accuracy).`);
    switchToModeSelection();
}