import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { BairroListComponent } from './bairroList/bairro-list/bairro-list.component';

const routes: Routes = [{
  path:'',component:BairroListComponent
}];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class BairroRoutingModule { }
