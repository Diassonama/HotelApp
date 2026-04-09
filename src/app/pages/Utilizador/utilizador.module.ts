import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { UtilizadorRoutingModule } from './utilizador-routing.module';
import { FormularioModule } from '@component/index';
import { UtilizadorListComponent } from './utilizador-list/utilizador-list.component';

import { FormsModule, ReactiveFormsModule } from '@angular/forms';

// ✅ IMPORTS DO SHARED E MATERIAL
import { SharedModule } from '@shared/shared.module';
import { MaterialModule } from '../../material/material.module';

// ✅ IMPORTS ESPECÍFICOS SE NECESSÁRIO
import { MatPaginatorModule } from '@angular/material/paginator';
import { MatSelectModule } from '@angular/material/select';
import { MatMenuModule } from '@angular/material/menu';

import { UtilizadorFormComponent } from './utilizador-form/utilizador-form.component';


@NgModule({
  declarations: [UtilizadorListComponent],
  imports: [
    CommonModule,
    UtilizadorRoutingModule,
    FormularioModule,
    FormsModule,
    ReactiveFormsModule,
    UtilizadorRoutingModule,
    SharedModule,
    MaterialModule,
    // ✅ IMPORTS DIRETOS SE SHARED NÃO FUNCIONAR
    MatPaginatorModule,
    MatSelectModule,
    MatMenuModule
  ]
})
export class UtilizadorModule { }
