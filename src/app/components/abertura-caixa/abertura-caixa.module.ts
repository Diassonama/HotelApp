import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormsModule } from '@angular/forms';
import { AberturaCaixaComponent } from './abertura-caixa.component';

@NgModule({
  declarations: [
    AberturaCaixaComponent
  ],
  imports: [
    CommonModule,
    ReactiveFormsModule,
    FormsModule
  ],
  exports: [
    AberturaCaixaComponent
  ]
})
export class AberturaCaixaModule { }
