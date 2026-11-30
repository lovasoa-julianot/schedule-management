using edt_api.config;
using edt_api.models;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;

namespace edt_api.seed;

public class AdminSeeder
{
    public static async Task SeedAsync(IServiceProvider services)
    {
        using var scope = services.CreateScope();
        var context = scope.ServiceProvider.GetRequiredService<AppDbContext>();
        var passwordHasher = new PasswordHasher<Utilisateur>();
        
        if (await context.Utilisateurs.AnyAsync(u => u.role == "Admin"))
        {
            await SeedAuditLogsAsync(context);
            return;
        }

        var res = new Administrateur
        {
            nom = "ADMIN",
            prenom = "Admin admin",
            telephone = "+261345416063",
            adresse = "paris",
            genre = "Masculin",
            role = "Admin",
        };
        
        context.Administrateurs.Add(res);
        await context.SaveChangesAsync();

        var hasher = new PasswordHasher<Utilisateur>();
        string hashedPass = hasher.HashPassword(res, "Admin@134");

        var auth = new Authentification
        {
            email = "admin@gmail.com",
            mdp = hashedPass,
            utilisateurId = res.idUt,
            isActive = true
        };
        
        context.Authentifications.Add(auth);
        await context.SaveChangesAsync();

        await SeedAuditLogsAsync(context);
    }

    private static async Task SeedAuditLogsAsync(AppDbContext context)
    {
        if (await context.AuditLogs.AnyAsync())
            return;

        var adminId = await context.Utilisateurs
            .Where(u => u.role == "Admin")
            .Select(u => u.idUt)
            .FirstOrDefaultAsync();

        if (string.IsNullOrEmpty(adminId))
            return;

        var logs = new List<AuditLog>
        {
            new AuditLog
            {
                userId = adminId,
                userName = "Admin Admin",
                userRole = "Admin",
                action = "Connexion",
                entityType = "Utilisateur",
                entityId = adminId,
                oldValues = null,
                newValues = "Connexion réussie",
                ipAddress = "127.0.0.1",
                createdAt = DateTime.UtcNow.AddHours(-2)
            },
            new AuditLog
            {
                userId = adminId,
                userName = "Admin Admin",
                userRole = "Admin",
                action = "Création",
                entityType = "Utilisateur",
                entityId = Guid.NewGuid().ToString(),
                oldValues = null,
                newValues = "Nouvel enseignant créé",
                ipAddress = "127.0.0.1",
                createdAt = DateTime.UtcNow.AddHours(-1)
            },
            new AuditLog
            {
                userId = adminId,
                userName = "Admin Admin",
                userRole = "Admin",
                action = "Modification",
                entityType = "Utilisateur",
                entityId = Guid.NewGuid().ToString(),
                oldValues = "{\"role\":\"Enseignant\",\"status\":\"Inactif\"}",
                newValues = "{\"role\":\"Enseignant\",\"status\":\"Actif\"}",
                ipAddress = "127.0.0.1",
                createdAt = DateTime.UtcNow.AddMinutes(-30)
            },
            new AuditLog
            {
                userId = adminId,
                userName = "Admin Admin",
                userRole = "Admin",
                action = "Suppression",
                entityType = "Matière",
                entityId = Guid.NewGuid().ToString(),
                oldValues = "Mathématiques",
                newValues = null,
                ipAddress = "127.0.0.1",
                createdAt = DateTime.UtcNow.AddMinutes(-10)
            },
            new AuditLog
            {
                userId = adminId,
                userName = "Admin Admin",
                userRole = "Admin",
                action = "Déconnexion",
                entityType = "Utilisateur",
                entityId = adminId,
                oldValues = null,
                newValues = "Déconnexion réussie",
                ipAddress = "127.0.0.1",
                createdAt = DateTime.UtcNow.AddMinutes(-5)
            },
        };

        context.AuditLogs.AddRange(logs);
        await context.SaveChangesAsync();
    }
}