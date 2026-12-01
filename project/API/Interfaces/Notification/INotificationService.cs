using API.Common;
using API.DTO.Notification;

namespace API.Interfaces.Notification
{
    public interface INotificationService
    {
        Task NotifyAsync(List<Guid> userIds, Guid eventId, string message);
        Task<Result<List<NotificationDTO>>> GetMyNotificationsAsync();
        Task<Result<bool>> MarkAsReadAsync(Guid notificationId);
        Task<Result<bool>> MarkAllAsReadAsync();
    }
}
