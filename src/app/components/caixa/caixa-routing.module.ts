import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { CaixaComponent } from './caixa.component';
import { CaixaGestaoComponent } from './caixa-gestao/caixa-gestao.component';
const routes: Routes = [
  {path:'', component: CaixaComponent},
  {path:'lancamento', component: CaixaGestaoComponent}
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class CaixaRoutingModule { }
