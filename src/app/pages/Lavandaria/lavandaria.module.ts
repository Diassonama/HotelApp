import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';

// Angular Material
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatDialogModule } from '@angular/material/dialog';
import { MatSnackBarModule } from '@angular/material/snack-bar';
import { MatTableModule } from '@angular/material/table'; // IMPORTANTE - ADICIONAR ESTE
import { MatPaginatorModule } from '@angular/material/paginator';
import { MatSortModule } from '@angular/material/sort';

//import jsPDF from 'jspdf';
// Componentes
import { LavendariaFormComponent } from './lavandaria-form/lavandaria-form.component';

// Services
import { LavendariaService } from '@service/lavandaria.service';
import { LavendariaListComponent } from './lavendaria-list/lavendaria-list.component';

// Rotas
const routes = [
  {
    path: '',
    component: LavendariaFormComponent,
    data: { title: 'Serviço de Lavandaria' }
  },
  {
    path: 'lista',
    component: LavendariaListComponent,
    data: { title: 'Lista de Peças' }
  },
  {
    path: 'nova',
    component: LavendariaFormComponent,
    data: { title: 'Nova Peça' }
  }
];

@NgModule({
  declarations: [
    LavendariaFormComponent,
    LavendariaListComponent
  ],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    RouterModule.forChild(routes),

    // Angular Material
    MatIconModule,
    MatButtonModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatProgressSpinnerModule,
    MatCheckboxModule,
    MatTooltipModule,
    MatDialogModule,
    MatSnackBarModule,
    MatTableModule,
    MatPaginatorModule,
    MatSortModule
  ],
  providers: [
    // LavendariaService já está sendo fornecido globalmente com providedIn: 'root'
  ]
})
export class LavendariaModule { }
