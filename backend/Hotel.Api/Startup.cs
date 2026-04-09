// Hotel.Api/Startup.cs
using Microsoft.AspNetCore.Builder;
using Microsoft.AspNetCore.Hosting;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Hosting;
using Microsoft.OpenApi.Models;
using Hotel.Infrastructure.SignalR;
using Hotel.Infrastructure.SignalR.Services;

namespace Hotel.Api
{
    public class Startup
    {
        public Startup(IConfiguration configuration)
        {
            Configuration = configuration;
        }

        public IConfiguration Configuration { get; }

        public void ConfigureServices(IServiceCollection services)
        {
            services.AddControllers();

            // Swagger/OpenAPI
            services.AddSwaggerGen(c =>
            {
                c.SwaggerDoc("v1", new OpenApiInfo { Title = "Hotel API", Version = "v1" });
            });

            // CORS
            services.AddCors(options =>
            {
                options.AddPolicy("AllowAngularApp", builder =>
                {
                    builder.WithOrigins("http://localhost:4200")
                           .AllowAnyMethod()
                           .AllowAnyHeader()
                           .AllowCredentials();
                });
            });

            // SignalR
            services.AddSignalR();

            // Dependency Injection
            services.AddScoped<INotificationService, NotificationService>();

            // TODO: Adicionar Entity Framework
            // services.AddDbContext<HotelDbContext>(options =>
            //     options.UseSqlServer(Configuration.GetConnectionString("DefaultConnection")));

            // TODO: Adicionar repositórios
            // services.AddScoped<IApartamentoRepository, ApartamentoRepository>();
            // services.AddScoped<IReservaRepository, ReservaRepository>();
            // services.AddScoped<ICheckinRepository, CheckinRepository>();
            // services.AddScoped<IPagamentoRepository, PagamentoRepository>();
            // services.AddScoped<IHospedeRepository, HospedeRepository>();
            // services.AddScoped<IUsuarioRepository, UsuarioRepository>();

            // TODO: Adicionar autenticação e autorização
            // services.AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
            //     .AddJwtBearer(options => { ... });
        }

        public void Configure(IApplicationBuilder app, IWebHostEnvironment env)
        {
            if (env.IsDevelopment())
            {
                app.UseDeveloperExceptionPage();
                app.UseSwagger();
                app.UseSwaggerUI(c => c.SwaggerEndpoint("/swagger/v1/swagger.json", "Hotel API v1"));
            }

            app.UseHttpsRedirection();
            app.UseRouting();

            app.UseCors("AllowAngularApp");

            // TODO: Adicionar autenticação
            // app.UseAuthentication();
            // app.UseAuthorization();

            app.UseEndpoints(endpoints =>
            {
                endpoints.MapControllers();
                endpoints.MapHub<HotelNotificationHub>("/hotelNotificationHub");
            });
        }
    }
}
