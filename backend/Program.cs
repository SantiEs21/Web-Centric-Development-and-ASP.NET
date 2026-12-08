using Microsoft.EntityFrameworkCore;
using TodoApi.Data;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddDbContext<LibraryContext>(options => options.UseSqlite(
    builder.Configuration.GetConnectionString("LibraryDB")
));
builder.Services.AddControllers();

// The React development server calls the API from this origin.
builder.Services.AddCors(options =>
{
    options.AddPolicy("Frontend", policy =>
        policy.WithOrigins("http://localhost:5173")
              .AllowAnyHeader()
              .AllowAnyMethod());
});

builder.Services.AddOpenApiDocument(config =>
{
    config.Title = "Library Management API";
    config.Version = "v1";
});

var app = builder.Build();

using (var scope = app.Services.CreateScope())
{
    var db = scope.ServiceProvider.GetRequiredService<LibraryContext>();
    // Seed only a newly created database; never restore demo data over existing records.
    if (db.Database.EnsureCreated())
    {
        DBInitializer.Initialize(db);
    }
}

if (app.Environment.IsDevelopment())
{
    app.UseOpenApi();
    app.UseSwaggerUi();
}

app.UseHttpsRedirection();
app.UseRouting();
app.UseCors("Frontend");
app.MapControllers();
app.Run();
