import { NgModule } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { NgbModule } from '@ng-bootstrap/ng-bootstrap';
import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { MatTableModule } from '@angular/material/table';
import { MatPaginatorModule } from '@angular/material/paginator';
import { MatSortModule } from '@angular/material/sort';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatCardModule } from '@angular/material/card';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatSelectModule } from '@angular/material/select';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatSnackBarModule } from '@angular/material/snack-bar';
import { SharedModule } from '../../shared/shared.module';
import { ReservaRoutingModule } from './reserva-routing.module';
import { ReservaFormComponent } from './reserva-form/reserva-form.component';
import { ReservaListComponent } from './reserva-list/reserva-list.component';
import { ReservaGridComponent } from './reserva-grid/reserva-grid.component';
import { ReservaFormTableComponent } from './reserva-form-table/reserva-form-table.component';
import { ReservaCalendarComponent } from './reserva-calendar/reserva-calendar.component';

@NgModule({
  declarations: [
    ReservaFormComponent,
    ReservaListComponent,
    ReservaGridComponent,
    ReservaFormTableComponent,
    ReservaCalendarComponent
  ],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    NgbModule,
    FontAwesomeModule,
    SharedModule,
    ReservaRoutingModule,
    MatTableModule,
    MatPaginatorModule,
    MatSortModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
    MatFormFieldModule,
    MatCardModule,
    MatTooltipModule,
    MatSelectModule,
    MatCheckboxModule,
    MatSnackBarModule
  ],
  exports: [
    ReservaFormComponent,
    ReservaListComponent,
    ReservaGridComponent,
    ReservaFormTableComponent
  ],
  providers: [DatePipe]
})
export class ReservaModule { }
