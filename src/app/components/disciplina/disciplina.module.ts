
import { NgModule } from '@angular/core';
import { DisciplinaRoutingModule } from './disciplina-routing.module';
import { DisciplinaListComponent } from './disciplina-list/disciplina-list.component';
import { FormularioModule } from '../formulario.module';



@NgModule({
  declarations: [DisciplinaListComponent,],
  imports: [
    DisciplinaRoutingModule,
    FormularioModule

  ]
})
export class DisciplinaModule { }

