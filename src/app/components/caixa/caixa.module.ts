import { CommonModule } from '@angular/common';
import { CUSTOM_ELEMENTS_SCHEMA, NgModule } from '@angular/core';
import { NgbModule } from '@ng-bootstrap/ng-bootstrap';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';

// Angular Material Modules
import { MatSelectModule } from '@angular/material/select';
import { MatOptionModule, MatNativeDateModule } from '@angular/material/core';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBarModule } from '@angular/material/snack-bar';
import { MatTooltipModule } from '@angular/material/tooltip';

import { CaixaRoutingModule } from './caixa-routing.module';
import { FormularioModule } from '../formulario.module';
import { AberturaCaixaComponent } from './abertura-caixa/abertura-caixa.component';
import { CaixaGestaoComponent } from './caixa-gestao/caixa-gestao.component';

@NgModule({
  declarations: [
    AberturaCaixaComponent,
    CaixaGestaoComponent
  ],
  imports: [
    CommonModule,
    CaixaRoutingModule,
    FormsModule,
    ReactiveFormsModule,
    NgbModule,
    FormularioModule,

    // Angular Material Modules
    MatSelectModule,
    MatOptionModule,
    MatInputModule,
    MatFormFieldModule,
    MatIconModule,
    MatButtonModule,
    MatDatepickerModule,
    MatNativeDateModule,
    MatProgressSpinnerModule,
    MatSnackBarModule,
    MatTooltipModule
  ],
  schemas: [CUSTOM_ELEMENTS_SCHEMA]
})
export class CaixaModule { }
