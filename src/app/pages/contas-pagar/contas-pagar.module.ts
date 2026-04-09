import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormsModule } from '@angular/forms';
import { ContasPagarRoutingModule } from './contas-pagar-routing.module';
import { ContasPagarComponent } from './contas-pagar.component';

@NgModule({
  declarations: [
    ContasPagarComponent
  ],
  imports: [
    CommonModule,
    ReactiveFormsModule,
    FormsModule,
    ContasPagarRoutingModule
  ]
})
export class ContasPagarModule { }
