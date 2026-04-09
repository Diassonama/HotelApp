import { CUSTOM_ELEMENTS_SCHEMA, NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { BairroRoutingModule } from './bairro-routing.module';
import { NgbModule } from '@ng-bootstrap/ng-bootstrap';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { SharedModule } from '@shared/shared.module';
import { BairroListComponent } from './bairroList/bairro-list/bairro-list.component';
import { MatInputModule } from '@angular/material/input';
//import { BairroFormComponent } from './bairroForm/bairro-form/bairro-form.component';
import { FormularioModule } from '../formulario.module';


@NgModule({
  declarations: [BairroListComponent,],
  imports: [
   // CommonModule,
    BairroRoutingModule,
    NgbModule,
    FormularioModule
  ]
})
export class BairroModule { }
