import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { FormsModule } from '@angular/forms';

import { AppComponent } from './app.component';
import { GrandStaffComponent } from './shared/components/grand-staff/grand-staff.component';
import { InstrumentSelectionComponent } from './shared/components/instrument-selection/instrument-selection.component';

@NgModule({
  declarations: [
    AppComponent
  ],
	imports: [
		BrowserModule,
		FormsModule,
		GrandStaffComponent,
		InstrumentSelectionComponent
	],
  providers: [],
  bootstrap: [AppComponent]
})
export class AppModule { }
