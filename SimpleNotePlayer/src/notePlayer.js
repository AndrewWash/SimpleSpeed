// Note Player Module
// Handles playing notes when clicked on the grand staff

import { audioFiles } from './audioFileConstants.js';

// State variables
let currentInstrument = 'piano';
let availableOctaves = ['3']; // Default to octave 3
let lastPlayedNote = null;
let updateLastPlayedNoteCallback = null;

// Initialize the note player
export function initialize(instrument, octaves, updateCallback) {
    currentInstrument = instrument;
    availableOctaves = octaves;
    updateLastPlayedNoteCallback = updateCallback;
    
    console.log(`Note player initialized with instrument: ${currentInstrument}, octaves: ${availableOctaves.join(', ')}`);
}

// Play a note
export function playNote(noteKey) {
    if (!noteKey) {
        console.error('No note key provided');
        return;
    }
    
    const [instrument, noteOctave] = noteKey.split('_');
    const octave = noteOctave.slice(-1);
    const note = noteOctave.slice(0, -1);
    
    // Check if the octave is available
    if (!availableOctaves.includes(octave)) {
        console.warn(`Octave ${octave} is not available. Using closest available octave.`);
        
        // Find the closest available octave
        const closestOctave = findClosestOctave(octave);
        if (!closestOctave) {
            console.error('No available octaves');
            return;
        }
        
        // Update the note key with the closest octave
        noteKey = `${instrument}_${note}${closestOctave}`;
    }
    
    // Get the audio object
    const audio = getAudioFromKey(noteKey);
    
    if (audio) {
        // Stop any currently playing audio
        stopAllAudio();
        
        // Play the note
        audio.currentTime = 0;
        audio.play();
        
        // Update last played note
        lastPlayedNote = noteKey;
        
        // Call the callback if provided
        if (updateLastPlayedNoteCallback) {
            updateLastPlayedNoteCallback(lastPlayedNote);
        }
        
        console.log(`Playing note: ${getDisplayName(noteKey)}`);
    } else {
        console.error(`Failed to play audio for note: ${noteKey}`);
    }
}

// Find the closest available octave
function findClosestOctave(octave) {
    if (availableOctaves.length === 0) {
        return null;
    }
    
    const targetOctave = parseInt(octave, 10);
    let closestOctave = availableOctaves[0];
    let minDistance = Math.abs(parseInt(closestOctave, 10) - targetOctave);
    
    for (const availableOctave of availableOctaves) {
        const distance = Math.abs(parseInt(availableOctave, 10) - targetOctave);
        if (distance < minDistance) {
            minDistance = distance;
            closestOctave = availableOctave;
        }
    }
    
    return closestOctave;
}

// Helper function to get audio object from a key in the format "instrument_noteOctave"
function getAudioFromKey(key) {
    const [instrument, noteOctave] = key.split('_');
    const octave = noteOctave.slice(-1);
    const note = noteOctave.slice(0, -1);

    if (audioFiles[instrument] && 
        audioFiles[instrument][octave] && 
        audioFiles[instrument][octave][noteOctave] && 
        audioFiles[instrument][octave][noteOctave].audio) {
        return audioFiles[instrument][octave][noteOctave].audio;
    }

    console.warn(`Audio not found for key: ${key}`);
    return null;
}

// Display name function
function getDisplayName(key) {
    const [instrument, noteOctave] = key.split('_');
    const octave = noteOctave.slice(-1);
    const note = noteOctave.slice(0, -1);
    
    // Format the note name
    const noteMap = {
        'CSharp': 'C#', 'DSharp': 'D#', 'FSharp': 'F#', 'GSharp': 'G#', 'ASharp': 'A#'
    };
    const displayNote = noteMap[note] || note;
    
    return `${displayNote}${octave} (${instrument})`;
}

// Stop all audio playback
export function stopAllAudio() {
    // Iterate through all instruments, octaves, and notes to pause any playing audio
    for (const instrument in audioFiles) {
        for (const octave in audioFiles[instrument]) {
            for (const note in audioFiles[instrument][octave]) {
                const audioObj = audioFiles[instrument][octave][note].audio;
                if (audioObj) {
                    audioObj.pause();
                    audioObj.currentTime = 0;
                }
            }
        }
    }
    console.log('All audio playback stopped');
}

// Change instrument
export function changeInstrument(instrument) {
    currentInstrument = instrument;
    console.log(`Changed instrument to: ${currentInstrument}`);
}

// Get last played note
export function getLastPlayedNote() {
    return lastPlayedNote;
}