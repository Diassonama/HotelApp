import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ApartamentoRackComponent } from './apartamento-rack.component';
import { ApartamentoRountingModule } from './apartamento-rounting.module';
import { NgbModule } from '@ng-bootstrap/ng-bootstrap';
import { FormularioModule } from '../../formulario.module';
import { ContasClienteModule } from '../../contas-cliente/contas-cliente.module';



/* @NgModule({
  declarations: [],
  imports: [
    CommonModule
  ]
}) */


@NgModule({
  declarations: [ApartamentoRackComponent],
  imports: [
   // CommonModule,
    ApartamentoRountingModule,
    NgbModule,
    FormularioModule,
    ContasClienteModule
  ]
})
export class ApartamentoRackModule { }
