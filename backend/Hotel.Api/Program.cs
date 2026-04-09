// Hotel.Api/Program.cs
using Hotel.Api;

var builder = WebApplication.CreateBuilder(args);

// Use a classe Startup para configuração
var startup = new Startup(builder.Configuration);
startup.ConfigureServices(builder.Services);

var app = builder.Build();

startup.Configure(app, app.Environment);

app.Run();
