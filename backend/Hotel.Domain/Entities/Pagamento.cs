// Hotel.Domain/Entities/Pagamento.cs
using Hotel.Domain.Enums;

namespace Hotel.Domain.Entities
{
    public class Pagamento : BaseEntity
    {
        public string Codigo { get; private set; }
        public Guid? ReservaId { get; private set; }
        public Guid? CheckinId { get; private set; }
        public Guid UsuarioId { get; private set; }
        public decimal Valor { get; private set; }
        public TipoPagamento Tipo { get; private set; }
        public StatusPagamento Status { get; private set; }
        public DateTime DataPagamento { get; private set; }
        public string? NumeroTransacao { get; private set; }
        public string? Observacoes { get; private set; }
        public DateTime? DataEstorno { get; private set; }
        public string? MotivoEstorno { get; private set; }

        // Navigation properties
        public virtual Reserva? Reserva { get; private set; }
        public virtual Checkin? Checkin { get; private set; }
        public virtual Usuario Usuario { get; private set; }

        protected Pagamento() { } // Para EF Core

        public Pagamento(string codigo, decimal valor, TipoPagamento tipo, Guid usuarioId,
                        Guid? reservaId = null, Guid? checkinId = null, string? numeroTransacao = null)
        {
            if (string.IsNullOrWhiteSpace(codigo))
                throw new ArgumentException("Código do pagamento é obrigatório", nameof(codigo));

            if (valor <= 0)
                throw new ArgumentException("Valor do pagamento deve ser maior que zero", nameof(valor));

            if (reservaId == null && checkinId == null)
                throw new ArgumentException("Pagamento deve estar associado a uma reserva ou check-in");

            Codigo = codigo;
            Valor = valor;
            Tipo = tipo;
            UsuarioId = usuarioId;
            ReservaId = reservaId;
            CheckinId = checkinId;
            NumeroTransacao = numeroTransacao;
            DataPagamento = DateTime.UtcNow;
            Status = StatusPagamento.Pendente;
        }

        public void Confirmar(string? numeroTransacao = null)
        {
            if (Status != StatusPagamento.Pendente)
                throw new InvalidOperationException("Só é possível confirmar pagamentos pendentes");

            Status = StatusPagamento.Confirmado;
            if (!string.IsNullOrWhiteSpace(numeroTransacao))
                NumeroTransacao = numeroTransacao;
            SetUpdatedAt();
        }

        public void Reprovar(string motivo)
        {
            if (Status != StatusPagamento.Pendente)
                throw new InvalidOperationException("Só é possível reprovar pagamentos pendentes");

            Status = StatusPagamento.Rejeitado;
            Observacoes = $"Rejeitado: {motivo}";
            SetUpdatedAt();
        }

        public void Estornar(string motivo)
        {
            if (Status != StatusPagamento.Confirmado)
                throw new InvalidOperationException("Só é possível estornar pagamentos confirmados");

            Status = StatusPagamento.Estornado;
            DataEstorno = DateTime.UtcNow;
            MotivoEstorno = motivo;
            SetUpdatedAt();
        }

        public void AdicionarObservacao(string observacao)
        {
            Observacoes = observacao;
            SetUpdatedAt();
        }

        public void AtualizarNumeroTransacao(string numeroTransacao)
        {
            NumeroTransacao = numeroTransacao;
            SetUpdatedAt();
        }

        public bool PodeSerEstornado => Status == StatusPagamento.Confirmado && !DataEstorno.HasValue;
        public bool FoiEstornado => Status == StatusPagamento.Estornado && DataEstorno.HasValue;
        public bool EstaConfirmado => Status == StatusPagamento.Confirmado;
        public bool EstaPendente => Status == StatusPagamento.Pendente;
    }
}
