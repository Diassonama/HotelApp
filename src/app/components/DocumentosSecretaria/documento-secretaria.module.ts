import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { DocumentoSecretariaRoutingModule } from './documento-secretaria-routing.module';
import { FormularioModule } from '../formulario.module';
import { DocumentosSecretariaListComponent } from './documentos-secretaria-list/documentos-secretaria-list.component';


@NgModule({
  declarations: [DocumentosSecretariaListComponent],
  imports: [
    CommonModule,
    DocumentoSecretariaRoutingModule,
    FormularioModule
  ]
})
export class DocumentoSecretariaModule { }
