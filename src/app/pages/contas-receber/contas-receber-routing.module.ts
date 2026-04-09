import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { ContasReceberComponent } from './contas-receber.component';

const routes: Routes = [
  {
    path: '',
    component: ContasReceberComponent
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class ContasReceberRoutingModule { }
