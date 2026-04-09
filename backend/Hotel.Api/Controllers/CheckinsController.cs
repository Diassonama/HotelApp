// Hotel.Api/Controllers/CheckinsController.cs
using Microsoft.AspNetCore.Mvc;
using Hotel.Application.DTOs;
using Hotel.Domain.Entities;
using Hotel.Infrastructure.SignalR.Services;
using Hotel.Domain.Enums;

namespace Hotel.Api.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class CheckinsController : ControllerBase
    {
        private readonly INotificationService _notificationService;

        public CheckinsController(INotificationService notificationService)
        {
            _notificationService = notificationService;
        }

        [HttpGet]
        public async Task<ActionResult<IEnumerable<CheckinDTO>>> GetCheckins()
        {
            // TODO: Implementar busca de check-ins
            return Ok(new List<CheckinDTO>());
        }

        [HttpGet("{id}")]
        public async Task<ActionResult<CheckinDTO>> GetCheckin(Guid id)
        {
            // TODO: Implementar busca por ID
            return NotFound();
        }

        [HttpPost]
        public async Task<ActionResult<CheckinDTO>> CreateCheckin(CreateCheckinDTO createDto)
        {
            try
            {
                // TODO: Validar se reserva existe e está confirmada
                // TODO: Validar se apartamento está disponível

                var checkin = new Checkin(
                    createDto.ReservaId,
                    createDto.HospedeId,
                    createDto.ApartamentoId,
                    createDto.UsuarioId,
                    createDto.ObservacoesCheckin
                );

                // TODO: Salvar no repositório
                // TODO: Atualizar status do apartamento para ocupado
                // TODO: Atualizar status da reserva para check-in realizado

                // Notificar via SignalR
                var hospedeNome = "João Silva"; // Buscar do banco
                var apartamentoCodigo = "101"; // Buscar do banco

                await _notificationService.NotifyCheckinRealizado(
                    checkin.Id, hospedeNome, apartamentoCodigo);

                var checkinDto = new CheckinDTO
                {
                    Id = checkin.Id,
                    ReservaId = checkin.ReservaId,
                    HospedeId = checkin.HospedeId,
                    ApartamentoId = checkin.ApartamentoId,
                    UsuarioId = checkin.UsuarioId,
                    DataHoraCheckin = checkin.DataHoraCheckin,
                    Status = checkin.Status,
                    StatusDescricao = checkin.Status.ToString(),
                    ObservacoesCheckin = checkin.ObservacoesCheckin,
                    EstaAtivo = checkin.EstaAtivo,
                    CreatedAt = checkin.CreatedAt,
                    UpdatedAt = checkin.UpdatedAt
                };

                return CreatedAtAction(nameof(GetCheckin), new { id = checkin.Id }, checkinDto);
            }
            catch (ArgumentException ex)
            {
                return BadRequest(ex.Message);
            }
            catch (InvalidOperationException ex)
            {
                return BadRequest(ex.Message);
            }
        }

        [HttpPut("{id}/checkout")]
        public async Task<IActionResult> RealizarCheckout(Guid id, CheckoutDTO checkoutDto)
        {
            try
            {
                // TODO: Buscar check-in do repositório
                // var checkin = await _checkinRepository.GetByIdAsync(id);

                // checkin.RealizarCheckout(
                //     checkoutDto.UsuarioCheckoutId,
                //     checkoutDto.TaxasAdicionais,
                //     checkoutDto.DanosReportados,
                //     checkoutDto.ObservacoesCheckout
                // );

                // TODO: Salvar alterações
                // TODO: Atualizar status do apartamento
                // TODO: Finalizar reserva

                // Notificar via SignalR
                var hospedeNome = "João Silva"; // Buscar do banco
                var apartamentoCodigo = "101"; // Buscar do banco

                await _notificationService.NotifyCheckoutRealizado(
                    id, hospedeNome, apartamentoCodigo);

                return NoContent();
            }
            catch (ArgumentException ex)
            {
                return BadRequest(ex.Message);
            }
            catch (InvalidOperationException ex)
            {
                return BadRequest(ex.Message);
            }
        }

        [HttpPut("{id}/cancelar")]
        public async Task<IActionResult> CancelarCheckin(Guid id, [FromBody] string motivo)
        {
            try
            {
                // TODO: Implementar cancelamento de check-in
                return NoContent();
            }
            catch (InvalidOperationException ex)
            {
                return BadRequest(ex.Message);
            }
        }

        [HttpPut("{id}/taxas")]
        public async Task<IActionResult> AdicionarTaxas(Guid id, [FromBody] decimal valor)
        {
            try
            {
                // TODO: Implementar adição de taxas
                return NoContent();
            }
            catch (ArgumentException ex)
            {
                return BadRequest(ex.Message);
            }
        }

        [HttpGet("ativos")]
        public async Task<ActionResult<IEnumerable<CheckinDTO>>> GetCheckinsAtivos()
        {
            // TODO: Implementar busca de check-ins ativos
            return Ok(new List<CheckinDTO>());
        }
    }
}
