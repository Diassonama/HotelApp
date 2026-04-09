export interface PesquisaConfig {
  titulo: string;
  subtitulo?: string;
  icone?: string;
  campos: CampoPesquisa[];
  botaoTexto?: string;
  botaoIcone?: string;
  mostrarDataInicio?: boolean;
  mostrarDataFim?: boolean;
  validacaoPersonalizada?: any;
}

export interface CampoPesquisa {
  nome: string;
  label: string;
  tipo: 'text' | 'select' | 'date' | 'number' | 'email';
  obrigatorio?: boolean;
  opcoes?: { value: any; label: string }[];
  placeholder?: string;
  icone?: string;
  validadores?: any[];
}

export interface ResultadoPesquisa {
  [key: string]: any;
  DataInicio?: Date;
  DataFim?: Date;
}
