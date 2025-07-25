import {
	Component,
	ElementRef,
	Input,
	OnInit,
	Output,
	EventEmitter,
	ViewChild,
	AfterViewInit,
	ChangeDetectorRef
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { GrandStaffContextService } from './grand-staff-context.service';

@Component({
  selector: 'app-grand-staff',
  templateUrl: './grand-staff.component.html',
  styleUrls: ['./grand-staff.component.css'],
  standalone: true,
  imports: [CommonModule]
})
export class GrandStaffComponent implements OnInit, AfterViewInit {
  @Input() showNoteNames: boolean = false;
  @Input() clefType: 'treble' | 'bass' = 'treble'; // Default to treble clef
	@Input() isSharpMode: boolean = false;
  @Output() noteSelected = new EventEmitter<any>();
  @Output() noteClicked = new EventEmitter<any>();
  @ViewChild('grandStaffCanvas') canvasRef!: ElementRef<HTMLCanvasElement>;

  // Constants for staff rendering
  private readonly STAFF_LINES = 5;
  private readonly LINE_SPACING = 11;
  private readonly STAFF_WIDTH = 600;
  private readonly STAFF_HEIGHT = 100;
  private readonly STAFF_MARGIN = 50;
  //private readonly CLEF_WIDTH = 40;
  private readonly NOTE_RADIUS = 8;

  // State variables
  private canvasContext!: CanvasRenderingContext2D;
  private hoveredNote: any = null;
  private selectedNote: any = null;
  private userNotes: any[] = [null, null]; // Array to store user notes [firstNote, secondNote]
  private hasCorrectNote: boolean = false; // Flag to track if we're showing a correct answer note

  // Note positions on the grand staff (relative to the middle line of the treble clef)
  private readonly notePositions: { [key: string]: number } = {
    // Treble clef (G clef) - Middle C is 10 positions below the middle line
    'C4': 10, 'CSharp4': 10, 'D4': 9, 'DSharp4': 9, 'E4': 8, 'F4': 7, 'FSharp4': 7,
    'G4': 6, 'GSharp4': 6, 'A4': 5, 'ASharp4': 5, 'B4': 4, 'C5': 3, 'CSharp5': 3,
    'D5': 2, 'DSharp5': 2, 'E5': 1, 'F5': 0, 'FSharp5': 0, 'G5': -1, 'GSharp5': -1, 'A5': -2, 'ASharp5': -2, 'B5': -3,

    // Bass clef (F clef) - Middle C is 2 positions above the middle line
    'C2': 24, 'CSharp2': 24, 'D2': 23, 'DSharp2': 23, 'E2': 22, 'F2': 21, 'FSharp2': 21,
    'G2': 20, 'GSharp2': 20, 'A2': 19, 'ASharp2': 19, 'B2': 18, 'C3': 17, 'CSharp3': 17,
    'D3': 16, 'DSharp3': 16, 'E3': 15, 'F3': 14, 'FSharp3': 14, 'G3': 13, 'GSharp3': 13,
    'A3': 12, 'ASharp3': 12, 'B3': 11
  };

  constructor(private readonly grandStaffContextService: GrandStaffContextService) {
	  this.grandStaffContextService.clearNote$.pipe(
		  takeUntilDestroyed()
	  ).subscribe(() => {
			this.clearAllNotes(); // Use clearAllNotes to clear all notes including correct notes
	  });
  }

  ngOnInit(): void {
  }

  ngAfterViewInit(): void {
    this.initializeCanvas();
  }

  // Initialize the canvas
  private initializeCanvas(): void {
    const canvas = this.canvasRef.nativeElement;
    canvas.width = this.STAFF_WIDTH;
    canvas.height = this.STAFF_HEIGHT;

    // Get the canvas context
    const context = canvas.getContext('2d');
    if (!context) {
      console.error('Could not get canvas context');
      return;
    }

    this.canvasContext = context;

    // Draw the initial staff
    this.drawGrandStaff();
  }

  // Draw the staff with the specified clef
  private drawGrandStaff(): void {
    // Clear the canvas
    this.canvasContext.clearRect(0, 0, this.STAFF_WIDTH, this.STAFF_HEIGHT);

    // Calculate position - center the staff vertically in the canvas
    const staffY = this.STAFF_HEIGHT / 2 - (this.STAFF_LINES * this.LINE_SPACING) / 2;

    // Draw staff lines
    this.drawStaffLines(staffY);

    // Draw clef symbol based on the selected clef type
    if (this.clefType === 'treble') {
      this.drawTrebleClef(this.STAFF_MARGIN, staffY);
    } else {
      this.drawBassClef(this.STAFF_MARGIN, staffY);
    }

    // Draw note names if enabled
    if (this.showNoteNames) {
      this.drawNoteNames(staffY);
    }

    // Draw hovered note if any
    if (this.hoveredNote) {
      this.drawNote(this.hoveredNote, true);
    }

    // Draw user notes if any
    for (let i = 0; i < this.userNotes.length; i++) {
      if (this.userNotes[i]) {
        // If the note is marked as correct, use green color, otherwise use blue/purple
        if (this.userNotes[i].isCorrect) {
          // Use green color for correct notes
          this.drawNote(this.userNotes[i], false, true, '#2ecc71');
        } else {
          // Use different colors for first and second note
          const noteColor = i === 0 ? '#3498db' : '#9b59b6'; // Blue for first, Purple for second
          this.drawNote(this.userNotes[i], false, true, noteColor);
        }
      }
    }

    // Draw selected note if any (for backward compatibility)
    if (this.selectedNote) {
      this.drawNote(this.selectedNote, false, true);
    }
  }

  // Draw staff lines
  private drawStaffLines(startY: number): void {
    this.canvasContext.strokeStyle = '#000000';
    this.canvasContext.lineWidth = 2;

    for (let i = 0; i < this.STAFF_LINES; i++) {
      this.canvasContext.beginPath();
      this.canvasContext.moveTo(this.STAFF_MARGIN, startY + i * this.LINE_SPACING);
      this.canvasContext.lineTo(this.STAFF_WIDTH - this.STAFF_MARGIN, startY + i * this.LINE_SPACING);
      this.canvasContext.stroke();
    }
  }

  // Draw a ledger line
  private drawLedgerLine(x: number, y: number, width: number): void {
    this.canvasContext.strokeStyle = '#000000';
    this.canvasContext.lineWidth = 2;

    this.canvasContext.beginPath();
    this.canvasContext.moveTo(x - width / 2, y);
    this.canvasContext.lineTo(x + width / 2, y);
    this.canvasContext.stroke();
  }

  // Draw treble clef symbol (simplified)
  private drawTrebleClef(x: number, y: number): void {
    this.canvasContext.fillStyle = '#000000';
    this.canvasContext.font = '60px serif';
    this.canvasContext.fillText('𝄞', x, y + 4 * this.LINE_SPACING);
  }

  // Draw bass clef symbol (simplified)
  private drawBassClef(x: number, y: number): void {
    this.canvasContext.fillStyle = '#000000';
    this.canvasContext.font = '40px serif';
    this.canvasContext.fillText('𝄢', x, y + 3 * this.LINE_SPACING);
  }

  // Draw note names for the selected clef
  private drawNoteNames(staffY: number): void {
    this.canvasContext.fillStyle = '#666666';
    this.canvasContext.font = '22px sans-serif';

  //   // Draw note names for common positions
  //   const noteNamePositions: { [key: string]: { x: number, y: number } } = {
  //     'C2': { x: this.STAFF_WIDTH - 40, y: bassStaffY + 24 * this.LINE_SPACING / 2 },
  //     'D2': { x: this.STAFF_WIDTH - 40, y: bassStaffY + 23 * this.LINE_SPACING / 2 },
  //     'E2': { x: this.STAFF_WIDTH - 40, y: bassStaffY + 22 * this.LINE_SPACING / 2 },
  //     'F2': { x: this.STAFF_WIDTH - 40, y: bassStaffY + 21 * this.LINE_SPACING / 2 },
  //     'G2': { x: this.STAFF_WIDTH - 40, y: bassStaffY + 20 * this.LINE_SPACING / 2 },
  //     'A2': { x: this.STAFF_WIDTH - 40, y: bassStaffY + 19 * this.LINE_SPACING / 2 },
  //     'B2': { x: this.STAFF_WIDTH - 40, y: bassStaffY + 18 * this.LINE_SPACING / 2 },
  //     'C3': { x: this.STAFF_WIDTH - 40, y: bassStaffY + 17 * this.LINE_SPACING / 2 },
  //     'D3': { x: this.STAFF_WIDTH - 40, y: bassStaffY + 16 * this.LINE_SPACING / 2 },
  //     'E3': { x: this.STAFF_WIDTH - 40, y: bassStaffY + 15 * this.LINE_SPACING / 2 },
  //     'F3': { x: this.STAFF_WIDTH - 40, y: bassStaffY + 14 * this.LINE_SPACING / 2 },
  //     'G3': { x: this.STAFF_WIDTH - 40, y: bassStaffY + 13 * this.LINE_SPACING / 2 },
  //     'A3': { x: this.STAFF_WIDTH - 40, y: bassStaffY + 12 * this.LINE_SPACING / 2 },
  //     'B3': { x: this.STAFF_WIDTH - 40, y: bassStaffY + 11 * this.LINE_SPACING / 2 },
  //     'C4': { x: this.STAFF_WIDTH - 40, y: trebleStaffY + 10 * this.LINE_SPACING / 2 }, // Middle C - ledger line below treble clef
  //     'D4': { x: this.STAFF_WIDTH - 40, y: trebleStaffY + 9 * this.LINE_SPACING / 2 },
  //     'E4': { x: this.STAFF_WIDTH - 40, y: trebleStaffY + 8 * this.LINE_SPACING / 2 },
  //     'F4': { x: this.STAFF_WIDTH - 40, y: trebleStaffY + 7 * this.LINE_SPACING / 2 },
  //     'G4': { x: this.STAFF_WIDTH - 40, y: trebleStaffY + 6 * this.LINE_SPACING / 2 },
  //     'A4': { x: this.STAFF_WIDTH - 40, y: trebleStaffY + 5 * this.LINE_SPACING / 2 },
  //     'B4': { x: this.STAFF_WIDTH - 40, y: trebleStaffY + 4 * this.LINE_SPACING / 2 },
  //     'C5': { x: this.STAFF_WIDTH - 40, y: trebleStaffY + 3 * this.LINE_SPACING / 2 },
  //     'D5': { x: this.STAFF_WIDTH - 40, y: trebleStaffY + 2 * this.LINE_SPACING / 2 },
  //     'E5': { x: this.STAFF_WIDTH - 40, y: trebleStaffY + 1 * this.LINE_SPACING / 2 },
  //     'F5': { x: this.STAFF_WIDTH - 40, y: trebleStaffY + 0 * this.LINE_SPACING / 2 },
  //     'G5': { x: this.STAFF_WIDTH - 40, y: trebleStaffY - 1 * this.LINE_SPACING / 2 },
  //     'A5': { x: this.STAFF_WIDTH - 40, y: trebleStaffY - 2 * this.LINE_SPACING / 2 },
  //     'B5': { x: this.STAFF_WIDTH - 40, y: trebleStaffY - 3 * this.LINE_SPACING / 2 },
  //   };
  //
  //   for (const note in noteNamePositions) {
  //     const pos = noteNamePositions[note];
  //     this.canvasContext.fillText(note, pos.x, pos.y);
  //   }
  }
  // Draw a note on the staff
  private drawNote(noteInfo: any, isHovered = false, isSelected = false, customColor?: string): void {
    const { note, octave, isSharp } = noteInfo;
    const noteKey = `${note}${octave}`;

    // Get the position from the notePositions map
    const position = this.notePositions[noteKey];

    if (position === undefined) {
      console.error(`Position not defined for note: ${noteKey}`);
      return;
    }

    // Calculate the staff Y position (centered in the canvas)
    const staffY = this.STAFF_HEIGHT / 2 - (this.STAFF_LINES * this.LINE_SPACING) / 2;

    // Check if the note belongs to the current clef
    const isTrebleNote = position <= 10;
    const isBassNote = position >= 11;

    // Only draw notes that belong to the selected clef
    if ((this.clefType === 'treble' && !isTrebleNote) || (this.clefType === 'bass' && !isBassNote)) {
      return;
    }

    // Calculate the y position based on the selected clef
    let y;
    if (this.clefType === 'treble') {
      // Treble clef - position relative to the staff
      y = staffY + position * this.LINE_SPACING / 2;
    } else {
      // Bass clef - adjust position to be relative to the staff
      y = staffY + (position - 12) * this.LINE_SPACING / 2;
    }

    // Calculate the x position (centered in the staff)
    const x = this.STAFF_WIDTH / 2;

    // Draw ledger lines if needed
    // Check if the note is off the main staff lines
    let isOffStaff = false;

    if (this.clefType === 'treble') {
      // Treble staff: positions 0, 2, 4, 6, 8 (F5 to E4)
      isOffStaff = position > 8 || position < 0;
    } else {
      // Bass staff: positions 12, 14, 16, 18, 20 (A3 to G2)
      isOffStaff = position > 20 || position < 12;
    }

    if (isOffStaff) {
      // Calculate how many ledger lines are needed
      let ledgerLinesNeeded = 0;

      if (this.clefType === 'treble') {
        if (position <= 0) {
          // Above treble staff
          ledgerLinesNeeded = Math.floor(Math.abs(position) / 2) + 1;
          for (let i = 1; i <= ledgerLinesNeeded; i++) {
            this.drawLedgerLine(x, staffY - i * this.LINE_SPACING, 20);
          }
        } else if (position > 8) {
          // Below treble staff
          ledgerLinesNeeded = Math.floor((position - 8) / 2);
          for (let i = 1; i <= ledgerLinesNeeded; i++) {
            this.drawLedgerLine(x, staffY + 4 * this.LINE_SPACING + i * this.LINE_SPACING, 20);
          }
        }
      } else {
        if (position < 12) {
          // Above bass staff
          ledgerLinesNeeded = Math.floor((12 - position) / 2);
          for (let i = 1; i <= ledgerLinesNeeded; i++) {
            this.drawLedgerLine(x, staffY - i * this.LINE_SPACING, 20);
          }
        } else if (position > 20) {
          // Below bass staff
          ledgerLinesNeeded = Math.floor((position - 20) / 2);
          for (let i = 1; i <= ledgerLinesNeeded; i++) {
            this.drawLedgerLine(x, staffY + 4 * this.LINE_SPACING + i * this.LINE_SPACING, 20);
          }
        }
      }
    }

    // Determine note color
    let fillColor = '#000000';
    if (customColor) {
      // Use custom color if provided
      fillColor = customColor;
    } else if (isHovered) {
      fillColor = '#3498db';
    } else if (isSelected) {
      // If the note is marked as correct, use green color
      if (noteInfo.isCorrect) {
        fillColor = '#2ecc71'; // Green color for correct note
      } else {
        fillColor = '#3498db';
      }
    }

    // Draw the note
    this.canvasContext.fillStyle = fillColor;
    this.canvasContext.beginPath();
    this.canvasContext.ellipse(x, y, this.NOTE_RADIUS, this.NOTE_RADIUS * 0.8, 0, 0, 2 * Math.PI);
    this.canvasContext.fill();

    // Draw sharp sign if needed
    if (isSharp) {
      this.canvasContext.fillStyle = fillColor;
      this.canvasContext.font = '16px serif';
      this.canvasContext.fillText('♯', x - 20, y + 5);
    }

    // Draw note name only if enabled
    if (this.showNoteNames) {
      // Determine note name color
      let nameColor = '#ff0000';
      if (isHovered) {
        nameColor = '#3498db';
      } else if (isSelected) {
        // If the note is marked as correct, use green color
        if (noteInfo.isCorrect) {
          nameColor = '#2ecc71'; // Green color for correct note
        } else {
          nameColor = '#3498db';
        }
      }

      this.canvasContext.fillStyle = nameColor;
      this.canvasContext.font = '18px sans-serif';
      this.canvasContext.fillText(noteKey, x + 15, y + 5);
    }
  }

  // Handle click on the staff
  onCanvasClick(event: MouseEvent): void {
    // Get the click coordinates relative to the canvas
    const rect = this.canvasRef.nativeElement.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;

    // Determine which note was clicked
    let clickedNote = this.getNoteFromPosition(x, y);

    if (clickedNote) {
      // If sharp mode is enabled and the note can have a sharp version
      if (this.isSharpMode && this.canBeSharp(clickedNote.note)) {
        // Convert to sharp version if it's not already sharp
        if (!clickedNote.isSharp) {
          clickedNote = {...clickedNote, isSharp: true};
        }
      }

      // Don't clear notes if we have a correct note displayed
      if (!this.hasCorrectNote) {
        this.grandStaffContextService.clearNote();
      }
      
      this.selectedNote = clickedNote;
      this.noteSelected.emit(clickedNote);
      this.noteClicked.emit(clickedNote);
      this.drawGrandStaff();
    }
  }

  // Handle hover on the staff
  onCanvasMouseMove(event: MouseEvent): void {
    // Get the hover coordinates relative to the canvas
    const rect = this.canvasRef.nativeElement.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;

    // Determine which note is being hovered
    const newHoveredNote = this.getNoteFromPosition(x, y);

    // Only redraw if the hovered note has changed
    if (JSON.stringify(newHoveredNote) !== JSON.stringify(this.hoveredNote)) {
      this.hoveredNote = newHoveredNote;
      this.drawGrandStaff();
    }
  }

  // Handle mouse out from the staff
  onCanvasMouseOut(): void {
    this.hoveredNote = null;
    this.drawGrandStaff();
  }

  // Get note from position
  private getNoteFromPosition(x: number, y: number): any {
    // Only consider clicks in the staff area
    if (x < this.STAFF_MARGIN || x > this.STAFF_WIDTH - this.STAFF_MARGIN) {
      return null;
    }

    // Calculate the staff Y position (centered in the canvas)
    const staffY = this.STAFF_HEIGHT / 2 - (this.STAFF_LINES * this.LINE_SPACING) / 2;

    // Calculate the position on the staff based on the selected clef
    let position;
    if (this.clefType === 'treble') {
      position = Math.round((y - staffY) / (this.LINE_SPACING / 2));
    } else {
      position = Math.round((y - staffY) / (this.LINE_SPACING / 2)) + 12;
    }

    // Find notes that belong to the current clef
    const validNotes = Object.keys(this.notePositions).filter(noteKey => {
      const pos = this.notePositions[noteKey];
      if (this.clefType === 'treble') {
        return pos <= 10; // Treble clef notes
      } else {
        return pos >= 11; // Bass clef notes
      }
    });

    // Find the note that corresponds to this position among valid notes
    for (const noteKey of validNotes) {
      if (this.notePositions[noteKey] === position) {
        const note = noteKey.replace(/\d+$/, '');
        const octave = noteKey.slice(-1);

        return {
          note,
          octave,
          isSharp: note.includes('Sharp')
        };
      }
    }

    // If no exact match, find the closest note among valid notes
    let closestNote = null;
    let minDistance = Infinity;

    for (const noteKey of validNotes) {
      const distance = Math.abs(this.notePositions[noteKey] - position);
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

  // Public methods that can be called from parent components

  // Toggle sharp mode
  toggleSharpMode(): void {
    this.isSharpMode = !this.isSharpMode;
    // Redraw if there's a selected note to update its display
    if (this.selectedNote) {
      this.drawGrandStaff();
    }
  }

  // Check if a note can have a sharp version (E and B cannot have sharps)
  private canBeSharp(note: string): boolean {
    // Notes that can have sharps: C, D, F, G, A
    return !note.includes('E') && !note.includes('B') && !note.includes('Sharp');
  }



  // Reset the grand staff but preserve correct notes
  reset(): void {
    // If we have a correct note displayed, preserve it
    if (!this.hasCorrectNote) {
      this.selectedNote = null;
    }
    this.userNotes = [null, null]; // Clear user notes
    this.drawGrandStaff();
  }
  
  // Clear all notes including correct notes
  clearAllNotes(): void {
    this.selectedNote = null;
    this.userNotes = [null, null]; // Clear user notes
    this.hasCorrectNote = false; // Reset the correct note flag
    this.drawGrandStaff();
  }

  // Get the selected note
  getSelectedNote(): string | null {
    if (!this.selectedNote) {
      return null;
    }

    return `piano_${this.selectedNote.note}${this.selectedNote.octave}`;
  }


  // Show the correct note
  showCorrectNote(noteInfo: any): void {
    if (!noteInfo) {
      return;
    }

    this.selectedNote = {
      note: noteInfo.note,
      octave: noteInfo.octave,
      isSharp: noteInfo.isSharp,
      isCorrect: true  // Mark as correct to display in green
    };
    
    this.hasCorrectNote = true; // Set flag to indicate we're showing a correct answer

    this.drawGrandStaff();
  }
  
  /**
   * Shows a user note at the specified index
   * @param noteInfo The note information
   * @param noteIndex The index of the note (0 for first, 1 for second)
   */
  showUserNote(noteInfo: any, noteIndex: number): void {
    if (!noteInfo || noteIndex < 0 || noteIndex >= this.userNotes.length) {
      return;
    }
    
    this.userNotes[noteIndex] = {
      note: noteInfo.note,
      octave: noteInfo.octave,
      isSharp: noteInfo.isSharp,
      isCorrect: noteInfo.isCorrect // Preserve the isCorrect property
    };
    
    this.drawGrandStaff();
  }

  // Toggle note names
  toggleNoteNames(show: boolean): void {
    this.showNoteNames = show;
    this.drawGrandStaff();
  }
}
