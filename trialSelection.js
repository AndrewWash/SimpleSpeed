// Trial Selection Module
// Handles instrument selection, octave selection, mode selection, and trial order generation

import { audioFiles } from './audioFileConstants.js';

// Constants
const instruments = ['piano', 'guitar', 'sax'];
const baseNotes = ['C', 'D', 'E', 'F', 'G', 'A', 'B'];
const baseSharpNotes = ['CSharp', 'DSharp', 'FSharp', 'GSharp', 'ASharp'];
const allBaseNotes = [...baseNotes, ...baseSharpNotes];

// State variables
let selectedInstrument = 'piano';
let currentMode = 'naturals';
let isRandomized = false;
let activeNotes = [];
let totalTrials = 14;
let trialOrder = [];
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
        loadingStatus.className = 'loading-status success';
        loadingStatus.innerHTML = `🎉 ${fullyLoadedInstruments.length} instrument(s) loaded successfully! (${totalLoaded} files)`;
        instrumentSelector.classList.add('show');
        setupInstrumentButtons();

        // Auto-select first available instrument
        if (!selectedInstrument || !fullyLoadedInstruments.includes(selectedInstrument)) {
            selectInstrument(fullyLoadedInstruments[0]);
        }
    } else if (totalLoaded > 0) {
        loadingStatus.className = 'loading-status error';
        loadingStatus.innerHTML = `⚠️ Partial loading: ${totalLoaded} files. No complete octaves available.`;
        showFileStructureHelp();
    } else {
        loadingStatus.className = 'loading-status error';
        loadingStatus.innerHTML = '❌ No audio files found. Please check file structure.';
        showFileStructureHelp();
    }
}

// Show file structure help
export function showFileStructureHelp() {
    const fileStructureHelp = document.getElementById('fileStructureHelp');
    fileStructureHelp.style.display = 'block';
}

// Setup instrument buttons
export function setupInstrumentButtons() {
    instruments.forEach(instrument => {
        const btn = document.getElementById(`${instrument}Btn`);
        const status = instrumentStatus[instrument];

        if (status.naturals >= 7 && status.sharps >= 5) {
            btn.classList.add('available');
            btn.classList.remove('unavailable');
            btn.addEventListener('click', () => selectInstrument(instrument));
        } else {
            btn.classList.add('unavailable');
            btn.classList.remove('available');
            btn.title = `Missing files: ${7 - status.naturals} naturals, ${5 - status.sharps} sharps`;
        }
    });
}

// Select instrument
export function selectInstrument(instrument) {
    selectedInstrument = instrument;

    // Update button states
    instruments.forEach(inst => {
        const btn = document.getElementById(`${inst}Btn`);
        btn.classList.toggle('selected', inst === instrument);
    });

    // Show octave selector
    const octaveSelector = document.getElementById('octaveSelector');
    octaveSelector.classList.add('show');
    updateOctaveAvailability();

    console.log(`Selected instrument: ${instrument}`);

    return selectedInstrument;
}

// Update octave availability
export function updateOctaveAvailability() {
    const checkboxes = document.querySelectorAll('.octave-checkbox');

    checkboxes.forEach(checkbox => {
        const octave = checkbox.value;

        // Check if notes exist in the audioFiles structure with audio property
        const octaveNaturals = baseNotes.filter(note => {
            return audioFiles[selectedInstrument] && 
                   audioFiles[selectedInstrument][octave] && 
                   audioFiles[selectedInstrument][octave][note + octave] && 
                   audioFiles[selectedInstrument][octave][note + octave].audio;
        }).length;

        const octaveSharps = baseSharpNotes.filter(note => {
            return audioFiles[selectedInstrument] && 
                   audioFiles[selectedInstrument][octave] && 
                   audioFiles[selectedInstrument][octave][note + octave] && 
                   audioFiles[selectedInstrument][octave][note + octave].audio;
        }).length;

        const isComplete = octaveNaturals === 7 && octaveSharps === 5;

        checkbox.disabled = !isComplete;
        checkbox.parentElement.style.opacity = isComplete ? '1' : '0.5';

        if (!isComplete && checkbox.checked) {
            checkbox.checked = false;
        }

        console.log(`${selectedInstrument} octave ${octave}: ${octaveNaturals} naturals, ${octaveSharps} sharps, complete: ${isComplete}`);
    });

    updateMultiOctaveLabel();
    updateModeGrid();
}

// Get selected octaves
export function getSelectedOctaves() {
    return Array.from(document.querySelectorAll('.octave-checkbox:checked')).map(cb => cb.value);
}

// Build active notes
export function buildActiveNotes(instrument, mode) {
    const selectedOctaves = getSelectedOctaves();
    const activeNotes = [];

    let notesToUse = mode === 'naturals' ? baseNotes : allBaseNotes;

    notesToUse.forEach(note => {
        selectedOctaves.forEach(octave => {
            // Check if the note exists in the audioFiles structure with audio property
            if (audioFiles[instrument] && 
                audioFiles[instrument][octave] && 
                audioFiles[instrument][octave][note + octave] && 
                audioFiles[instrument][octave][note + octave].audio) {
                // Create a key in the format instrument_noteOctave (e.g., piano_C3)
                const key = `${instrument}_${note}${octave}`;
                activeNotes.push(key);
            }
        });
    });

    return activeNotes;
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

// Update mode grid
export function updateModeGrid() {
    const selectedOctaves = getSelectedOctaves();
    const modeGrid = document.getElementById('modeGrid');

    if (selectedOctaves.length > 0) {
        modeGrid.style.display = 'grid';
        setupModeButtons();
    } else {
        modeGrid.style.display = 'none';
    }
}

// Setup mode buttons
export function setupModeButtons() {
    const naturalsMode = document.getElementById('naturalsMode');
    const chromaticMode = document.getElementById('chromaticMode');
    const multiOctaveMode = document.getElementById('multiOctaveMode');
    const combinedMode = document.getElementById('combinedMode');

    const selectedOctaves = getSelectedOctaves();

    // Natural Notes Mode
    naturalsMode.classList.add('available');
    naturalsMode.classList.remove('unavailable');
    naturalsMode.onclick = () => startMode('naturals');

    // Chromatic Mode
    chromaticMode.classList.add('available');
    chromaticMode.classList.remove('unavailable');
    chromaticMode.onclick = () => startMode('chromatic');

    // Multi-Octave Mode - available if 2+ octaves selected
    if (selectedOctaves.length >= 2) {
        multiOctaveMode.classList.add('available');
        multiOctaveMode.classList.remove('unavailable', 'coming-soon');
        multiOctaveMode.onclick = () => startMode('multi-octave');
        // Remove coming soon badge if it exists
        const badge = multiOctaveMode.querySelector('.coming-soon-badge');
        if (badge) badge.remove();
    } else {
        multiOctaveMode.classList.add('unavailable');
        multiOctaveMode.classList.remove('available');
        multiOctaveMode.innerHTML = multiOctaveMode.innerHTML.replace(/<div class="unavailable-badge">.*?<\/div>/, '');
        multiOctaveMode.innerHTML += '<div class="unavailable-badge">SELECT 2+ OCTAVES</div>';
    }

    // Combined Mode - check if multiple instruments available
    const fullyLoadedInstruments = instruments.filter(instrument =>
        instrumentStatus[instrument].naturals >= 7 && instrumentStatus[instrument].sharps >= 5
    );

    if (fullyLoadedInstruments.length > 1) {
        combinedMode.classList.add('available');
        combinedMode.classList.remove('unavailable', 'coming-soon');
        combinedMode.onclick = () => startMode('combined');
        // Remove coming soon badge if it exists
        const badge = combinedMode.querySelector('.coming-soon-badge');
        if (badge) badge.remove();
    } else {
        combinedMode.classList.add('unavailable');
        combinedMode.classList.remove('available');
        combinedMode.innerHTML = combinedMode.innerHTML.replace(/<div class="unavailable-badge">.*?<\/div>/, '');
        combinedMode.innerHTML += '<div class="unavailable-badge">NEED 2+ INSTRUMENTS</div>';
    }
}

// Start mode
export function startMode(mode, switchToGameScreen) {
    currentMode = mode;

    if (mode === 'naturals') {
        activeNotes = buildActiveNotes(selectedInstrument, 'naturals');
        totalTrials = 14;
    } else if (mode === 'chromatic') {
        activeNotes = buildActiveNotes(selectedInstrument, 'chromatic');
        totalTrials = 24;
    } else if (mode === 'multi-octave') {
        activeNotes = buildActiveNotes(selectedInstrument, 'chromatic');
        totalTrials = Math.min(48, activeNotes.length);
    } else if (mode === 'combined') {
        // Use all available instruments and all their notes
        activeNotes = [];
        instruments.forEach(instrument => {
            if (instrumentStatus[instrument].naturals >= 7 && instrumentStatus[instrument].sharps >= 5) {
                const instrumentNotes = buildActiveNotes(instrument, 'chromatic');
                activeNotes.push(...instrumentNotes);
            }
        });
        totalTrials = Math.min(60, activeNotes.length);
    }

    console.log("Active Notes:", activeNotes);

    // Check if switchToGameScreen is provided before calling it
    if (typeof switchToGameScreen === 'function') {
        switchToGameScreen();
    } else {
        // If switchToGameScreen is not provided, try to find it in the global scope
        console.log("switchToGameScreen function not provided to startMode, attempting to find it in global scope");
        if (typeof window.switchToGameScreen === 'function') {
            window.switchToGameScreen();
        } else {
            console.error("switchToGameScreen function not found. Mode selected but game screen not shown.");
            // Try to switch to game screen manually
            const modeSelectionScreen = document.getElementById('modeSelectionScreen');
            const gameScreen = document.getElementById('gameScreen');
            if (modeSelectionScreen && gameScreen) {
                modeSelectionScreen.classList.add('hidden');
                gameScreen.classList.add('active');

                // Update UI elements that would normally be updated by switchToGameScreen
                const modeBadge = document.getElementById('modeBadge');
                const phaseIndicator = document.getElementById('phaseIndicator');
                const startBtn = document.getElementById('startBtn');
                const toggleDescription = document.getElementById('toggleDescription');

                if (modeBadge && phaseIndicator && startBtn) {
                    const selectedOctaves = getSelectedOctaves();
                    const octaveText = selectedOctaves.length > 1 ? selectedOctaves.join(',') : selectedOctaves[0];

                    if (mode === 'naturals') {
                        modeBadge.textContent = `NATURALS (${selectedInstrument.toUpperCase()} ${octaveText})`;
                        modeBadge.className = 'mode-badge naturals';
                    } else if (mode === 'chromatic') {
                        modeBadge.textContent = `CHROMATIC (${selectedInstrument.toUpperCase()} ${octaveText})`;
                        modeBadge.className = 'mode-badge chromatic';
                    } else if (mode === 'multi-octave') {
                        modeBadge.textContent = `MULTI-OCTAVE (${selectedInstrument.toUpperCase()})`;
                        modeBadge.className = 'mode-badge multi-octave';
                    } else if (mode === 'combined') {
                        modeBadge.textContent = 'COMBINED MODE';
                        modeBadge.className = 'mode-badge combined';
                    }

                    phaseIndicator.textContent = `Ready to start - ${totalTrials} trials ahead`;
                    startBtn.textContent = `Start Training (${totalTrials} trials)`;

                    if (toggleDescription) {
                        updateToggleDescription(toggleDescription);
                    }
                }

                console.log("Manually switched to game screen and updated UI elements");
            }
        }
    }

    return { currentMode, activeNotes, totalTrials };
}

// Update toggle description
export function updateToggleDescription(toggleDescription) {
    const selectedOctaves = getSelectedOctaves();

    if (currentMode === 'combined') {
        const description = 'All instruments and octaves';
        if (isRandomized) {
            toggleDescription.textContent = `Randomized order: ${description} (mixed randomly)`;
        } else {
            toggleDescription.textContent = `Fixed order: ${description} (instrument groups)`;
        }
    } else if (currentMode === 'multi-octave') {
        const octaveText = `octaves ${selectedOctaves.join(', ')}`;
        if (isRandomized) {
            toggleDescription.textContent = `Randomized order: All notes across ${octaveText}`;
        } else {
            toggleDescription.textContent = `Fixed order: Notes grouped by octave (${octaveText})`;
        }
    } else {
        const noteList = currentMode === 'naturals' ? 'C, D, E, F, G, A, B' : 'C, C#, D, D#, E, F, F#, G, G#, A, A#, B';
        const octaveText = selectedOctaves.length > 1 ? `octaves ${selectedOctaves.join(', ')}` : `octave ${selectedOctaves[0]}`;
        if (isRandomized) {
            toggleDescription.textContent = `Randomized order: ${noteList} across ${octaveText}`;
        } else {
            toggleDescription.textContent = `Fixed order: ${noteList} (${octaveText})`;
        }
    }
}

// Toggle randomization
export function toggleRandomization() {
    isRandomized = !isRandomized;
    return isRandomized;
}

// Generate trial order
export function generateTrialOrder() {
    if (isRandomized) {
        const shuffledNotes = [...activeNotes];
        for (let i = shuffledNotes.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [shuffledNotes[i], shuffledNotes[j]] = [shuffledNotes[j], shuffledNotes[i]];
        }

        if (currentMode === 'combined' || currentMode === 'multi-octave') {
            trialOrder = shuffledNotes.slice(0, totalTrials);
        } else {
            trialOrder = [...shuffledNotes, ...shuffledNotes];
        }

        console.log('Randomized trial order generated:', trialOrder);
    } else {
        if (currentMode === 'combined' || currentMode === 'multi-octave') {
            trialOrder = activeNotes.slice(0, totalTrials);
        } else {
            trialOrder = [...activeNotes, ...activeNotes];
        }
        console.log('Fixed trial order:', trialOrder);
    }

    return trialOrder;
}

// Get current state
export function getState() {
    return {
        selectedInstrument,
        currentMode,
        isRandomized,
        activeNotes,
        totalTrials,
        trialOrder
    };
}

// Export constants
export { instruments, baseNotes, baseSharpNotes, allBaseNotes };
