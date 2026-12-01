using API.Data;
using API.Interfaces.Notification;
using API.Models;
using Microsoft.EntityFrameworkCore;

namespace API.Repositories
{
    public class NotificationRepository : INotificationRepository
    {
        private readonly AppDbContext _context;

        public NotificationRepository(AppDbContext context)
        {
            _context = context;
        }

        public async Task AddRangeAsync(List<Notification> notifications)
        {
            await _context.Notifications.AddRangeAsync(notifications);
            await _context.SaveChangesAsync();
        }

        public async Task<List<Notification>> GetByUserAsync(Guid userId) =>
            await _context.Notifications
                .Where(n => n.UserId == userId)
                .Include(n => n.Event)
                .OrderByDescending(n => n.CreatedAt)
                .Take(5)
                .ToListAsync();

        public async Task<Notification?> GetByIdAsync(Guid id) =>
            await _context.Notifications.FindAsync(id);

        public async Task UpdateAsync(Notification notification)
        {
            _context.Notifications.Update(notification);
            await _context.SaveChangesAsync();
        }

        public async Task MarkAllAsReadAsync(Guid userId)
        {
            var unread = await _context.Notifications
                .Where(n => n.UserId == userId && n.ReadAt == null)
                .ToListAsync();

            foreach (var notification in unread)
                notification.ReadAt = DateTime.UtcNow;

            await _context.SaveChangesAsync();
        }
    }
}
