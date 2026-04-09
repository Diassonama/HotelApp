import { Component, OnInit, Input, Output, EventEmitter, Injector } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import {
  CheckinService,
  HospedagemService,
  NotificationService,
  AuthService,
  MotivoTransferenciaService, TurmaService,
  TipoHospedagemService
} from '../../core/services/index';
import {BasePage} from '../../shared/base-page';
import { BuscaDiariaRequest } from 'app/core/models';
import { HotelEventsService } from '../../core/services/hotel-events.service';

export interface HospedeTransferencia {
  id: string;
  nome: string;
  apartamentoAtual: string;
  numeroQuartoAtual: string;
  checkinData: Date;
  statusReserva: string;
}

export interface QuartoDisponivel {
  id: string;
  numero: string;
  tipoQuarto: string;
  capacidade: number;
  preco: number;
  status: string;
}

@Component({
  selector: 'app-transferir-hospede',
  templateUrl: './transferir-hospede.component.html',
  styleUrls: ['./transferir-hospede.component.scss']
})
export class TransferirHospedeComponent extends BasePage implements OnInit {

  @Input() hospede!: any;
  @Output() transferenciaRealizada = new EventEmitter<any>();
  @Output() quartosAtualizados = new EventEmitter<void>(); // Novo evento para atualizar rack de apartamentos

  // 🇦🇴 Configuração de localização para Angola
  private readonly ANGOLA_LOCALE = 'pt-AO';

  // Formulário de transferência
  transferenciaForm!: FormGroup;

  // Dados
  quartosDisponiveis: any[] = [];
  motivosTransferencia = [];
  valorDiariaOrigem: any;
  hospedagemOrigem: any;
  apartamentoSelecionado: any;
  tipoHospedagemDescricao: string = '';
  tipoHospedagemId:any;
  numeroDeHospedes: number = 1;
  valorDiariaNovo: any;
  tipoApartamentoId:any;// Defina o número de hóspedes conforme necessário
  // Estados
  isLoading = false;
  isLoadingQuartos = false;
  isTransferindo = false;


  constructor(
    injector: Injector,
    private fb: FormBuilder,
    public activeModal: NgbActiveModal,
    private checkinService: CheckinService,
    private hospedagemService: HospedagemService,
    private tipoHospedagemService: TipoHospedagemService,
    private motivoTransferenciaService: MotivoTransferenciaService,
    private quartoService: TurmaService,
    private notificationService: NotificationService,
    private authService: AuthService,
    private hotelEvents: HotelEventsService
  ) {
    super(injector);
  }

  ngOnInit(): void {
    console.log('🏨 Transferir Hóspede - Componente iniciado');
    console.log('🎯 Hóspede recebido:', this.hospede);

    console.log('💰 Valor da diária atual do hóspede:', this.hospede.checkin.hospedagem[0]. valorDiaria);
    this.valorDiariaOrigem = this.hospede.checkin.hospedagem[0]. valorDiaria;
    this.initializeForm();
    this.carregarQuartosDisponiveis();
    this.carregaMotivosTransferencia();
    this.carregaHospedagem(this.hospede.hospedagemId);

    // 🎯 Listener para mudanças no quarto destino - capturar preço do quarto selecionado
    this.transferenciaForm.get('quartoDestino')?.valueChanges.subscribe(quartoId => {
      console.log('🎯 Quarto destino alterado para ID:', quartoId);
      this.carregaApartamentoSelecionado(quartoId);
      if (quartoId) {
        // Filtrar e encontrar o quarto selecionado
        const quartoSelecionado = this.quartosDisponiveis.find(q => q.id === quartoId);

        if (quartoSelecionado) {
          console.log('💰 Quarto selecionado:', quartoSelecionado);
          console.log('💰 Preço do quarto selecionado:', quartoSelecionado.preco);

          // Se não está mantendo o preço atual, atualiza com o preço do novo quarto
          if (!this.transferenciaForm.get('manterPreco')?.value) {
            this.transferenciaForm.patchValue({
              novoPreco: quartoSelecionado.preco
            });
            console.log('💰 Preço atualizado no formulário:', quartoSelecionado.preco);
          } else {
             this.transferenciaForm.patchValue({
              novoPreco: this.valorDiariaNovo
            });
          }
        }
      } else {
        // Se nenhum quarto selecionado, limpar o preço
        this.transferenciaForm.patchValue({
          novoPreco: null
        });
      }
    });
  }

  private initializeForm(): void {
    this.transferenciaForm = this.fb.group({
      quartoDestino: ['', [Validators.required]],
      motivoTransferencia: ['', [Validators.required]],
      observacoes: [''],
      manterPreco: [false],
      novoPreco: [null],
      dataTransferencia: [new Date(), [Validators.required]]
    });

    // Listener para mudanças no quarto destino
    this.transferenciaForm.get('quartoDestino')?.valueChanges.subscribe(quartoId => {
      if (quartoId) {
        // Esta funcionalidade foi movida para o subscriber principal acima
        console.log('🔄 Mudança de quarto detectada (listener secundário):', quartoId);
      }
    });

    // 💰 Listener para mudanças no checkbox "manter preço"
    this.transferenciaForm.get('manterPreco')?.valueChanges.subscribe(manter => {
      console.log('💰 Checkbox manter preço alterado:', manter);
      this.onManterPrecoChange(manter);
    });
  }
  private carregaMotivosTransferencia(): void {
    this.motivoTransferenciaService.loadAll({}).subscribe({
      next: (motivos: any) => {
        this.motivosTransferencia = motivos;
        console.log('📋 Motivos de transferência carregados:', this.motivosTransferencia);
      },
      error: (error) => {
        console.error('❌ Erro ao carregar motivos de transferência:', error);
        this.notificationService.showError('Erro ao carregar motivos de transferência');
      }
    });
  }
  private carregaHospedagem(id: number): void {
    this.hospedagemService.loadById(id).subscribe({
      next: (motivos: any) => {
        this.hospedagemOrigem = motivos.data;
        this.tipoHospedagemDescricao = this.hospedagemOrigem.tipoHospedagens.descricao;
        this.tipoHospedagemId=this.hospedagemOrigem.tipoHospedagens.id;
        console.log('🎯 Tipo de hospedagem:', this.tipoHospedagemDescricao);
        this.numeroDeHospedes = this.hospedagemOrigem.quantidadeHomens + this.hospedagemOrigem.quantidadeMulheres + this.hospedagemOrigem.quantidadeCriancas || 1;
        console.log('📋 hospedagem carregados:', this.hospedagemOrigem);
      },
      error: (error) => {
        console.error('❌ Erro ao carregar hospedagem:', error);
        this.notificationService.showError('Erro ao carregar hospedagem');
      }
    });
  }

  private carregaApartamentoSelecionado(id: number): void {
    this.quartoService.loadById(id).subscribe({
      next: (apt: any) => {
        console.log('📋 Apartamento carregado:', apt)   ;
        this.apartamentoSelecionado = apt.data;
        this.tipoApartamentoId=this.apartamentoSelecionado.tipoApartamentosId;

        this.onChangeTipoHospedagem();
      },
      error: (error) => {
        console.error('❌ Erro ao carregar apartamento:', error);
        this.notificationService.showError('Erro ao carregar apartamento');
      }
    });
      }

      onChangeTipoHospedagem() {

          // Validações antes de fazer a requisição

          console.log(this.tipoHospedagemId);
          if (this.tipoHospedagemId !== null) {
            const requestDiaria: BuscaDiariaRequest = {
              tipoApartamento: this.tipoApartamentoId,
              numeroDeHospedes: this.numeroDeHospedes, // Adicionei o campo obrigatório 'dias'
              tipoHospedagem: this.tipoHospedagemDescricao, // Usar a descrição em vez do ID
              hora: 1
            }
            console.log('🎯 Request para cálculo de diária:', requestDiaria);

            // Se passou por todas as validações, fazer a requisição
            this.tipoHospedagemService.buscardiaria(requestDiaria).subscribe(
              (response: any) => {
                this.valorDiariaNovo = response.data.valorCalculado;
                this.transferenciaForm.get('novoPreco')?.setValue(this.valorDiariaNovo);
              },
              (error) => {
                console.log('Error on request', error);
                this.showMessage('Erro', 'Erro ao calcular valor da diária', 'error');
              }
            );
          }
        }

  private carregarQuartosDisponiveis(): void {
    this.isLoadingQuartos = true;
    console.log('🏠 Carregando quartos disponíveis...');
    console.log('🏠 Quarto atual do hóspede:', this.hospede?.apartamento?.id);

    this.quartoService.livres({}).subscribe({
      next: (quartos: any) => {
        console.log('🏠 Quartos recebidos do serviço:', quartos);

        // Filtrar quartos disponíveis excluindo o quarto atual do hóspede
        let quartosDisponiveis = quartos.apartamentos || [];

        // Filtrar para excluir o quarto atual do hóspede
        if (this.hospede?.apartamento?.id) {
          quartosDisponiveis = quartosDisponiveis.filter((q: any) =>
            q.id !== this.hospede.apartamento.id
          );
          console.log('🚫 Quarto atual excluído da lista. Quartos restantes:', quartosDisponiveis.length);
        }

        this.quartosDisponiveis = quartosDisponiveis;
        console.log('🏠 Quartos disponíveis carregados:', this.quartosDisponiveis.length);
        console.log('🏠 Lista final de quartos:', this.quartosDisponiveis);

        this.isLoadingQuartos = false;
      },
      error: (error) => {
        console.error('❌ Erro ao carregar quartos:', error);
        this.notificationService.showError('Erro ao carregar quartos disponíveis');
        this.isLoadingQuartos = false;
      }
    });
  }

  // 🇦🇴 Método para formatação de datas em padrão angolano
  private formatDateAO(date: Date): string {
    return date.toLocaleDateString(this.ANGOLA_LOCALE, {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    });
  }

  onManterPrecoChange(manter: boolean): void {
    console.log('🎯 Alteração de manter preço:', manter);

    if (manter) {
      // Se manter preço, usar o valor da diária original
      this.transferenciaForm.patchValue({
        novoPreco: this.valorDiariaOrigem
      });
      console.log('💰 Mantendo preço original:', this.valorDiariaOrigem);
    } else {
      // Se não manter preço, usar o preço do quarto selecionado
      const quartoDestino = this.transferenciaForm.get('quartoDestino')?.value;

      if (quartoDestino) {
        const quartoSelecionado = this.quartosDisponiveis.find(q => q.id === quartoDestino);
        console.log('🎯 Quarto selecionado para novo preço:', this.valorDiariaNovo );


          this.transferenciaForm.patchValue({
            novoPreco: this.valorDiariaNovo //  quartoSelecionado.preco
          });
          console.log('💰 Usando preço do novo quarto:', this.valorDiariaNovo);

      } else {
        // Se nenhum quarto selecionado, limpar o preço
        this.transferenciaForm.patchValue({
          novoPreco: null
        });
        console.log('💰 Nenhum quarto selecionado, preço limpo');
      }
    }
  }

  onTransferir(): void {
    if (this.transferenciaForm.invalid) {
      this.markFormGroupTouched(this.transferenciaForm);
      this.notificationService.showWarning('Por favor, preencha todos os campos obrigatórios');
      return;
    }

    this.isTransferindo = true;
    console.log('🔄 Iniciando transferência...');

    const formData = this.transferenciaForm.value;
    const quartoDestino = this.quartosDisponiveis.find(q => q.id === formData.quartoDestino);

    const dadosTransferencia = {
      HospedagemOrigemId: this.hospede.hospedagemId,
      QuartoDestinoId: formData.quartoDestino,
      MotivoTransferenciaId: formData.motivoTransferencia,
      valorDiaria: formData.novoPreco,
      dataTransferencia: formData.dataTransferencia,
      observacoes: formData.observacoes,
      manterPreco: formData.manterPreco

    };

    console.log('📝 Dados da transferência:', dadosTransferencia);

    this.checkinService.transferirHospede(dadosTransferencia).subscribe({
      next: (resultado) => {
        console.log('✅ Transferência realizada com sucesso:', resultado);

        // Emite evento para o componente pai
        this.transferenciaRealizada.emit({
          ...dadosTransferencia,
          resultado
        });

        // 🏨 Emite evento para atualizar o rack de apartamentos
        this.quartosAtualizados.emit();
        this.hotelEvents.emit('TRANSFERENCIA', { ...dadosTransferencia, resultado });
        console.log('🔄 Evento de atualização dos quartos emitido');

        // 📡 GARANTIA: Notifica outras abas via localStorage (sempre funciona)
        this.notificarOutrasAbas('TRANSFERENCIA', {
          hospede: this.hospede?.nome,
          quartoOrigem: this.hospede?.numeroQuartoAtual,
          quartoDestino: quartoDestino?.codigo
        });

        // Exibe mensagem de sucesso
        this.showMessage('Transferência', 'Transferência realizada com sucesso', 'success').then(() => {
          this.activeModal.close('Save click');
          this.showContentView();
        });

        // Fecha o modal
        this.activeModal.close(resultado);
        this.isTransferindo = false;
      },
      error: (error) => {
        console.error('❌ Erro na transferência:', error);
        this.notificationService.showError('Erro ao transferir hóspede: ' + (error.message || 'Erro desconhecido'));
        this.isTransferindo = false;
      }
    });
  }

  onCancelar(): void {
    this.activeModal.dismiss('cancelled');
  }

  /**
   * 📡 Envia notificação via SignalR para todos os usuários conectados
  /**
   * 📡 Notifica outras abas via localStorage (sempre funciona!)
   */
  private notificarOutrasAbas(type: string, data: any = {}): void {
    const updateData = {
      type: type,
      timestamp: Date.now(),
      data: data
    };

    console.log('📤 NOTIFICANDO OUTRAS ABAS via localStorage:', updateData);
    localStorage.setItem('hotel_apartment_update', JSON.stringify(updateData));

    // Remove após um tempo para permitir múltiplas notificações
    setTimeout(() => {
      localStorage.removeItem('hotel_apartment_update');
      console.log('🗑️ Notificação localStorage removida');
    }, 1000);
  }

  // Método para marcar todos os campos como touched
  private markFormGroupTouched(formGroup: FormGroup): void {
    Object.keys(formGroup.controls).forEach(key => {
      const control = formGroup.get(key);
      control?.markAsTouched();
    });
  }

  // Getters para facilitar acesso no template
  get quartoDestinoControl() { return this.transferenciaForm.get('quartoDestino'); }
  get motivoControl() { return this.transferenciaForm.get('motivoTransferencia'); }
  get dataTransferenciaControl() { return this.transferenciaForm.get('dataTransferencia'); }
  get observacoesControl() { return this.transferenciaForm.get('observacoes'); }
  get manterPrecoControl() { return this.transferenciaForm.get('manterPreco'); }
  get novoPrecoControl() { return this.transferenciaForm.get('novoPreco'); }

  // Método para obter quarto selecionado
  get quartoSelecionado(): QuartoDisponivel | undefined {
    const quartoId = this.quartoDestinoControl?.value;
    return this.quartosDisponiveis.find(q => q.id === quartoId);
  }
}

/**
 * 🏨 Componente de Transferência de Hóspede - Versão Funcional Básica
 *
 * Este componente permite transferir um hóspede de um quarto para outro.
 * Versão restaurada para funcionamento básico e confiável.
 *
 * @Input hospede - Dados do hóspede a ser transferido
 * @Output transferenciaRealizada - Evento emitido quando a transferência é realizada com sucesso
 * @Output quartosAtualizados - Evento emitido para atualizar o rack de apartamentos após transferência
 *
 * 📡 **Funcionalidades Implementadas:**
 * - Evento local `quartosAtualizados` para atualização do componente pai
 * - Notificação entre abas via localStorage
 * - Interface de transferência com validações
 *
 * 📝 Como usar no componente pai (ApartamentoRack):
 * ```html
 * <app-transferir-hospede
 *   [hospede]="hospedeParaTransferir"
 *   (transferenciaRealizada)="onTransferenciaRealizada($event)"
 *   (quartosAtualizados)="loadamatriculas()">
 * </app-transferir-hospede>
 * ```
 *
 * 📝 No componente pai, o evento `quartosAtualizados` já chama `loadamatriculas()` automaticamente.
 *
 * ✅ **Sistema Restaurado:**
 * Esta versão foca na funcionalidade básica e confiável de transferência,
 * removendo complexidades desnecessárias que causavam erros.
 */
