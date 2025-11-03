using DotNetEnv;
using GrocerBuddyApi.Endpoints;
using GrocerBuddyApi.Notifications.BuddyTrips;
using GrocerBuddyApi.Services.Email;
using Resend;
using Microsoft.OpenApi.Models;
using Microsoft.EntityFrameworkCore;

var builder = WebApplication.CreateBuilder(args);

Env.Load();

builder.Services.AddTransient<IEmailService, ResendEmailService>();
builder.Services.AddHttpClient<ResendClient>();
builder.Services.Configure<ResendClientOptions>(o =>
{
    var apiKey = builder.Configuration["RESEND_API_KEY"] ?? Environment.GetEnvironmentVariable("RESEND_API_KEY");
    if (string.IsNullOrWhiteSpace(apiKey)) throw new InvalidOperationException("RESEND_API_KEY missing.");
    o.ApiToken = apiKey!;
});
builder.Services.AddTransient<IResend, ResendClient>();
builder.Services.AddScoped<IBuddyTripNotificationService, BuddyTripNotificationService>();
builder.Services.AddMemoryCache();

builder.Services.AddEndpointsApiExplorer();
builder.Services.AddControllers();
builder.Services.AddSwaggerGen(c =>
{
    c.SwaggerDoc("v1", new OpenApiInfo { Title = "My .NET 9 API", Version = "v1" });
});
builder.Services.AddOpenApi();

var dbConnectionString = builder.Configuration["DB_CONNECTION_STRING"] ?? Environment.GetEnvironmentVariable("DB_CONNECTION_STRING");
if (string.IsNullOrWhiteSpace(dbConnectionString))
{
    throw new InvalidOperationException("DB_CONNECTION_STRING missing.");
}

builder.Services.AddDbContext<ApplicationDbContext>(options =>
    options.UseSqlServer(dbConnectionString));

var reactAppPolicy = "_reactAppPolicy";
builder.Services.AddCors(options =>
{
    options.AddPolicy(name: reactAppPolicy,
                      policy =>
                      {
                          policy.WithOrigins("http://localhost:3000")
                                .AllowAnyHeader()
                                .AllowAnyMethod();
                      });
});

var app = builder.Build();

app.UseHttpsRedirection();

app.UseCors(reactAppPolicy);

if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI(c =>
    {
        c.SwaggerEndpoint("/swagger/v1/swagger.json", "My .NET 9 API v1");
        c.RoutePrefix = string.Empty;
    });
    app.MapOpenApi();
}

app.MapGet("/", () => "Hello, .NET 9 with Swagger!").WithOpenApi();
app.MapGet("/greet/{name}", (string name) => $"Hello, {name}!").WithOpenApi();
app.MapPost("/add", (int a, int b) => new { Sum = a + b }).WithOpenApi();

app.MapEmailEndpoints();
app.MapControllers();

app.Run();
