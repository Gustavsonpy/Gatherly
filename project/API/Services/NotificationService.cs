using API.Common;
using API.DTO.Notification;
using API.Interfaces;
using API.Interfaces.Notification;
using API.Models;

namespace API.Services
{
    public class NotificationService : INotificationService
    {
        private readonly INotificationRepository _notificationRepository;
        private readonly ICurrentUserService _currentUser;

        public NotificationService(INotificationRepository notificationRepository, ICurrentUserService currentUser)
        {
            _notificationRepository = notificationRepository;
            _currentUser = currentUser;
        }

        public async Task NotifyAsync(List<Guid> userIds, Guid eventId, string message)
        {
            if (userIds.Count == 0)
                return;

            var notifications = userIds.Select(userId => new Notification
            {
                UserId = userId,
                EventId = eventId,
                Message = message,
                CreatedAt = DateTime.UtcNow
            }).ToList();

            await _notificationRepository.AddRangeAsync(notifications);
        }

        public async Task<Result<List<NotificationDTO>>> GetMyNotificationsAsync()
        {
            var userId = _currentUser.UserId;

            if (userId == Guid.Empty)
                return Result<List<NotificationDTO>>.Failure("Usuário não autenticado.");

            var notifications = await _notificationRepository.GetByUserAsync(userId);

            var dtos = notifications.Select(n => new NotificationDTO
            {
                Id = n.Id,
                Message = n.Message,
                CreatedAt = n.CreatedAt,
                IsRead = n.ReadAt is not null,
                EventId = n.EventId,
                EventTitle = n.Event?.Title
            }).ToList();

            return Result<List<NotificationDTO>>.Success(dtos);
        }

        public async Task<Result<bool>> MarkAsReadAsync(Guid notificationId)
        {
            var userId = _currentUser.UserId;

            if (userId == Guid.Empty)
                return Result<bool>.Failure("Usuário não autenticado.");

            var notification = await _notificationRepository.GetByIdAsync(notificationId);

            if (notification is null || notification.UserId != userId)
                return Result<bool>.Failure("Notificação não encontrada.");

            notification.ReadAt = DateTime.UtcNow;
            await _notificationRepository.UpdateAsync(notification);

            return Result<bool>.Success(true);
        }

        public async Task<Result<bool>> MarkAllAsReadAsync()
        {
            var userId = _currentUser.UserId;

            if (userId == Guid.Empty)
                return Result<bool>.Failure("Usuário não autenticado.");

            await _notificationRepository.MarkAllAsReadAsync(userId);

            return Result<bool>.Success(true);
        }
    }
}
