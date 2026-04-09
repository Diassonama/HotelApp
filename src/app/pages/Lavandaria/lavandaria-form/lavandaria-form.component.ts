import { Component, OnInit, Injector, ViewChild, ElementRef } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { trigger, state, style, transition, animate } from '@angular/animations';
import { BasePage } from '@shared/base-page';
/* import jsPDF from 'jspdf';
import 'jspdf-autotable'; */

interface Cliente {
  id: number;
  nome: string;
  email: string;
  telefone: string;
  quarto?: string;
  documento: string;
}

interface PecaRoupa {
  id?: number;
  numeroFicha?: string;
  clienteId: number;
  nome: string;
  cor: string;
  tamanho: string;
  marca: string; // Agora obrigatória
  quantidade: number; // Novo campo
  valorEstimado: number; // Valor unitário
  valorTotal: number; // Novo campo - valor total (quantidade * unitário)
  descricao?: string;
  servicoEspecial: boolean;
  servicoExpresso: boolean;
  dataEntrada: Date;
  dataLevantamento: Date;
  status: 'pendente' | 'em-processo' | 'finalizado' | 'entregue';
}

interface Categoria {
  nome: string;
  precoBase: number;
  tempoMedio: string;
  icone: string;
  cor: string;
}

@Component({
  selector: 'app-lavandaria-form',
  templateUrl: './lavandaria-form.component.html',
  styleUrls: ['./lavandaria-form.component.scss'],
  animations: [
    trigger('slideInOut', [
      transition(':enter', [
        style({ height: '0', opacity: 0, overflow: 'hidden' }),
        animate('300ms ease-in', style({ height: '*', opacity: 1 }))
      ]),
      transition(':leave', [
        style({ height: '*', opacity: 1, overflow: 'hidden' }),
        animate('300ms ease-out', style({ height: '0', opacity: 0 }))
      ])
    ])
  ]
})
export class LavendariaFormComponent extends BasePage implements OnInit {

  @ViewChild('reciboHTML', { static: false }) reciboHTML!: ElementRef;

  // Formulários
  lavendariaForm!: FormGroup;

  // Dados
  clientes: Cliente[] = [];
  categorias: Categoria[] = [];
  cestoPecas: PecaRoupa[] = [];

  // Estados
  loading = false;
  mostrarResumo = false;

  // Serviço
  numeroServicoAtual = '';
  dataEntrada = new Date();
  dataLevantamento = new Date();
  clienteSelecionado: Cliente | null = null;

  // Cores disponíveis expandidas
  cores = [
    { nome: 'Branco', hex: '#FFFFFF' },
    { nome: 'Preto', hex: '#000000' },
    { nome: 'Azul Claro', hex: '#87CEEB' },
    { nome: 'Azul', hex: '#0066CC' },
    { nome: 'Azul Escuro', hex: '#191970' },
    { nome: 'Vermelho', hex: '#CC0000' },
    { nome: 'Vermelho Escuro', hex: '#8B0000' },
    { nome: 'Verde', hex: '#00CC00' },
    { nome: 'Verde Escuro', hex: '#006400' },
    { nome: 'Amarelo', hex: '#FFFF00' },
    { nome: 'Dourado', hex: '#FFD700' },
    { nome: 'Rosa', hex: '#FF69B4' },
    { nome: 'Rosa Claro', hex: '#FFB6C1' },
    { nome: 'Roxo', hex: '#800080' },
    { nome: 'Lilás', hex: '#DDA0DD' },
    { nome: 'Cinza Claro', hex: '#D3D3D3' },
    { nome: 'Cinza', hex: '#808080' },
    { nome: 'Cinza Escuro', hex: '#A9A9A9' },
    { nome: 'Marrom', hex: '#8B4513' },
    { nome: 'Marrom Claro', hex: '#D2691E' },
    { nome: 'Laranja', hex: '#FFA500' },
    { nome: 'Laranja Escuro', hex: '#FF8C00' },
    { nome: 'Bege', hex: '#F5F5DC' },
    { nome: 'Creme', hex: '#FFFDD0' },
    { nome: 'Turquesa', hex: '#40E0D0' },
    { nome: 'Salmão', hex: '#FA8072' },
    { nome: 'Oliva', hex: '#808000' },
    { nome: 'Índigo', hex: '#4B0082' }
  ];

  // Estados adicionais
  mostrarPaletaCores = false;
  corSelecionada = '';
  corSelecionadaHex = '';

  // Estados adicionais para categorias
  mostrarCategorias = false;
  categoriaSelecionada = '';

  // Novas propriedades
  valorUnitario = 0;
  quantidadeAtual = 1;

  constructor(
    injector: Injector,
    private fb: FormBuilder
  ) {
    super(injector);
    this.inicializarFormulario();
    this.gerarNumeroServico();
  }

  ngOnInit(): void {
    this.carregarDados();
    this.configurarDatasPadrao();
  }

  private inicializarFormulario(): void {
    this.lavendariaForm = this.fb.group({
      // Informações do serviço
      dataEntrada: [this.formatarDataInput(new Date()), Validators.required],
      dataLevantamento: [this.formatarDataInput(new Date()), Validators.required],
      clienteId: ['', Validators.required],

      // Informações da peça
      nome: ['', Validators.required],
      cor: ['', Validators.required],
      tamanho: ['', Validators.required],
      marca: ['', Validators.required], // Agora obrigatória
      quantidade: [1, [Validators.required, Validators.min(1), Validators.max(50)]],
      valorTotal: [0, [Validators.required, Validators.min(0)]],
      categoria: [''], // Campo oculto mas necessário para o backend
      descricao: [''],
      servicoEspecial: [false],
      servicoExpresso: [false]
    });

    this.configurarDatasPadrao();
    this.configurarCalculos();
  }

  private carregarDados(): void {
    // Carregar clientes simulados
    this.clientes = [
      {
        id: 1,
        nome: 'João Silva Santos',
        email: 'joao.silva@email.com',
        telefone: '+351 91 123 4567',
        quarto: '205',
        documento: '123456789'
      },
      {
        id: 2,
        nome: 'Maria Santos Costa',
        email: 'maria.costa@email.com',
        telefone: '+351 91 987 6543',
        quarto: '310',
        documento: '987654321'
      },
      {
        id: 3,
        nome: 'Carlos Oliveira',
        email: 'carlos@empresa.com',
        telefone: '+351 21 555 0123',
        quarto: '450',
        documento: '12345678000195'
      }
    ];

    // Carregar categorias
    this.categorias = [
      {
        nome: 'Camisas',
        precoBase: 5.50,
        tempoMedio: '24h',
        icone: 'checkroom',
        cor: '#007bff'
      },
      {
        nome: 'Calças',
        precoBase: 7.00,
        tempoMedio: '24h',
        icone: 'straighten',
        cor: '#28a745'
      },
      {
        nome: 'Vestidos',
        precoBase: 12.00,
        tempoMedio: '48h',
        icone: 'woman',
        cor: '#dc3545'
      },
      {
        nome: 'Ternos',
        precoBase: 25.00,
        tempoMedio: '72h',
        icone: 'business_center',
        cor: '#6f42c1'
      },
      {
        nome: 'Casacos',
        precoBase: 15.00,
        tempoMedio: '48h',
        icone: 'outerwear',
        cor: '#fd7e14'
      },
      {
        nome: 'Saias',
        precoBase: 8.00,
        tempoMedio: '24h',
        icone: 'woman',
        cor: '#e83e8c'
      },
      {
        nome: 'Blusas',
        precoBase: 6.50,
        tempoMedio: '24h',
        icone: 'checkroom',
        cor: '#20c997'
      },
      {
        nome: 'Jeans',
        precoBase: 9.00,
        tempoMedio: '36h',
        icone: 'straighten',
        cor: '#6f42c1'
      },
      {
        nome: 'Roupas Íntimas',
        precoBase: 3.50,
        tempoMedio: '12h',
        icone: 'checkroom',
        cor: '#ffc107'
      },
      {
        nome: 'Roupa de Cama',
        precoBase: 4.00,
        tempoMedio: '24h',
        icone: 'bed',
        cor: '#17a2b8'
      },
      {
        nome: 'Toalhas',
        precoBase: 3.00,
        tempoMedio: '18h',
        icone: 'dry_cleaning',
        cor: '#28a745'
      },
      {
        nome: 'Peças Delicadas',
        precoBase: 18.00,
        tempoMedio: '48h',
        icone: 'favorite',
        cor: '#dc3545'
      }
    ];
  }

  private configurarDatasPadrao(): void {
    // Remover configuração de prioridade já que foi removida
    const dataLevantamento = new Date();
    dataLevantamento.setDate(dataLevantamento.getDate() + 2);
    this.lavendariaForm.patchValue({
      dataLevantamento: this.formatarDataInput(dataLevantamento)
    });
  }

  private gerarNumeroServico(): void {
    const now = new Date();
    const timestamp = now.getTime().toString().slice(-6);
    this.numeroServicoAtual = `LAV${timestamp}`;
  }

  private calcularDataLevantamento(): Date {
    const data = new Date();
    data.setDate(data.getDate() + 2); // 2 dias por padrão
    return data;
  }

  get dataEntradaFormatada(): string {
    return this.formatarDataInput(this.dataEntrada);
  }

  get notificacoesSelecionadas(): string[] {
    const notificacoes = [];
    if (this.lavendariaForm.get('notificarSMS')?.value) notificacoes.push('SMS');
    if (this.lavendariaForm.get('notificarEmail')?.value) notificacoes.push('Email');
    if (this.lavendariaForm.get('notificarWhatsApp')?.value) notificacoes.push('WhatsApp');
    return notificacoes;
  }

  // Validações
  isFieldInvalid(fieldName: string): boolean {
    const field = this.lavendariaForm.get(fieldName);
    return field ? field.invalid && (field.dirty || field.touched) : false;
  }

  // Configurar cálculos reativos
  private configurarCalculos(): void {
    // Observar mudanças na quantidade
    this.lavendariaForm.get('quantidade')?.valueChanges.subscribe(quantidade => {
      this.quantidadeAtual = quantidade || 1;
      this.calcularValorTotal();
    });

    // Observar mudanças nos serviços especiais
    this.lavendariaForm.get('servicoEspecial')?.valueChanges.subscribe(() => {
      this.calcularValorTotal();
    });

    this.lavendariaForm.get('servicoExpresso')?.valueChanges.subscribe(() => {
      this.calcularValorTotal();
    });
  }

  // Métodos para categorias atualizados
  selecionarCategoria(categoria: Categoria): void {
    this.categoriaSelecionada = categoria.nome;
    this.valorUnitario = categoria.precoBase;

    // Preencher o campo "Nome da Peça" com a categoria selecionada
    this.lavendariaForm.patchValue({
      nome: categoria.nome,
      categoria: categoria.nome
    });

    this.calcularValorTotal();
  }

  calcularValorTotal(): void {
    const quantidade = this.lavendariaForm.get('quantidade')?.value || 1;
    const servicoEspecial = this.lavendariaForm.get('servicoEspecial')?.value;
    const servicoExpresso = this.lavendariaForm.get('servicoExpresso')?.value;

    let valorFinal = this.valorUnitario;

    // Aplicar acréscimos
    if (servicoEspecial) {
      valorFinal *= 1.3; // +30%
    }
    if (servicoExpresso) {
      valorFinal *= 1.5; // +50%
    }

    const valorTotal = valorFinal * quantidade;

    this.lavendariaForm.patchValue({
      valorTotal: parseFloat(valorTotal.toFixed(2))
    });
  }

  // Ações do formulário atualizadas
  adicionarPecaAoCesto(): void {
    if (this.lavendariaForm.valid) {
      const formValue = this.lavendariaForm.value;

      // Encontrar cliente selecionado
      const cliente = this.clientes.find(c => c.id === formValue.clienteId);
      if (cliente) {
        this.clienteSelecionado = cliente;
      }

      // Calcular valor unitário com acréscimos
      let valorUnitarioFinal = this.valorUnitario;
      if (formValue.servicoEspecial) {
        valorUnitarioFinal *= 1.3; // +30%
      }
      if (formValue.servicoExpresso) {
        valorUnitarioFinal *= 1.5; // +50%
      }

      const novaPeca: PecaRoupa = {
        id: Date.now(),
        numeroFicha: `${this.numeroServicoAtual}-${this.cestoPecas.length + 1}`,
        clienteId: formValue.clienteId,
        nome: formValue.nome,
        cor: formValue.cor,
        tamanho: formValue.tamanho,
        marca: formValue.marca,
        quantidade: formValue.quantidade,
        valorEstimado: parseFloat(valorUnitarioFinal.toFixed(2)),
        valorTotal: formValue.valorTotal,
        descricao: formValue.descricao,
        servicoEspecial: formValue.servicoEspecial,
        servicoExpresso: formValue.servicoExpresso,
        dataEntrada: new Date(formValue.dataEntrada),
        dataLevantamento: new Date(formValue.dataLevantamento),
        status: 'pendente'
      };

      this.cestoPecas.push(novaPeca);
      this.limparFormularioPeca();

      this.showMessage('Sucesso', `${formValue.quantidade} ${formValue.nome}(s) adicionada(s) ao cesto!`, 'success');
    } else {
      this.showMessage('Erro', 'Por favor, preencha todos os campos obrigatórios', 'error');
    }
  }

  // Método para resetar seleção de categoria
  resetarCategoria(): void {
    this.categoriaSelecionada = '';
    this.lavendariaForm.patchValue({
      nome: '',
      valorEstimado: 0,
      categoria: ''
    });
  }

  limparFormularioPeca(): void {
    // Manter dados do serviço, limpar apenas dados da peça
    const servicoData = {
      dataEntrada: this.lavendariaForm.get('dataEntrada')?.value,
      dataLevantamento: this.lavendariaForm.get('dataLevantamento')?.value,
      clienteId: this.lavendariaForm.get('clienteId')?.value
    };

    this.lavendariaForm.reset();
    this.lavendariaForm.patchValue({
      ...servicoData,
      quantidade: 1,
      valorTotal: 0,
      servicoEspecial: false,
      servicoExpresso: false
    });

    // Resetar estados de seleção
    this.categoriaSelecionada = '';
    this.corSelecionada = '';
    this.corSelecionadaHex = '';
    this.valorUnitario = 0;
    this.quantidadeAtual = 1;
  }

  limparFormulario(): void {
    this.lavendariaForm.reset();
    this.inicializarFormulario();

    // Resetar todos os estados
    this.categoriaSelecionada = '';
    this.corSelecionada = '';
    this.corSelecionadaHex = '';
    this.valorUnitario = 0;
    this.quantidadeAtual = 1;
  }

  // Novos métodos para o cesto
  calcularTotalItens(): number {
    return this.cestoPecas.reduce((total, peca) => total + peca.quantidade, 0);
  }

  calcularTotalCesto(): number {
    return this.cestoPecas.reduce((total, peca) => total + peca.valorTotal, 0);
  }

  aumentarQuantidade(index: number): void {
    const peca = this.cestoPecas[index];
    if (peca.quantidade < 50) {
      peca.quantidade++;
      peca.valorTotal = peca.valorEstimado * peca.quantidade;
    }
  }

  diminuirQuantidade(index: number): void {
    const peca = this.cestoPecas[index];
    if (peca.quantidade > 1) {
      peca.quantidade--;
      peca.valorTotal = peca.valorEstimado * peca.quantidade;
    }
  }

  // Métodos para gerenciar o cesto
  limparCesto(): void {
    if (this.cestoPecas.length === 0) {
      this.showMessage('Informação', 'O cesto já está vazio', 'info');
      return;
    }

    // Confirmar ação
    if (confirm('Tem certeza que deseja limpar todo o cesto? Esta ação não pode ser desfeita.')) {
      const quantidadeItens = this.cestoPecas.length;
      this.cestoPecas = [];
      this.showMessage('Sucesso', `${quantidadeItens} item(ns) removido(s) do cesto`, 'success');
    }
  }

  removerDoCesto(index: number): void {
    if (index >= 0 && index < this.cestoPecas.length) {
      const peca = this.cestoPecas[index];

      // Confirmar remoção
      if (confirm(`Remover "${peca.nome}" do cesto?`)) {
        this.cestoPecas.splice(index, 1);
        this.showMessage('Sucesso', `"${peca.nome}" removida do cesto`, 'success');
      }
    }
  }

  // Finalização
  finalizarPedido(): void {
    if (this.cestoPecas.length === 0) {
      this.showMessage('Erro', 'Adicione pelo menos uma peça ao cesto', 'error');
      return;
    }

    this.dataEntrada = new Date(this.lavendariaForm.get('dataEntrada')?.value);
    this.dataLevantamento = new Date(this.lavendariaForm.get('dataLevantamento')?.value);
    this.mostrarResumo = true;
  }

  finalizarServico(): void {
    this.loading = true;

    setTimeout(() => {
      // Aqui você salvaria os dados no backend
      this.showMessage('Sucesso', `Serviço ${this.numeroServicoAtual} finalizado com sucesso!`, 'success');

      // Resetar tudo
      this.cestoPecas = [];
      this.clienteSelecionado = null;
      this.mostrarResumo = false;
      this.gerarNumeroServico();
      this.limparFormulario();
      this.loading = false;
    }, 2000);
  }

  // Paleta de cores
  abrirPaletaCores(): void {
    this.mostrarPaletaCores = true;
  }

  fecharPaletaCores(): void {
    this.mostrarPaletaCores = false;
  }

  selecionarCor(cor: any): void {
    this.corSelecionada = cor.nome;
    this.corSelecionadaHex = cor.hex;
  }

  confirmarCor(): void {
    if (this.corSelecionada) {
      this.lavendariaForm.patchValue({ cor: this.corSelecionada });
      this.fecharPaletaCores();
    }
  }

  adicionarCorPersonalizada(hexColor: string): void {
    const nomePersonalizado = `Personalizada ${hexColor}`;
    const corPersonalizada = { nome: nomePersonalizado, hex: hexColor };

    // Verificar se não existe
    if (!this.cores.find(c => c.hex === hexColor)) {
      this.cores.push(corPersonalizada);
    }

    this.selecionarCor(corPersonalizada);
  }

  // Geração de PDF
   gerarPDF(): void {
   /* try {
      const doc = new jsPDF('p', 'mm', 'a4');

      // Cabeçalho
      doc.setFontSize(20);
      doc.setTextColor(0, 123, 255);
      doc.text('Lavandaria Premium Hotel', 20, 20);

      doc.setFontSize(12);
      doc.setTextColor(0, 0, 0);
      doc.text('Rua das Flores, 123 - Lisboa, Portugal', 20, 30);
      doc.text('Tel: +351 21 123 4567 | Email: lavandaria@hotel.com', 20, 35);
      doc.text('NIF: 123456789', 20, 40);

      // Linha separadora
      doc.line(20, 45, 190, 45);

      // Informações do serviço
      doc.setFontSize(14);
      doc.setTextColor(0, 0, 0);
      doc.text(`Serviço Nº: ${this.numeroServicoAtual}`, 20, 55);
      doc.text(`Data: ${this.formatarDataCompleta()}`, 20, 62);

      // Cliente
      if (this.clienteSelecionado) {
        doc.text(`Cliente: ${this.clienteSelecionado.nome}`, 20, 72);
        doc.text(`Quarto: ${this.clienteSelecionado.quarto || 'N/A'}`, 20, 79);
        doc.text(`Telefone: ${this.clienteSelecionado.telefone || 'N/A'}`, 20, 86);
      }

      // Tabela de peças
      const tableData = this.cestoPecas.map(peca => [
        peca.nome,
        peca.cor,
        peca.tamanho,
        peca.categoria,
        peca.prioridade,
        this.formatarMoeda(peca.valorEstimado)
      ]);

      (doc as any).autoTable({
        startY: 95,
        head: [['Peça', 'Cor', 'Tamanho', 'Categoria', 'Prioridade', 'Valor']],
        body: tableData,
        styles: { fontSize: 10 },
        headStyles: { fillColor: [0, 123, 255] },
        alternateRowStyles: { fillColor: [248, 249, 250] }
      });

      // Total
      const totalY = (doc as any).lastAutoTable.finalY + 20;
      doc.setFontSize(16);
      doc.setTextColor(40, 167, 69);
      doc.text(`TOTAL: ${this.formatarMoeda(this.calcularTotalCesto())}`, 20, totalY);

      // Informações do serviço
      doc.setFontSize(12);
      doc.setTextColor(0, 0, 0);
      doc.text(`Data de Entrada: ${this.formatarData(this.dataEntrada)}`, 20, totalY + 15);
      doc.text(`Data de Levantamento: ${this.formatarData(this.dataLevantamento)}`, 20, totalY + 22);

      if (this.notificacoesSelecionadas.length > 0) {
        doc.text(`Notificações: ${this.notificacoesSelecionadas.join(', ')}`, 20, totalY + 29);
      }

      // Salvar PDF
      doc.save(`Lavandaria_${this.numeroServicoAtual}_${new Date().toISOString().split('T')[0]}.pdf`);

      this.showMessage('Sucesso', 'PDF gerado com sucesso!', 'success');
    } catch (error) {
      console.error('Erro ao gerar PDF:', error);
      this.showMessage('Erro', 'Erro ao gerar PDF', 'error');
    }*/
  }

  // Impressão de recibos
  imprimirRecibo(tipo: 'completo' | 'pequeno'): void {
    const reciboHTML = this.gerarReciboHTML(tipo);
    this.abrirJanelaImpressao(reciboHTML, `Recibo ${tipo}`);
  }

  imprimirNotaFiscal(): void {
    const notaFiscalHTML = this.gerarNotaFiscalHTML();
    this.abrirJanelaImpressao(notaFiscalHTML, 'Nota Fiscal');
  }

  private gerarReciboHTML(tipo: 'completo' | 'pequeno'): string {
    if (tipo === 'pequeno') {
      return this.gerarReciboPequeno();
    } else {
      return this.gerarReciboCompleto();
    }
  }

  private gerarReciboPequeno(): string {
    const dataAtual = this.formatarDataCompleta();
    const total = this.formatarMoeda(this.calcularTotalCesto());

    return `
      <div style="font-family: 'Courier New', monospace; width: 300px; padding: 10px; margin: 0 auto;">
        <div style="text-align: center; border-bottom: 1px dashed #000; padding-bottom: 10px; margin-bottom: 10px;">
          <h3 style="margin: 0; font-size: 16px;">LAVANDARIA PREMIUM</h3>
          <p style="margin: 2px 0; font-size: 12px;">Hotel Luxo Lisboa</p>
          <p style="margin: 2px 0; font-size: 10px;">Tel: +351 21 123 4567</p>
          <p style="margin: 2px 0; font-size: 10px;">NIF: 123456789</p>
        </div>

        <div style="margin-bottom: 10px;">
          <p style="margin: 2px 0; font-size: 12px;"><strong>Serviço:</strong> ${this.numeroServicoAtual}</p>
          <p style="margin: 2px 0; font-size: 12px;"><strong>Data:</strong> ${dataAtual}</p>
          <p style="margin: 2px 0; font-size: 12px;"><strong>Cliente:</strong> ${this.clienteSelecionado?.nome || 'N/A'}</p>
          ${this.clienteSelecionado?.quarto ? `<p style="margin: 2px 0; font-size: 12px;"><strong>Quarto:</strong> ${this.clienteSelecionado.quarto}</p>` : ''}
        </div>

        <div style="border-top: 1px dashed #000; padding-top: 10px; margin-bottom: 10px;">
          <p style="margin: 2px 0; font-size: 12px;"><strong>PEÇAS:</strong></p>
          ${this.cestoPecas.map(peca => `
            <div style="margin: 5px 0; font-size: 11px;">
              <div>${peca.nome} (${peca.cor})</div>
              <div style="text-align: right;">${this.formatarMoeda(peca.valorEstimado)}</div>
            </div>
          `).join('')}
        </div>

        <div style="border-top: 2px solid #000; padding-top: 10px; text-align: center;">
          <p style="margin: 5px 0; font-size: 14px;"><strong>TOTAL: ${total}</strong></p>
        </div>

        <div style="border-top: 1px dashed #000; padding-top: 10px; text-align: center;">
          <p style="margin: 2px 0; font-size: 10px;">Levantamento: ${this.formatarData(this.dataLevantamento)}</p>
          <p style="margin: 2px 0; font-size: 10px;">Obrigado pela preferência!</p>
        </div>
      </div>
    `;
  }

  private gerarReciboCompleto(): string {
    const dataAtual = this.formatarDataCompleta();
    const total = this.formatarMoeda(this.calcularTotalCesto());

    return `
      <div style="font-family: Arial, sans-serif; max-width: 800px; margin: 0 auto; padding: 20px;">
        <div style="text-align: center; margin-bottom: 30px;">
          <h1 style="color: #007bff; margin: 0;">Lavandaria Premium Hotel</h1>
          <p style="margin: 5px 0;">Rua das Flores, 123 - Lisboa, Portugal</p>
          <p style="margin: 5px 0;">Tel: +351 21 123 4567 | Email: lavandaria@hotel.com</p>
          <p style="margin: 5px 0;">NIF: 123456789</p>
        </div>

        <div style="border: 2px solid #007bff; padding: 20px; margin-bottom: 20px;">
          <h2 style="margin-top: 0; color: #007bff;">RECIBO DE SERVIÇO</h2>
          <div style="display: flex; justify-content: space-between;">
            <div>
              <p><strong>Serviço Nº:</strong> ${this.numeroServicoAtual}</p>
              <p><strong>Data de Emissão:</strong> ${dataAtual}</p>
            </div>
            <div style="text-align: right;">
              <p><strong>Data de Entrada:</strong> ${this.formatarData(this.dataEntrada)}</p>
              <p><strong>Data de Levantamento:</strong> ${this.formatarData(this.dataLevantamento)}</p>
            </div>
          </div>
        </div>

        <div style="margin-bottom: 20px;">
          <h3>Dados do Cliente</h3>
          <p><strong>Nome:</strong> ${this.clienteSelecionado?.nome || 'Cliente não identificado'}</p>
          <p><strong>Quarto:</strong> ${this.clienteSelecionado?.quarto || 'N/A'}</p>
          <p><strong>Telefone:</strong> ${this.clienteSelecionado?.telefone || 'N/A'}</p>
        </div>

        <table style="width: 100%; border-collapse: collapse; margin-bottom: 20px;">
          <thead>
            <tr style="background: #f8f9fa;">
              <th style="border: 1px solid #ddd; padding: 12px; text-align: left;">Peça</th>
              <th style="border: 1px solid #ddd; padding: 12px; text-align: left;">Cor</th>
              <th style="border: 1px solid #ddd; padding: 12px; text-align: left;">Tamanho</th>
              <th style="border: 1px solid #ddd; padding: 12px; text-align: left;">Marca</th>
              <th style="border: 1px solid #ddd; padding: 12px; text-align: center;">Qtd</th>
              <th style="border: 1px solid #ddd; padding: 12px; text-align: right;">Valor Unit.</th>
              <th style="border: 1px solid #ddd; padding: 12px; text-align: right;">Total</th>
            </tr>
          </thead>
          <tbody>
            ${this.cestoPecas.map(peca => `
              <tr>
                <td style="border: 1px solid #ddd; padding: 12px;">
                  ${peca.nome}
                  ${peca.servicoEspecial ? '<br><small style="color: #dc3545;">Especial</small>' : ''}
                  ${peca.servicoExpresso ? '<br><small style="color: #28a745;">Expresso</small>' : ''}
                </td>
                <td style="border: 1px solid #ddd; padding: 12px;">${peca.cor}</td>
                <td style="border: 1px solid #ddd; padding: 12px;">${peca.tamanho}</td>
                <td style="border: 1px solid #ddd; padding: 12px;">${peca.marca}</td>
                <td style="border: 1px solid #ddd; padding: 12px; text-align: center;">${peca.quantidade}</td>
                <td style="border: 1px solid #ddd; padding: 12px; text-align: right;">${this.formatarMoeda(peca.valorEstimado)}</td>
                <td style="border: 1px solid #ddd; padding: 12px; text-align: right;">${this.formatarMoeda(peca.valorTotal)}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>

        <div style="text-align: right; margin-bottom: 20px;">
          <div style="background: #28a745; color: white; padding: 15px; display: inline-block; border-radius: 5px;">
            <h3 style="margin: 0;">TOTAL GERAL: ${total}</h3>
            <p style="margin: 5px 0 0 0;">Total de ${this.calcularTotalItens()} peças</p>
          </div>
        </div>

        <div style="margin-bottom: 20px;">
          <h3>Informações do Serviço</h3>
          <p><strong>Observações:</strong> Peças entregues conforme especificações do cliente.</p>
        </div>

        <div style="text-align: center; margin-top: 40px; padding-top: 20px; border-top: 2px solid #eee;">
          <p>Obrigado pela preferência!</p>
          <p style="font-size: 12px; color: #666;">Este documento foi gerado eletronicamente.</p>
        </div>
      </div>
    `;
  }

  private gerarNotaFiscalHTML(): string {
    const dataAtual = this.formatarDataCompleta();
    const total = this.formatarMoeda(this.calcularTotalCesto());
    const subtotal = this.calcularTotalCesto();
    const iva = subtotal * 0.23; // 23% IVA em Portugal
    const totalComIva = subtotal + iva;

    return `
      <div style="font-family: Arial, sans-serif; max-width: 800px; margin: 0 auto; padding: 20px;">
        <div style="text-align: center; margin-bottom: 30px; border-bottom: 3px solid #007bff; padding-bottom: 20px;">
          <h1 style="color: #007bff; margin: 0; font-size: 28px;">NOTA FISCAL</h1>
          <h2 style="margin: 10px 0; color: #333;">Lavandaria Premium Hotel</h2>
          <p style="margin: 5px 0;">Rua das Flores, 123 - 1200-000 Lisboa, Portugal</p>
          <p style="margin: 5px 0;">Tel: +351 21 123 4567 | Email: lavandaria@hotel.com</p>
          <p style="margin: 5px 0;"><strong>NIF: 123456789 | CAE: 96010</strong></p>
        </div>

        <div style="display: flex; justify-content: space-between; margin-bottom: 30px;">
          <div style="width: 48%;">
            <h3 style="background: #f8f9fa; padding: 10px; margin: 0 0 10px 0; border-left: 4px solid #007bff;">DADOS DO CLIENTE</h3>
            <p><strong>Nome:</strong> ${this.clienteSelecionado?.nome || 'Cliente não identificado'}</p>
            <p><strong>Quarto:</strong> ${this.clienteSelecionado?.quarto || 'N/A'}</p>
            <p><strong>Telefone:</strong> ${this.clienteSelecionado?.telefone || 'N/A'}</p>
            <p><strong>NIF:</strong> ${this.clienteSelecionado?.documento || 'N/A'}</p>
          </div>
          <div style="width: 48%;">
            <h3 style="background: #f8f9fa; padding: 10px; margin: 0 0 10px 0; border-left: 4px solid #007bff;">DADOS DA NOTA</h3>
            <p><strong>Número:</strong> NF-${this.numeroServicoAtual}</p>
            <p><strong>Data de Emissão:</strong> ${dataAtual}</p>
            <p><strong>Data de Vencimento:</strong> ${this.formatarData(this.dataLevantamento)}</p>
            <p><strong>Série:</strong> LAV-001</p>
          </div>
        </div>

        <table style="width: 100%; border-collapse: collapse; margin-bottom: 20px; border: 2px solid #007bff;">
          <thead>
            <tr style="background: #007bff; color: white;">
              <th style="border: 1px solid #007bff; padding: 12px; text-align: left;">Descrição do Serviço</th>
              <th style="border: 1px solid #007bff; padding: 12px; text-align: center;">Qtd</th>
              <th style="border: 1px solid #007bff; padding: 12px; text-align: right;">Valor Unit.</th>
              <th style="border: 1px solid #007bff; padding: 12px; text-align: right;">Total</th>
            </tr>
          </thead>
          <tbody>
            ${this.cestoPecas.map(peca => `
              <tr>
                <td style="border: 1px solid #ddd; padding: 12px;">
                  <strong>${peca.nome}</strong><br>
                  <small>Cor: ${peca.cor} | Tamanho: ${peca.tamanho} | Categoria: ${peca.nome}</small>
                  ${peca.servicoEspecial ? '<br><em>Serviço Especial</em>' : ''}
                  ${peca.servicoExpresso ? '<br><em>Serviço Expresso</em>' : ''}
                </td>
                <td style="border: 1px solid #ddd; padding: 12px; text-align: center;">1</td>
                <td style="border: 1px solid #ddd; padding: 12px; text-align: right;">${this.formatarMoeda(peca.valorEstimado)}</td>
                <td style="border: 1px solid #ddd; padding: 12px; text-align: right;">${this.formatarMoeda(peca.valorEstimado)}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>

        <div style="display: flex; justify-content: space-between; margin-bottom: 30px;">
          <div style="width: 48%;">
            <h3 style="background: #f8f9fa; padding: 10px; margin: 0 0 10px 0; border-left: 4px solid #007bff;">INFORMAÇÕES ADICIONAIS</h3>
            <p><strong>Forma de Pagamento:</strong> A definir no levantamento</p>
            <p><strong>Observações:</strong> Serviços de lavandaria conforme solicitado</p>
            ${this.notificacoesSelecionadas.length > 0 ? `<p><strong>Notificações:</strong> ${this.notificacoesSelecionadas.join(', ')}</p>` : ''}
          </div>
          <div style="width: 48%;">
            <table style="width: 100%; border-collapse: collapse;">
              <tr>
                <td style="padding: 8px; text-align: right; border-bottom: 1px solid #ddd;"><strong>Subtotal:</strong></td>
                <td style="padding: 8px; text-align: right; border-bottom: 1px solid #ddd;">${this.formatarMoeda(subtotal)}</td>
              </tr>
              <tr>
                <td style="padding: 8px; text-align: right; border-bottom: 1px solid #ddd;"><strong>IVA (23%):</strong></td>
                <td style="padding: 8px; text-align: right; border-bottom: 1px solid #ddd;">${this.formatarMoeda(iva)}</td>
              </tr>
              <tr style="background: #28a745; color: white;">
                <td style="padding: 12px; text-align: right; font-size: 18px;"><strong>TOTAL:</strong></td>
                <td style="padding: 12px; text-align: right; font-size: 18px;"><strong>${this.formatarMoeda(totalComIva)}</strong></td>
              </tr>
            </table>
          </div>
        </div>

        <div style="text-align: center; margin-top: 40px; padding: 20px; background: #f8f9fa; border-radius: 5px;">
          <p style="margin: 0; font-size: 12px; color: #666;">
            Esta nota fiscal foi processada por computador e é válida sem assinatura.<br>
            Documento emitido em ${dataAtual}<br>
            <strong>Conserve este documento para efeitos de garantia e reclamação.</strong>
          </p>
        </div>
      </div>
    `;
  }

  private abrirJanelaImpressao(conteudoHTML: string, titulo: string): void {
    const janela = window.open('', '_blank', 'width=800,height=600');

    if (janela) {
      janela.document.write(`
        <html>
          <head>
            <title>${titulo} - ${this.numeroServicoAtual}</title>
            <style>
              @media print {
                body { margin: 0; }
                .no-print { display: none !important; }
              }
              body {
                font-family: Arial, sans-serif;
                margin: 20px;
                line-height: 1.4;
              }
              .print-button {
                position: fixed;
                top: 10px;
                right: 10px;
                background: #007bff;
                color: white;
                border: none;
                padding: 10px 20px;
                border-radius: 5px;
                cursor: pointer;
                z-index: 1000;
              }
              .print-button:hover {
                background: #0056b3;
              }
            </style>
          </head>
          <body>
            <button class="print-button no-print" onclick="window.print()">Imprimir</button>
            ${conteudoHTML}
          </body>
        </html>
      `);
      janela.document.close();
    } else {
      this.showMessage('Erro', 'Não foi possível abrir a janela de impressão', 'error');
    }
  }

  // Utilitários
  formatarMoeda(valor: number): string {
    return new Intl.NumberFormat('pt-PT', {
      style: 'currency',
      currency: 'EUR'
    }).format(valor);
  }

  formatarData(data: Date): string {
    return new Date(data).toLocaleDateString('pt-PT');
  }

  formatarDataCompleta(): string {
    return new Date().toLocaleDateString('pt-PT', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  private formatarDataInput(data: Date): string {
    return data.toISOString().split('T')[0];
  }
}
