// Import audioFiles from audioFileConstants.js and loadAudioFiles from audioLoader.js
import { audioFiles } from './audioFileConstants.js';
import { loadAudioFiles } from './audioLoader.js';

// Note arrays for different modes
const allNotes = ['C', 'CSharp', 'D', 'DSharp', 'E', 'F', 'FSharp', 'G', 'GSharp', 'A', 'ASharp', 'B'];
const naturalNotes = ['C', 'D', 'E', 'F', 'G', 'A', 'B'];
const sharpNotes = ['CSharp', 'DSharp', 'FSharp', 'GSharp', 'ASharp'];

const noteDisplayNames = {
	'C': 'C', 'CSharp': 'C#', 'D': 'D', 'DSharp': 'D#', 'E': 'E', 'F': 'F',
	'FSharp': 'F#', 'G': 'G', 'GSharp': 'G#', 'A': 'A', 'ASharp': 'A#', 'B': 'B'
};

// CORRECTED: File loading for your C3.wav, C4.wav format
const instruments = ['piano', 'guitar', 'sax'];
const baseNotes = ['C', 'D', 'E', 'F', 'G', 'A', 'B'];
const baseSharpNotes = ['CSharp', 'DSharp', 'FSharp', 'GSharp', 'ASharp'];
const allBaseNotes = [...baseNotes, ...baseSharpNotes];
const octaves = [3, 4, 5];

const instrumentStatus = {};
let selectedInstrument = 'piano';

// Training variables
let currentMode = 'naturals';
let activeNotes = [];
let currentTrial = 0;
let totalTrials = 14;
let correctHits = 0;
let totalHits = 0;
let targetNote = '';
let reactionTimes = [];
let isSequencePlaying = false;
let currentNoteIndex = 0;
let noteSequence = [];
let targetPositions = [];
let noteTimeout;
let trialOrder = [];
let isRandomized = false;

// Screen elements
const modeSelectionScreen = document.getElementById('modeSelectionScreen');
const gameScreen = document.getElementById('gameScreen');
const loadingStatus = document.getElementById('loadingStatus');
const fileStructureHelp = document.getElementById('fileStructureHelp');
const instrumentSelector = document.getElementById('instrumentSelector');
const octaveSelector = document.getElementById('octaveSelector');
const modeGrid = document.getElementById('modeGrid');
const randomizeToggle = document.getElementById('randomizeToggle');
const toggleDescription = document.getElementById('toggleDescription');
const responseButton = document.getElementById('responseButton');
const inputMethods = document.getElementById('inputMethods');
const cancelTrialBtn = document.getElementById('cancelTrial');

// Auto-load files on page load
window.addEventListener('load', initializeAudio);

// Initialize audio and track loading status
async function initializeAudio() {
	console.log('Starting automatic file loading for all instruments and octaves...');

	// Initialize instrument status
	instruments.forEach(instrument => {
		instrumentStatus[instrument] = { naturals: 0, sharps: 0, total: 0 };
	});

	try {
		// Load all audio files using the imported function
		await loadAudioFiles();

		// Update instrument status based on loaded files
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

		// Update loading status
		updateLoadingStatus();
	} catch (error) {
		console.error('Error loading audio files:', error);
		showFileStructureHelp();
	}
}

function updateLoadingStatus() {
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

function showFileStructureHelp() {
	fileStructureHelp.style.display = 'block';
}

function setupInstrumentButtons() {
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

function selectInstrument(instrument) {
	selectedInstrument = instrument;

	// Update button states
	instruments.forEach(inst => {
		const btn = document.getElementById(`${inst}Btn`);
		btn.classList.toggle('selected', inst === instrument);
	});

	// Show octave selector
	octaveSelector.classList.add('show');
	updateOctaveAvailability();

	console.log(`Selected instrument: ${instrument}`);
}

// CORRECTED: Octave detection for the new audioFiles structure
function updateOctaveAvailability() {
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

// Helper functions
function getSelectedOctaves() {
	return Array.from(document.querySelectorAll('.octave-checkbox:checked')).map(cb => cb.value);
}

// CORRECTED: Build active notes for the new audioFiles structure
function buildActiveNotes(instrument, mode) {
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

function updateMultiOctaveLabel() {
	const selectedOctaves = getSelectedOctaves();
	const multiOctaveLabel = document.getElementById("multiOctaveLabel");

	if (selectedOctaves.length > 1) {
		multiOctaveLabel.textContent = "Multi-Octave Mode Enabled";
	} else {
		multiOctaveLabel.textContent = "";
	}
}

function updateModeGrid() {
	const selectedOctaves = getSelectedOctaves();

	if (selectedOctaves.length > 0) {
		modeGrid.style.display = 'grid';
		setupModeButtons();
	} else {
		modeGrid.style.display = 'none';
	}
}

// CORRECTED: Display name function for your format
function getDisplayName(key) {
	const [instrument, noteOctave] = key.split('_');
	const octave = noteOctave.slice(-1);
	const note = noteOctave.slice(0, -1);
	const noteMap = {
		'CSharp': 'C#', 'DSharp': 'D#', 'FSharp': 'F#', 'GSharp': 'G#', 'ASharp': 'A#'
	};

	if (currentMode === 'combined') {
		return `${noteMap[note] || note}${octave} (${instrument})`;
	} else if (currentMode === 'multi-octave' || getSelectedOctaves().length > 1) {
		return `${noteMap[note] || note}${octave}`;
	} else {
		return noteMap[note] || note;
	}
}

function setupModeButtons() {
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

// Add event listeners for octave checkboxes
document.addEventListener('change', function(e) {
	if (e.target.classList.contains('octave-checkbox')) {
		updateMultiOctaveLabel();
		updateModeGrid();
	}
});

// CORRECTED: Extract base note function
function extractBaseNote(instrumentNoteOctave) {
	// Extract just the note+octave part (e.g., "piano_C3" -> "C3")
	const parts = instrumentNoteOctave.split('_');
	return parts[1]; // Returns "C3", "D#4", etc.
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

function startMode(mode) {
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

	console.log("Active Notes:", activeNotes.map(getDisplayName));
	switchToGameScreen();
}

// Randomize toggle functionality
randomizeToggle.addEventListener('click', function() {
	isRandomized = !isRandomized;
	randomizeToggle.classList.toggle('active', isRandomized);
	updateToggleDescription();
});

function updateToggleDescription() {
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

function generateTrialOrder() {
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

		console.log('Randomized trial order generated:', trialOrder.map(getDisplayName));
	} else {
		if (currentMode === 'combined' || currentMode === 'multi-octave') {
			trialOrder = activeNotes.slice(0, totalTrials);
		} else {
			trialOrder = [...activeNotes, ...activeNotes];
		}
		console.log('Fixed trial order:', trialOrder.map(getDisplayName));
	}
}

// Response handling
function handleResponse() {
	if (!isSequencePlaying) return;
	const event = new KeyboardEvent('keydown', { code: 'Space' });
	document.dispatchEvent(event);
}

responseButton.addEventListener('touchstart', function(e) {
	e.preventDefault();
	handleResponse();
});

responseButton.addEventListener('mousedown', function(e) {
	e.preventDefault();
	handleResponse();
});

responseButton.addEventListener('contextmenu', function(e) {
	e.preventDefault();
});

function switchToGameScreen() {
	modeSelectionScreen.classList.add('hidden');
	gameScreen.classList.add('active');

	const modeBadge = document.getElementById('modeBadge');
	const phaseIndicator = document.getElementById('phaseIndicator');
	const startBtn = document.getElementById('startBtn');

	const selectedOctaves = getSelectedOctaves();
	const octaveText = selectedOctaves.length > 1 ? selectedOctaves.join(',') : selectedOctaves[0];

	if (currentMode === 'naturals') {
		modeBadge.textContent = `NATURALS (${selectedInstrument.toUpperCase()} ${octaveText})`;
		modeBadge.className = 'mode-badge naturals';
	} else if (currentMode === 'chromatic') {
		modeBadge.textContent = `CHROMATIC (${selectedInstrument.toUpperCase()} ${octaveText})`;
		modeBadge.className = 'mode-badge chromatic';
	} else if (currentMode === 'multi-octave') {
		modeBadge.textContent = `MULTI-OCTAVE (${selectedInstrument.toUpperCase()})`;
		modeBadge.className = 'mode-badge multi-octave';
	} else if (currentMode === 'combined') {
		modeBadge.textContent = 'COMBINED MODE';
		modeBadge.className = 'mode-badge combined';
	}

	phaseIndicator.textContent = `Ready to start - ${totalTrials} trials ahead`;
	startBtn.textContent = `Start Training (${totalTrials} trials)`;

	updateToggleDescription();
}

function switchToModeSelection() {
	modeSelectionScreen.classList.remove('hidden');
	gameScreen.classList.remove('active');

	// Stop all audio playback when exiting trials view
	stopAllAudio();
	isSequencePlaying = false;
	clearTimeout(noteTimeout);

	// Hide cancel button
	cancelTrialBtn.style.display = 'none';
}

// Function to stop all audio playback
function stopAllAudio() {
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

// Back to modes button
document.getElementById('backToModes').addEventListener('click', switchToModeSelection);

// Cancel trial button
cancelTrialBtn.addEventListener('click', cancelTrial);

function cancelTrial() {
	// Stop all audio playback
	stopAllAudio();

	// Also stop the current audio if it exists (for the first note)
	if (window.currentAudio) {
		window.currentAudio.pause();
		window.currentAudio.currentTime = 0;
		window.currentAudio = null;
	}

	// Reset sequence state
	isSequencePlaying = false;
	clearTimeout(noteTimeout);

	// Hide cancel button
	cancelTrialBtn.style.display = 'none';

	// Hide response button and input methods
	responseButton.classList.remove('show');
	inputMethods.classList.remove('show');

	// Update UI
	document.getElementById('targetNote').textContent = 'Trial Cancelled';

	// Wait a moment before resetting for next trial
	setTimeout(() => {
		// If we're still in the game screen, prepare for next trial
		if (gameScreen.classList.contains('active')) {
			document.getElementById('targetNote').textContent = 'Press Start to Begin';
			document.getElementById('startBtn').style.display = 'block';
			randomizeToggle.style.pointerEvents = 'auto';
			randomizeToggle.style.opacity = '1';

			// Reset trial state
			currentTrial = 0;
			correctHits = 0;
			totalHits = 0;
			reactionTimes = [];
			updateStats();

			// Update phase indicator
			document.getElementById('phaseIndicator').textContent = `Ready to start - ${totalTrials} trials ahead`;
		}
	}, 1000);
}

// Training functionality
document.getElementById('startBtn').addEventListener('click', startTraining);
document.addEventListener('keydown', handleSpacebar);

function startTraining() {
	generateTrialOrder();

	currentTrial = 0;
	correctHits = 0;
	totalHits = 0;
	reactionTimes = [];

	randomizeToggle.style.pointerEvents = 'none';
	randomizeToggle.style.opacity = '0.5';
	document.getElementById('startBtn').style.display = 'none';
	inputMethods.classList.add('show');
	responseButton.classList.add('show');

	clearFeedback();
	nextTrial();
}

function nextTrial() {
	if (currentTrial >= totalTrials) {
		endTraining();
		return;
	}

	currentTrial++;
	targetNote = trialOrder[currentTrial - 1];

	// Set isSequencePlaying to true at the beginning of the trial
	isSequencePlaying = true;

	updateStats();
	updatePhaseIndicator();

	// Display note name (with octave if relevant)
	const [instrument, noteOctave] = targetNote.split('_');
	const octave = noteOctave.slice(-1);
	const note = noteOctave.slice(0, -1);
	const displayNote = noteDisplayNames[note];

	if (currentMode === 'multi-octave' || getSelectedOctaves().length > 1 || currentMode === 'combined') {
		document.getElementById('targetNote').textContent = `${displayNote}${octave}`;
	} else {
		document.getElementById('targetNote').textContent = displayNote;
	}

	clearFeedback();

	// Show cancel button as soon as the trial starts
	cancelTrialBtn.style.display = 'block';

	const audio = getAudioFromKey(targetNote);
	if (audio) {
		console.log('playing note')
		audio.currentTime = 0;
		audio.play();

		// Store the audio in a variable that can be accessed by cancelTrial
		window.currentAudio = audio;

		setTimeout(() => {
			if (isSequencePlaying) { // Only pause if not canceled
				console.log('pausing note')
				audio.pause();
				audio.currentTime = 0;
				window.currentAudio = null;
			}
		}, 1500)
	} else {
		console.error(`Failed to play audio for target note: ${targetNote}`);
	}

	setTimeout(() => {
		// Only proceed if not canceled
		if (isSequencePlaying) {
			startNoteSequence();
		}
	}, 2000);
}

function updateStats() {
	document.getElementById('trialCount').textContent = currentTrial;
	document.getElementById('correctCount').textContent = correctHits;

	const accuracy = totalHits > 0 ? Math.round((correctHits / totalHits) * 100) : 0;
	document.getElementById('accuracy').textContent = accuracy + '%';

	const avgRT = reactionTimes.length > 0 ?
		Math.round(reactionTimes.reduce((a, b) => a + b, 0) / reactionTimes.length) : 0;
	document.getElementById('avgReactionTime').textContent = avgRT + 'ms';
}

function updatePhaseIndicator() {
	const orderType = isRandomized ? 'Randomized' : 'Fixed';
	const [instrument, note] = targetNote.split('_');
	const displayNote = noteDisplayNames[note];

	let modeText = '';
	if (currentMode === 'naturals') {
		modeText = `Natural (${instrument})`;
	} else if (currentMode === 'chromatic') {
		modeText = `Chromatic (${instrument})`;
	} else if (currentMode === 'combined') {
		modeText = `Combined (${instrument})`;
	}

	document.getElementById('phaseIndicator').textContent =
		`Trial ${currentTrial} of ${totalTrials} - Target: ${displayNote} (${modeText} ${orderType})`;
}

function startNoteSequence() {
	document.getElementById('targetNote').textContent = '♪ Listening...';
	isSequencePlaying = true;
	currentNoteIndex = 0;

	// Show cancel button when sequence starts
	cancelTrialBtn.style.display = 'block';

	noteSequence = [];
	targetPositions = [];

	console.log(`\n=== TRIAL ${currentTrial} - TARGET: ${getDisplayName(targetNote)} ===`);
	if (currentMode === 'combined') {
		console.log(`Combined mode: Any instrument playing ${extractBaseNote(targetNote)} counts as target`);
	}

	noteSequence = generateConstrainedSequence(targetNote, activeNotes);

	targetPositions = [];
	noteSequence.forEach((note, index) => {
		const isTarget = currentMode === 'combined' ?
			extractBaseNote(note) === extractBaseNote(targetNote) :
			note === targetNote;
		if (isTarget) {
			targetPositions.push(index + 1);
		}
	});

	const targetCount = noteSequence.filter(note =>
		currentMode === 'combined' ?
			extractBaseNote(note) === extractBaseNote(targetNote) :
			note === targetNote
	).length;

	console.log(`Target note appears ${targetCount} times`);
	console.log(`Target positions: ${targetPositions.join(', ')}`);
	console.log(`Full sequence: ${noteSequence.map(getDisplayName).join(', ')}`);

	validateSequenceConstraints(noteSequence, targetNote);

	playNextNote();
}

function generateConstrainedSequence(target, availableNotes) {
	const targetBase = currentMode === 'combined' ? extractBaseNote(target) : target;

	const isTargetNote = (note) => {
		return currentMode === 'combined' ?
			extractBaseNote(note) === targetBase :
			note === target;
	};

	const nonTargetNotes = availableNotes.filter(note => !isTargetNote(note));
	let attempts = 0;
	const maxAttempts = 100;

	while (attempts < maxAttempts) {
		attempts++;
		let sequence = [];

		const firstNote = nonTargetNotes[Math.floor(Math.random() * nonTargetNotes.length)];
		sequence.push(firstNote);

		let remainingNotes = [];

		const possibleTargets = availableNotes.filter(note => isTargetNote(note));
		for (let i = 0; i < 4; i++) {
			const randomTarget = possibleTargets[Math.floor(Math.random() * possibleTargets.length)];
			remainingNotes.push(randomTarget);
		}

		for (let i = 0; i < 11; i++) {
			const randomNote = nonTargetNotes[Math.floor(Math.random() * nonTargetNotes.length)];
			remainingNotes.push(randomNote);
		}

		let placementSuccess = true;

		for (let pos = 1; pos < 16; pos++) {
			let availableForPosition = [...remainingNotes];

			if (isTargetNote(sequence[pos - 1])) {
				availableForPosition = availableForPosition.filter(note => !isTargetNote(note));
			}

			if (availableForPosition.length === 0) {
				placementSuccess = false;
				break;
			}

			const randomIndex = Math.floor(Math.random() * availableForPosition.length);
			const selectedNote = availableForPosition[randomIndex];

			sequence.push(selectedNote);
			const removeIndex = remainingNotes.indexOf(selectedNote);
			remainingNotes.splice(removeIndex, 1);
		}

		const finalTargetCount = sequence.filter(note => isTargetNote(note)).length;
		if (placementSuccess && finalTargetCount === 4) {
			console.log(`Sequence generated successfully in ${attempts} attempts`);
			return sequence;
		}
	}

	console.warn('Constraint generation failed, using fallback method');
	return generateFallbackSequence(target, availableNotes);
}

function generateFallbackSequence(target, availableNotes) {
	const targetBase = currentMode === 'combined' ? extractBaseNote(target) : target;
	const isTargetNote = (note) => {
		return currentMode === 'combined' ?
			extractBaseNote(note) === targetBase :
			note === target;
	};

	const nonTargetNotes = availableNotes.filter(note => !isTargetNote(note));
	const possibleTargets = availableNotes.filter(note => isTargetNote(note));

	let sequence = [];

	sequence.push(nonTargetNotes[Math.floor(Math.random() * nonTargetNotes.length)]);

	let remainingNotes = [];
	for (let i = 0; i < 4; i++) {
		const randomTarget = possibleTargets[Math.floor(Math.random() * possibleTargets.length)];
		remainingNotes.push(randomTarget);
	}
	for (let i = 0; i < 11; i++) {
		remainingNotes.push(nonTargetNotes[Math.floor(Math.random() * nonTargetNotes.length)]);
	}

	for (let i = remainingNotes.length - 1; i > 0; i--) {
		const j = Math.floor(Math.random() * (i + 1));
		[remainingNotes[i], remainingNotes[j]] = [remainingNotes[j], remainingNotes[i]];
	}

	sequence.push(...remainingNotes);
	return sequence;
}

function validateSequenceConstraints(sequence, target) {
	const targetBase = currentMode === 'combined' ? extractBaseNote(target) : target;
	const isTargetNote = (note) => {
		return currentMode === 'combined' ?
			extractBaseNote(note) === targetBase :
			note === target;
	};

	let violations = [];

	if (isTargetNote(sequence[0])) {
		violations.push('First note is target note');
	}

	for (let i = 0; i < sequence.length - 1; i++) {
		if (isTargetNote(sequence[i]) && isTargetNote(sequence[i + 1])) {
			violations.push(`Consecutive targets at positions ${i + 1} and ${i + 2}`);
		}
	}

	const targetCount = sequence.filter(note => isTargetNote(note)).length;
	if (targetCount !== 4) {
		violations.push(`Wrong target count: ${targetCount} (should be 4)`);
	}

	if (violations.length > 0) {
		console.warn('Sequence constraint violations:', violations);
	} else {
		console.log('✓ All sequence constraints satisfied');
	}
}

function playNextNote() {
	if (currentNoteIndex >= 16 || !isSequencePlaying) {
		endSequence();
		return;
	}

	const noteToPlay = noteSequence[currentNoteIndex];
	const positionNumber = currentNoteIndex + 1;

	const isTargetNote = currentMode === 'combined' ?
		extractBaseNote(noteToPlay) === extractBaseNote(targetNote) :
		noteToPlay === targetNote;

	console.log(`Playing note ${positionNumber}/16: ${getDisplayName(noteToPlay)} ${isTargetNote ? '(TARGET!)' : ''}`);

	const audio = getAudioFromKey(noteToPlay);
	if (audio) {
		audio.currentTime = 0;
		audio.play();
	} else {
		console.error(`Failed to play audio for note: ${noteToPlay}`);
	}

	const noteStartTime = Date.now();

	let responded = false;
	const responseHandler = (e) => {
		// Accept both Space and Backspace keys
		if ((e.code === 'Space' || e.code === 'Backspace') && !responded) {
			// Prevent default browser behavior (scrolling for Space, navigation for Backspace)
			e.preventDefault();

			responded = true;
			const reactionTime = Date.now() - noteStartTime;

			console.log(`Response detected! RT: ${reactionTime}ms, Target: ${isTargetNote}`);

			if (reactionTime <= 1750) {
				totalHits++;
				if (isTargetNote) {
					correctHits++;
					reactionTimes.push(reactionTime);
					showFeedback(true, reactionTime);
				} else {
					showFeedback(false, reactionTime);
				}
			}

			document.removeEventListener('keydown', responseHandler);
		}
	};

	document.addEventListener('keydown', responseHandler);

	setTimeout(() => {
		audio.pause();
	}, 1500);

	noteTimeout = setTimeout(() => {
		document.removeEventListener('keydown', responseHandler);
		currentNoteIndex++;
		const nextDelay = responded ? 500 : 0;

		setTimeout(playNextNote, nextDelay);
	}, 2000);
}

function endSequence() {
	isSequencePlaying = false;
	clearTimeout(noteTimeout);

	// Hide cancel button when sequence ends
	cancelTrialBtn.style.display = 'none';

	console.log(`Trial ${currentTrial} complete. Moving to next trial in 1500ms...`);

	setTimeout(() => {
		nextTrial();
	}, 1500);
}

function handleSpacebar(e) {
	// Handled in playNextNote
}

function showFeedback(correct, reactionTime) {
	const feedback = document.getElementById('feedback');
	feedback.className = 'feedback';

	if (correct) {
		feedback.classList.add('correct');
		feedback.textContent = `✓ Correct! RT: ${reactionTime}ms`;
	} else {
		feedback.classList.add('incorrect');
		feedback.textContent = `✗ False alarm! RT: ${reactionTime}ms`;
	}

	feedback.classList.add('show');

	setTimeout(() => {
		clearFeedback();
	}, 500);
}

function clearFeedback() {
	const feedback = document.getElementById('feedback');
	feedback.className = 'feedback empty';
	feedback.textContent = 'Feedback will appear here';
}

function endTraining() {
	// Stop all audio playback
	stopAllAudio();
	isSequencePlaying = false;
	clearTimeout(noteTimeout);

	// Hide cancel button
	cancelTrialBtn.style.display = 'none';

	// Hide response button and input methods
	responseButton.classList.remove('show');
	inputMethods.classList.remove('show');

	// Update UI to show training is complete
	document.getElementById('targetNote').textContent = 'Training Complete!';
	document.getElementById('phaseIndicator').textContent = `Training complete! ${correctHits} correct hits out of ${totalHits} total responses.`;

	// Re-enable start button and randomize toggle
	document.getElementById('startBtn').style.display = 'block';
	document.getElementById('startBtn').textContent = 'Start Again';
	randomizeToggle.style.pointerEvents = 'auto';
	randomizeToggle.style.opacity = '1';
}
