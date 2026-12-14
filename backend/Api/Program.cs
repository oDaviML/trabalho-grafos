using Api.Endpoints;
using Api.Services;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddCors(options =>
{
    options.AddPolicy("FrontendPolicy", policy =>
    {
        policy.WithOrigins("http://localhost:5173")
            .AllowAnyHeader()
            .AllowAnyMethod();
    });
});

builder.Services.AddScoped<IHealthService, HealthService>();
builder.Services.AddScoped<IDatasetService, DatasetService>();
builder.Services.AddScoped<IRotasService, RotasService>();

var app = builder.Build();

app.UseCors("FrontendPolicy");
app.UseDefaultFiles();
app.UseStaticFiles();

app.MapHealthEndpoints();
app.MapDatasetEndpoints();
app.MapRotasEndpoints();

app.MapFallbackToFile("index.html");

app.Run();
