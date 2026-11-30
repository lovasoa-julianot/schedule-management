using edt_api.config;
using edt_api.dtos;
using edt_api.models;
using Microsoft.EntityFrameworkCore;
using AutoMapper;

namespace edt_api.services;

public class ImAuditLog : IAuditLog
{
    private readonly AppDbContext _db;
    private readonly IMapper _mapper;

    public ImAuditLog(AppDbContext db, IMapper mapper)
    {
        _db = db;
        _mapper = mapper;
    }

    public async Task<IEnumerable<AuditLogDto>> GetAllAsync()
    {
        var logs = await _db.AuditLogs
            .OrderByDescending(l => l.createdAt)
            .ToListAsync();
        return _mapper.Map<IEnumerable<AuditLogDto>>(logs);
    }

    public async Task LogAsync(string userId, string userName, string userRole, string action, string entityType, string? entityId = null, string? oldValues = null, string? newValues = null, string? ipAddress = null)
    {
        var log = new AuditLog
        {
            userId = userId,
            userName = userName,
            userRole = userRole,
            action = action,
            entityType = entityType,
            entityId = entityId,
            oldValues = oldValues,
            newValues = newValues,
            ipAddress = ipAddress,
            createdAt = DateTime.UtcNow
        };

        _db.AuditLogs.Add(log);
        await _db.SaveChangesAsync();
    }
}
