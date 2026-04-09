// Hotel.Application/DTOs/ApartamentoDTO.cs
using Hotel.Domain.Enums;

namespace Hotel.Application.DTOs
{
    public class ApartamentoDTO
    {
        public Guid Id { get; set; }
        public string Codigo { get; set; }
        public TipoApartamento Tipo { get; set; }
        public string TipoDescricao { get; set; }
        public int Capacidade { get; set; }
        public decimal ValorDiaria { get; set; }
        public StatusApartamento Status { get; set; }
        public string StatusDescricao { get; set; }
        public StatusLimpeza StatusLimpeza { get; set; }
        public string StatusLimpezaDescricao { get; set; }
        public string? Observacoes { get; set; }
        public int Andar { get; set; }
        public string? Descricao { get; set; }
        public DateTime CreatedAt { get; set; }
        public DateTime UpdatedAt { get; set; }
        public bool EstaDisponivel { get; set; }
        public bool EstaOcupado { get; set; }
        public bool PrecisaLimpeza { get; set; }
    }

    public class CreateApartamentoDTO
    {
        public string Codigo { get; set; }
        public TipoApartamento Tipo { get; set; }
        public int Capacidade { get; set; }
        public decimal ValorDiaria { get; set; }
        public int Andar { get; set; }
        public string? Descricao { get; set; }
    }

    public class UpdateApartamentoDTO
    {
        public string? Codigo { get; set; }
        public TipoApartamento? Tipo { get; set; }
        public int? Capacidade { get; set; }
        public decimal? ValorDiaria { get; set; }
        public StatusApartamento? Status { get; set; }
        public StatusLimpeza? StatusLimpeza { get; set; }
        public string? Observacoes { get; set; }
        public int? Andar { get; set; }
        public string? Descricao { get; set; }
    }
}
