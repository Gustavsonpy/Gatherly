using System.ComponentModel.DataAnnotations;
using API.DTO.Category;
using API.DTO.Event;
using API.DTO.Rate;
using API.DTO.Report;
using API.Enums;

namespace API.Tests.Dto;

// Os limites dos DTOs viram 400 com mensagem antes de chegar no banco.
// Sem eles, um texto maior que a coluna do banco estoura erro 500.
public class DtoValidationTests
{
    private static readonly string[] TitleAndDescription = { "Title", "Description" };
    private static readonly string[] RequiredEventFields = { "Title", "Description", "Localization", "City", "UrlImage" };

    private static List<string> Errors(object dto)
    {
        var results = new List<ValidationResult>();
        Validator.TryValidateObject(dto, new ValidationContext(dto), results, validateAllProperties: true);
        return results.SelectMany(r => r.MemberNames).ToList();
    }

    private static UpdateEventDTO ValidUpdate() => new()
    {
        Title = "Futebol",
        Description = "Partida",
        DateTimeStart = DateTime.UtcNow.AddDays(1),
        DateTimeEnd = DateTime.UtcNow.AddDays(1).AddHours(2),
        Localization = "Parque",
        MaxCapacity = 10,
        City = "Curitiba",
        UrlImage = "http://localhost/uploads/events/a.jpg",
        CategoryId = Guid.NewGuid()
    };

    [Fact]
    public void UpdateEvent_Valido_SemErros()
    {
        Assert.Empty(Errors(ValidUpdate()));
    }

    [Fact]
    public void UpdateEvent_TituloEDescricaoGrandes_Erro()
    {
        var dto = ValidUpdate();
        dto.Title = new string('a', 201);
        dto.Description = new string('a', 1001);

        Assert.Equal(TitleAndDescription, Errors(dto));
    }

    [Fact]
    public void UpdateEvent_CamposObrigatoriosVazios_Erro()
    {
        var dto = ValidUpdate();
        dto.Title = "";
        dto.Description = "";
        dto.Localization = "";
        dto.City = "";
        dto.UrlImage = "";

        Assert.Equal(RequiredEventFields, Errors(dto));
    }

    [Theory]
    [InlineData(1)]
    [InlineData(0)]
    [InlineData(-5)]
    [InlineData(1001)]
    public void UpdateEvent_VagasForaDe2a1000_Erro(int capacity)
    {
        var dto = ValidUpdate();
        dto.MaxCapacity = capacity;

        Assert.Equal("MaxCapacity", Assert.Single(Errors(dto)));
    }

    [Fact]
    public void CreateEvent_UmaVaga_Erro()
    {
        // O organizador já ocupa uma vaga; com 1 vaga o evento nasceria lotado.
        var dto = new CreateEventDTO
        {
            Title = "Futebol", Description = "Partida", Localization = "Parque", City = "Curitiba",
            UrlImage = "http://localhost/uploads/events/a.jpg", MaxCapacity = 1
        };

        Assert.Equal("MaxCapacity", Assert.Single(Errors(dto)));
    }

    [Fact]
    public void Avaliacao_DescricaoMaiorQue300_Erro()
    {
        var dto = new CreateUserRatingDTO { Rate = 5, Description = new string('a', 301) };

        Assert.Equal("Description", Assert.Single(Errors(dto)));
    }

    [Fact]
    public void Denuncias_DescricaoMaiorQue1000_Erro()
    {
        var user = new CreateReportDTO { Reason = ReportReason.Spam, Description = new string('a', 1001) };
        var ev = new CreateEventReportDTO { Reason = ReportReason.Spam, Description = new string('a', 1001) };

        Assert.Equal("Description", Assert.Single(Errors(user)));
        Assert.Equal("Description", Assert.Single(Errors(ev)));
    }

    [Theory]
    [InlineData("")]
    [InlineData("aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa")]
    public void Categoria_NomeVazioOuMaiorQue100_Erro(string name)
    {
        Assert.Equal("Name", Assert.Single(Errors(new CreateCategoryDTO { Name = name })));
    }
}
