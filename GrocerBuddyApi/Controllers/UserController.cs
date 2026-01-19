using GrocerBuddyApi.Contracts;
using GrocerBuddyApi.Notifications.Users;
using GrocerBuddyApi.Services.Email;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using BCryptNet = BCrypt.Net.BCrypt;

namespace GrocerBuddyApi.Controllers;

[Route("api/[controller]")]
[ApiController]
public class UserController(ApplicationDbContext context, IEmailService? emailService = null, IConfiguration? configuration = null) : ControllerBase
{
    [HttpPost]
    public async Task<IActionResult> Create([FromBody] CreateUserRequest request, CancellationToken cancellationToken)
    {
        if (!ModelState.IsValid)
        {
            return BadRequest(ModelState);
        }

        if (string.IsNullOrWhiteSpace(request.ConsentVersion))
        {
            return BadRequest("Consent version is required.");
        }

        if (request.ConsentAt == default)
        {
            return BadRequest("Consent timestamp is required.");
        }

        var addressValidationError = ValidateReceiverAddress(request);
        if (addressValidationError != null)
        {
            return addressValidationError;
        }

        var normalizedEmail = request.Email.Trim().ToLowerInvariant();
        var exists = await context.Users.AnyAsync(u => u.Email == normalizedEmail, cancellationToken);
        if (exists)
        {
            return Conflict("A user with this email already exists.");
        }

        var password = request.Password.Trim();
        if (string.IsNullOrWhiteSpace(password))
        {
            return BadRequest("Password is required.");
        }

        var user = MapToUser(request, BCryptNet.HashPassword(password));

        context.Users.Add(user);
        await context.SaveChangesAsync(cancellationToken);

        await SendRegistrationEmailAsync(user, cancellationToken);

        return CreatedAtAction(nameof(GetById), new { id = user.Id }, new
        {
            user.Id,
            user.FirstName,
            user.LastName,
            user.Email,
            user.Role
        });
    }

    private IActionResult? ValidateReceiverAddress(CreateUserRequest request)
    {
        if (request.Role == UserRole.Receiver)
        {
            if (string.IsNullOrWhiteSpace(request.AddressLine1) ||
                string.IsNullOrWhiteSpace(request.City) ||
                string.IsNullOrWhiteSpace(request.Province) ||
                string.IsNullOrWhiteSpace(request.PostalCode))
            {
                return BadRequest("Receivers must include address details.");
            }
        }
        return null;
    }

    private User MapToUser(CreateUserRequest request, string passwordHash)
    {
        var isReceiver = request.Role == UserRole.Receiver;
        var user = new User
        {
            FirstName = request.FirstName.Trim(),
            LastName = request.LastName.Trim(),
            Email = request.Email.Trim().ToLowerInvariant(),
            Password = passwordHash,
            AddressLine1 = isReceiver ? request.AddressLine1?.Trim() : null,
            AddressLine2 = isReceiver ? request.AddressLine2?.Trim() : null,
            City = isReceiver ? request.City?.Trim() : null,
            Province = isReceiver ? request.Province?.Trim() : null,
            PostalCode = isReceiver ? request.PostalCode?.Trim() : null,
            Role = request.Role
        };

        user.Consents.Add(new UserConsent
        {
            ConsentVersion = request.ConsentVersion.Trim(),
            ConsentAt = request.ConsentAt.ToUniversalTime()
        });

        return user;
    }

    private async Task SendRegistrationEmailAsync(User user, CancellationToken cancellationToken)
    {
        if (emailService != null)
        {
            try
            {
                var appBaseUrl = configuration?["APP_BASE_URL"] ??
                                 Environment.GetEnvironmentVariable("APP_BASE_URL") ??
                                 "https://grocerbuddy.eu";
                var loginUrl = $"{appBaseUrl.TrimEnd('/')}/login";

                var (subject, html) = RegistrationEmailTemplates.ForUser(user, loginUrl);
                await emailService.SendAsync(new SendEmailRequest(user.Email, subject, html), cancellationToken);
            }
            catch
            {
                // Ignore email errors to not block user creation
            }
        }
    }

    [HttpPost("login")]
    public async Task<IActionResult> Login([FromBody] LoginRequest request, CancellationToken cancellationToken)
    {
        if (!ModelState.IsValid)
        {
            return BadRequest(ModelState);
        }

        if (string.IsNullOrWhiteSpace(request.Email))
        {
            return BadRequest("Email is required.");
        }

        var normalizedEmail = request.Email.Trim().ToLowerInvariant();
        var user = await context.Users.AsNoTracking()
            .FirstOrDefaultAsync(u => u.Email == normalizedEmail, cancellationToken);

        if (user is null)
        {
            return Unauthorized("Invalid email or password.");
        }

        var password = request.Password.Trim();
        if (string.IsNullOrWhiteSpace(password))
        {
            return BadRequest("Password is required.");
        }

        var isPasswordValid = BCryptNet.Verify(password, user.Password);
        if (!isPasswordValid)
        {
            return Unauthorized("Invalid email or password.");
        }

        var response = new LoginResponse
        {
            Id = user.Id,
            FirstName = user.FirstName,
            LastName = user.LastName,
            Email = user.Email,
            Role = user.Role
        };

        return Ok(response);
    }

    [HttpGet("{id:int}")]
    public async Task<IActionResult> GetById(int id, CancellationToken cancellationToken)
    {
        var user = await context.Users.AsNoTracking()
            .FirstOrDefaultAsync(u => u.Id == id, cancellationToken);
        if (user is null)
        {
            return NotFound();
        }

        return Ok(MapToResponse(user));
    }

    [HttpPut("{id:int}")]
    public async Task<IActionResult> Update(int id, [FromBody] UpdateUserRequest request, CancellationToken cancellationToken)
    {
        if (!ModelState.IsValid)
        {
            return BadRequest(ModelState);
        }

        var user = await context.Users.FirstOrDefaultAsync(u => u.Id == id, cancellationToken);
        if (user is null)
        {
            return NotFound($"User {id} was not found.");
        }

        if (!string.IsNullOrWhiteSpace(request.FirstName))
        {
            user.FirstName = request.FirstName.Trim();
        }

        if (!string.IsNullOrWhiteSpace(request.LastName))
        {
            user.LastName = request.LastName.Trim();
        }

        static string? Normalize(string? value) => string.IsNullOrWhiteSpace(value) ? null : value.Trim();

        var addressLine1 = Normalize(request.AddressLine1);
        var addressLine2 = Normalize(request.AddressLine2);
        var city = Normalize(request.City);
        var province = Normalize(request.Province);
        var postalCode = Normalize(request.PostalCode);

        if (user.Role == UserRole.Receiver)
        {
            var finalAddressLine1 = addressLine1 ?? user.AddressLine1;
            var finalCity = city ?? user.City;
            var finalProvince = province ?? user.Province;
            var finalPostalCode = postalCode ?? user.PostalCode;

            if (string.IsNullOrWhiteSpace(finalAddressLine1) ||
                string.IsNullOrWhiteSpace(finalCity) ||
                string.IsNullOrWhiteSpace(finalProvince) ||
                string.IsNullOrWhiteSpace(finalPostalCode))
            {
                return BadRequest("Receivers must include address details.");
            }

            user.AddressLine1 = finalAddressLine1.Trim();
            user.AddressLine2 = addressLine2 ?? user.AddressLine2;
            user.City = finalCity.Trim();
            user.Province = finalProvince.Trim();
            user.PostalCode = finalPostalCode.Trim();
        }
        else
        {
            user.AddressLine1 = addressLine1;
            user.AddressLine2 = addressLine2;
            user.City = city;
            user.Province = province;
            user.PostalCode = postalCode;
        }

        await context.SaveChangesAsync(cancellationToken);

        var response = MapToResponse(user);
        return Ok(response);
    }

    private static UserResponse MapToResponse(User user) => new()
    {
        Id = user.Id,
        FirstName = user.FirstName,
        LastName = user.LastName,
        Email = user.Email,
        Role = user.Role,
        AddressLine1 = user.AddressLine1,
        AddressLine2 = user.AddressLine2,
        City = user.City,
        Province = user.Province,
        PostalCode = user.PostalCode
    };
}
