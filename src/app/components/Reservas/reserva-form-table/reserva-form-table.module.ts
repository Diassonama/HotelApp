import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormsModule } from '@angular/forms';
import { NgbModule } from '@ng-bootstrap/ng-bootstrap';
import { MatSnackBarModule } from '@angular/material/snack-bar';

import { ReservaFormTableComponent } from './reserva-form-table.component';

@NgModule({
  declarations: [
    ReservaFormTableComponent
  ],
  imports: [
    CommonModule,
    ReactiveFormsModule,
    FormsModule,
    NgbModule,
    MatSnackBarModule
  ],
  exports: [
    ReservaFormTableComponent
  ]
})
export class ReservaFormTableModule { }
