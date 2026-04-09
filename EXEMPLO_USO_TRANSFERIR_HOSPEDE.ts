// 🏨 EXEMPLO DE INTEGRAÇÃO - Como usar o componente TransferirHospedeComponent

import { Component } from '@angular/core';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { TransferirHospedeComponent } from '../transferir-hospede/transferir-hospede.component';

@Component({
  selector: 'app-lista-hospedes',
  template: `
    <!-- Exemplo de botão na lista de hóspedes -->
    <div class="card">
      <div class="card-header">
        <h5>Lista de Hóspedes</h5>
      </div>
      <div class="card-body">
        <div class="table-responsive">
          <table class="table table-hover">
            <thead>
              <tr>
                <th>Nome</th>
                <th>Quarto</th>
                <th>Check-in</th>
                <th>Status</th>
                <th>Ações</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let hospede of hospedes">
                <td>{{hospede.nomeCompleto}}</td>
                <td>{{hospede.numeroQuarto}}</td>
                <td>{{hospede.dataCheckin | date:'dd/MM/yyyy'}}</td>
                <td>
                  <span class="badge badge-success">{{hospede.status}}</span>
                </td>
                <td>
                  <div class="btn-group btn-group-sm">
                    <!-- Botão para transferir hóspede -->
                    <button type="button"
                            class="btn btn-outline-primary"
                            (click)="abrirTransferirHospede(hospede)"
                            title="Transferir para outro quarto">
                      <i class="fas fa-exchange-alt mr-1"></i>
                      Transferir
                    </button>

                    <button type="button"
                            class="btn btn-outline-info"
                            title="Ver detalhes">
                      <i class="fas fa-eye"></i>
                    </button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `
})
export class ListaHospedesComponent {

  hospedes = [
    {
      id: '1',
      nomeCompleto: 'João Santos Silva',
      apartamentoId: 'apt-001',
      numeroQuarto: '101',
      dataCheckin: new Date(),
      status: 'Ativo'
    },
    {
      id: '2',
      nomeCompleto: 'Maria Fernanda Costa',
      apartamentoId: 'apt-002',
      numeroQuarto: '102',
      dataCheckin: new Date(),
      status: 'Ativo'
    }
  ];

  constructor(private modalService: NgbModal) {}

  // 🎯 Método principal para abrir o modal de transferência
  abrirTransferirHospede(hospede: any): void {
    console.log('🏨 Abrindo modal de transferência para:', hospede.nomeCompleto);

    // Configurar o modal
    const modalRef = this.modalService.open(TransferirHospedeComponent, {
      size: 'lg',                    // Modal grande
      backdrop: 'static',            // Não fecha clicando fora
      keyboard: false,               // Não fecha com ESC
      scrollable: true,              // Permite scroll se necessário
      centered: true                 // Centraliza verticalmente
    });

    // 📝 Passar dados do hóspede para o componente
    modalRef.componentInstance.hospede = {
      id: hospede.id,
      nome: hospede.nomeCompleto,
      apartamentoAtual: hospede.apartamentoId,
      numeroQuartoAtual: hospede.numeroQuarto,
      checkinData: hospede.dataCheckin,
      statusReserva: hospede.status
    };

    // 🎉 Escutar o evento de transferência realizada
    modalRef.componentInstance.transferenciaRealizada.subscribe((resultado: any) => {
      console.log('✅ Transferência realizada com sucesso:', resultado);

      // Aqui você pode:
      // 1. Atualizar a lista de hóspedes
      // 2. Recarregar dados do servidor
      // 3. Mostrar notificação adicional
      // 4. Atualizar outros componentes

      this.recarregarListaHospedes();
    });

    // 📋 Tratar resultado do modal (quando fechar)
    modalRef.result.then(
      (resultado) => {
        // Modal fechado com sucesso (transferência realizada)
        console.log('🎯 Modal fechado com sucesso:', resultado);
      },
      (erro) => {
        // Modal cancelado ou erro
        console.log('❌ Modal cancelado ou erro:', erro);
      }
    );
  }

  // 🔄 Método para recarregar a lista após transferência
  private recarregarListaHospedes(): void {
    console.log('🔄 Recarregando lista de hóspedes...');

    // Aqui você faria uma nova chamada para o servidor
    // Exemplo:
    // this.hospedeService.getHospedes().subscribe(hospedes => {
    //   this.hospedes = hospedes;
    // });

    // Para o exemplo, vamos simular:
    console.log('✅ Lista de hóspedes atualizada');
  }
}

/*
========================================
📋 INSTRUÇÕES DE USO:
========================================

1. IMPORTAR O MÓDULO:
   - O componente já foi adicionado ao formulario.module.ts

2. ADICIONAR NO TEMPLATE:
   - Copie o botão do exemplo acima
   - Adapte para sua estrutura de dados

3. PERSONALIZAR DADOS:
   - Ajuste o mapeamento dos dados do hóspede
   - Configure os campos conforme sua API

4. TRATAR EVENTOS:
   - Use o evento transferenciaRealizada para atualizar a UI
   - Implemente recarregamento de dados

5. CONFIGURAR MODAL:
   - size: 'sm' | 'lg' | 'xl' (tamanho do modal)
   - backdrop: true | false | 'static'
   - keyboard: true | false
   - centered: true | false

========================================
🎯 EXEMPLO DE DADOS ESPERADOS:
========================================

const hospedeParaTransferencia = {
  id: "123",                          // ID único do hóspede
  nome: "João Santos Silva",          // Nome completo
  apartamentoAtual: "apt-001",        // ID do apartamento atual
  numeroQuartoAtual: "101",           // Número do quarto atual
  checkinData: new Date(),            // Data do check-in
  statusReserva: "Ativo"              // Status da reserva
};

========================================
🔧 BACKEND ENDPOINTS NECESSÁRIOS:
========================================

1. GET /Hospedagens/apartamentos-disponiveis
   - Retorna lista de quartos disponíveis

2. POST /Checkin/transferir-hospede
   - Processa a transferência do hóspede
   - Body: dados da transferência

========================================
*/
