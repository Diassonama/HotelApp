// Hotel.Application/DTOs/ReservaDTO.cs
using Hotel.Domain.Enums;

namespace Hotel.Application.DTOs
{
    public class ReservaDTO
    {
        public Guid Id { get; set; }
        public string Codigo { get; set; }
        public Guid HospedeId { get; set; }
        public string HospedeNome { get; set; }
        public Guid ApartamentoId { get; set; }
        public string ApartamentoCodigo { get; set; }
        public DateTime DataCheckIn { get; set; }
        public DateTime DataCheckOut { get; set; }
        public int QuantidadeHospedes { get; set; }
        public decimal ValorTotal { get; set; }
        public decimal ValorPago { get; set; }
        public decimal ValorPendente { get; set; }
        public StatusReserva Status { get; set; }
        public string StatusDescricao { get; set; }
        public string? Observacoes { get; set; }
        public DateTime DataReserva { get; set; }
        public int QtdDias { get; set; }
        public bool EstaPaga { get; set; }
        public bool PodeRealizarCheckIn { get; set; }
        public bool EstaAtiva { get; set; }
        public DateTime CreatedAt { get; set; }
        public DateTime UpdatedAt { get; set; }
    }

    public class CreateReservaDTO
    {
        public string Codigo { get; set; }
        public Guid HospedeId { get; set; }
        public Guid ApartamentoId { get; set; }
        public DateTime DataCheckIn { get; set; }
        public DateTime DataCheckOut { get; set; }
        public int QuantidadeHospedes { get; set; }
        public decimal ValorTotal { get; set; }
        public string? Observacoes { get; set; }
    }

    public class UpdateReservaDTO
    {
        public DateTime? DataCheckIn { get; set; }
        public DateTime? DataCheckOut { get; set; }
        public int? QuantidadeHospedes { get; set; }
        public decimal? ValorTotal { get; set; }
        public StatusReserva? Status { get; set; }
        public string? Observacoes { get; set; }
    }
}
