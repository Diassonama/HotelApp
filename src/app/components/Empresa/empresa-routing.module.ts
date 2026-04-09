import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { EmpresaListComponent } from './empresa-list/empresa-list.component';
import { RouterModule, Routes } from '@angular/router';

const routes: Routes = [

{path:'', component: EmpresaListComponent, data: { breadcrumb: "Empresa" }}
];
//{path:'empresa/:id', component: EmpresaEditComponent, data: { breadcrumb: "Disciplina" }},
@NgModule({
  declarations: [],
  imports: [RouterModule.forChild(routes),
    CommonModule
  ],
  exports: [RouterModule]

})
export class EmpresaRoutingModule { }

