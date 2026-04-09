// Hotel.Domain/Entities/Reserva.cs
using Hotel.Domain.Enums;

namespace Hotel.Domain.Entities
{
    public class Reserva : BaseEntity
    {
        public string Codigo { get; private set; }
        public Guid HospedeId { get; private set; }
        public Guid ApartamentoId { get; private set; }
        public DateTime DataCheckIn { get; private set; }
        public DateTime DataCheckOut { get; private set; }
        public int QuantidadeHospedes { get; private set; }
        public decimal ValorTotal { get; private set; }
        public decimal ValorPago { get; private set; }
        public StatusReserva Status { get; private set; }
        public string? Observacoes { get; private set; }
        public DateTime DataReserva { get; private set; }

        // Navigation properties
        public virtual Hospede Hospede { get; private set; }
        public virtual Apartamento Apartamento { get; private set; }
        public virtual ICollection<Pagamento> Pagamentos { get; private set; } = new List<Pagamento>();
        public virtual Checkin? Checkin { get; private set; }

        protected Reserva() { } // Para EF Core

        public Reserva(string codigo, Guid hospedeId, Guid apartamentoId, DateTime dataCheckIn,
                      DateTime dataCheckOut, int quantidadeHospedes, decimal valorTotal)
        {
            if (string.IsNullOrWhiteSpace(codigo))
                throw new ArgumentException("Código da reserva é obrigatório", nameof(codigo));

            if (dataCheckIn >= dataCheckOut)
                throw new ArgumentException("Data de check-in deve ser anterior à data de check-out");

            if (dataCheckIn < DateTime.Today)
                throw new ArgumentException("Data de check-in não pode ser no passado");

            if (quantidadeHospedes <= 0)
                throw new ArgumentException("Quantidade de hóspedes deve ser maior que zero", nameof(quantidadeHospedes));

            if (valorTotal <= 0)
                throw new ArgumentException("Valor total deve ser maior que zero", nameof(valorTotal));

            Codigo = codigo;
            HospedeId = hospedeId;
            ApartamentoId = apartamentoId;
            DataCheckIn = dataCheckIn;
            DataCheckOut = dataCheckOut;
            QuantidadeHospedes = quantidadeHospedes;
            ValorTotal = valorTotal;
            ValorPago = 0;
            Status = StatusReserva.Confirmada;
            DataReserva = DateTime.UtcNow;
        }

        public void Confirmar()
        {
            if (Status == StatusReserva.Cancelada)
                throw new InvalidOperationException("Não é possível confirmar uma reserva cancelada");

            Status = StatusReserva.Confirmada;
            SetUpdatedAt();
        }

        public void Cancelar(string motivo = null)
        {
            if (Status == StatusReserva.CheckInRealizado)
                throw new InvalidOperationException("Não é possível cancelar uma reserva com check-in realizado");

            Status = StatusReserva.Cancelada;
            if (!string.IsNullOrWhiteSpace(motivo))
                Observacoes = $"Cancelada: {motivo}";
            SetUpdatedAt();
        }

        public void RealizarCheckIn()
        {
            if (Status != StatusReserva.Confirmada)
                throw new InvalidOperationException("Só é possível fazer check-in em reservas confirmadas");

            Status = StatusReserva.CheckInRealizado;
            SetUpdatedAt();
        }

        public void FinalizarEstadia()
        {
            if (Status != StatusReserva.CheckInRealizado)
                throw new InvalidOperationException("Só é possível finalizar estadias com check-in realizado");

            Status = StatusReserva.Finalizada;
            SetUpdatedAt();
        }

        public void AdicionarPagamento(decimal valor)
        {
            if (valor <= 0)
                throw new ArgumentException("Valor do pagamento deve ser maior que zero", nameof(valor));

            ValorPago += valor;
            SetUpdatedAt();
        }

        public void AlterarDatas(DateTime novaDataCheckIn, DateTime novaDataCheckOut)
        {
            if (Status == StatusReserva.CheckInRealizado)
                throw new InvalidOperationException("Não é possível alterar datas após check-in");

            if (novaDataCheckIn >= novaDataCheckOut)
                throw new ArgumentException("Data de check-in deve ser anterior à data de check-out");

            DataCheckIn = novaDataCheckIn;
            DataCheckOut = novaDataCheckOut;
            SetUpdatedAt();
        }

        public void AtualizarValorTotal(decimal novoValor)
        {
            if (novoValor <= 0)
                throw new ArgumentException("Valor total deve ser maior que zero", nameof(novoValor));

            ValorTotal = novoValor;
            SetUpdatedAt();
        }

        public void AdicionarObservacao(string observacao)
        {
            Observacoes = observacao;
            SetUpdatedAt();
        }

        public decimal ValorPendente => ValorTotal - ValorPago;
        public bool EstaPaga => ValorPago >= ValorTotal;
        public int QtdDias => (DataCheckOut - DataCheckIn).Days;
        public bool PodeRealizarCheckIn => Status == StatusReserva.Confirmada && DateTime.Today >= DataCheckIn.Date;
        public bool EstaAtiva => Status == StatusReserva.Confirmada || Status == StatusReserva.CheckInRealizado;
    }
}
