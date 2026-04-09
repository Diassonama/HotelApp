import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormsModule } from '@angular/forms';

// Angular Material
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { MatRadioModule } from '@angular/material/radio';
import { MatCardModule } from '@angular/material/card';
import { MatDividerModule } from '@angular/material/divider';
import { MatTooltipModule } from '@angular/material/tooltip';

import { ConsumoHospedeComponent } from './consumo-hospede.component';
import { ConsumoHospedePageComponent } from './consumo-hospede-page.component';
import { ConsumoHospedeRoutingModule } from './consumo-hospede-routing.module';

@NgModule({
  declarations: [
    ConsumoHospedeComponent,
    ConsumoHospedePageComponent
  ],
  imports: [
    CommonModule,
    ReactiveFormsModule,
    FormsModule,
    ConsumoHospedeRoutingModule,
    MatButtonModule,
    MatIconModule,
    MatInputModule,
    MatFormFieldModule,
    MatSelectModule,
    MatRadioModule,
    MatCardModule,
    MatDividerModule,
    MatTooltipModule
  ],
  exports: [
    ConsumoHospedeComponent,
    ConsumoHospedePageComponent
  ]
})
export class ConsumoHospedeModule { }
