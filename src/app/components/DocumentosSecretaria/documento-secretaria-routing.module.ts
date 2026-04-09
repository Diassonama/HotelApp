import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { DocumentosSecretariaListComponent } from './documentos-secretaria-list/documentos-secretaria-list.component';

const routes: Routes = [
  {path: '', component: DocumentosSecretariaListComponent}
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class DocumentoSecretariaRoutingModule { }
