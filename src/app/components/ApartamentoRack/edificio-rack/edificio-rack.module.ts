import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { EdificioRackComponent } from './edificio-rack.component';
import { EdificioRountingModule } from './edificio-rounting.module';

import { NgbModule } from '@ng-bootstrap/ng-bootstrap';
import { FormularioModule } from '../../formulario.module';


@NgModule({
  declarations: [EdificioRackComponent],
  imports: [
   // CommonModule,
   EdificioRountingModule,
    NgbModule,
    FormularioModule
  ]
})
export class EdificioRackModule { }
