using GrocerBuddyApi.Contracts;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using BCryptNet = BCrypt.Net.BCrypt;

[Route("api/[controller]")]
[ApiController]
public class UserController(ApplicationDbContext context) : ControllerBase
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

        var isReceiver = request.Role == UserRole.Receiver;
        if (isReceiver)
        {
            if (string.IsNullOrWhiteSpace(request.AddressLine1) ||
                string.IsNullOrWhiteSpace(request.City) ||
                string.IsNullOrWhiteSpace(request.Province) ||
                string.IsNullOrWhiteSpace(request.PostalCode))
            {
                return BadRequest("Receivers must include address details.");
            }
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
        var passwordHash = BCryptNet.HashPassword(password);

        var user = new User
        {
            FirstName = request.FirstName.Trim(),
            LastName = request.LastName.Trim(),
            Email = normalizedEmail,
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

        context.Users.Add(user);
        await context.SaveChangesAsync(cancellationToken);

        return CreatedAtAction(nameof(GetById), new { id = user.Id }, new
        {
            user.Id,
            user.FirstName,
            user.LastName,
            user.Email,
            user.Role
        });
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
            .Select(u => new
            {
                u.Id,
                u.FirstName,
                u.LastName,
                u.Email,
                u.Role,
                u.AddressLine1,
                u.AddressLine2,
                u.City,
                u.Province,
                u.PostalCode
            })
            .FirstOrDefaultAsync(u => u.Id == id, cancellationToken);
        if (user is null)
        {
            return NotFound();
        }

        return Ok(user);
    }
}
