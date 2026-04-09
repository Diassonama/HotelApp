import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { DisciplinaRoutingModule } from '../components/disciplina/disciplina-routing.module';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { CabecarioComponent } from './cabecario/cabecario.component';
import { ConsultaDropDownComponent } from './consulta-drop-down/consulta-drop-down.component';
import { BreadcrumbModule } from 'angular-crumbs';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MaterialModule } from '../material/material.module';
import { MarkedPipe } from './pipes/marked.pipe';

// ✅ ADICIONAR IMPORTS DO PAGINATOR
import { MatPaginatorModule } from '@angular/material/paginator';
import { MatSelectModule } from '@angular/material/select';
import { MatMenuModule } from '@angular/material/menu';

@NgModule({
  declarations: [
    CabecarioComponent,
    ConsultaDropDownComponent,
    MarkedPipe
  ],
  imports: [
    CommonModule,
    RouterModule,
    MatIconModule,
    DisciplinaRoutingModule,
    ReactiveFormsModule,
    FormsModule,
    BreadcrumbModule,
    MatButtonModule,
    MatFormFieldModule,
    MatInputModule,
    MaterialModule,
    // ✅ ADICIONAR MÓDULOS DO MATERIAL
    MatPaginatorModule,
    MatSelectModule,
    MatMenuModule
  ],
  exports: [
    CabecarioComponent,
    ConsultaDropDownComponent,
    MarkedPipe,
    CommonModule,
    RouterModule,
    MatIconModule,
    MaterialModule,
    ReactiveFormsModule,
    FormsModule,
       MatPaginatorModule,
    MatSelectModule,
    MatMenuModule
  ]
})
export class SharedModule { }

