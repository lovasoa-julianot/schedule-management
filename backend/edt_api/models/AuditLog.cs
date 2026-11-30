using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace edt_api.models;

public class AuditLog
{
    [Key]
    [Column(TypeName = "varchar(36)")]
    public string id { get; set; } = Guid.NewGuid().ToString();

    [Column(TypeName = "varchar(36)")]
    public string userId { get; set; } = string.Empty;

    [Column(TypeName = "varchar(100)")]
    public string userName { get; set; } = string.Empty;

    [Column(TypeName = "varchar(50)")]
    public string userRole { get; set; } = string.Empty;

    [Column(TypeName = "varchar(50)")]
    public string action { get; set; } = string.Empty;

    [Column(TypeName = "varchar(100)")]
    public string entityType { get; set; } = string.Empty;

    [Column(TypeName = "varchar(36)")]
    public string? entityId { get; set; }

    [Column(TypeName = "text")]
    public string? oldValues { get; set; }

    [Column(TypeName = "text")]
    public string? newValues { get; set; }

    [Column(TypeName = "varchar(100)")]
    public string? ipAddress { get; set; }

    public DateTime createdAt { get; set; } = DateTime.UtcNow;
}
