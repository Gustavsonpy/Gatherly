using System.ComponentModel.DataAnnotations;
using System.Text.Json.Serialization;

namespace API.DTO.Rate
{
    public class CreateUserRatingDTO
    {
        [JsonRequired]
        public int Rate { get; set; }
        [MaxLength(300, ErrorMessage = "A avaliação deve ter no máximo 300 caracteres.")]
        public string? Description { get; set; }

        [JsonRequired]
        public Guid RatedUserId { get; set; }

        [JsonRequired]
        public Guid EventId { get; set; }
    }
}