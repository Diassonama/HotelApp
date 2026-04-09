import { Component, OnInit, ViewChild, Input, Output, EventEmitter } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { NgbModal, NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { Observable, Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { ContasClienteService, ContaCliente, SaldoCliente } from './contas-cliente.service';



@Component({
  selector: 'app-contas-cliente',
  templateUrl: './contas-cliente.component.html',
  styleUrls: ['./contas-cliente.component.scss']
})
export class ContasClienteComponent implements OnInit {
  @Input() clienteId?: number;
  @Input() checkinId?: number;
  @Input() mostrarSaldoDesconto = false;
  @Output() saldoAplicado = new EventEmitter<number>();
  @Output() contaAdicionada = new EventEmitter<ContaCliente>();

  contasForm: FormGroup;
  filtroForm: FormGroup;
  contas: ContaCliente[] = [];
  contasFiltradas: ContaCliente[] = [];
  saldoCliente: SaldoCliente | null = null;
  clientes: any[] = [];

  loading = false;
  editando = false;
  contaSelecionada: ContaCliente | null = null;
  mostrarFormulario = false;

  tipoOptions = [
    { value: 'RECEBER', label: 'Conta a Receber', color: 'success' },
    { value: 'PAGAR', label: 'Conta a Pagar', color: 'danger' }
  ];

  statusOptions = [
    { value: 'PENDENTE', label: 'Pendente', color: 'warning' },
    { value: 'PARCIAL', label: 'Parcial', color: 'info' },
    { value: 'PAGO', label: 'Pago', color: 'success' }
  ];

  private destroy$ = new Subject<void>();

  constructor(
    private fb: FormBuilder,
    private modal: NgbModal,
    private activeModal: NgbActiveModal,
    private contasClienteService: ContasClienteService
  ) {
    this.initForms();
  }

  ngOnInit() {
    this.carregarClientes();
    if (this.clienteId) {
      this.carregarContasCliente(this.clienteId);
      this.calcularSaldoCliente(this.clienteId);
    }
    this.carregarTodasContas();
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private initForms() {
    this.contasForm = this.fb.group({
      clienteId: ['', Validators.required],
      tipo: ['RECEBER', Validators.required],
      descricao: ['', [Validators.required, Validators.minLength(3)]],
      valor: [0, [Validators.required, Validators.min(0.01)]],
      valorPago: [0, [Validators.min(0)]],
      dataVencimento: ['', Validators.required],
      dataPagamento: [''],
      observacoes: ['']
    });

    this.filtroForm = this.fb.group({
      clienteId: [''],
      tipo: [''],
      status: [''],
      dataInicio: [''],
      dataFim: ['']
    });

    // Set cliente if provided
    if (this.clienteId) {
      this.contasForm.patchValue({ clienteId: this.clienteId });
      this.filtroForm.patchValue({ clienteId: this.clienteId });
    }
  }

  carregarClientes() {
    this.loading = true;
    // Simular clientes - substituir por chamada real da API
    setTimeout(() => {
      this.clientes = [
        { id: 1, nome: 'João Silva' },
        { id: 2, nome: 'Maria Santos' },
        { id: 3, nome: 'Carlos Oliveira' }
      ];
      this.loading = false;
    }, 300);
  }

  carregarTodasContas() {
    this.loading = true;
    // Simular carregamento de contas - substituir por chamada real da API
    setTimeout(() => {
      this.contas = this.gerarContasExemplo();
      this.aplicarFiltros();
      this.loading = false;
    }, 500);
  }

  carregarContasCliente(clienteId: number) {
    this.loading = true;
    // Simular carregamento - substituir por chamada real da API
    setTimeout(() => {
      this.contas = this.gerarContasExemplo().filter(c => c.clienteId === clienteId);
      this.aplicarFiltros();
      this.loading = false;
    }, 300);
  }

  calcularSaldoCliente(clienteId: number) {
    const contasCliente = this.contas.filter(c => c.clienteId === clienteId);
    const cliente = this.clientes.find(c => c.id === clienteId);

    let saldoPositivo = 0;
    let saldoNegativo = 0;

    contasCliente.forEach(conta => {
      const valorPendente = conta.valor - conta.valorPago;

      if (conta.tipo === 'RECEBER' && valorPendente > 0) {
        saldoNegativo += valorPendente;
      } else if (conta.tipo === 'PAGAR' && valorPendente > 0) {
        saldoPositivo += valorPendente;
      }
    });

    this.saldoCliente = {
      clienteId: clienteId,
      clienteNome: cliente?.nome || 'Cliente não encontrado',
      saldoPositivo,
      saldoNegativo,
      saldoTotal: saldoPositivo - saldoNegativo,
      contasReceber: contasCliente.filter(c => c.tipo === 'RECEBER' && c.valorPendente > 0).length,
      contasPagar: contasCliente.filter(c => c.tipo === 'PAGAR' && c.valorPendente > 0).length
    };
  }

  aplicarFiltros() {
    const filtros = this.filtroForm.value;
    this.contasFiltradas = this.contas.filter(conta => {
      let incluir = true;

      if (filtros.clienteId && conta.clienteId !== Number(filtros.clienteId)) {
        incluir = false;
      }

      if (filtros.tipo && conta.tipo !== filtros.tipo) {
        incluir = false;
      }

      if (filtros.status && conta.status !== filtros.status) {
        incluir = false;
      }

      // Implementar filtros de data se necessário

      return incluir;
    });
  }

  onSubmit() {
    if (this.contasForm.valid) {
      const formValue = this.contasForm.value;

      const novaConta: ContaCliente = {
        ...formValue,
        valorPendente: formValue.valor - (formValue.valorPago || 0),
        status: this.calcularStatus(formValue.valor, formValue.valorPago || 0),
        clienteNome: this.clientes.find(c => c.id === Number(formValue.clienteId))?.nome || ''
      };

      if (this.editando && this.contaSelecionada) {
        this.atualizarConta(novaConta);
      } else {
        this.adicionarConta(novaConta);
      }
    }
  }

  adicionarConta(conta: ContaCliente) {
    conta.id = Date.now(); // Simular ID - substituir por chamada real da API
    this.contas.push(conta);
    this.aplicarFiltros();
    this.resetForm();
    this.contaAdicionada.emit(conta);
    this.showSuccess('Conta adicionada com sucesso');

    if (conta.clienteId && this.clienteId === conta.clienteId) {
      this.calcularSaldoCliente(conta.clienteId);
    }
  }

  atualizarConta(conta: ContaCliente) {
    const index = this.contas.findIndex(c => c.id === this.contaSelecionada?.id);
    if (index !== -1) {
      conta.id = this.contaSelecionada!.id;
      this.contas[index] = conta;
      this.aplicarFiltros();
      this.resetForm();
      this.showSuccess('Conta atualizada com sucesso');

      if (conta.clienteId && this.clienteId === conta.clienteId) {
        this.calcularSaldoCliente(conta.clienteId);
      }
    }
  }

  editarConta(conta: ContaCliente) {
    this.editando = true;
    this.contaSelecionada = conta;
    this.mostrarFormulario = true;
    this.contasForm.patchValue({
      ...conta,
      dataVencimento: this.formatDateForInput(conta.dataVencimento),
      dataPagamento: conta.dataPagamento ? this.formatDateForInput(conta.dataPagamento) : ''
    });
  }

  excluirConta(conta: ContaCliente) {
    if (confirm('Tem certeza que deseja excluir esta conta?')) {
      const index = this.contas.findIndex(c => c.id === conta.id);
      if (index !== -1) {
        this.contas.splice(index, 1);
        this.aplicarFiltros();
        this.showSuccess('Conta excluída com sucesso');

        if (conta.clienteId && this.clienteId === conta.clienteId) {
          this.calcularSaldoCliente(conta.clienteId);
        }
      }
    }
  }

  aplicarSaldoDesconto() {
    if (this.saldoCliente && this.saldoCliente.saldoTotal > 0) {
      this.saldoAplicado.emit(this.saldoCliente.saldoTotal);
      this.showSuccess(`Saldo de ${this.formatCurrency(this.saldoCliente.saldoTotal)} aplicado como desconto`);
    }
  }

  abrirFormulario() {
    this.mostrarFormulario = true;
    this.editando = false;
    this.contaSelecionada = null;
  }

  resetForm() {
    this.editando = false;
    this.contaSelecionada = null;
    this.mostrarFormulario = false;
    this.contasForm.reset();
    this.contasForm.patchValue({
      tipo: 'RECEBER',
      valorPago: 0,
      clienteId: this.clienteId || ''
    });
  }

  private calcularStatus(valor: number, valorPago: number): 'PENDENTE' | 'PAGO' | 'PARCIAL' {
    if (valorPago === 0) return 'PENDENTE';
    if (valorPago >= valor) return 'PAGO';
    return 'PARCIAL';
  }

  private gerarContasExemplo(): ContaCliente[] {
    // Dados de exemplo - substituir por dados reais da API
    return [
      {
        id: 1,
        clienteId: 1,
        clienteNome: 'João Silva',
        tipo: 'RECEBER',
        descricao: 'Hospedagem - Quarto 101',
        valor: 250.00,
        valorPago: 100.00,
        valorPendente: 150.00,
        dataVencimento: new Date('2024-10-05'),
        status: 'PARCIAL',
        checkinId: 123
      },
      {
        id: 2,
        clienteId: 1,
        clienteNome: 'João Silva',
        tipo: 'PAGAR',
        descricao: 'Reembolso - Cancelamento',
        valor: 80.00,
        valorPago: 0.00,
        valorPendente: 80.00,
        dataVencimento: new Date('2024-10-10'),
        status: 'PENDENTE'
      },
      {
        id: 3,
        clienteId: 2,
        clienteNome: 'Maria Santos',
        tipo: 'RECEBER',
        descricao: 'Serviços extras',
        valor: 120.00,
        valorPago: 120.00,
        valorPendente: 0.00,
        dataVencimento: new Date('2024-10-01'),
        dataPagamento: new Date('2024-10-01'),
        status: 'PAGO'
      }
    ];
  }

  // Getters para template
  get isFormValid(): boolean {
    return this.contasForm.valid;
  }

  get totalContas(): number {
    return this.contasFiltradas.length;
  }

  get totalReceber(): number {
    return this.contasFiltradas
      .filter(c => c.tipo === 'RECEBER')
      .reduce((sum, c) => sum + c.valorPendente, 0);
  }

  get totalPagar(): number {
    return this.contasFiltradas
      .filter(c => c.tipo === 'PAGAR')
      .reduce((sum, c) => sum + c.valorPendente, 0);
  }

  fecharModal() {
    this.activeModal.dismiss();
  }

  confirmarModal() {
    this.activeModal.close(this.saldoCliente);
  }

  // Método para verificar se uma data está vencida
  isVencida(dataVencimento: Date): boolean {
    return new Date(dataVencimento) < new Date();
  }

  // TrackBy para otimizar performance da lista
  trackByConta(index: number, conta: ContaCliente): any {
    return conta.id || index;
  }

  // Métodos utilitários locais
  private showSuccess(message: string): void {
    console.log('SUCCESS:', message);
    alert(message); // Substituir por notification service se disponível
  }

  private formatDateForInput(date: Date | string): string {
    const d = typeof date === 'string' ? new Date(date) : date;
    return d.toISOString().split('T')[0];
  }

  private formatCurrency(value: number): string {
    return new Intl.NumberFormat('pt-AO', {
      style: 'currency',
      currency: 'AOA'
    }).format(value);
  }

  // Métodos para template
  getTipoLabel(tipo: string): string {
    const tipoOption = this.tipoOptions.find(t => t.value === tipo);
    return tipoOption ? tipoOption.label : tipo;
  }

  getStatusLabel(status: string): string {
    const statusOption = this.statusOptions.find(s => s.value === status);
    return statusOption ? statusOption.label : status;
  }

  getBadgeClass(type: 'tipo' | 'status', value: string): string {
    if (type === 'tipo') {
      const tipoOption = this.tipoOptions.find(t => t.value === value);
      return tipoOption ? `bg-${tipoOption.color}` : 'bg-secondary';
    } else {
      const statusOption = this.statusOptions.find(s => s.value === value);
      return statusOption ? `bg-${statusOption.color}` : 'bg-secondary';
    }
  }

  get showModalButtons(): boolean {
    // Verificar se está em modo modal
    return false; // Por enquanto sempre false, modificar conforme necessidade
  }
}
