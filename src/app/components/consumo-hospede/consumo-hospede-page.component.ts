import { Component, OnInit } from '@angular/core';

@Component({
  selector: 'app-consumo-hospede-page',
  template: `
    <div class="page-container">
      <app-consumo-hospede></app-consumo-hospede>
    </div>
  `,
  styles: [`
    .page-container {
      min-height: 100vh;
      background: #f8f9fa;
      padding: 1rem;
    }
  `]
})
export class ConsumoHospedePageComponent implements OnInit {

  constructor() { }

  ngOnInit(): void {
  }

}
