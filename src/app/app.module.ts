import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { FormsModule } from '@angular/forms';

import { AppComponent } from './app.component';
import { GrandStaffComponent } from './shared/components/grand-staff/grand-staff.component';
import { DoubleGrandStaffComponent } from './shared/components/double-grand-staff/double-grand-staff.component';
import { InstrumentSelectionComponent } from './shared/components/instrument-selection/instrument-selection.component';
import { GameSelectionComponent } from './shared/components/game-selection/game-selection.component';
import { SimpleSpeedComponent } from './features/simple-speed/components/simple-speed.component';
import { NoteIdentifierComponent } from './features/note-identifier/components/note-identifier.component';
import { IntervalIdentifierComponent } from './features/interval-identifier/components/interval-identifier.component';

@NgModule({
  declarations: [
    AppComponent
  ],
	imports: [
		BrowserModule,
		FormsModule,
		GrandStaffComponent,
		DoubleGrandStaffComponent,
		InstrumentSelectionComponent,
		GameSelectionComponent,
		SimpleSpeedComponent,
		NoteIdentifierComponent,
		IntervalIdentifierComponent
	],
  providers: [],
  bootstrap: [AppComponent]
})
export class AppModule { }
