using AutoMapper;
using edt_api.dtos;
using edt_api.models;

namespace edt_api.profiles;

public class AuditLogProfile : Profile
{
    public AuditLogProfile()
    {
        CreateMap<AuditLog, AuditLogDto>()
            .ForCtorParam("Id", opt => opt.MapFrom(src => src.id))
            .ForCtorParam("UserId", opt => opt.MapFrom(src => src.userId))
            .ForCtorParam("UserName", opt => opt.MapFrom(src => src.userName))
            .ForCtorParam("UserRole", opt => opt.MapFrom(src => src.userRole))
            .ForCtorParam("Action", opt => opt.MapFrom(src => src.action))
            .ForCtorParam("EntityType", opt => opt.MapFrom(src => src.entityType))
            .ForCtorParam("EntityId", opt => opt.MapFrom(src => src.entityId))
            .ForCtorParam("OldValues", opt => opt.MapFrom(src => src.oldValues))
            .ForCtorParam("NewValues", opt => opt.MapFrom(src => src.newValues))
            .ForCtorParam("IpAddress", opt => opt.MapFrom(src => src.ipAddress))
            .ForCtorParam("CreatedAt", opt => opt.MapFrom(src => src.createdAt));
    }
}
