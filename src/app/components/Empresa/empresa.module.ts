import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { EmpresaRoutingModule } from './empresa-routing.module';
import { EmpresaListComponent } from './empresa-list/empresa-list.component';
import { MaterialModule } from '../../material/material.module';
import { SharedModule } from '../../shared/shared.module';
import { FormsModule } from '@angular/forms';
import { NgbModule } from '@ng-bootstrap/ng-bootstrap';



@NgModule({
  declarations: [EmpresaListComponent],
  imports: [
    CommonModule,
    EmpresaRoutingModule,
    MaterialModule,
    SharedModule,
    FormsModule,
    NgbModule
  ]
})
export class EmpresaModule { }
