import { Component, OnInit, OnDestroy, Injector, HostListener } from '@angular/core';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { BasePage } from '../../../shared/base-page';
import { ReservaService, TurmaService } from '@service/index';
import { Router } from '@angular/router';

interface CalendarReserva {
  id: number;
  clienteNome: string;
  apartamentoId: number;
  apartamentoCodigo: string;
  dataEntrada: Date;
  dataSaida: Date;
  diasDuracao: number;
  positionLeft: number;
  width: number;
  status: 'confirmada' | 'pendente' | 'cancelada' | 'no-show';
  cor: string;
  reservasId: number;
}

interface CalendarQuarto {
  id: number;
  codigo: string;
  tipo: string;
  reservas: CalendarReserva[];
}

@Component({
  selector: 'app-reserva-calendar',
  templateUrl: './reserva-calendar.component.html',
  styleUrls: ['./reserva-calendar.component.scss']
})
export class ReservaCalendarComponent extends BasePage implements OnInit, OnDestroy {
  private destroySubject: Subject<void> = new Subject();

  quartos: CalendarQuarto[] = [];
  datasCalendario: Date[] = [];
  dataInicio: Date = new Date();
  dataFim: Date = new Date();
  totalDias: number = 30;
  isLoading: boolean = false;

  // Configurações de visualização
  larguraDia: number = 40; // pixels por dia
  alturaQuarto: number = 60; // pixels por linha de quarto

  // Propriedades para drag and drop / Redimensionamento
  isDragging: boolean = false;
  isResizing: boolean = false;
  resizeDirection: 'left' | 'right' | null = null;
  draggedReserva: CalendarReserva | null = null;
  initialResizeX: number = 0;
  initialResizeWidth: number = 0;
  initialResizeLeft: number = 0;

  dragOffset: { x: number, y: number } = { x: 0, y: 0 };
  dropZoneQuarto: CalendarQuarto | null = null;
  dropZoneData: Date | null = null;

  constructor(
    injector: Injector,
    private reservaService: ReservaService,
    private apartamentoService: TurmaService,
    private router: Router
  ) {
    super(injector);
  }

  ngOnInit(): void {
    this.initializeDates();
    this.loadApartamentos();
  }

  ngOnDestroy(): void {
    this.destroySubject.next();
    this.destroySubject.complete();
  }

  initializeDates(): void {
    // Iniciar com o mês atual
    const hoje = new Date();
    this.dataInicio = new Date(hoje.getFullYear(), hoje.getMonth(), 1);
    this.dataFim = new Date(hoje.getFullYear(), hoje.getMonth() + 1, 0);

    this.totalDias = this.calcularDiasEntreDatas(this.dataInicio, this.dataFim);
    this.gerarDatasCalendario();
  }

  gerarDatasCalendario(): void {
    this.datasCalendario = [];
    const dataAtual = new Date(this.dataInicio);

    while (dataAtual <= this.dataFim) {
      this.datasCalendario.push(new Date(dataAtual));
      dataAtual.setDate(dataAtual.getDate() + 1);
    }
  }

  calcularDiasEntreDatas(inicio: Date, fim: Date): number {
    const diffTime = Math.abs(fim.getTime() - inicio.getTime());
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
  }

  loadApartamentos(): void {
    this.isLoading = true;

    this.apartamentoService.loadAll({})
      .pipe(takeUntil(this.destroySubject))
      .subscribe(
        (apartamentos: any[]) => {
          this.quartos = apartamentos.map(apt => ({
            id: apt.id,
            codigo: apt.codigo || `Quarto ${apt.id}`,
            tipo: apt.tipoApartamentos.descricao || 'Standard',
            reservas: []
          }));

          this.loadReservas();
        },
        error => {
          console.error('Erro ao carregar apartamentos:', error);
          this.isLoading = false;
          this.showMessage('Erro', 'Erro ao carregar apartamentos', 'error');
        }
      );
  }

  loadReservas(): void {
    const filtro = {
      'paginationFilter.PageNumber': 1,
      'paginationFilter.PageSize': 1000, // Carregar todas as reservas do período
      'paginationFilter.SortBy': '',
      'paginationFilter.FieldFilter': '',
      'paginationFilter.SearchTerm': '',
      'paginationFilter.SortDirection': 'asc',
      dataInicio: this.formatDateForAPI(this.dataInicio),
      dataFim: this.formatDateForAPI(this.dataFim)
    };

    this.reservaService.filtro(filtro)
      .pipe(takeUntil(this.destroySubject))
      .subscribe(
        (response: any) => {
          console.log('Reservas carregadas:', response.data);
          this.processarReservas(response.data || []);
          this.isLoading = false;
        },
        error => {
          console.error('Erro ao carregar reservas:', error);
          this.isLoading = false;
          this.showMessage('Erro', 'Erro ao carregar reservas', 'error');
        }
      );
  }

  processarReservas(reservas: any[]): void {
    // Limpar reservas existentes
    this.quartos.forEach(quarto => quarto.reservas = []);

    reservas.forEach(reserva => {
      const quarto = this.quartos.find(q => q.id === reserva.apartamentosId);
      if (!quarto) return;

      const dataEntrada = new Date(reserva.dataEntrada);
      const dataSaida = new Date(reserva.dataSaida);

      // Verificar se a reserva está no período visível
      if (dataSaida < this.dataInicio || dataEntrada > this.dataFim) return;

      const reservaCalendar: CalendarReserva = {
        id: reserva.id,
        clienteNome: reserva.clientes?.nome || 'Cliente não informado',
        apartamentoId: reserva.apartamentosId,
        apartamentoCodigo: quarto.codigo,
        dataEntrada: dataEntrada,
        dataSaida: dataSaida,
        diasDuracao: this.calcularDiasEntreDatas(dataEntrada, dataSaida),
        positionLeft: this.calcularPosicaoEsquerda(dataEntrada),
        width: this.calcularLarguraReserva(dataEntrada, dataSaida),
        status: this.determinarStatus(reserva),
        cor: this.obterCorStatus(this.determinarStatus(reserva)),
        reservasId: reserva.reservasId
      };

      quarto.reservas.push(reservaCalendar);
    });
  }

  calcularPosicaoEsquerda(dataEntrada: Date): number {
    const dataInicioAjustada = dataEntrada < this.dataInicio ? this.dataInicio : dataEntrada;
    const diffTime = dataInicioAjustada.getTime() - this.dataInicio.getTime();
    const diffDias = Math.floor(diffTime / (1000 * 60 * 60 * 24));
    return diffDias * this.larguraDia;
  }

  calcularLarguraReserva(dataEntrada: Date, dataSaida: Date): number {
    const inicioVisible = dataEntrada < this.dataInicio ? this.dataInicio : dataEntrada;
    const fimVisible = dataSaida > this.dataFim ? this.dataFim : dataSaida;
    const diasVisiveis = this.calcularDiasEntreDatas(inicioVisible, fimVisible);
    return diasVisiveis * this.larguraDia;
  }

  determinarStatus(reserva: any): 'confirmada' | 'pendente' | 'cancelada' | 'no-show' {
    if (reserva.reservaNoShow) return 'no-show';
    if (reserva.reservaConfirmada) return 'confirmada';
    if (reserva.cancelada) return 'cancelada';
    return 'pendente';
  }

  obterCorStatus(status: string): string {
    const cores = {
      'confirmada': '#28a745',
      'pendente': '#ffc107',
      'cancelada': '#dc3545',
      'no-show': '#6c757d'
    };
    return cores[status] || '#007bff';
  }

  formatDateForAPI(date: Date): string {
    return date.toISOString().split('T')[0];
  }

  formatarData(date: Date): string {
    return date.toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: '2-digit'
    });
  }

  formatarDataCompleta(date: Date): string {
    return date.toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    });
  }

  getDiaSemana(date: Date): string {
    const dias = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
    return dias[date.getDay()];
  }

  isWeekend(date: Date): boolean {
    return date.getDay() === 0 || date.getDay() === 6;
  }

  isToday(date: Date): boolean {
    const hoje = new Date();
    return date.toDateString() === hoje.toDateString();
  }

  // Navegação de período
  periodoAnterior(): void {
    this.dataInicio.setMonth(this.dataInicio.getMonth() - 1);
    this.dataFim = new Date(this.dataInicio.getFullYear(), this.dataInicio.getMonth() + 1, 0);
    this.totalDias = this.calcularDiasEntreDatas(this.dataInicio, this.dataFim);
    this.gerarDatasCalendario();
    this.loadReservas();
  }

  proximoPeriodo(): void {
    this.dataInicio.setMonth(this.dataInicio.getMonth() + 1);
    this.dataFim = new Date(this.dataInicio.getFullYear(), this.dataInicio.getMonth() + 1, 0);
    this.totalDias = this.calcularDiasEntreDatas(this.dataInicio, this.dataFim);
    this.gerarDatasCalendario();
    this.loadReservas();
  }

  voltarHoje(): void {
    this.initializeDates();
    this.loadReservas();
  }

  // Ações
  onReservaClick(reserva: CalendarReserva): void {
    console.log('Clique na reserva:', reserva);
    this.router.navigate(['/Reservas/form-table/', reserva.reservasId]);
  }

  onQuartoClick(quarto: CalendarQuarto): void {
    console.log('Clique no quarto:', quarto);
    // Implementar ação para o quarto se necessário
  }

  onNovaReserva(): void {
    this.router.navigate(['/Reservas/form-table/add']);
  }

  onDiaClick(data: Date): void {
    console.log('Clique no dia:', data);
    // Implementar ação para criar reserva em data específica
  }

  getMesAno(): string {
    return this.dataInicio.toLocaleDateString('pt-BR', {
      month: 'long',
      year: 'numeric'
    });
  }

  getTotalReservas(): number {
    return this.quartos.reduce((total, quarto) => total + quarto.reservas.length, 0);
  }

  getOcupacaoPercentual(): number {
    const totalDiasDisponiveis = this.quartos.length * this.totalDias;
    const totalDiasOcupados = this.quartos.reduce((total, quarto) => {
      return total + quarto.reservas.reduce((subtotal, reserva) => {
        return subtotal + reserva.diasDuracao;
      }, 0);
    }, 0);

    return totalDiasDisponiveis > 0 ? Math.round((totalDiasOcupados / totalDiasDisponiveis) * 100) : 0;
  }

  // TrackBy functions para melhor performance
  trackByDate(index: number, date: Date): string {
    return date.toISOString();
  }

  trackByQuarto(index: number, quarto: CalendarQuarto): number {
    return quarto.id;
  }

  trackByReserva(index: number, reserva: CalendarReserva): number {
    return reserva.id;
  }

  // Tooltip para reservas
  getReservaTooltip(reserva: CalendarReserva): string {
    return `${reserva.clienteNome}
Check-in: ${this.formatarDataCompleta(reserva.dataEntrada)}
Check-out: ${this.formatarDataCompleta(reserva.dataSaida)}
Duração: ${reserva.diasDuracao} dia(s)
Status: ${this.getStatusLabel(reserva.status)}`;
  }

  getStatusLabel(status: string): string {
    const labels = {
      'confirmada': 'Confirmada',
      'pendente': 'Pendente',
      'cancelada': 'Cancelada',
      'no-show': 'No-Show'
    };
    return labels[status] || status;
  }

  // Redimensionar Reservas (Esticar reserva)
  onResizeStart(event: MouseEvent, reserva: CalendarReserva, direction: 'left' | 'right'): void {
    event.stopPropagation();
    event.preventDefault();

    this.isResizing = true;
    this.resizeDirection = direction;
    this.draggedReserva = reserva;

    this.initialResizeX = event.clientX;
    this.initialResizeWidth = reserva.width;
    this.initialResizeLeft = reserva.positionLeft;
  }

  @HostListener('document:mousemove', ['$event'])
  onResizeMove(event: MouseEvent): void {
    if (!this.isResizing || !this.draggedReserva) return;

    const deltaX = event.clientX - this.initialResizeX;

    // Obter dias arrastados baseados na larguraDia
    const diasDelta = Math.round(deltaX / this.larguraDia);
    const pixelDelta = diasDelta * this.larguraDia;

    let novaLargura = this.initialResizeWidth;
    let novaEsquerda = this.initialResizeLeft;

    if (this.resizeDirection === 'right') {
      // Esticando à direita
      novaLargura = Math.max(this.larguraDia, this.initialResizeWidth + pixelDelta);
    } else if (this.resizeDirection === 'left') {
      // Esticando à esquerda
      novaLargura = Math.max(this.larguraDia, this.initialResizeWidth - pixelDelta);
      novaEsquerda = this.initialResizeLeft + (this.initialResizeWidth - novaLargura);
    }

    // Apenas ajustar visualmente no DOM (snap ao grid)
    this.draggedReserva.width = novaLargura;
    this.draggedReserva.positionLeft = novaEsquerda;
  }

  @HostListener('document:mouseup', ['$event'])
  onResizeEnd(event: MouseEvent): void {
    if (!this.isResizing || !this.draggedReserva) return;

    const reserva = this.draggedReserva;
    const quarto = this.quartos.find(q => q.id === reserva.apartamentoId);

    // Calcular as novas datas e duracao
    // Quantos dias estão entre o inicio da grid e o positionLeft real
    const diasOffset = Math.round(reserva.positionLeft / this.larguraDia);
    const diasDuracao = Math.round(reserva.width / this.larguraDia);

    const novaDataEntrada = new Date(this.dataInicio);
    novaDataEntrada.setDate(novaDataEntrada.getDate() + diasOffset);

    const novaDataSaida = new Date(novaDataEntrada);
    // + diasDuracao mas temos que lembrar -1 se esticarmos exatamente o count, depende da logica original.
    // Na logica original: diasVisiveis = difference. No momento, duracao é a quantidade de dias
    novaDataSaida.setDate(novaDataSaida.getDate() + diasDuracao - 1);

    // Verificar se as datas novas não sobrepõem outra (se quarto existir)
    if (quarto) {
      const conflito = quarto.reservas.some(r =>
        r.id !== reserva.id &&
        this.verificarConflitoDatas(novaDataEntrada, novaDataSaida, r.dataEntrada, r.dataSaida)
      );

      if (conflito) {
        this.showMessage('Aviso', 'As novas datas sofrem conflito com outra reserva no mesmo quarto!', 'warning');
        // Reverter visualmente
        reserva.width = this.initialResizeWidth;
        reserva.positionLeft = this.initialResizeLeft;
        this.resetResizeState();
        return;
      }
    }

    // Atualizar objeto visual e garantir o snap to grid rigoroso
    const dx = Math.round(reserva.positionLeft / this.larguraDia);
    const dw = Math.round(reserva.width / this.larguraDia);

    reserva.positionLeft = dx * this.larguraDia;
    reserva.width = dw * this.larguraDia;
    reserva.dataEntrada = novaDataEntrada;
    reserva.dataSaida = novaDataSaida;
    reserva.diasDuracao = diasDuracao;

    // TODO: Chamar o backend para atualizar as novas datas
    // this.reservaService.update(...)

    this.showMessage('Sucesso', 'Data da reserva alterada com sucesso.', 'success');

    this.resetResizeState();
  }

  private resetResizeState(): void {
    this.isResizing = false;
    this.resizeDirection = null;
    this.draggedReserva = null;
  }

  // Métodos de Drag and Drop
  onDragStart(event: DragEvent, reserva: CalendarReserva): void {
    if (this.isResizing) {
      event.preventDefault();
      return;
    }
    if (!event.dataTransfer) return;

    this.isDragging = true;
    this.draggedReserva = reserva;

    // Calcular offset do mouse em relação ao elemento
    const rect = (event.target as HTMLElement).getBoundingClientRect();
    this.dragOffset = {
      x: event.clientX - rect.left,
      y: event.clientY - rect.top
    };

    // Configurar dados de transferência
    event.dataTransfer.effectAllowed = 'move';
    event.dataTransfer.setData('text/plain', reserva.id.toString());

    // Adicionar classe visual para o elemento sendo arrastado
    (event.target as HTMLElement).classList.add('dragging');
  }

  onDragEnd(event: DragEvent): void {
    this.isDragging = false;
    this.draggedReserva = null;
    this.dropZoneQuarto = null;
    this.dropZoneData = null;

    // Remover classe visual
    (event.target as HTMLElement).classList.remove('dragging');
  }

  onDragOver(event: DragEvent): void {
    event.preventDefault();
    if (event.dataTransfer) {
      event.dataTransfer.dropEffect = 'move';
    }
  }

  onDragEnter(event: DragEvent, quarto?: CalendarQuarto, data?: Date): void {
    event.preventDefault();

    if (quarto) {
      this.dropZoneQuarto = quarto;
    }
    if (data) {
      this.dropZoneData = data;
    }
  }

  onDragLeave(event: DragEvent): void {
    // Verificar se realmente saiu da zona de drop
    const rect = (event.currentTarget as HTMLElement).getBoundingClientRect();
    const x = event.clientX;
    const y = event.clientY;

    if (x < rect.left || x > rect.right || y < rect.top || y > rect.bottom) {
      this.dropZoneQuarto = null;
      this.dropZoneData = null;
    }
  }

  onDrop(event: DragEvent, quartoDestino: CalendarQuarto, dataDestino?: Date): void {
    event.preventDefault();

    if (!this.draggedReserva) return;

    const reservaId = parseInt(event.dataTransfer?.getData('text/plain') || '0');

    if (reservaId !== this.draggedReserva.id) return;

    // Calcular nova data baseada na posição do drop
    let novaDataEntrada: Date;

    if (dataDestino) {
      novaDataEntrada = new Date(dataDestino);
    } else {
      // Calcular data baseada na posição X do mouse
      const rect = (event.currentTarget as HTMLElement).getBoundingClientRect();
      const offsetX = event.clientX - rect.left;
      const diasOffset = Math.floor(offsetX / this.larguraDia);
      novaDataEntrada = new Date(this.dataInicio);
      novaDataEntrada.setDate(novaDataEntrada.getDate() + diasOffset);
    }

    // Calcular nova data de saída mantendo a duração
    const novaDataSaida = new Date(novaDataEntrada);
    novaDataSaida.setDate(novaDataSaida.getDate() + this.draggedReserva.diasDuracao - 1);

    // Verificar se as novas datas são válidas
    if (novaDataEntrada < this.dataInicio || novaDataSaida > this.dataFim) {
      this.showMessage('Aviso', 'As datas da reserva devem estar dentro do período visível do calendário.', 'warning');
      return;
    }

    // Verificar conflitos com outras reservas no mesmo quarto
    const conflito = quartoDestino.reservas.some(r =>
      r.id !== this.draggedReserva!.id &&
      this.verificarConflitoDatas(novaDataEntrada, novaDataSaida, r.dataEntrada, r.dataSaida)
    );

    if (conflito) {
      this.showMessage('Aviso', 'Já existe uma reserva conflitante neste período para o quarto selecionado.', 'warning');
      return;
    }

    // Executar a movimentação
    this.moverReserva(this.draggedReserva, quartoDestino, novaDataEntrada, novaDataSaida);

    // Reset do estado de drag
    this.isDragging = false;
    this.draggedReserva = null;
    this.dropZoneQuarto = null;
    this.dropZoneData = null;
  }

  private verificarConflitoDatas(entrada1: Date, saida1: Date, entrada2: Date, saida2: Date): boolean {
    return !(saida1 < entrada2 || entrada1 > saida2);
  }

  private moverReserva(reserva: CalendarReserva, novoQuarto: CalendarQuarto, novaEntrada: Date, novaSaida: Date): void {
    // Remover reserva do quarto atual
    const quartoAtual = this.quartos.find(q => q.reservas.includes(reserva));
    if (quartoAtual) {
      const index = quartoAtual.reservas.indexOf(reserva);
      quartoAtual.reservas.splice(index, 1);
    }

    // Atualizar dados da reserva
    reserva.apartamentoId = novoQuarto.id;
    reserva.apartamentoCodigo = novoQuarto.codigo;
    reserva.dataEntrada = novaEntrada;
    reserva.dataSaida = novaSaida;
    reserva.diasDuracao = this.calcularDiasEntreDatas(novaEntrada, novaSaida);
    reserva.positionLeft = this.calcularPosicaoEsquerda(novaEntrada);
    reserva.width = this.calcularLarguraReserva(novaEntrada, novaSaida);

    // Adicionar reserva ao novo quarto
    novoQuarto.reservas.push(reserva);

    // Chamar API para atualizar no backend
    this.atualizarReservaBackend(reserva);

    this.showMessage('Sucesso', 'Reserva movida com sucesso!', 'success');
  }

  private atualizarReservaBackend(reserva: CalendarReserva): void {
    const dadosAtualizacao = {
      id: reserva.id,
      apartamentosId: reserva.apartamentoId,
      dataEntrada: this.formatDateForAPI(reserva.dataEntrada),
      dataSaida: this.formatDateForAPI(reserva.dataSaida)
    };

    this.reservaService.update(dadosAtualizacao)
      .pipe(takeUntil(this.destroySubject))
      .subscribe(
        () => {
          console.log('Reserva atualizada no backend com sucesso');
        },
        error => {
          console.error('Erro ao atualizar reserva no backend:', error);
          this.showMessage('Erro', 'Erro ao salvar alterações. Recarregue a página.', 'error');
          // Recarregar dados em caso de erro
          this.loadReservas();
        }
      );
  }

  // Métodos auxiliares para drag and drop visual
  isDropZone(quarto: CalendarQuarto): boolean {
    return this.isDragging && this.dropZoneQuarto === quarto;
  }

  isDraggedReserva(reserva: CalendarReserva): boolean {
    return this.isDragging && this.draggedReserva === reserva;
  }

  isResizing_custom(reserva: CalendarReserva): boolean {
    return this.isResizing && this.draggedReserva === reserva;
  }
}
