import {
  Component,
  Input,
  Output,
  EventEmitter,
  OnInit,
  ViewChildren,
  QueryList
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { GrandStaffComponent } from '../grand-staff/grand-staff.component';
import { GrandStaffContextService } from '../grand-staff/grand-staff-context.service';

@Component({
  selector: 'app-double-grand-staff',
  templateUrl: './double-grand-staff.component.html',
  styleUrls: ['./double-grand-staff.component.css'],
  standalone: true,
  imports: [CommonModule, GrandStaffComponent]
})
export class DoubleGrandStaffComponent implements OnInit {
  @Input() showNoteNames: boolean = false;
  @Input() isSharpMode: boolean = false;
  @Output() noteSelected = new EventEmitter<any>();
  @Output() noteClicked = new EventEmitter<any>();
  
  @ViewChildren(GrandStaffComponent) grandStaffs!: QueryList<GrandStaffComponent>;

  constructor(private readonly grandStaffContextService: GrandStaffContextService) {}

  ngOnInit(): void {
  }

  /**
   * Toggles between sharp and flat mode
   */
  toggleSharpMode(): void {
    this.isSharpMode = !this.isSharpMode;
  }

  /**
   * Handles note selection from either staff
   * @param note The selected note
   */
  onNoteSelected(note: any): void {
    this.noteSelected.emit(note);
  }

  /**
   * Handles note clicks from either staff
   * @param note The clicked note
   */
  onNoteClicked(note: any): void {
    this.noteClicked.emit(note);
  }

  /**
   * Resets both staffs
   */
  reset(): void {
    this.grandStaffContextService.clearNote();
  }

  /**
   * Toggles note names visibility
   */
  toggleNoteNames(): void {
    this.showNoteNames = !this.showNoteNames;
  }

  /**
   * Shows the correct note on the appropriate staff
   * @param noteInfo The correct note information
   */
  showCorrectNote(noteInfo: any): void {
    if (!noteInfo) return;
    
    // Determine which staff should show the note based on the octave
    // Typically, notes with octave 4 and above go on treble clef, below 4 on bass clef
    const octaveNum = parseInt(noteInfo.octave);
    const staffIndex = octaveNum >= 4 ? 0 : 1; // 0 for treble, 1 for bass
    
    const staffArray = this.grandStaffs.toArray();
    if (staffArray.length > staffIndex) {
      staffArray[staffIndex].showCorrectNote(noteInfo);
    }
  }
  
  /**
   * Shows a user note on the appropriate staff
   * @param noteInfo The note information
   * @param noteIndex The index of the note (0 for first, 1 for second)
   */
  showUserNote(noteInfo: any, noteIndex: number): void {
    if (!noteInfo) return;
    
    // Determine which staff should show the note based on the octave
    const octaveNum = parseInt(noteInfo.octave);
    const staffIndex = octaveNum >= 4 ? 0 : 1; // 0 for treble, 1 for bass
    
    const staffArray = this.grandStaffs.toArray();
    if (staffArray.length > staffIndex) {
      // Show the note on the appropriate staff
      staffArray[staffIndex].showUserNote(noteInfo, noteIndex);
    }
  }
}