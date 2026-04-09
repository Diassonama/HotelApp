// Hotel.Application/DTOs/CheckinDTO.cs
using Hotel.Domain.Enums;

namespace Hotel.Application.DTOs
{
    public class CheckinDTO
    {
        public Guid Id { get; set; }
        public Guid ReservaId { get; set; }
        public string ReservaCodigo { get; set; }
        public Guid HospedeId { get; set; }
        public string HospedeNome { get; set; }
        public Guid ApartamentoId { get; set; }
        public string ApartamentoCodigo { get; set; }
        public Guid UsuarioId { get; set; }
        public string UsuarioNome { get; set; }
        public DateTime DataHoraCheckin { get; set; }
        public DateTime? DataHoraCheckout { get; set; }
        public StatusCheckin Status { get; set; }
        public string StatusDescricao { get; set; }
        public string? ObservacoesCheckin { get; set; }
        public string? ObservacoesCheckout { get; set; }
        public decimal? TaxasAdicionais { get; set; }
        public decimal? DanosReportados { get; set; }
        public decimal ValorTotalExtras { get; set; }
        public bool EstaAtivo { get; set; }
        public bool CheckoutRealizado { get; set; }
        public TimeSpan? TempoEstadia { get; set; }
        public DateTime CreatedAt { get; set; }
        public DateTime UpdatedAt { get; set; }
    }

    public class CreateCheckinDTO
    {
        public Guid ReservaId { get; set; }
        public Guid HospedeId { get; set; }
        public Guid ApartamentoId { get; set; }
        public Guid UsuarioId { get; set; }
        public string? ObservacoesCheckin { get; set; }
    }

    public class CheckoutDTO
    {
        public Guid UsuarioCheckoutId { get; set; }
        public decimal? TaxasAdicionais { get; set; }
        public decimal? DanosReportados { get; set; }
        public string? ObservacoesCheckout { get; set; }
    }
}
