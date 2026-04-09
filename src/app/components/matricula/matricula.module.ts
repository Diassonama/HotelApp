import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { MatriculaRoutingModule } from './matricula-routing.module';
import { MatriculaListComponent } from './matricula-list/matricula-list.component';
import { FormularioModule } from '../formulario.module';


@NgModule({
  declarations: [MatriculaListComponent],
  imports: [
    MatriculaRoutingModule,
    FormularioModule,
     ]
})
export class MatriculaModule { }
