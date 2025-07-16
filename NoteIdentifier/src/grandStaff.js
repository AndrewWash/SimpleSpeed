// Grand Staff Module
// Handles rendering and interacting with the grand staff

// Constants for staff rendering
const STAFF_LINES = 5;
const LINE_SPACING = 10;
const STAFF_WIDTH = 600;
const STAFF_MARGIN = 50;
const CLEF_WIDTH = 40;
const NOTE_RADIUS = 8;

// State variables
let grandStaffElement;
let canvasContext;
let showNoteNames = false;
let selectedNote = null;
let staffCanvas;

// Note positions on the grand staff (relative to the middle line of the treble clef)
const notePositions = {
    // Treble clef (G clef) - Middle C is 10 positions below the middle line
    'C4': 10, 'CSharp4': 10, 'D4': 9, 'DSharp4': 9, 'E4': 8, 'F4': 7, 'FSharp4': 7,
    'G4': 6, 'GSharp4': 6, 'A4': 5, 'ASharp4': 5, 'B4': 4, 'C5': 3, 'CSharp5': 3,
    'D5': 2, 'DSharp5': 2, 'E5': 1, 'F5': 0, 'FSharp5': 0, 'G5': -1, 'GSharp5': -1,
    
    // Bass clef (F clef) - Middle C is 2 positions above the middle line
    'C2': 22, 'CSharp2': 22, 'D2': 21, 'DSharp2': 21, 'E2': 20, 'F2': 19, 'FSharp2': 19,
    'G2': 18, 'GSharp2': 18, 'A2': 17, 'ASharp2': 17, 'B2': 16, 'C3': 15, 'CSharp3': 15,
    'D3': 14, 'DSharp3': 14, 'E3': 13, 'F3': 12, 'FSharp3': 12, 'G3': 11, 'GSharp3': 11,
    'A3': 10, 'ASharp3': 10, 'B3': 9, 'C4': 8, 'CSharp4': 8
};

// Initialize the grand staff
export function initialize(element, showNames = false) {
    grandStaffElement = element;
    showNoteNames = showNames;
    
    // Clear any existing content
    grandStaffElement.innerHTML = '';
    
    // Create canvas for the grand staff
    staffCanvas = document.createElement('canvas');
    staffCanvas.width = STAFF_WIDTH;
    staffCanvas.height = 300;
    staffCanvas.style.display = 'block';
    staffCanvas.style.margin = '0 auto';
    
    grandStaffElement.appendChild(staffCanvas);
    
    // Get the canvas context
    canvasContext = staffCanvas.getContext('2d');
    
    // Add click event listener to the canvas
    staffCanvas.addEventListener('click', handleStaffClick);
    
    // Draw the initial staff
    drawGrandStaff();
    
    console.log('Grand staff initialized');
}

// Draw the grand staff
function drawGrandStaff() {
    // Clear the canvas
    canvasContext.clearRect(0, 0, staffCanvas.width, staffCanvas.height);
    
    // Calculate positions
    const trebleStaffY = 80;
    const bassStaffY = 200;
    
    // Draw treble clef staff lines
    drawStaffLines(trebleStaffY);
    
    // Draw bass clef staff lines
    drawStaffLines(bassStaffY);
    
    // Draw treble clef symbol
    drawTrebleClef(STAFF_MARGIN, trebleStaffY);
    
    // Draw bass clef symbol
    drawBassClef(STAFF_MARGIN, bassStaffY);
    
    // Draw middle C ledger line
    drawLedgerLine(STAFF_MARGIN + CLEF_WIDTH + 20, trebleStaffY + (STAFF_LINES * LINE_SPACING) + LINE_SPACING, 20);
    
    // Draw note names if enabled
    if (showNoteNames) {
        drawNoteNames(trebleStaffY, bassStaffY);
    }
    
    // Draw selected note if any
    if (selectedNote) {
        drawNote(selectedNote);
    }
}

// Draw staff lines
function drawStaffLines(startY) {
    canvasContext.strokeStyle = '#000000';
    canvasContext.lineWidth = 1;
    
    for (let i = 0; i < STAFF_LINES; i++) {
        canvasContext.beginPath();
        canvasContext.moveTo(STAFF_MARGIN, startY + i * LINE_SPACING);
        canvasContext.lineTo(STAFF_WIDTH - STAFF_MARGIN, startY + i * LINE_SPACING);
        canvasContext.stroke();
    }
}

// Draw a ledger line
function drawLedgerLine(x, y, width) {
    canvasContext.strokeStyle = '#000000';
    canvasContext.lineWidth = 1;
    
    canvasContext.beginPath();
    canvasContext.moveTo(x - width / 2, y);
    canvasContext.lineTo(x + width / 2, y);
    canvasContext.stroke();
}

// Draw treble clef symbol (simplified)
function drawTrebleClef(x, y) {
    canvasContext.fillStyle = '#000000';
    canvasContext.font = '60px serif';
    canvasContext.fillText('𝄞', x, y + 4 * LINE_SPACING);
}

// Draw bass clef symbol (simplified)
function drawBassClef(x, y) {
    canvasContext.fillStyle = '#000000';
    canvasContext.font = '40px serif';
    canvasContext.fillText('𝄢', x, y + 3 * LINE_SPACING);
}

// Draw note names
function drawNoteNames(trebleStaffY, bassStaffY) {
    canvasContext.fillStyle = '#666666';
    canvasContext.font = '12px sans-serif';
    
    // Draw note names for common positions
    const noteNamePositions = {
        'C2': { x: STAFF_WIDTH - 40, y: bassStaffY + 22 * LINE_SPACING / 2 },
        'E2': { x: STAFF_WIDTH - 40, y: bassStaffY + 20 * LINE_SPACING / 2 },
        'G2': { x: STAFF_WIDTH - 40, y: bassStaffY + 18 * LINE_SPACING / 2 },
        'B2': { x: STAFF_WIDTH - 40, y: bassStaffY + 16 * LINE_SPACING / 2 },
        'D3': { x: STAFF_WIDTH - 40, y: bassStaffY + 14 * LINE_SPACING / 2 },
        'F3': { x: STAFF_WIDTH - 40, y: bassStaffY + 12 * LINE_SPACING / 2 },
        'A3': { x: STAFF_WIDTH - 40, y: bassStaffY + 10 * LINE_SPACING / 2 },
        'C4': { x: STAFF_WIDTH - 40, y: bassStaffY + 8 * LINE_SPACING / 2 },
        'C4': { x: STAFF_WIDTH - 40, y: trebleStaffY + 10 * LINE_SPACING / 2 },
        'E4': { x: STAFF_WIDTH - 40, y: trebleStaffY + 8 * LINE_SPACING / 2 },
        'G4': { x: STAFF_WIDTH - 40, y: trebleStaffY + 6 * LINE_SPACING / 2 },
        'B4': { x: STAFF_WIDTH - 40, y: trebleStaffY + 4 * LINE_SPACING / 2 },
        'D5': { x: STAFF_WIDTH - 40, y: trebleStaffY + 2 * LINE_SPACING / 2 },
        'F5': { x: STAFF_WIDTH - 40, y: trebleStaffY + 0 * LINE_SPACING / 2 }
    };
    
    for (const note in noteNamePositions) {
        const pos = noteNamePositions[note];
        canvasContext.fillText(note, pos.x, pos.y);
    }
}

// Draw a note on the staff
function drawNote(noteInfo) {
    const { note, octave, isSharp } = noteInfo;
    const noteKey = `${note}${octave}`;
    
    // Get the position from the notePositions map
    const position = notePositions[noteKey];
    
    if (position === undefined) {
        console.error(`Position not defined for note: ${noteKey}`);
        return;
    }
    
    // Calculate the y position (treble or bass clef)
    let y;
    if (position <= 10) {
        // Treble clef
        y = 80 + position * LINE_SPACING / 2;
    } else {
        // Bass clef
        y = 200 + (position - 12) * LINE_SPACING / 2;
    }
    
    // Calculate the x position (centered in the staff)
    const x = STAFF_WIDTH / 2;
    
    // Draw ledger lines if needed
    if (position > 14 || position < -2) {
        // Calculate how many ledger lines are needed
        const ledgerLinesNeeded = Math.floor(Math.abs(position - 6) / 2);
        
        for (let i = 1; i <= ledgerLinesNeeded; i++) {
            if (position <= 0) {
                // Above treble staff
                drawLedgerLine(x, 80 - i * LINE_SPACING, 20);
            } else if (position >= 12) {
                // Below bass staff
                drawLedgerLine(x, 200 + 4 * LINE_SPACING + i * LINE_SPACING, 20);
            }
        }
    }
    
    // Draw the note
    canvasContext.fillStyle = '#000000';
    canvasContext.beginPath();
    canvasContext.ellipse(x, y, NOTE_RADIUS, NOTE_RADIUS * 0.8, 0, 0, 2 * Math.PI);
    canvasContext.fill();
    
    // Draw sharp sign if needed
    if (isSharp) {
        canvasContext.fillStyle = '#000000';
        canvasContext.font = '16px serif';
        canvasContext.fillText('♯', x - 20, y + 5);
    }
    
    // Draw note name if enabled
    if (showNoteNames) {
        canvasContext.fillStyle = '#ff0000';
        canvasContext.font = '12px sans-serif';
        canvasContext.fillText(noteKey, x + 15, y + 5);
    }
}

// Handle click on the staff
function handleStaffClick(event) {
    // Get the click coordinates relative to the canvas
    const rect = staffCanvas.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    
    // Determine which note was clicked
    const clickedNote = getNoteFromPosition(x, y);
    
    if (clickedNote) {
        selectedNote = clickedNote;
        drawGrandStaff();
        console.log(`Selected note: ${clickedNote.note}${clickedNote.octave}`);
    }
}

// Get note from position
function getNoteFromPosition(x, y) {
    // Only consider clicks in the staff area
    if (x < STAFF_MARGIN || x > STAFF_WIDTH - STAFF_MARGIN) {
        return null;
    }
    
    // Determine if click is in treble or bass clef
    const isTrebleClef = y < 150;
    
    // Calculate the position on the staff
    let position;
    if (isTrebleClef) {
        position = Math.round((y - 80) / (LINE_SPACING / 2));
    } else {
        position = Math.round((y - 200) / (LINE_SPACING / 2)) + 12;
    }
    
    // Find the note that corresponds to this position
    for (const noteKey in notePositions) {
        if (notePositions[noteKey] === position) {
            const note = noteKey.replace(/\d+$/, '');
            const octave = noteKey.slice(-1);
            
            return {
                note,
                octave,
                isSharp: note.includes('Sharp')
            };
        }
    }
    
    // If no exact match, find the closest note
    let closestNote = null;
    let minDistance = Infinity;
    
    for (const noteKey in notePositions) {
        const distance = Math.abs(notePositions[noteKey] - position);
        if (distance < minDistance) {
            minDistance = distance;
            closestNote = noteKey;
        }
    }
    
    if (closestNote) {
        const note = closestNote.replace(/\d+$/, '');
        const octave = closestNote.slice(-1);
        
        return {
            note,
            octave,
            isSharp: note.includes('Sharp')
        };
    }
    
    return null;
}

// Reset the grand staff
export function reset() {
    selectedNote = null;
    drawGrandStaff();
}

// Get the selected note
export function getSelectedNote() {
    if (!selectedNote) {
        return null;
    }
    
    return `piano_${selectedNote.note}${selectedNote.octave}`;
}

// Show feedback
export function showFeedback(isCorrect, correctNote = null) {
    // Draw feedback on the canvas
    const feedbackY = 40;
    
    canvasContext.font = '20px sans-serif';
    canvasContext.textAlign = 'center';
    
    if (isCorrect) {
        canvasContext.fillStyle = '#2ecc71';
        canvasContext.fillText('Correct!', STAFF_WIDTH / 2, feedbackY);
    } else {
        canvasContext.fillStyle = '#e74c3c';
        canvasContext.fillText('Incorrect', STAFF_WIDTH / 2, feedbackY);
        
        if (correctNote) {
            canvasContext.fillText(`The correct note was: ${correctNote.displayName}`, STAFF_WIDTH / 2, feedbackY + 30);
        }
    }
    
    canvasContext.textAlign = 'left';
}

// Show the correct note
export function showCorrectNote(noteInfo) {
    if (!noteInfo) {
        return;
    }
    
    selectedNote = {
        note: noteInfo.note,
        octave: noteInfo.octave,
        isSharp: noteInfo.isSharp
    };
    
    drawGrandStaff();
}

// Toggle note names
export function toggleNoteNames(show) {
    showNoteNames = show;
    drawGrandStaff();
}