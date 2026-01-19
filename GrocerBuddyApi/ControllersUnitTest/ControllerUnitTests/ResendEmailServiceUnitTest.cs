using GrocerBuddyApi.Contracts;
using GrocerBuddyApi.Services.Email;
using Microsoft.Extensions.Configuration;
using Moq;
using Resend;
using Xunit;

namespace GrocerBuddyApi.ControllersUnitTest.ControllerUnitTests;

public class ResendEmailServiceUnitTest
{
    private readonly Mock<IResend> _resendMock = new();
    private readonly Mock<IConfiguration> _configurationMock = new();

    [Fact]
    public async Task SendAsync_WithMissingFromConfig_ReturnsFalse()
    {
        _configurationMock.Setup(c => c["RESEND_FROM"]).Returns((string?)null);
        var service = new ResendEmailService(_resendMock.Object, _configurationMock.Object);
        var request = new SendEmailRequest("to@example.com", "Subject", "Body");

        var result = await service.SendAsync(request, CancellationToken.None);

        Assert.False(result);
        _resendMock.Verify(r => r.EmailSendAsync(It.IsAny<EmailMessage>(), It.IsAny<CancellationToken>()), Times.Never);
    }

    [Fact]
    public async Task SendAsync_WithValidConfig_ReturnsTrueAndCallsResend()
    {
        _configurationMock.Setup(c => c["RESEND_FROM"]).Returns("from@example.com");
        var service = new ResendEmailService(_resendMock.Object, _configurationMock.Object);
        var request = new SendEmailRequest("to@example.com", "Subject", "Body");

        var result = await service.SendAsync(request, CancellationToken.None);

        Assert.True(result);
        _resendMock.Verify(r => r.EmailSendAsync(
            It.Is<EmailMessage>(m => m.Subject == "Subject" && m.HtmlBody == "Body"),
            It.IsAny<CancellationToken>()), Times.Once);
    }

    [Fact]
    public async Task SendAsync_WithEmptySubjectAndHtml_UsesDefaults()
    {
        _configurationMock.Setup(c => c["RESEND_FROM"]).Returns("from@example.com");
        var service = new ResendEmailService(_resendMock.Object, _configurationMock.Object);
        var request = new SendEmailRequest("to@example.com", null!, null!);

        var result = await service.SendAsync(request, CancellationToken.None);

        Assert.True(result);
        _resendMock.Verify(r => r.EmailSendAsync(
            It.Is<EmailMessage>(m => m.Subject == "Hello" && m.HtmlBody == "<strong>it works</strong>"),
            It.IsAny<CancellationToken>()), Times.Once);
    }
}
