using Application.Features.Identity.DTOs;
using Application.Wrappers;

namespace Application.Features.Identity.Services
{
    public interface IStaffManagementService
    {
        Task<PagedList<StaffListItemDto>> GetPagedStaffsAsync(StaffPagedRequest request, CancellationToken cancellationToken = default);
        Task<StaffDetailDto> GetStaffByIdAsync(int id, CancellationToken cancellationToken = default);
        Task<int> CreateStaffAsync(CreateStaffRequest request, CancellationToken cancellationToken = default);
        Task UpdateStaffAsync(int id, UpdateStaffRequest request, CancellationToken cancellationToken = default);
        Task LockStaffAsync(int id, LockUserRequest request, CancellationToken cancellationToken = default);
        Task UnlockStaffAsync(int id, CancellationToken cancellationToken = default);
        Task ResetStaffPasswordAsync(int id, ResetPasswordByAdminRequest request, CancellationToken cancellationToken = default);
    }
}
