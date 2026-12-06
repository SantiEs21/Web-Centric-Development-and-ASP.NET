using System.Text.Json.Serialization;
using Microsoft.EntityFrameworkCore;
using TodoApi.Models;
using TodoApi.Data;
using System.Net;

var builder = WebApplication.CreateBuilder(args);

// Add services to the container.
builder.Services.AddDbContext<LibraryContext>(options => options.UseSqlite(
    builder.Configuration.GetConnectionString("LibraryDB")
));

builder.Services.AddAuthorization();
builder.Services.AddControllers();

// CORS: permite que el frontend (React + Vite en el puerto 5173) llame a la API.
builder.Services.AddCors(options =>
{
    options.AddPolicy("Frontend", policy =>
        policy.WithOrigins("http://localhost:5173")
              .AllowAnyHeader()
              .AllowAnyMethod());
});


builder.Services.AddOpenApiDocument(config => {config.Title = "Library Management API";config.Version = "v1";});

var app = builder.Build();

using (var scope = app.Services.CreateScope())
{
    var db = scope.ServiceProvider.GetRequiredService<LibraryContext>();
    db.Database.EnsureCreated();
    DBInitializer.Initialize(db);
}

if (app.Environment.IsDevelopment())
{
    app.UseOpenApi();
    app.UseSwaggerUi();
}

app.UseHttpsRedirection();

app.UseRouting();

app.UseCors("Frontend");

app.UseAuthorization();

app.MapControllers();

app.Run();