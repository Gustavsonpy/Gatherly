using System.ComponentModel.DataAnnotations;
using System.Text.Json.Serialization;
using API.Enums;

namespace API.DTO.Report
{
    public class CreateReportDTO
    {
        [JsonRequired]
        public Guid ReportedUserId { get; set; }
        [JsonRequired]
        public Guid EventId { get; set; }
        [JsonRequired]
        public ReportReason Reason { get; set; }
        [MaxLength(1000, ErrorMessage = "A descrição deve ter no máximo 1000 caracteres.")]
        public string Description { get; set; } = string.Empty;
    }
}