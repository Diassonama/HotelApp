import { Injectable } from '@angular/core';
import { Subject, Observable } from 'rxjs';

export type HotelEventType = 'CHECKIN' | 'CHECKOUT' | 'STATUS_CHANGED' | 'TRANSFERENCIA';

export interface HotelEvent {
  type: HotelEventType;
  payload?: any;
}

/**
 * Event bus partilhado entre componentes (cross-route).
 * Qualquer componente pode emitir ou escutar eventos de hotel
 * sem depender de SignalR ou comunicação com o backend.
 */
@Injectable({ providedIn: 'root' })
export class HotelEventsService {
  private eventSubject = new Subject<HotelEvent>();

  /** Observable de todos os eventos */
  readonly events$: Observable<HotelEvent> = this.eventSubject.asObservable();

  /** Emite um evento */
  emit(type: HotelEventType, payload?: any): void {
    this.eventSubject.next({ type, payload });
  }
}
