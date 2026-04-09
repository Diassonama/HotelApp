import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { ClasseRoutingModule } from './classe-routing.module';
import { ClasseListComponent } from './classe-list/classe-list.component';
import { MatIconModule } from '@angular/material/icon';
import { SharedModule } from '@shared/shared.module';
import { NgbModule } from '@ng-bootstrap/ng-bootstrap';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { FormularioModule } from '../formulario.module';



@NgModule({
  declarations: [ClasseListComponent],
  imports: [
    ClasseRoutingModule,
    FormularioModule,
    FormsModule,

  ]
})
export class ClasseModule { }

