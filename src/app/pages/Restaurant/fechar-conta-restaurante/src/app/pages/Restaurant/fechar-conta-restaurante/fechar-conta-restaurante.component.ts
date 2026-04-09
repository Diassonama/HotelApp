import { Component } from '@angular/core';
import { ContaService } from 'src/app/services/conta.service';
import { PagamentoService } from 'src/app/services/pagamento.service';
import { ImpressaoService } from 'src/app/services/impressao.service';
import { Conta } from './models/conta.interface';
import { Pagamento } from './models/pagamento.interface';
import { Impressao } from './models/impressao.interface';

@Component({
  selector: 'app-fechar-conta-restaurante',
  templateUrl: './fechar-conta-restaurante.component.html',
  styleUrls: ['./fechar-conta-restaurante.component.scss']
})
export class FecharContaRestauranteComponent {
  conta: Conta;
  pagamento: Pagamento;
  impressao: Impressao;
  processando: boolean = false;

  constructor(
    private contaService: ContaService,
    private pagamentoService: PagamentoService,
    private impressaoService: ImpressaoService
  ) {
    this.conta = this.contaService.getContaAtual();
  }

  finalizarPedido(): void {
    this.processando = true;
    this.pagamentoService.finalizarPedido(this.conta).subscribe({
      next: (response) => {
        this.processando = false;
        // Handle successful order finalization
      },
      error: (error) => {
        this.processando = false;
        // Handle error
      }
    });
  }

  imprimirNota(): void {
    this.impressaoService.imprimirNota(this.conta).subscribe({
      next: (response) => {
        // Handle successful printing
      },
      error: (error) => {
        // Handle error
      }
    });
  }

  fecharConta(): void {
    this.contaService.fecharConta(this.conta.id).subscribe({
      next: (response) => {
        // Handle successful account closure
      },
      error: (error) => {
        // Handle error
      }
    });
  }
}