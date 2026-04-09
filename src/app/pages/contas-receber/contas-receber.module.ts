import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormsModule } from '@angular/forms';
import { ContasReceberRoutingModule } from './contas-receber-routing.module';
import { ContasReceberComponent } from './contas-receber.component';

@NgModule({
  declarations: [
    ContasReceberComponent
  ],
  imports: [
    CommonModule,
    ReactiveFormsModule,
    FormsModule,
    ContasReceberRoutingModule
  ]
})
export class ContasReceberModule { }
