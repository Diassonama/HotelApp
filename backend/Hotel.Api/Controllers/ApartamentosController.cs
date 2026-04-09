// Hotel.Api/Controllers/ApartamentosController.cs
using Microsoft.AspNetCore.Mvc;
using Hotel.Application.DTOs;
using Hotel.Domain.Entities;
using Hotel.Infrastructure.SignalR.Services;
using Hotel.Domain.Enums;
using Hotel.Domain.ValueObjects;

namespace Hotel.Api.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class ApartamentosController : ControllerBase
    {
        private readonly INotificationService _notificationService;

        public ApartamentosController(INotificationService notificationService)
        {
            _notificationService = notificationService;
        }

        [HttpGet]
        public async Task<ActionResult<IEnumerable<ApartamentoDTO>>> GetApartamentos()
        {
            // TODO: Implementar repositório e lógica de busca
            var apartamentos = new List<ApartamentoDTO>
            {
                new ApartamentoDTO
                {
                    Id = Guid.NewGuid(),
                    Codigo = "101",
                    Tipo = TipoApartamento.Standard,
                    TipoDescricao = "Standard",
                    Capacidade = 2,
                    ValorDiaria = 150.00m,
                    Status = StatusApartamento.Disponivel,
                    StatusDescricao = "Disponível",
                    StatusLimpeza = StatusLimpeza.Limpo,
                    StatusLimpezaDescricao = "Limpo",
                    Andar = 1,
                    EstaDisponivel = true,
                    CreatedAt = DateTime.UtcNow,
                    UpdatedAt = DateTime.UtcNow
                }
            };

            return Ok(apartamentos);
        }

        [HttpGet("{id}")]
        public async Task<ActionResult<ApartamentoDTO>> GetApartamento(Guid id)
        {
            // TODO: Implementar busca por ID
            return NotFound();
        }

        [HttpPost]
        public async Task<ActionResult<ApartamentoDTO>> CreateApartamento(CreateApartamentoDTO createDto)
        {
            try
            {
                // TODO: Implementar criação via repositório
                var apartamento = new Apartamento(
                    createDto.Codigo,
                    createDto.Tipo,
                    createDto.Capacidade,
                    createDto.ValorDiaria,
                    createDto.Andar,
                    createDto.Descricao
                );

                var apartamentoDto = new ApartamentoDTO
                {
                    Id = apartamento.Id,
                    Codigo = apartamento.Codigo,
                    Tipo = apartamento.Tipo,
                    TipoDescricao = apartamento.Tipo.ToString(),
                    Capacidade = apartamento.Capacidade,
                    ValorDiaria = apartamento.ValorDiaria,
                    Status = apartamento.Status,
                    StatusDescricao = apartamento.Status.ToString(),
                    StatusLimpeza = apartamento.StatusLimpeza,
                    StatusLimpezaDescricao = apartamento.StatusLimpeza.ToString(),
                    Andar = apartamento.Andar,
                    Descricao = apartamento.Descricao,
                    EstaDisponivel = apartamento.EstaDisponivel(),
                    CreatedAt = apartamento.CreatedAt,
                    UpdatedAt = apartamento.UpdatedAt
                };

                return CreatedAtAction(nameof(GetApartamento), new { id = apartamento.Id }, apartamentoDto);
            }
            catch (ArgumentException ex)
            {
                return BadRequest(ex.Message);
            }
        }

        [HttpPut("{id}")]
        public async Task<IActionResult> UpdateApartamento(Guid id, UpdateApartamentoDTO updateDto)
        {
            // TODO: Implementar atualização via repositório
            return NoContent();
        }

        [HttpPut("{id}/status")]
        public async Task<IActionResult> UpdateStatus(Guid id, [FromBody] StatusApartamento novoStatus)
        {
            try
            {
                // TODO: Buscar apartamento do repositório
                // var apartamento = await _apartamentoRepository.GetByIdAsync(id);

                // Simulação para demonstrar SignalR
                var apartamentoCodigo = "101"; // Buscar do banco

                // apartamento.AlterarStatus(novoStatus);
                // await _apartamentoRepository.UpdateAsync(apartamento);

                // Notificar via SignalR
                await _notificationService.NotifyApartamentoStatusChanged(
                    id, apartamentoCodigo, novoStatus.ToString());

                return NoContent();
            }
            catch (ArgumentException ex)
            {
                return BadRequest(ex.Message);
            }
        }

        [HttpPut("{id}/status-limpeza")]
        public async Task<IActionResult> UpdateStatusLimpeza(Guid id, [FromBody] StatusLimpeza novoStatus)
        {
            try
            {
                // TODO: Implementar lógica de atualização
                var apartamentoCodigo = "101"; // Buscar do banco

                if (novoStatus == StatusLimpeza.Limpo)
                {
                    await _notificationService.NotifyLimpezaConcluida(id, apartamentoCodigo);
                }

                return NoContent();
            }
            catch (ArgumentException ex)
            {
                return BadRequest(ex.Message);
            }
        }

        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteApartamento(Guid id)
        {
            // TODO: Implementar exclusão (soft delete)
            return NoContent();
        }

        [HttpGet("disponiveis")]
        public async Task<ActionResult<IEnumerable<ApartamentoDTO>>> GetApartamentosDisponiveis()
        {
            // TODO: Implementar busca de apartamentos disponíveis
            return Ok(new List<ApartamentoDTO>());
        }

        [HttpGet("ocupados")]
        public async Task<ActionResult<IEnumerable<ApartamentoDTO>>> GetApartamentosOcupados()
        {
            // TODO: Implementar busca de apartamentos ocupados
            return Ok(new List<ApartamentoDTO>());
        }
    }
}
