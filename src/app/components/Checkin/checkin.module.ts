import { CUSTOM_ELEMENTS_SCHEMA, NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormularioModule } from '../formulario.module';
import { NgbModule } from '@ng-bootstrap/ng-bootstrap';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatSelectModule } from '@angular/material/select';
import { MatOptionModule } from '@angular/material/core';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { SharedModule } from 'src/app/shared/shared.module';
//import { CheckinFormComponent } from './checkin-form/checkin-form.component';



@NgModule({
  declarations: [],
  imports: [
    CommonModule,
    FormularioModule,
    CommonModule,

    NgbModule,
    ReactiveFormsModule,
    MatFormFieldModule,
    FormsModule,
    MatSelectModule,
    MatOptionModule,
    SharedModule,
     MatInputModule,
  ], entryComponents:[],
  schemas: [ CUSTOM_ELEMENTS_SCHEMA ],
  exports:[MatOptionModule],
})
export class CheckinModule { }
