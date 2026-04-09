import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { TipodocListComponent } from './tipodoc-list/tipodoc-list.component';

const routes: Routes = [
  {path:'', component: TipodocListComponent}
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class TipodocRoutingModule { }
