import {
  Component,
  Input,
  Output,
  EventEmitter,
  OnInit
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
   * @param show Whether to show note names
   */
  toggleNoteNames(show: boolean): void {
    this.showNoteNames = show;
  }
}