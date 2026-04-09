// Hotel.Domain/Entities/Checkin.cs
using Hotel.Domain.Enums;

namespace Hotel.Domain.Entities
{
    public class Checkin : BaseEntity
    {
        public Guid ReservaId { get; private set; }
        public Guid HospedeId { get; private set; }
        public Guid ApartamentoId { get; private set; }
        public Guid UsuarioId { get; private set; }
        public DateTime DataHoraCheckin { get; private set; }
        public DateTime? DataHoraCheckout { get; private set; }
        public StatusCheckin Status { get; private set; }
        public string? ObservacoesCheckin { get; private set; }
        public string? ObservacoesCheckout { get; private set; }
        public decimal? TaxasAdicionais { get; private set; }
        public decimal? DanosReportados { get; private set; }

        // Navigation properties
        public virtual Reserva Reserva { get; private set; }
        public virtual Hospede Hospede { get; private set; }
        public virtual Apartamento Apartamento { get; private set; }
        public virtual Usuario Usuario { get; private set; }
        public virtual ICollection<Pagamento> Pagamentos { get; private set; } = new List<Pagamento>();

        protected Checkin() { } // Para EF Core

        public Checkin(Guid reservaId, Guid hospedeId, Guid apartamentoId, Guid usuarioId, string? observacoes = null)
        {
            ReservaId = reservaId;
            HospedeId = hospedeId;
            ApartamentoId = apartamentoId;
            UsuarioId = usuarioId;
            DataHoraCheckin = DateTime.UtcNow;
            Status = StatusCheckin.CheckInRealizado;
            ObservacoesCheckin = observacoes;
        }

        public void RealizarCheckout(Guid usuarioCheckoutId, decimal? taxasAdicionais = null,
                                   decimal? danosReportados = null, string? observacoes = null)
        {
            if (Status != StatusCheckin.CheckInRealizado)
                throw new InvalidOperationException("Check-out só pode ser realizado após check-in");

            if (DataHoraCheckout.HasValue)
                throw new InvalidOperationException("Check-out já foi realizado");

            DataHoraCheckout = DateTime.UtcNow;
            Status = StatusCheckin.CheckOutRealizado;
            TaxasAdicionais = taxasAdicionais;
            DanosReportados = danosReportados;
            ObservacoesCheckout = observacoes;
            SetUpdatedAt();
        }

        public void CancelarCheckin(string motivo)
        {
            if (Status == StatusCheckin.CheckOutRealizado)
                throw new InvalidOperationException("Não é possível cancelar check-in após check-out");

            Status = StatusCheckin.Cancelado;
            ObservacoesCheckin = $"Cancelado: {motivo}";
            SetUpdatedAt();
        }

        public void AdicionarObservacaoCheckin(string observacao)
        {
            ObservacoesCheckin = observacao;
            SetUpdatedAt();
        }

        public void AdicionarTaxasAdicionais(decimal valor)
        {
            if (valor < 0)
                throw new ArgumentException("Valor de taxas adicionais não pode ser negativo", nameof(valor));

            TaxasAdicionais = (TaxasAdicionais ?? 0) + valor;
            SetUpdatedAt();
        }

        public void ReportarDanos(decimal valor)
        {
            if (valor < 0)
                throw new ArgumentException("Valor de danos não pode ser negativo", nameof(valor));

            DanosReportados = (DanosReportados ?? 0) + valor;
            SetUpdatedAt();
        }

        public bool EstaAtivo => Status == StatusCheckin.CheckInRealizado && !DataHoraCheckout.HasValue;
        public bool CheckoutRealizado => Status == StatusCheckin.CheckOutRealizado && DataHoraCheckout.HasValue;
        public TimeSpan? TempoEstadia => DataHoraCheckout?.Subtract(DataHoraCheckin);
        public decimal ValorTotalExtras => (TaxasAdicionais ?? 0) + (DanosReportados ?? 0);
    }
}
