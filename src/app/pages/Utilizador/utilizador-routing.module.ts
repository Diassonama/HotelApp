import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { UtilizadorListComponent } from './utilizador-list/utilizador-list.component';

const routes: Routes = [
  {path:'', component: UtilizadorListComponent}
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class UtilizadorRoutingModule { }
