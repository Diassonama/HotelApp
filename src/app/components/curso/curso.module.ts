import { SharedModule } from '@shared/shared.module';
//import { AppModule } from 'src/app/app.module';
import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { CursoRoutingModule } from './curso-routing.module';
import { CursoListComponent } from './curso-list/curso-list.component';
import { NgbModule } from '@ng-bootstrap/ng-bootstrap';
import { MatIconModule } from '@angular/material/icon';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { BreadcrumbModule } from 'angular-crumbs/breadcrumb.module';
import { FormularioModule } from '../formulario.module';



@NgModule({
  declarations: [CursoListComponent,],
  imports: [
    CursoRoutingModule,
    FormularioModule
   ]
})
export class CursoModule { }

