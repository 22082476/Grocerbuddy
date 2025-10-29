using Microsoft.OpenApi.Models;

var builder = WebApplication.CreateBuilder(args);

// Add services to the container
builder.Services.AddEndpointsApiExplorer(); // Needed for Swagger
builder.Services.AddControllers();
builder.Services.AddSwaggerGen(c =>
{
    c.SwaggerDoc("v1", new OpenApiInfo
    {
        Title = "My .NET 9 API",
        Version = "v1",
        Description = "A simple minimal API with Swagger in .NET 9"
    });
});

builder.Services.AddDbContext<ApplicationDbContext>();

var reactAppPolicy = "_reactAppPolicy";
builder.Services.AddCors(options =>
{
    options.AddPolicy(name: reactAppPolicy,
                      policy =>
                      {
                          policy.WithOrigins("http://localhost:3000") // React app URL
                                .AllowAnyHeader()
                                .AllowAnyMethod();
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

app.UseHttpsRedirection();

app.UseCors(reactAppPolicy);

app.MapControllers();

app.Run();
