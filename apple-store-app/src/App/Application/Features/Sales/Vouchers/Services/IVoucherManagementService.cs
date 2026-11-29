using Application.Features.Sales.Vouchers.DTOs;
using Application.Wrappers;

namespace Application.Features.Sales.Vouchers.Services
{
    public interface IVoucherManagementService
    {
        Task<PagedList<VoucherDto>> GetPagedVouchersAsync(VoucherPagedRequest request, CancellationToken cancellationToken = default);
        Task<VoucherDetailDto> GetVoucherByIdAsync(int id, CancellationToken cancellationToken = default);
        Task<int> CreateVoucherAsync(CreateVoucherRequest request, CancellationToken cancellationToken = default);
        Task UpdateVoucherAsync(int id, UpdateVoucherRequest request, CancellationToken cancellationToken = default);
        Task DeleteVoucherAsync(int id, CancellationToken cancellationToken = default);
        Task ToggleStatusAsync(int id, CancellationToken cancellationToken = default);
        Task<List<AssignedUserDto>> GetAssignedUsersAsync(int voucherId, CancellationToken cancellationToken = default);
        Task AssignUsersAsync(int voucherId, AssignVoucherUsersRequest request, CancellationToken cancellationToken = default);
        Task RemoveAssignedUserAsync(int voucherId, int userId, CancellationToken cancellationToken = default);
        Task<List<CustomerOptionDto>> GetCustomerOptionsAsync(string? searchTerm, CancellationToken cancellationToken = default);
    }
}
