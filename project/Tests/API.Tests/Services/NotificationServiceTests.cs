using API.Interfaces;
using API.Interfaces.Notification;
using API.Models;
using API.Services;
using API.Tests.Helpers;
using Moq;

namespace API.Tests.Services;

public class NotificationServiceTests
{
    private readonly Mock<INotificationRepository> _notifications = new();
    private readonly Mock<ICurrentUserService> _currentUser = new();
    private readonly Guid _userId = Guid.NewGuid();

    private NotificationService CreateService(Guid? userId = null)
    {
        _currentUser.SetupGet(c => c.UserId).Returns(userId ?? _userId);
        return new NotificationService(_notifications.Object, _currentUser.Object);
    }

    // ---------- NotifyAsync ----------

    [Fact]
    public async Task NotifyAsync_CriaUmaNotificacaoParaCadaUsuario()
    {
        var eventId = Guid.NewGuid();
        var users = new List<Guid> { Guid.NewGuid(), Guid.NewGuid() };
        List<Notification>? saved = null;
        _notifications.Setup(r => r.AddRangeAsync(It.IsAny<List<Notification>>()))
            .Callback<List<Notification>>(list => saved = list);

        await CreateService().NotifyAsync(users, eventId, "Evento cancelado");

        Assert.Equal(users, saved!.Select(n => n.UserId));
        Assert.All(saved, n =>
        {
            Assert.Equal(eventId, n.EventId);
            Assert.Equal("Evento cancelado", n.Message);
            Assert.Null(n.ReadAt);
        });
    }

    [Fact]
    public async Task NotifyAsync_SemUsuarios_NaoSalvaNada()
    {
        await CreateService().NotifyAsync(new List<Guid>(), Guid.NewGuid(), "msg");

        _notifications.Verify(r => r.AddRangeAsync(It.IsAny<List<Notification>>()), Times.Never);
    }

    // ---------- GetMyNotificationsAsync ----------

    [Fact]
    public async Task GetMyNotificationsAsync_NaoAutenticado_RetornaErro()
    {
        var result = await CreateService(Guid.Empty).GetMyNotificationsAsync();
        Assert.Equal("Usuário não autenticado.", result.Errors.Single());
    }

    [Fact]
    public async Task GetMyNotificationsAsync_RetornaNotificacoesDoUsuario()
    {
        var ev = TestData.Event(Guid.NewGuid(), Guid.NewGuid(), title: "Vôlei");
        _notifications.Setup(r => r.GetByUserAsync(_userId)).ReturnsAsync(new List<Notification>
        {
            new() { UserId = _userId, EventId = ev.Id, Event = ev, Message = "lida", ReadAt = DateTime.UtcNow },
            new() { UserId = _userId, EventId = ev.Id, Event = ev, Message = "não lida" }
        });

        var result = await CreateService().GetMyNotificationsAsync();

        Assert.True(result.IsSuccess);
        Assert.Equal(new[] { true, false }, result.Value!.Select(n => n.IsRead));
        Assert.All(result.Value, n => Assert.Equal("Vôlei", n.EventTitle));
    }

    // ---------- MarkAsReadAsync ----------

    [Fact]
    public async Task MarkAsReadAsync_NaoAutenticado_RetornaErro()
    {
        var result = await CreateService(Guid.Empty).MarkAsReadAsync(Guid.NewGuid());
        Assert.Equal("Usuário não autenticado.", result.Errors.Single());
    }

    [Fact]
    public async Task MarkAsReadAsync_Inexistente_RetornaErro()
    {
        var result = await CreateService().MarkAsReadAsync(Guid.NewGuid());
        Assert.Equal("Notificação não encontrada.", result.Errors.Single());
    }

    [Fact]
    public async Task MarkAsReadAsync_DeOutroUsuario_RetornaErro()
    {
        var n = new Notification { UserId = Guid.NewGuid(), Message = "x" };
        _notifications.Setup(r => r.GetByIdAsync(n.Id)).ReturnsAsync(n);

        var result = await CreateService().MarkAsReadAsync(n.Id);

        Assert.Equal("Notificação não encontrada.", result.Errors.Single());
        _notifications.Verify(r => r.UpdateAsync(It.IsAny<Notification>()), Times.Never);
    }

    [Fact]
    public async Task MarkAsReadAsync_Valido_MarcaLidaESalva()
    {
        var n = new Notification { UserId = _userId, Message = "x" };
        _notifications.Setup(r => r.GetByIdAsync(n.Id)).ReturnsAsync(n);

        var result = await CreateService().MarkAsReadAsync(n.Id);

        Assert.True(result.IsSuccess);
        Assert.NotNull(n.ReadAt);
        _notifications.Verify(r => r.UpdateAsync(n), Times.Once);
    }

    // ---------- MarkAllAsReadAsync ----------

    [Fact]
    public async Task MarkAllAsReadAsync_NaoAutenticado_RetornaErro()
    {
        var result = await CreateService(Guid.Empty).MarkAllAsReadAsync();

        Assert.Equal("Usuário não autenticado.", result.Errors.Single());
        _notifications.Verify(r => r.MarkAllAsReadAsync(It.IsAny<Guid>()), Times.Never);
    }

    [Fact]
    public async Task MarkAllAsReadAsync_Valido_MarcaTodasDoUsuario()
    {
        var result = await CreateService().MarkAllAsReadAsync();

        Assert.True(result.IsSuccess);
        _notifications.Verify(r => r.MarkAllAsReadAsync(_userId), Times.Once);
    }
}
