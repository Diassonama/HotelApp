export interface EnviarDocumentoEmailRequest {
  tipoDocumento: string;
  emailDestino: string;
  enviarParaEmpresa: boolean;
}