using DotNetEnv;
using GrocerBuddyApi.Endpoints;
using GrocerBuddyApi.Notifications.BuddyTrips;
using GrocerBuddyApi.Services.Email;
using Microsoft.Data.SqlClient;
using Microsoft.EntityFrameworkCore;
using Resend;

var builder = WebApplication.CreateBuilder(args);

LoadEnvFile(builder.Environment);
var configuration = builder.Configuration;

builder.Services.AddTransient<IEmailService, ResendEmailService>();
builder.Services.Configure<ResendClientOptions>(options =>
{
    options.ApiToken = GetRequiredSetting("RESEND_API_KEY");
});
builder.Services.AddHttpClient<IResend, ResendClient>();
builder.Services.AddScoped<IBuddyTripNotificationService, BuddyTripNotificationService>();
builder.Services.AddMemoryCache();

builder.Services.AddControllers()
    .AddJsonOptions(options =>
    {
        // Accept/emit enums as strings so UI payloads like "Supplier" bind correctly
        options.JsonSerializerOptions.Converters.Add(new System.Text.Json.Serialization.JsonStringEnumConverter());
    });
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();

var connectionString = ResolveConnectionString();
builder.Services.AddDbContext<ApplicationDbContext>(options =>
{
    options.UseSqlServer(connectionString);
    if (builder.Environment.IsDevelopment())
    {
        options.EnableDetailedErrors();
        options.EnableSensitiveDataLogging();
    }
});

var allowedOrigins = ResolveAllowedOrigins();
var reactAppPolicy = "_reactAppPolicy";
builder.Services.AddCors(options =>
{
    options.AddPolicy(reactAppPolicy, policy =>
    {
        if (allowedOrigins.Length == 0)
        {
            policy.AllowAnyOrigin();
        }
        else
        {
            policy.WithOrigins(allowedOrigins)
            .AllowAnyHeader()
            .AllowAnyMethod();
        }
    });
});

var app = builder.Build();

if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

if (!app.Environment.IsDevelopment())
{
    app.UseHttpsRedirection();
}

app.UseCors(reactAppPolicy);

app.MapEmailEndpoints();
app.MapControllers();

app.Run();

string[] ResolveAllowedOrigins()
{
    var raw = GetSetting("CORS_ALLOWED_ORIGINS");
    if (string.IsNullOrWhiteSpace(raw))
    {
        return
        [
            "http://localhost:3000",
            "https://localhost:3000",
            "http://grocerbuddy.eu",
            "https://grocerbuddy.eu",
            "http://api.grocerbuddy.eu",
            "https://api.grocerbuddy.eu",
        ];
    }

    return raw.Split(',', StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries);
}

string ResolveConnectionString()
{
    var direct = GetSetting("DB_CONNECTION_STRING");
    if (!string.IsNullOrWhiteSpace(direct))
    {
        return direct;
    }

    var host = GetRequiredSetting("DB_HOST");
    var port = GetSetting("DB_PORT") ?? "1433";
    var database = GetRequiredSetting("DB_NAME");
    var user = GetRequiredSetting("DB_USERNAME");
    var password = GetRequiredSetting("DB_PASSWORD");

    var sqlBuilder = new SqlConnectionStringBuilder
    {
        DataSource = $"{host},{port}",
        InitialCatalog = database,
        UserID = user,
        Password = password,
        Encrypt = GetBoolSetting("DB_ENCRYPT", true),
        TrustServerCertificate = GetBoolSetting("DB_TRUST_SERVER_CERTIFICATE", false),
        PersistSecurityInfo = false
    };

    if (int.TryParse(GetSetting("DB_CONNECTION_TIMEOUT"), out var timeout) && timeout > 0)
    {
        sqlBuilder.ConnectTimeout = timeout;
    }

    return sqlBuilder.ConnectionString;
}

string? GetSetting(string key) =>
    configuration[key] ?? Environment.GetEnvironmentVariable(key);

string GetRequiredSetting(string key)
{
    var value = GetSetting(key);
    if (string.IsNullOrWhiteSpace(value))
    {
        throw new InvalidOperationException($"{key} missing.");
    }

    return value;
}

bool GetBoolSetting(string key, bool defaultValue)
{
    var value = GetSetting(key);
    if (string.IsNullOrWhiteSpace(value))
    {
        return defaultValue;
    }

    return bool.TryParse(value, out var parsed) ? parsed : defaultValue;
}

void LoadEnvFile(IHostEnvironment environment)
{
    var envPath = Path.Combine(environment.ContentRootPath, ".env");
    if (environment.IsDevelopment() && File.Exists(envPath))
    {
        Env.Load(envPath);
    }
}
