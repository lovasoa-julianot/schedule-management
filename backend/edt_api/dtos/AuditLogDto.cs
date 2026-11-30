namespace edt_api.dtos;

public record AuditLogDto(
    string Id,
    string UserId,
    string UserName,
    string UserRole,
    string Action,
    string EntityType,
    string? EntityId,
    string? OldValues,
    string? NewValues,
    string? IpAddress,
    DateTime CreatedAt
);
