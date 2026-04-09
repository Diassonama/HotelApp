// Hotel.Api/Controllers/PagamentosController.cs
using Microsoft.AspNetCore.Mvc;
using Hotel.Application.DTOs;
using Hotel.Domain.Entities;
using Hotel.Infrastructure.SignalR.Services;
using Hotel.Domain.Enums;

namespace Hotel.Api.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class PagamentosController : ControllerBase
    {
        private readonly INotificationService _notificationService;

        public PagamentosController(INotificationService notificationService)
        {
            _notificationService = notificationService;
        }

        [HttpGet]
        public async Task<ActionResult<IEnumerable<PagamentoDTO>>> GetPagamentos()
        {
            // TODO: Implementar busca de pagamentos
            return Ok(new List<PagamentoDTO>());
        }

        [HttpGet("{id}")]
        public async Task<ActionResult<PagamentoDTO>> GetPagamento(Guid id)
        {
            // TODO: Implementar busca por ID
            return NotFound();
        }

        [HttpPost]
        public async Task<ActionResult<PagamentoDTO>> CreatePagamento(CreatePagamentoDTO createDto)
        {
            try
            {
                var pagamento = new Pagamento(
                    createDto.Codigo,
                    createDto.Valor,
                    createDto.Tipo,
                    createDto.UsuarioId,
                    createDto.ReservaId,
                    createDto.CheckinId,
                    createDto.NumeroTransacao
                );

                // TODO: Salvar no repositório

                var pagamentoDto = new PagamentoDTO
                {
                    Id = pagamento.Id,
                    Codigo = pagamento.Codigo,
                    Valor = pagamento.Valor,
                    Tipo = pagamento.Tipo,
                    TipoDescricao = pagamento.Tipo.ToString(),
                    Status = pagamento.Status,
                    StatusDescricao = pagamento.Status.ToString(),
                    DataPagamento = pagamento.DataPagamento,
                    NumeroTransacao = pagamento.NumeroTransacao,
                    ReservaId = pagamento.ReservaId,
                    CheckinId = pagamento.CheckinId,
                    UsuarioId = pagamento.UsuarioId,
                    EstaPendente = pagamento.EstaPendente,
                    CreatedAt = pagamento.CreatedAt,
                    UpdatedAt = pagamento.UpdatedAt
                };

                return CreatedAtAction(nameof(GetPagamento), new { id = pagamento.Id }, pagamentoDto);
            }
            catch (ArgumentException ex)
            {
                return BadRequest(ex.Message);
            }
        }

        [HttpPut("{id}/confirmar")]
        public async Task<IActionResult> ConfirmarPagamento(Guid id, [FromBody] string numeroTransacao = null)
        {
            try
            {
                // TODO: Buscar pagamento do repositório
                // var pagamento = await _pagamentoRepository.GetByIdAsync(id);

                // pagamento.Confirmar(numeroTransacao);
                // await _pagamentoRepository.UpdateAsync(pagamento);

                // Notificar via SignalR
                var valor = 150.00m; // Buscar do banco
                var tipoPagamento = "Cartão de Crédito"; // Buscar do banco

                await _notificationService.NotifyPagamentoRecebido(
                    id, valor, tipoPagamento);

                return NoContent();
            }
            catch (InvalidOperationException ex)
            {
                return BadRequest(ex.Message);
            }
        }

        [HttpPut("{id}/reprovar")]
        public async Task<IActionResult> ReprovarPagamento(Guid id, [FromBody] string motivo)
        {
            try
            {
                // TODO: Implementar reprovação de pagamento
                return NoContent();
            }
            catch (InvalidOperationException ex)
            {
                return BadRequest(ex.Message);
            }
        }

        [HttpPut("{id}/estornar")]
        public async Task<IActionResult> EstornarPagamento(Guid id, [FromBody] string motivo)
        {
            try
            {
                // TODO: Implementar estorno de pagamento
                return NoContent();
            }
            catch (InvalidOperationException ex)
            {
                return BadRequest(ex.Message);
            }
        }

        [HttpGet("reserva/{reservaId}")]
        public async Task<ActionResult<IEnumerable<PagamentoDTO>>> GetPagamentosByReserva(Guid reservaId)
        {
            // TODO: Implementar busca por reserva
            return Ok(new List<PagamentoDTO>());
        }

        [HttpGet("checkin/{checkinId}")]
        public async Task<ActionResult<IEnumerable<PagamentoDTO>>> GetPagamentosByCheckin(Guid checkinId)
        {
            // TODO: Implementar busca por check-in
            return Ok(new List<PagamentoDTO>());
        }

        [HttpGet("pendentes")]
        public async Task<ActionResult<IEnumerable<PagamentoDTO>>> GetPagamentosPendentes()
        {
            // TODO: Implementar busca de pagamentos pendentes
            return Ok(new List<PagamentoDTO>());
        }
    }
}
