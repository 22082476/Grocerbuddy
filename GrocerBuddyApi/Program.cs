using Microsoft.OpenApi.Models;

var builder = WebApplication.CreateBuilder(args);

// Add services to the container
builder.Services.AddEndpointsApiExplorer(); // Needed for Swagger
builder.Services.AddSwaggerGen(c =>
{
    c.SwaggerDoc("v1", new OpenApiInfo
    {
        Title = "My .NET 9 API",
        Version = "v1",
        Description = "A simple minimal API with Swagger in .NET 9"
    });
});

var app = builder.Build();

// Enable Swagger middleware
if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI(c =>
    {
        c.SwaggerEndpoint("/swagger/v1/swagger.json", "My .NET 9 API v1");
        c.RoutePrefix = string.Empty; // Swagger UI at root
    });
}

// Minimal API endpoints
app.MapGet("/", () => "Hello, .NET 9 with Swagger!");

app.MapGet("/greet/{name}", (string name) => $"Hello, {name}!")
   .WithName("GreetUser")
   .WithOpenApi();

app.MapPost("/add", (int a, int b) => new { Sum = a + b })
   .WithName("AddNumbers")
   .WithOpenApi();

app.Run();
