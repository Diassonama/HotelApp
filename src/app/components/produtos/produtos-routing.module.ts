import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { ProdutoGridviewComponent } from './produto-gridview/produto-gridview.component';

const routes: Routes = [
  {path:'', component: ProdutoGridviewComponent}
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class ProdutosRoutingModule { }
