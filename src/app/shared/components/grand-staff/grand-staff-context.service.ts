import { Injectable } from '@angular/core';
import { Subject } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class GrandStaffContextService {
	private clearNoteSubject = new Subject<void>();
	public clearNote$ = this.clearNoteSubject.asObservable();

	public clearNote() {
		this.clearNoteSubject.next();
	}
}