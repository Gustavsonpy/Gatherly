namespace API.DTO.Notification
{
    public class NotificationDTO
    {
        public Guid Id { get; set; }
        public string Message { get; set; }
        public DateTime CreatedAt { get; set; }
        public bool IsRead { get; set; }
        public Guid EventId { get; set; }
        public string? EventTitle { get; set; }
    }
}
