import { Component, OnInit, OnDestroy } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
//import { EmpresaSaldoService } from '/cores/app/services/empresa-saldo.service';
//import {  } from 'src/app/services/empresa.service';
/* import {
  EmpresaSaldo,
  EmpresaSaldoMovimento,
  TipoLancamento,
  SaldoEmpresaResponse
} from 'src/app/models/empresa-saldo.model'; */
import Swal from 'sweetalert2';
import { EmpresaService, EmpresaSaldoService } from 'app/core/services';
import { EmpresaSaldo, EmpresaSaldoMovimento, SaldoEmpresaResponse } from 'app/core/models';

@Component({
  selector: 'app-empresa-saldo',
  templateUrl: './empresa-saldo.component.html',
  styleUrls: ['./empresa-saldo.component.scss']
})
export class EmpresaSaldoComponent implements OnInit, OnDestroy {
  saldoForm!: FormGroup;
  filtroForm!: FormGroup;

  empresas: any[] = [];
  saldosEmpresas: SaldoEmpresaResponse[] = [];
  movimentos: EmpresaSaldoMovimento[] = [];
  movimentosFiltrados: EmpresaSaldoMovimento[] = [];

  empresaSelecionada: any = null;
  saldoAtual: number = 0;

  loading = false;
  mostrarFormulario = false;
  tipoOperacao: 'CREDITO' | 'DEBITO' = 'CREDITO';
  documentoContador = 1;

  private destroy$ = new Subject<void>();

  constructor(
    private fb: FormBuilder,
    private empresaSaldoService: EmpresaSaldoService,
    private empresaService: EmpresaService
  ) {}

  ngOnInit(): void {
    this.initForms();
    this.carregarEmpresas();
    this.carregarSaldos();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  initForms(): void {
    this.saldoForm = this.fb.group({
      empresaId: ['', Validators.required],
      valor: ['', [Validators.required, Validators.min(0.01)]],
      documento: ['', Validators.required],
      observacao: ['']
    });

    this.filtroForm = this.fb.group({
      empresaId: [''],
      dataInicio: [''],
      dataFim: [''],
      tipoLancamento: ['']
    });
  }

  carregarEmpresas(): void {
    this.empresaService.loadAll({})
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (response: any) => {
          console.log('Empresas:', response);
          this.empresas = response.data || response;
        },
        error: (error) => {
          console.error('Erro ao carregar empresas:', error);
          Swal.fire('Erro', 'Não foi possível carregar as empresas', 'error');
        }
      });
  }

  carregarSaldos(): void {
    this.loading = true;
    this.empresaSaldoService.getAllSaldos()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (saldos) => {
          console.log('Saldos das empresas:', saldos);
            this.saldosEmpresas = saldos.map((s: any) => ({
            empresaId: s.empresaId,
            empresaNome: s.nomeEmpresa || '',
            saldoAtual: s.saldo,
            ultimoMovimento: s.dataAtualizacao
            }));
          this.loading = false;
        },
        error: (error) => {
          console.error('Erro ao carregar saldos:', error);
          this.loading = false;
        }
      });
  }


  onEmpresaChange(empresaId: number): void {
    if (!empresaId) {
      this.empresaSelecionada = null;
      this.saldoAtual = 0;
      this.movimentos = [];
      return;
    }

    this.empresaSelecionada = this.empresas.find(e => e.id === empresaId);
     this.carregarSaldoEmpresa(empresaId);
    this.carregarMovimentos(empresaId);
  }

  carregarSaldoEmpresa(empresaId: number): void {
    this.empresaSaldoService.getSaldoAtual(empresaId)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (response) => {
          this.saldoAtual = response.saldoAtual;
        },
        error: (error) => {
          console.error('Erro ao carregar saldo:', error);
          this.saldoAtual = 0;
        }
      });
  }

  carregarMovimentos(empresaId?: number): void {
    const filtros = this.filtroForm.value;
    const dataInicio = filtros.dataInicio ? new Date(filtros.dataInicio) : undefined;
    const dataFim = filtros.dataFim ? new Date(filtros.dataFim) : undefined;

     const observable = empresaId
      ? this.empresaSaldoService.getMovimentosByEmpresa(empresaId, dataInicio, dataFim)
      : this.empresaSaldoService.getAllMovimentos(dataInicio, dataFim);


    this.loading = true;
    observable
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (movimentos) => {
          console.log('Movimentos carregados:', movimentos);
          this.movimentos = movimentos;
          this.aplicarFiltros();
          this.loading = false;
        },
        error: (error) => {
          console.error('Erro ao carregar movimentos:', error);
          this.loading = false;
        }
      });
  }

  aplicarFiltros(): void {
    const filtros = this.filtroForm.value;
    this.movimentosFiltrados = this.movimentos.filter(m => {
      if (filtros.tipoLancamento && m.tipoLancamento !== filtros.tipoLancamento) {
        return false;
      }
      console.log('Movimento aprovado pelos filtros:', m);
      return true;
    });
     console.log('Movimento aprovado pelos filtros:',  this.movimentosFiltrados);
  }

  abrirFormulario(tipo: 'CREDITO' | 'DEBITO'): void {
    this.tipoOperacao = tipo;
    this.mostrarFormulario = true;
    this.saldoForm.reset();

    // Gerar número de documento automático para CRÉDITO
    if (tipo === 'CREDITO') {
      const numeroDocumento = this.gerarNumeroDocumento();
      this.saldoForm.patchValue({
        documento: numeroDocumento
      });
    }
  }

  fecharFormulario(): void {
    this.mostrarFormulario = false;
    this.saldoForm.reset();
  }

  onSubmit(): void {
    if (this.saldoForm.invalid) {
      Object.keys(this.saldoForm.controls).forEach(key => {
        this.saldoForm.get(key)?.markAsTouched();
      });
      return;
    }

    const formValue = this.saldoForm.value;

    if (this.tipoOperacao === 'CREDITO') {
      this.adicionarSaldo(formValue);
    } else {
      this.debitarSaldo(formValue);
    }
  }

  adicionarSaldo(data: any): void {
    this.loading = true;
    this.empresaSaldoService.adicionarSaldo(data)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (response) => {
          Swal.fire('Sucesso', 'Saldo adicionado com sucesso!', 'success');
          this.fecharFormulario();
          this.carregarSaldos();
          if (data.empresaId) {
            this.carregarSaldoEmpresa(data.empresaId);
            this.carregarMovimentos(data.empresaId);
          }
          this.loading = false;
        },
        error: (error) => {
          console.error('Erro ao adicionar saldo:', error);
          Swal.fire('Erro', error.error?.message || 'Não foi possível adicionar o saldo', 'error');
          this.loading = false;
        }
      });
  }

  debitarSaldo(data: any): void {
    this.loading = true;
    this.empresaSaldoService.debitarSaldo(data)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (response) => {
          Swal.fire('Sucesso', 'Saldo debitado com sucesso!', 'success');
          this.fecharFormulario();
          this.carregarSaldos();
          if (data.empresaId) {
            this.carregarSaldoEmpresa(data.empresaId);
            this.carregarMovimentos(data.empresaId);
          }
          this.loading = false;
        },
        error: (error) => {
          console.error('Erro ao debitar saldo:', error);
          Swal.fire('Erro', error.error?.message || 'Não foi possível debitar o saldo', 'error');
          this.loading = false;
        }
      });
  }

  getTipoLancamentoLabel(tipo: string): string {
    return tipo === 'E' ? 'Crédito' : 'Débito';
  }

  getTipoLancamentoClass(tipo: string): string {
    return tipo === 'E' ? 'badge-success' : 'badge-danger';
  }

  formatCurrency(value: number): string {
    return new Intl.NumberFormat('pt-AO', {
      style: 'currency',
      currency: 'AOA'
    }).format(value);
  }

  exportarExtrato(): void {
    const empresaId = this.filtroForm.get('empresaId')?.value;
    if (!empresaId) {
      Swal.fire('Atenção', 'Selecione uma empresa para exportar o extrato', 'warning');
      return;
    }

    const dataInicio = this.filtroForm.get('dataInicio')?.value
      ? new Date(this.filtroForm.get('dataInicio')?.value)
      : undefined;
    const dataFim = this.filtroForm.get('dataFim')?.value
      ? new Date(this.filtroForm.get('dataFim')?.value)
      : undefined;

    this.loading = true;
    this.empresaSaldoService.getExtrato(empresaId, dataInicio, dataFim, this.filtroForm.get('tipoLancamento')?.value)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (blob) => {
          this.loading = false;

          // Criar URL do blob
          const url = window.URL.createObjectURL(blob);

          // Abrir em nova aba
          window.open(url, '_blank');

          // Limpar URL após um tempo
          setTimeout(() => window.URL.revokeObjectURL(url), 1000);
        },
        error: (error) => {
          this.loading = false;
          console.error('Erro ao exportar extrato:', error);
          Swal.fire('Erro', 'Não foi possível exportar o extrato', 'error');
        }
      });
  }

  get isFormValid(): boolean {
    return this.saldoForm.valid;
  }

  gerarNumeroDocumento(): string {
    // Buscar o último contador usado no localStorage
    const ultimoContador = localStorage.getItem('empresaSaldoDocumentoContador');

    if (ultimoContador) {
      this.documentoContador = parseInt(ultimoContador, 10) + 1;
    } else {
      // Se não existe, verificar o último documento nos movimentos
      const ultimosDocumentos = this.movimentos
        .map(m => m.documento)
        .filter(doc => doc && doc.startsWith('REC'))
        .map(doc => {
          const numero = doc.replace('REC', '');
          return parseInt(numero, 10);
        })
        .filter(num => !isNaN(num));

      if (ultimosDocumentos.length > 0) {
        this.documentoContador = Math.max(...ultimosDocumentos) + 1;
      }
    }

    // Salvar o contador atualizado
    localStorage.setItem('empresaSaldoDocumentoContador', this.documentoContador.toString());

    // Gerar o número de documento no formato REC001, REC002, etc.
    return `REC${this.documentoContador.toString().padStart(3, '0')}`;
  }
}
