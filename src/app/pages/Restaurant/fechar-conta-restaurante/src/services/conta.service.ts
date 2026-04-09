import { Injectable } from '@angular/core';
import { Conta } from '../app/pages/Restaurant/fechar-conta-restaurante/models/conta.interface';

@Injectable({
  providedIn: 'root'
})
export class ContaService {
  private contas: Conta[] = [];

  constructor() {}

  fecharConta(contaId: number): boolean {
    const index = this.contas.findIndex(conta => conta.id === contaId);
    if (index !== -1) {
      this.contas.splice(index, 1);
      return true;
    }
    return false;
  }

  adicionarConta(conta: Conta): void {
    this.contas.push(conta);
  }

  obterContas(): Conta[] {
    return this.contas;
  }

  obterContaPorId(contaId: number): Conta | undefined {
    return this.contas.find(conta => conta.id === contaId);
  }
}