// Hotel.Infrastructure/SignalR/HotelNotificationHub.cs
using Microsoft.AspNetCore.SignalR;

namespace Hotel.Infrastructure.SignalR
{
    public class HotelNotificationHub : Hub
    {
        // Join by exact name — used by rack-realtime.service (JoinGroup)
        public async Task JoinGroup(string groupName)
        {
            await Groups.AddToGroupAsync(Context.ConnectionId, groupName);
        }

        public async Task LeaveGroup(string groupName)
        {
            await Groups.RemoveFromGroupAsync(Context.ConnectionId, groupName);
        }

        // Join hotel group — used by signalr.service (JoinHotelGroup)
        public async Task JoinHotelGroup(string groupName)
        {
            await Groups.AddToGroupAsync(Context.ConnectionId, groupName);
        }

        public async Task LeaveHotelGroup(string groupName)
        {
            await Groups.RemoveFromGroupAsync(Context.ConnectionId, groupName);
        }

        public override async Task OnConnectedAsync()
        {
            await Groups.AddToGroupAsync(Context.ConnectionId, "HotelNotifications");
            await base.OnConnectedAsync();
        }

        public override async Task OnDisconnectedAsync(Exception exception)
        {
            await Groups.RemoveFromGroupAsync(Context.ConnectionId, "HotelNotifications");
            await base.OnDisconnectedAsync(exception);
        }
    }
}
