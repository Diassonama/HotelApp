import { Injectable } from '@angular/core';
import {
  HubConnection,
  HubConnectionBuilder,
  HubConnectionState,
  LogLevel
} from '@microsoft/signalr';
import { Subject } from 'rxjs';
import { environment } from 'src/environments/environment';

@Injectable({
  providedIn: 'root'
})
export class RackRealtimeService {
  private hubConnection?: HubConnection;

  private readonly checkinUpdateSubject = new Subject<any>();
  private readonly checkoutUpdateSubject = new Subject<any>();
  private readonly apartmentStatusUpdateSubject = new Subject<any>();
  private readonly rackUpdateSubject = new Subject<any>();

  readonly checkinUpdate$ = this.checkinUpdateSubject.asObservable();
  readonly checkoutUpdate$ = this.checkoutUpdateSubject.asObservable();
  readonly apartmentStatusUpdate$ = this.apartmentStatusUpdateSubject.asObservable();
  readonly rackUpdate$ = this.rackUpdateSubject.asObservable();

  startConnection(): void {
    if (this.hubConnection?.state === HubConnectionState.Connected) return;

    this.hubConnection = new HubConnectionBuilder()
      .withUrl(`${environment.API_URL_BASE}/hotelNotificationHub`, {
        accessTokenFactory: () => this.getBearerToken()
      })
      .withAutomaticReconnect()
      .configureLogging(LogLevel.Information)
      .build();

    this.registerEvents();

    this.hubConnection.start().catch((err) => {
      console.error('[RackRealtime] Erro ao conectar no hub:', err);
    });
  }

  stopConnection(): void {
    if (!this.hubConnection) return;
    this.hubConnection.stop().catch((err) => {
      console.error('[RackRealtime] Erro ao encerrar conexão:', err);
    });
  }

  private registerEvents(): void {
    if (!this.hubConnection) return;

    this.hubConnection.on('CheckinUpdate', (payload) => this.checkinUpdateSubject.next(payload));
    this.hubConnection.on('CheckoutUpdate', (payload) => this.checkoutUpdateSubject.next(payload));
    this.hubConnection.on('ApartmentStatusUpdate', (payload) => this.apartmentStatusUpdateSubject.next(payload));
    this.hubConnection.on('RackUpdate', (payload) => this.rackUpdateSubject.next(payload));
  }

  private getBearerToken(): string {
    const raw = localStorage.getItem('token') ?? '';
    return raw.startsWith('Bearer ') ? raw.replace('Bearer ', '') : raw;
  }
}
