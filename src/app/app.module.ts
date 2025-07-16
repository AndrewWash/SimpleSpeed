import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { FormsModule } from '@angular/forms';

import { AppComponent } from './app.component';
import { GrandStaffComponent } from './shared/components/grand-staff/grand-staff.component';
import { InstrumentSelectionComponent } from './shared/components/instrument-selection/instrument-selection.component';
import { GameSelectionComponent } from './shared/components/game-selection/game-selection.component';
import { SimpleSpeedComponent } from './features/simple-speed/components/simple-speed.component';

@NgModule({
  declarations: [
    AppComponent
  ],
	imports: [
		BrowserModule,
		FormsModule,
		GrandStaffComponent,
		InstrumentSelectionComponent,
		GameSelectionComponent,
		SimpleSpeedComponent
	],
  providers: [],
  bootstrap: [AppComponent]
})
export class AppModule { }
