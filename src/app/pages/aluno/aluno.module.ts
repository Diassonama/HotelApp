import { FormularioModule } from '@component/index';
import { CUSTOM_ELEMENTS_SCHEMA, NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatTableModule } from '@angular/material/table';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatChipsModule } from '@angular/material/chips';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';

import { AlunoRoutingModule } from './aluno-routing.module';
import { FormsModule } from '@angular/forms';
import { NgbModule } from '@ng-bootstrap/ng-bootstrap';
import { SharedModule } from '@shared/shared.module';
import { AlunoComponent } from './aluno.component';

//import { AlunoFormComponent } from '@components/Aluno-Form/AlunoFormComponent';


@NgModule({
  declarations: [AlunoComponent, ],
  imports: [
    CommonModule,
    AlunoRoutingModule,
    NgbModule,
    FormsModule,
    FormularioModule,
    MatTableModule,
    MatCardModule,
    MatIconModule,
    MatButtonModule,
    MatChipsModule,
    MatTooltipModule,
    MatFormFieldModule,
    MatSelectModule
  ],

})
export class AlunoModule { }
