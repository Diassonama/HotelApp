import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { FuncRoutingModule } from './func-routing.module';
import { FuncionarioListModule } from './funcionario-list/funcionario-list.module';
//import { TrocarAlunoTurmaListComponent } from '../trocar-aluno-turma-list/trocar-aluno-turma-list.component';



@NgModule({
  declarations: [],
  imports: [
    CommonModule,
    FuncRoutingModule,
    FuncionarioListModule,

   // TrocarAlunoTurmaListComponent
  ]
})
export class FuncModule { }
