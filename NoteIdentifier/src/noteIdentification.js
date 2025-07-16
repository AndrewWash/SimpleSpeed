// Note Identification Module
// Handles playing notes and checking answers

import { audioFiles } from './audioFileConstants.js';
import { baseNotes, baseSharpNotes } from './noteSelection.js';

// Note display mapping
const noteDisplayNames = {
    'C': 'C', 'CSharp': 'C#', 'D': 'D', 'DSharp': 'D#', 'E': 'E', 'F': 'F',
    'FSharp': 'F#', 'G': 'G', 'GSharp': 'G#', 'A': 'A', 'ASharp': 'A#', 'B': 'B'
};

// Get a random note to identify
export function getRandomNote(selectedInstruments, selectedOctaves, selectedNotes) {
    // Create a list of all possible notes based on selections
    const possibleNotes = [];
    
    selectedInstruments.forEach(instrument => {
        selectedOctaves.forEach(octave => {
            selectedNotes.forEach(note => {
                const noteKey = `${instrument}_${note}${octave}`;
                
                // Check if the note exists and has audio
                if (audioFiles[instrument] && 
                    audioFiles[instrument][octave] && 
                    audioFiles[instrument][octave][note + octave] && 
                    audioFiles[instrument][octave][note + octave].audio) {
                    possibleNotes.push(noteKey);
                }
            });
        });
    });
    
    // If no notes are available, return null
    if (possibleNotes.length === 0) {
        console.error('No notes available with the current selection');
        return null;
    }
    
    // Select a random note
    const randomIndex = Math.floor(Math.random() * possibleNotes.length);
    const selectedNote = possibleNotes[randomIndex];
    
    console.log(`Selected random note: ${selectedNote}`);
    return selectedNote;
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
    
    // Get the audio object
    const audio = getAudioFromKey(noteKey);
    
    if (audio) {
        // Stop any currently playing audio
        stopAllAudio();
        
        // Play the note
        audio.currentTime = 0;
        audio.play();
        
        console.log(`Playing note: ${getDisplayName(noteKey)}`);
    } else {
        console.error(`Failed to play audio for note: ${noteKey}`);
    }
}

// Check if the answer is correct
export function checkAnswer(correctNoteKey, selectedNoteKey) {
    if (!correctNoteKey || !selectedNoteKey) {
        console.error('Missing note key for comparison');
        return false;
    }
    
    // Extract note information
    const [correctInstrument, correctNoteOctave] = correctNoteKey.split('_');
    const correctOctave = correctNoteOctave.slice(-1);
    const correctNote = correctNoteOctave.slice(0, -1);
    
    const [selectedInstrument, selectedNoteOctave] = selectedNoteKey.split('_');
    const selectedOctave = selectedNoteOctave.slice(-1);
    const selectedNote = selectedNoteOctave.slice(0, -1);
    
    // Check if the note and octave match
    const isCorrect = correctNote === selectedNote && correctOctave === selectedOctave;
    
    console.log(`Answer check: ${getDisplayName(correctNoteKey)} vs ${getDisplayName(selectedNoteKey)} - ${isCorrect ? 'Correct' : 'Incorrect'}`);
    
    return isCorrect;
}

// Get note information
export function getNoteInfo(noteKey) {
    if (!noteKey) {
        return null;
    }
    
    const [instrument, noteOctave] = noteKey.split('_');
    const octave = noteOctave.slice(-1);
    const note = noteOctave.slice(0, -1);
    
    return {
        instrument,
        octave,
        note,
        displayName: getDisplayName(noteKey),
        isSharp: note.includes('Sharp')
    };
}

// Helper function to get audio object from a key in the format "instrument_noteOctave"
export function getAudioFromKey(key) {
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
export function getDisplayName(key) {
    const [instrument, noteOctave] = key.split('_');
    const octave = noteOctave.slice(-1);
    const note = noteOctave.slice(0, -1);
    
    return `${noteDisplayNames[note] || note}${octave} (${instrument})`;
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