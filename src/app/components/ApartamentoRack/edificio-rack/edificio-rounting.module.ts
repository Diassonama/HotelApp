import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Routes } from '@angular/router';
import { EdificioRackComponent } from './edificio-rack.component';
import { ApartamentoRackComponent } from '../apartamento-rack/apartamento-rack.component';


const routes: Routes = [{ path:'',component:EdificioRackComponent

/*   path: '',
  children: [
    { path: '', component: EdificioRackComponent },
    { path: ':id', component: ApartamentoRackComponent }
  ] */
},

];
//{path: 'funcionarioForm', children: [{path: ':id', component: FuncionarioFormComponent, data: { breadcrumb: "Dados pessoais" }, }]},



@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class EdificioRountingModule { }
