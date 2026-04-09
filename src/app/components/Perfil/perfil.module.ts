import { MatFormFieldModule } from '@angular/material/form-field';
import { CUSTOM_ELEMENTS_SCHEMA, NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { PerfilRoutingModule } from './perfil-routing.module';
import { PerfilListComponent } from './perfil-list/perfil-list.component';
import { NgbModule } from '@ng-bootstrap/ng-bootstrap';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { SharedModule } from '@shared/shared.module';
import { MatOptionModule } from '@angular/material/core';
import { PerfilFormComponent } from './perfil-form/perfil-form.component';
import { MatSelectModule } from '@angular/material/select';
import { MatInputModule } from '@angular/material/input';



@NgModule({
  declarations: [PerfilListComponent, PerfilFormComponent],
  imports: [
    CommonModule,
    PerfilRoutingModule,
    NgbModule,
    ReactiveFormsModule,
    MatFormFieldModule,
    FormsModule,
    MatSelectModule,
    MatOptionModule,
    SharedModule,
     MatInputModule,
  ],
  entryComponents:[PerfilFormComponent],
  schemas: [ CUSTOM_ELEMENTS_SCHEMA ],
  exports:[MatOptionModule],
})
export class PerfilModule { }
