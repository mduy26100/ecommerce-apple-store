using Domain.Enums.Sales;
using System.Text.Json.Serialization;

namespace Application.Features.Sales.Vouchers.DTOs
{
    public class VoucherPagedRequest
    {
        public int PageNumber { get; set; } = 1;
        public int PageSize { get; set; } = 10;
        public string? SearchTerm { get; set; }
        [JsonConverter(typeof(JsonStringEnumConverter))]
        public VoucherTargetType? TargetType { get; set; }
        [JsonConverter(typeof(JsonStringEnumConverter))]
        public VoucherDiscountType? DiscountType { get; set; }
        public bool? IsActive { get; set; }
    }

    public class VoucherDto
    {
        public int Id { get; set; }
        public string Code { get; set; } = default!;
        public string? Description { get; set; }
        public string TargetType { get; set; } = default!;
        public string DiscountType { get; set; } = default!;
        public decimal DiscountValue { get; set; }
        public decimal? MinOrderAmount { get; set; }
        public decimal? MaxDiscountAmount { get; set; }
        public DateTimeOffset StartDate { get; set; }
        public DateTimeOffset EndDate { get; set; }
        public int? UsageLimit { get; set; }
        public int UsageCount { get; set; }
        public int PerUserLimit { get; set; }
        public bool IsActive { get; set; }
        public int AssignedUsersCount { get; set; }
        public string? RowVersion { get; set; }
    }

    public class VoucherDetailDto : VoucherDto
    {
        public bool CanChangeTargetType { get; set; }
        public decimal TotalDiscountAmount { get; set; }
        public List<AssignedUserDto> AssignedUsers { get; set; } = new();
    }

    public class AssignedUserDto
    {
        public int Id { get; set; }
        public int UserId { get; set; }
        public string Email { get; set; } = default!;
        public string UserName { get; set; } = default!;
        public string FullName { get; set; } = default!;
        public string? PhoneNumber { get; set; }
        public int AssignedUsageLimit { get; set; }
        public int UsedCount { get; set; }
        public int RemainingUses { get; set; }
        public DateTimeOffset AssignedAt { get; set; }
        public DateTimeOffset? ExpiresAt { get; set; }
        public string? Note { get; set; }
        public bool IsActive { get; set; }
    }

    public class CreateVoucherRequest
    {
        public string Code { get; set; } = default!;
        public string? Name { get; set; }
        public string? Description { get; set; }
        [JsonConverter(typeof(JsonStringEnumConverter))]
        public VoucherTargetType TargetType { get; set; } = VoucherTargetType.Public;
        [JsonConverter(typeof(JsonStringEnumConverter))]
        public VoucherDiscountType DiscountType { get; set; } = VoucherDiscountType.Percentage;
        public decimal DiscountValue { get; set; }
        public decimal? MinOrderAmount { get; set; }
        public decimal? MaxDiscountAmount { get; set; }
        public DateTimeOffset StartDate { get; set; }
        public DateTimeOffset EndDate { get; set; }
        public int? UsageLimit { get; set; }
        public int PerUserLimit { get; set; } = 1;
        public bool IsActive { get; set; } = true;
        public List<int>? AssignedUserIds { get; set; }
        public int AssignedUsageLimit { get; set; } = 1;
        public DateTimeOffset? ExpiresAt { get; set; }
        public string? Note { get; set; }
    }

    public class UpdateVoucherRequest
    {
        public string? Name { get; set; }
        public string? Description { get; set; }
        [JsonConverter(typeof(JsonStringEnumConverter))]
        public VoucherTargetType TargetType { get; set; }
        [JsonConverter(typeof(JsonStringEnumConverter))]
        public VoucherDiscountType DiscountType { get; set; }
        public decimal DiscountValue { get; set; }
        public decimal? MinOrderAmount { get; set; }
        public decimal? MaxDiscountAmount { get; set; }
        public DateTimeOffset StartDate { get; set; }
        public DateTimeOffset EndDate { get; set; }
        public int? UsageLimit { get; set; }
        public int PerUserLimit { get; set; } = 1;
        public bool IsActive { get; set; }
        public string? RowVersion { get; set; }
    }

    public class AssignVoucherUsersRequest
    {
        public List<int> UserIds { get; set; } = new();
        public int AssignedUsageLimit { get; set; } = 1;
        public DateTimeOffset? ExpiresAt { get; set; }
        public string? Note { get; set; }
    }

    public class CustomerOptionDto
    {
        public int Id { get; set; }
        public string FullName { get; set; } = default!;
        public string Email { get; set; } = default!;
        public string? PhoneNumber { get; set; }
        public string UserName { get; set; } = default!;
    }
}
