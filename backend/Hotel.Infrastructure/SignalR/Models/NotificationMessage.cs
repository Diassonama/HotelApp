// Hotel.Infrastructure/SignalR/Models/NotificationMessage.cs
namespace Hotel.Infrastructure.SignalR.Models
{
    public class NotificationMessage
    {
        public string Type { get; set; }
        public string Title { get; set; }
        public string Message { get; set; }
        public object Data { get; set; }
        public DateTime Timestamp { get; set; }
        public string UserId { get; set; }
        public NotificationLevel Level { get; set; }

        public NotificationMessage()
        {
            Timestamp = DateTime.UtcNow;
        }

        public NotificationMessage(string type, string title, string message, object data = null,
                                  NotificationLevel level = NotificationLevel.Info, string userId = null) : this()
        {
            Type = type;
            Title = title;
            Message = message;
            Data = data;
            Level = level;
            UserId = userId;
        }
    }

    public enum NotificationLevel
    {
        Info = 1,
        Success = 2,
        Warning = 3,
        Error = 4
    }

    public static class NotificationTypes
    {
        public const string ApartamentoStatusChanged = "apartamento_status_changed";
        public const string CheckinRealizado = "checkin_realizado";
        public const string CheckoutRealizado = "checkout_realizado";
        public const string PagamentoRecebido = "pagamento_recebido";
        public const string ReservaConfirmada = "reserva_confirmada";
        public const string ReservaCancelada = "reserva_cancelada";
        public const string LimpezaConcluida = "limpeza_concluida";
        public const string ManutencaoSolicitada = "manutencao_solicitada";
    }
}
