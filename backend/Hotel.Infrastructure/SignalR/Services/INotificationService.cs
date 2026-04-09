// Hotel.Infrastructure/SignalR/Services/INotificationService.cs
using Hotel.Infrastructure.SignalR.Models;

namespace Hotel.Infrastructure.SignalR.Services
{
    public interface INotificationService
    {
        Task SendNotificationAsync(NotificationMessage notification);
        Task SendNotificationToUserAsync(string userId, NotificationMessage notification);
        Task SendNotificationToGroupAsync(string groupName, NotificationMessage notification);
        Task NotifyApartamentoStatusChanged(Guid apartamentoId, string codigo, string novoStatus, string usuarioId = null);
        Task NotifyCheckinRealizado(Guid checkinId, string hospedeNome, string apartamentoCodigo, string usuarioId = null);
        Task NotifyCheckoutRealizado(Guid checkinId, string hospedeNome, string apartamentoCodigo, string usuarioId = null);
        Task NotifyPagamentoRecebido(Guid pagamentoId, decimal valor, string tipoPagamento, string usuarioId = null);
        Task NotifyReservaConfirmada(Guid reservaId, string codigo, string hospedeNome, string usuarioId = null);
        Task NotifyReservaCancelada(Guid reservaId, string codigo, string motivo, string usuarioId = null);
        Task NotifyLimpezaConcluida(Guid apartamentoId, string codigo, string usuarioId = null);
        Task NotifyManutencaoSolicitada(Guid apartamentoId, string codigo, string motivo, string usuarioId = null);
    }
}
