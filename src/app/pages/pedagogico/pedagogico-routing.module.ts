import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { CadastroNotaFormComponent } from './cadastro-nota-form/cadastro-nota-form.component';
//import { CadastroNotaFormComponent } from './cadastro-nota-form/cadastro-nota-form.component';

const routes: Routes = [
  {path:'', component: CadastroNotaFormComponent}
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class PedagogicoRoutingModule { }
