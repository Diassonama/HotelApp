import { Component, OnInit, Output, EventEmitter, Injector } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { ReportServerService, UsersService } from 'app/core/services';
import { BasePage } from 'app/shared/base-page';
import { ToastrService } from 'ngx-toastr';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';

/**
 * Interface para dados do usuário
 */
interface Usuario {
  id: number;
  nome: string;
  email?: string;
  ativo: boolean;
}

/**
 * Interface para dados do formulário
 */
interface FechamentoCaixaForm {
  DataInicio: Date;
  DataFim: Date;
  Perfil : string;
  Usuario: number;
}

@Component({
  selector: 'app-caixa-fechamento-usuario',
  templateUrl: './caixa-fechamento-usuario.component.html',
  styleUrls: ['./caixa-fechamento-usuario.component.scss']
})
export class CaixaFechamentoUsuarioComponent  extends BasePage  implements OnInit {
  @Output() formSubmit = new EventEmitter<FechamentoCaixaForm>();

  // 📋 Form Configuration
  pesquisaForm: FormGroup;
  isLoading = false;

  // 👥 Usuários disponíveis
  usuarios: Usuario[] = [];
  usuariosFiltrados: Usuario[] = [];
  loadingUsuarios = false;
  private destroySubject: Subject<void> = new Subject();
  constructor(
     injector: Injector,
    private fb: FormBuilder,
    private activeModal: NgbActiveModal,
    public userService: UsersService,
    private reportService: ReportServerService,
    private toastr: ToastrService
  ) {
     super(injector);
    this.initializeForm();
  }

  ngOnInit(): void {
    this.carregarUsuarios();
    this.setupDateDefaults();
  }

  /**
   * 🏗️ Inicializa o formulário com validações
   */
  private initializeForm(): void {
    this.pesquisaForm = this.fb.group({
      DataInicio: [null, [Validators.required]],
      DataFim: [null, [Validators.required]],
      UsuarioId: [null, [Validators.required]]
    });
  }

  getAllUsers(){
    this.userService.loadAll({})
      .pipe(takeUntil(this.destroySubject))
      .subscribe((res:any)=>{
        console.log(res.data);
      }, (err)=>{
        console.log(err);
      }

    );
  }

  /**
   * 📅 Define datas padrão (último mês)
   */
  private setupDateDefaults(): void {
    const hoje = new Date();
    const inicioMes = new Date(hoje.getFullYear(), hoje.getMonth(), 1);
    const fimMes = new Date(hoje.getFullYear(), hoje.getMonth() + 1, 0);

    this.pesquisaForm.patchValue({
      DataInicio: inicioMes,
      DataFim: fimMes
    });
  }

  /**
   * 👥 Carrega lista de usuários
   */
  private async carregarUsuarios(): Promise<void> {
    try {
      this.loadingUsuarios = true;

      // TODO: Implementar serviço real de usuários
      // const response = await this.usuarioService.getUsuariosAtivos();
 this.userService.loadAll({})
      .pipe(takeUntil(this.destroySubject))
      .subscribe((res:any)=>{
        console.log(res.data);
        this.usuarios = res.data;
      }, (err)=>{
        console.log(err);
      }

    );
      // Mock de usuários para desenvolvimento
     /*  this.usuarios = [
        { id: 1, nome: 'João Silva', email: 'joao@hotel.ao', ativo: true },
        { id: 2, nome: 'Maria Santos', email: 'maria@hotel.ao', ativo: true },
        { id: 3, nome: 'Pedro Costa', email: 'pedro@hotel.ao', ativo: true },
        { id: 4, nome: 'Ana Ferreira', email: 'ana@hotel.ao', ativo: true },
        { id: 5, nome: 'Carlos Mendes', email: 'carlos@hotel.ao', ativo: true }
      ]; */

      this.usuariosFiltrados = this.usuarios; //[...this.usuarios];

    } catch (error) {
      console.error('❌ Erro ao carregar usuários:', error);
      this.toastr.error('Erro ao carregar lista de usuários', 'Erro');
      this.usuarios = [];
      this.usuariosFiltrados = [];
    } finally {
      this.loadingUsuarios = false;
    }
  }

  /**
   * 🔍 Filtra usuários durante a digitação
   */
  filtrarUsuarios(termo: string): void {
    if (!termo.trim()) {
      this.usuariosFiltrados = [...this.usuarios];
      return;
    }

    const termoLower = termo.toLowerCase();
    this.usuariosFiltrados = this.usuarios.filter(usuario =>
      usuario.nome.toLowerCase().includes(termoLower) ||
      (usuario.email && usuario.email.toLowerCase().includes(termoLower))
    );
  }

  /**
   * 👤 Retorna o nome do usuário selecionado
   */
  getNomeUsuarioSelecionado(): string {
    const usuarioId = this.pesquisaForm.get('UsuarioId')?.value;
    if (!usuarioId) return '';

    const usuario = this.usuarios.find(u => u.id === usuarioId);
    return usuario ? usuario.nome : '';
  }

  /**
   * 🌍 Ajusta a data para evitar problemas de fuso horário
   * Garante que a data selecionada seja mantida como está
   */
  private adjustDateForAngolaTimezone(date: Date): Date {
    if (!date) return date;

    // Criar uma nova data preservando o dia selecionado
    const adjustedDate = new Date(date);

    // Se a data veio do datepicker, pode estar em UTC
    // Vamos forçar para o horário local de Angola
    const year = adjustedDate.getFullYear();
    const month = adjustedDate.getMonth();
    const day = adjustedDate.getDate();

    // Criar uma nova data com os componentes locais
    const localDate = new Date(year, month, day, 12, 0, 0, 0); // Meio-dia para evitar problemas de fuso

    return localDate;
  }

  /**
   * 🎯 Alternativa: Ajustar data sem mudança de fuso horário
   * Mantém exatamente a data selecionada pelo usuário
   */
  private preserveSelectedDate(date: Date | string): Date {
    if (!date) return new Date();

    // Se for string de data, criar Date local
    if (typeof date === 'string') {
      const dateParts = date.split('-');
      if (dateParts.length === 3) {
        return new Date(
          parseInt(dateParts[0]), // ano
          parseInt(dateParts[1]) - 1, // mês (0-based)
          parseInt(dateParts[2]), // dia
          12, 0, 0, 0 // meio-dia local
        );
      }
    }

    // Para objetos Date, manter os componentes mas ajustar horário
    const selectedDate = new Date(date);
    selectedDate.setHours(12, 0, 0, 0);
    return selectedDate;
  }

  /**
   * 📅 Formata data para Angola (pt-AO) preservando a data selecionada
   */
  private formatDateForAngola(date: Date | string): string {
    if (!date) return '';

    const preservedDate = this.preserveSelectedDate(date);
    return preservedDate.toLocaleDateString('pt-AO', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit'
    });
  }

  /**
   * ✅ Validação de campos
   */
  hasFieldError(fieldName: string): boolean {
    const field = this.pesquisaForm.get(fieldName);
    return !!(field && field.invalid && (field.dirty || field.touched));
  }

  /**
   * 📝 Retorna mensagem de erro do campo
   */
  getFieldError(fieldName: string): string {
    const field = this.pesquisaForm.get(fieldName);
    if (!field || !field.errors) return '';

    if (field.errors['required']) {
      const fieldLabels: { [key: string]: string } = {
        'DataInicio': 'Data de início',
        'DataFim': 'Data final',
        'UsuarioId': 'Usuário'
      };
      return `${fieldLabels[fieldName]} é obrigatório`;
    }

    return 'Campo inválido';
  }

  /**
   * ⚠️ Verifica se há erro no período de datas
   */
  showDateRangeError(): boolean {
    const dataInicio = this.pesquisaForm.get('DataInicio')?.value;
    const dataFim = this.pesquisaForm.get('DataFim')?.value;

    if (!dataInicio || !dataFim) return false;

    return new Date(dataInicio) > new Date(dataFim);
  }

  /**
   * 📊 Verifica se deve mostrar resumo
   */
  showSummary(): boolean {
    return this.pesquisaForm.valid && !this.showDateRangeError();
  }

  /**
   * 📅 Formata período selecionado
   */
  getFormattedDateRange(): string {
    const dataInicio = this.pesquisaForm.get('DataInicio')?.value;
    const dataFim = this.pesquisaForm.get('DataFim')?.value;

    if (!dataInicio || !dataFim) return '';

    const inicio = this.formatDateForAngola(dataInicio);
    const fim = this.formatDateForAngola(dataFim);

    return `${inicio} até ${fim}`;
  }

  /**
   * 📈 Calcula total de dias
   */
  getTotalDays(): number {
    const dataInicio = this.pesquisaForm.get('DataInicio')?.value;
    const dataFim = this.pesquisaForm.get('DataFim')?.value;

    if (!dataInicio || !dataFim) return 0;

    const inicio = new Date(dataInicio);
    const fim = new Date(dataFim);
    const diffTime = Math.abs(fim.getTime() - inicio.getTime());

    return Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
  }

  /**
   * ✅ Submete o formulário
   */
  async onSubmit(): Promise<void> {
    if (this.pesquisaForm.invalid || this.showDateRangeError()) {
      this.toastr.warning('Por favor, corrija os erros no formulário', 'Atenção');
      return;
    }

    try {
      this.isLoading = true;

      /*     this.movimentoCaixa = {
      DataInicio: new Date(),
      DataFim: new Date(),
      Perfil : this.perfil,
      Usuario:this.usuario
    } */

      const formData: FechamentoCaixaForm = {
        DataInicio: this.preserveSelectedDate(this.pesquisaForm.get('DataInicio')?.value),
        DataFim: this.preserveSelectedDate(this.pesquisaForm.get('DataFim')?.value),
        Perfil : 'Hotel',
        Usuario: this.pesquisaForm.get('UsuarioId')?.value
      };

      console.log(formData);
      // Emitir evento com dados do formulário
      this.formSubmit.emit(formData);

      this.reportService.fechamentoCaixa(formData).subscribe((response: Blob | MediaSource) => {
      const fileURL = URL.createObjectURL(response);

      window.open(fileURL);

    }, (error: any) => {
      console.log('Error create employee', error);
      this.showMessage('Erro', 'Ocorreu um erro ao gerar o relatório, Tente novamente', 'error').then(() => this.activeModal.close('Save click'));
    });

      // Fechar modal
      this.activeModal.close(formData);

      this.toastr.success('Relatório de fechamento sendo gerado...', 'Sucesso');

    } catch (error) {
      console.error('❌ Erro ao gerar relatório:', error);
      this.toastr.error('Erro ao gerar relatório de fechamento', 'Erro');
    } finally {
      this.isLoading = false;
    }
  }

  /**
   * ❌ Cancela a operação
   */
  onCancel(): void {
    this.activeModal.dismiss('cancel');
  }
}
