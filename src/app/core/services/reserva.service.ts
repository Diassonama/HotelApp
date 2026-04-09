import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { Reservation } from '../models';
import { ApiService } from './api/api.service';



@Injectable({
  providedIn: 'root'
})
export class ReservaService {

  constructor(private api: ApiService) { }

  private reservasSubject = new BehaviorSubject<any[]>([{
    Id: 10, Name: 'David', StartTime: new Date(2025, 1, 1, 9, 0), EndTime: new Date(2025, 1, 1, 10, 0), Description: 'Health Checkup', DepartmentName: 'GENERAL'
  },
  {
    Id: 10, Name: 'Florindo', StartTime: new Date(2025, 1, 4, 9, 0), EndTime: new Date(2025, 1, 1, 5, 0), Description: 'Health Checkup', DepartmentName: 'GENERAL'
  }
]);

private reservations: Reservation[] = [
  { id: 1, guestName: 'João Silva', room: '101/Single', startDate: new Date('2025-02-10'), endDate: new Date('2025-02-15') },
  { id: 2, guestName: 'Maria Souza', room: '102/Single', startDate: new Date('2025-02-04'), endDate: new Date('2025-02-10') },
  { id: 3, guestName: 'Carlos Mendes', room: '104/Double', startDate: new Date('2025-02-07'), endDate: new Date('2025-02-12') },
  { id: 4, guestName: 'Ana Costa', room: '105/Double', startDate: new Date('2025-02-15'), endDate: new Date('2025-02-20') },
  { id: 5, guestName: 'Pedro Lima', room: '200/Single', startDate: new Date('2025-02-22'), endDate: new Date('2025-02-28') }
];

create(formContent: any){
  //  return this.api.post('/Reserva/create-original', formContent);
     return this.api.post('/Reserva/create-with-details', formContent);
  }

loadById(id: any) {
    return this.api.get(`/Reserva/${id}`);
  }

getReservations(month: number, year: number): Reservation[] {
  return this.reservations
    .map(r => ({
      ...r,
      startDate: new Date(r.startDate),
      endDate: new Date(r.endDate)
    }))
    .filter(r =>
      r.startDate.getMonth() + 1 === month &&
      r.startDate.getFullYear() === year
    );
}

  private nextId = 4;

  getReservas(): Observable<any[]> {
    return this.reservasSubject.asObservable();
  }

  filtro(params: any){
    return this.api.get('/Reserva/get-with-pagination2', params);
  }

  update(formContent: any){
    console.log('===== RESERVA SERVICE UPDATE =====');
    console.log('Dados recebidos no service:', formContent);
    console.log('JSON do service:', JSON.stringify(formContent, null, 2));
    console.log('==================================');
    return this.api.actualizar('/Reserva', formContent);
  }

  adicionarReserva(reserva: any) {
    const reservas = this.reservasSubject.getValue();
    this.reservasSubject.next([...reservas, { Id: reservas.length + 1, ...reserva }]);
  }

  atualizarReserva(id: number, novaReserva: any) {
    const reservas = this.reservasSubject.getValue().map(res => res.Id === id ? { ...res, ...novaReserva } : res);
    this.reservasSubject.next(reservas);
  }

  removerReserva(id: number) {
    const reservas = this.reservasSubject.getValue().filter(res => res.Id !== id);
    this.reservasSubject.next(reservas);
  }



/*   getReservations(month: number, year: number): Reservation[] {
    return this.reservations
      .filter(r =>
        new Date(r.startDate).getMonth() + 1 === month &&
        new Date(r.startDate).getFullYear() === year
      )
      .map(r => ({
        ...r,
        guestName: r.guestName || 'Desconhecido' // Garante que guestName esteja sempre presente
      }));
  } */

  addReservation(reservation: Omit<Reservation, 'id'>): void {
    this.reservations.push({ id: this.nextId++, ...reservation });
  }

  updateReservation(id: number, updatedData: Partial<Reservation>): void {
    const index = this.reservations.findIndex(res => res.id === id);
    if (index !== -1) {
      this.reservations[index] = { ...this.reservations[index], ...updatedData };
    }
  }

  deleteReservation(id: number): void {
    this.reservations = this.reservations.filter(res => res.id !== id);
  }
}

