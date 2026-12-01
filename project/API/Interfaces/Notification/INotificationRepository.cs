using NotificationModel = API.Models.Notification;

namespace API.Interfaces.Notification
{
    public interface INotificationRepository
    {
        Task AddRangeAsync(List<NotificationModel> notifications);
        Task<List<NotificationModel>> GetByUserAsync(Guid userId);
        Task<NotificationModel?> GetByIdAsync(Guid id);
        Task UpdateAsync(NotificationModel notification);
        Task MarkAllAsReadAsync(Guid userId);
    }
}
