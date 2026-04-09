// Hotel.Infrastructure/SignalR/Services/NotificationService.cs
using Hotel.Infrastructure.SignalR.Models;
using Microsoft.AspNetCore.SignalR;

namespace Hotel.Infrastructure.SignalR.Services
{
    public class NotificationService : INotificationService
    {
        private readonly IHubContext<HotelNotificationHub> _hubContext;

        public NotificationService(IHubContext<HotelNotificationHub> hubContext)
        {
            _hubContext = hubContext;
        }

        public async Task SendNotificationAsync(NotificationMessage notification)
        {
            await _hubContext.Clients.Group("HotelNotifications")
                .SendAsync("ReceiveNotification", notification);
        }

        public async Task SendNotificationToUserAsync(string userId, NotificationMessage notification)
        {
            await _hubContext.Clients.User(userId)
                .SendAsync("ReceiveNotification", notification);
        }

        public async Task SendNotificationToGroupAsync(string groupName, NotificationMessage notification)
        {
            await _hubContext.Clients.Group(groupName)
                .SendAsync("ReceiveNotification", notification);
        }

        public async Task NotifyApartamentoStatusChanged(Guid apartamentoId, string codigo, string novoStatus, string usuarioId = null)
        {
            var data = new { ApartamentoId = apartamentoId, Codigo = codigo, NovoStatus = novoStatus };
            var notification = new NotificationMessage(
                NotificationTypes.ApartamentoStatusChanged,
                "Status do Apartamento Alterado",
                $"O apartamento {codigo} teve seu status alterado para {novoStatus}",
                data,
                NotificationLevel.Info,
                usuarioId
            );

            await SendNotificationAsync(notification);
            // Named event consumed by signalr.service.ts / rack-realtime.service.ts
            await _hubContext.Clients.Group("HotelNotifications")
                .SendAsync("ApartamentoAtualizado", new
                {
                    apartamentoId,
                    apartamentoCodigo = codigo,
                    novoStatus,
                    usuario = usuarioId ?? "sistema"
                });
        }

        public async Task NotifyCheckinRealizado(Guid checkinId, string hospedeNome, string apartamentoCodigo, string usuarioId = null)
        {
            var data = new { CheckinId = checkinId, HospedeNome = hospedeNome, ApartamentoCodigo = apartamentoCodigo };
            var notification = new NotificationMessage(
                NotificationTypes.CheckinRealizado,
                "Check-in Realizado",
                $"Check-in realizado para {hospedeNome} no apartamento {apartamentoCodigo}",
                data,
                NotificationLevel.Success,
                usuarioId
            );

            await SendNotificationAsync(notification);
            // Named event consumed by signalr.service.ts
            await _hubContext.Clients.Group("HotelNotifications")
                .SendAsync("CheckinRealizado", new
                {
                    id = checkinId.ToString(),
                    apartamentoCodigo,
                    hospede = hospedeNome,
                    dataCheckin = DateTime.UtcNow,
                    usuario = usuarioId ?? "sistema"
                });
        }

        public async Task NotifyCheckoutRealizado(Guid checkinId, string hospedeNome, string apartamentoCodigo, string usuarioId = null)
        {
            var data = new { CheckinId = checkinId, HospedeNome = hospedeNome, ApartamentoCodigo = apartamentoCodigo };
            var notification = new NotificationMessage(
                NotificationTypes.CheckoutRealizado,
                "Check-out Realizado",
                $"Check-out realizado para {hospedeNome} do apartamento {apartamentoCodigo}",
                data,
                NotificationLevel.Success,
                usuarioId
            );

            await SendNotificationAsync(notification);
            // Named event consumed by signalr.service.ts
            await _hubContext.Clients.Group("HotelNotifications")
                .SendAsync("CheckoutRealizado", new
                {
                    id = checkinId.ToString(),
                    apartamentoCodigo,
                    hospede = hospedeNome,
                    dataCheckout = DateTime.UtcNow,
                    usuario = usuarioId ?? "sistema"
                });
        }

        public async Task NotifyPagamentoRecebido(Guid pagamentoId, decimal valor, string tipoPagamento, string usuarioId = null)
        {
            var notification = new NotificationMessage(
                NotificationTypes.PagamentoRecebido,
                "Pagamento Recebido",
                $"Pagamento de R$ {valor:F2} recebido via {tipoPagamento}",
                new { PagamentoId = pagamentoId, Valor = valor, TipoPagamento = tipoPagamento },
                NotificationLevel.Success,
                usuarioId
            );

            await SendNotificationAsync(notification);
        }

        public async Task NotifyReservaConfirmada(Guid reservaId, string codigo, string hospedeNome, string usuarioId = null)
        {
            var notification = new NotificationMessage(
                NotificationTypes.ReservaConfirmada,
                "Reserva Confirmada",
                $"Reserva {codigo} confirmada para {hospedeNome}",
                new { ReservaId = reservaId, Codigo = codigo, HospedeNome = hospedeNome },
                NotificationLevel.Success,
                usuarioId
            );

            await SendNotificationAsync(notification);
        }

        public async Task NotifyReservaCancelada(Guid reservaId, string codigo, string motivo, string usuarioId = null)
        {
            var notification = new NotificationMessage(
                NotificationTypes.ReservaCancelada,
                "Reserva Cancelada",
                $"Reserva {codigo} foi cancelada. Motivo: {motivo}",
                new { ReservaId = reservaId, Codigo = codigo, Motivo = motivo },
                NotificationLevel.Warning,
                usuarioId
            );

            await SendNotificationAsync(notification);
        }

        public async Task NotifyLimpezaConcluida(Guid apartamentoId, string codigo, string usuarioId = null)
        {
            var notification = new NotificationMessage(
                NotificationTypes.LimpezaConcluida,
                "Limpeza Concluída",
                $"Limpeza do apartamento {codigo} foi concluída",
                new { ApartamentoId = apartamentoId, Codigo = codigo },
                NotificationLevel.Info,
                usuarioId
            );

            await SendNotificationAsync(notification);
        }

        public async Task NotifyManutencaoSolicitada(Guid apartamentoId, string codigo, string motivo, string usuarioId = null)
        {
            var notification = new NotificationMessage(
                NotificationTypes.ManutencaoSolicitada,
                "Manutenção Solicitada",
                $"Manutenção solicitada para o apartamento {codigo}. Motivo: {motivo}",
                new { ApartamentoId = apartamentoId, Codigo = codigo, Motivo = motivo },
                NotificationLevel.Warning,
                usuarioId
            );

            await SendNotificationAsync(notification);
        }
    }
}
