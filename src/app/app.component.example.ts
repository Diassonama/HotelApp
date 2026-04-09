import { Component, OnInit } from '@angular/core';
import { SignalRService } from './core/services/signalr.service';

@Component({
  selector: 'app-root',
  template: `
    <div class="app-container">
      <!-- Seu conteúdo principal aqui -->
      <router-outlet></router-outlet>

      <!-- Componente de notificações SignalR -->
      <app-hotel-notifications></app-hotel-notifications>
    </div>
  `,
  styleUrls: ['./app.component.scss']
})
export class AppComponent implements OnInit {

  constructor(private signalRService: SignalRService) {}

  ngOnInit(): void {
    // O serviço SignalR se conecta automaticamente
    console.log('App iniciado - SignalR será conectado automaticamente');
  }
}
