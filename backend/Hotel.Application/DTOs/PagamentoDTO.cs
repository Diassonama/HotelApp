// Hotel.Application/DTOs/PagamentoDTO.cs
using Hotel.Domain.Enums;

namespace Hotel.Application.DTOs
{
    public class PagamentoDTO
    {
        public Guid Id { get; set; }
        public string Codigo { get; set; }
        public Guid? ReservaId { get; set; }
        public string? ReservaCodigo { get; set; }
        public Guid? CheckinId { get; set; }
        public Guid UsuarioId { get; set; }
        public string UsuarioNome { get; set; }
        public decimal Valor { get; set; }
        public TipoPagamento Tipo { get; set; }
        public string TipoDescricao { get; set; }
        public StatusPagamento Status { get; set; }
        public string StatusDescricao { get; set; }
        public DateTime DataPagamento { get; set; }
        public string? NumeroTransacao { get; set; }
        public string? Observacoes { get; set; }
        public DateTime? DataEstorno { get; set; }
        public string? MotivoEstorno { get; set; }
        public bool PodeSerEstornado { get; set; }
        public bool FoiEstornado { get; set; }
        public bool EstaConfirmado { get; set; }
        public bool EstaPendente { get; set; }
        public DateTime CreatedAt { get; set; }
        public DateTime UpdatedAt { get; set; }
    }

    public class CreatePagamentoDTO
    {
        public string Codigo { get; set; }
        public decimal Valor { get; set; }
        public TipoPagamento Tipo { get; set; }
        public Guid UsuarioId { get; set; }
        public Guid? ReservaId { get; set; }
        public Guid? CheckinId { get; set; }
        public string? NumeroTransacao { get; set; }
        public string? Observacoes { get; set; }
    }

    public class UpdatePagamentoDTO
    {
        public string? NumeroTransacao { get; set; }
        public string? Observacoes { get; set; }
    }
}
