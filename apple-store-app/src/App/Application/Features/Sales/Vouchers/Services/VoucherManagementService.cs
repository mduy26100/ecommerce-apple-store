using Application.Common.Interfaces.Persistence;
using Application.Features.Identity.DTOs;
using Application.Features.Identity.Services;
using Application.Features.Sales.Vouchers.DTOs;
using Application.Features.Sales.Vouchers.Specifications;
using Application.Wrappers;
using Domain.Entities.Sales;
using Domain.Enums.Sales;
using Domain.Exceptions;

namespace Application.Features.Sales.Vouchers.Services
{
    public class VoucherManagementService : IVoucherManagementService
    {
        private readonly IRepository<Voucher> _voucherRepository;
        private readonly IRepository<UserVoucher> _userVoucherRepository;
        private readonly IRepository<VoucherUsage> _voucherUsageRepository;
        private readonly IUserManagementService _userManagementService;
        private readonly IAppDbContext _appDbContext;

        public VoucherManagementService(
            IRepository<Voucher> voucherRepository,
            IRepository<UserVoucher> userVoucherRepository,
            IRepository<VoucherUsage> voucherUsageRepository,
            IUserManagementService userManagementService,
            IAppDbContext appDbContext)
        {
            _voucherRepository = voucherRepository;
            _userVoucherRepository = userVoucherRepository;
            _voucherUsageRepository = voucherUsageRepository;
            _userManagementService = userManagementService;
            _appDbContext = appDbContext;
        }

        public async Task<PagedList<VoucherDto>> GetPagedVouchersAsync(VoucherPagedRequest request, CancellationToken cancellationToken = default)
        {
            var spec = new VoucherFilterSpec(request);
            var userVouchers = await _userVoucherRepository.ListAsync(cancellationToken);

            return await _voucherRepository.GetPagedAsync(
                spec,
                request.PageNumber,
                request.PageSize,
                v => new VoucherDto
                {
                    Id = v.Id,
                    Code = v.Code,
                    Description = v.Description,
                    TargetType = v.TargetType.ToString(),
                    DiscountType = v.DiscountType.ToString(),
                    DiscountValue = v.DiscountValue,
                    MinOrderAmount = v.MinOrderAmount,
                    MaxDiscountAmount = v.MaxDiscountAmount,
                    StartDate = v.StartDate,
                    EndDate = v.EndDate,
                    UsageLimit = v.UsageLimit,
                    UsageCount = v.UsageCount,
                    PerUserLimit = v.PerUserLimit,
                    IsActive = v.IsActive,
                    AssignedUsersCount = userVouchers.Count(uv => uv.VoucherId == v.Id && uv.IsActive && !uv.IsDeleted),
                    RowVersion = v.RowVersion != null ? Convert.ToBase64String(v.RowVersion) : null
                },
                cancellationToken);
        }

        public async Task<VoucherDetailDto> GetVoucherByIdAsync(int id, CancellationToken cancellationToken = default)
        {
            var voucher = await _voucherRepository.GetByIdAsync(id, cancellationToken);
            if (voucher == null || voucher.IsDeleted)
            {
                throw new NotFoundException(nameof(Voucher), id);
            }

            var userVouchers = await _userVoucherRepository.ListAsync(cancellationToken);
            var activeAssignments = userVouchers.Where(uv => uv.VoucherId == id && !uv.IsDeleted).ToList();

            var usages = await _voucherUsageRepository.ListAsync(cancellationToken);
            var totalDiscount = usages.Where(u => u.VoucherId == id && !u.IsDeleted).Sum(u => u.DiscountAmount);

            var canChangeTargetType = voucher.UsageCount == 0 && !activeAssignments.Any();

            var assignedUserDtos = new List<AssignedUserDto>();
            foreach (var uv in activeAssignments)
            {
                try
                {
                    var userDetail = await _userManagementService.GetUserByIdAsync(uv.UserId, cancellationToken);
                    assignedUserDtos.Add(new AssignedUserDto
                    {
                        Id = uv.Id,
                        UserId = uv.UserId,
                        Email = userDetail.Email,
                        UserName = userDetail.UserName,
                        FullName = userDetail.FullName,
                        PhoneNumber = userDetail.PhoneNumber,
                        AssignedUsageLimit = uv.AssignedUsageLimit,
                        UsedCount = uv.UsedCount,
                        RemainingUses = Math.Max(0, uv.AssignedUsageLimit - uv.UsedCount),
                        AssignedAt = uv.AssignedAt,
                        ExpiresAt = uv.ExpiresAt,
                        Note = uv.Note,
                        IsActive = uv.IsActive
                    });
                }
                catch
                {
                    assignedUserDtos.Add(new AssignedUserDto
                    {
                        Id = uv.Id,
                        UserId = uv.UserId,
                        Email = $"user_{uv.UserId}@apple-store.com",
                        UserName = $"user_{uv.UserId}",
                        FullName = $"Khách hàng #{uv.UserId}",
                        AssignedUsageLimit = uv.AssignedUsageLimit,
                        UsedCount = uv.UsedCount,
                        RemainingUses = Math.Max(0, uv.AssignedUsageLimit - uv.UsedCount),
                        AssignedAt = uv.AssignedAt,
                        ExpiresAt = uv.ExpiresAt,
                        Note = uv.Note,
                        IsActive = uv.IsActive
                    });
                }
            }

            return new VoucherDetailDto
            {
                Id = voucher.Id,
                Code = voucher.Code,
                Description = voucher.Description,
                TargetType = voucher.TargetType.ToString(),
                DiscountType = voucher.DiscountType.ToString(),
                DiscountValue = voucher.DiscountValue,
                MinOrderAmount = voucher.MinOrderAmount,
                MaxDiscountAmount = voucher.MaxDiscountAmount,
                StartDate = voucher.StartDate,
                EndDate = voucher.EndDate,
                UsageLimit = voucher.UsageLimit,
                UsageCount = voucher.UsageCount,
                PerUserLimit = voucher.PerUserLimit,
                IsActive = voucher.IsActive,
                AssignedUsersCount = activeAssignments.Count(uv => uv.IsActive),
                RowVersion = voucher.RowVersion != null ? Convert.ToBase64String(voucher.RowVersion) : null,
                CanChangeTargetType = canChangeTargetType,
                TotalDiscountAmount = totalDiscount,
                AssignedUsers = assignedUserDtos
            };
        }

        public async Task<int> CreateVoucherAsync(CreateVoucherRequest request, CancellationToken cancellationToken = default)
        {
            if (string.IsNullOrWhiteSpace(request.Code))
            {
                throw new BusinessRuleException("Mã voucher không được để trống.");
            }

            var normalizedCode = request.Code.Trim().ToUpperInvariant();
            if (!Regex.IsMatch(normalizedCode, @"^[A-Z0-9_-]{3,50}$"))
            {
                throw new BusinessRuleException("Mã voucher chỉ được chứa chữ cái, số, dấu gạch dưới hoặc gạch nối (từ 3 đến 50 ký tự).");
            }

            var existingVoucher = await _voucherRepository.FirstOrDefaultAsync(new VoucherByCodeSpec(normalizedCode), cancellationToken);
            if (existingVoucher != null)
            {
                throw new BusinessRuleException($"Mã voucher '{normalizedCode}' đã tồn tại trong hệ thống (kể cả trong danh mục lưu trữ), không thể sử dụng lại.");
            }

            if (request.StartDate >= request.EndDate)
            {
                throw new BusinessRuleException("Ngày bắt đầu hiệu lực phải nhỏ hơn ngày kết thúc.");
            }

            if (request.DiscountValue <= 0)
            {
                throw new BusinessRuleException("Giá trị chiết khấu phải lớn hơn 0.");
            }

            if (request.DiscountType == VoucherDiscountType.Percentage && request.DiscountValue > 100)
            {
                throw new BusinessRuleException("Chiết khấu phần trăm không được vượt quá 100%.");
            }

            if (request.MinOrderAmount.HasValue && request.MinOrderAmount.Value < 0)
            {
                throw new BusinessRuleException("Giá trị đơn hàng tối thiểu không được là số âm.");
            }

            if (request.MaxDiscountAmount.HasValue && request.MaxDiscountAmount.Value < 0)
            {
                throw new BusinessRuleException("Mức giảm tối đa không được là số âm.");
            }

            if (request.UsageLimit.HasValue && request.UsageLimit.Value <= 0)
            {
                throw new BusinessRuleException("Hạn mức sử dụng toàn sàn phải lớn hơn 0.");
            }

            var perUserLimit = request.PerUserLimit;
            if (request.TargetType != VoucherTargetType.AssignedOnly && perUserLimit <= 0)
            {
                throw new BusinessRuleException("Số lượt dùng trên mỗi người dùng phải lớn hơn 0.");
            }

            if (request.TargetType == VoucherTargetType.AssignedOnly)
            {
                perUserLimit = 1;
            }

            await using var transaction = await _appDbContext.BeginTransactionAsync(cancellationToken);
            try
            {
                var voucher = new Voucher
                {
                    Code = normalizedCode,
                    Name = !string.IsNullOrWhiteSpace(request.Name) ? request.Name.Trim() : normalizedCode,
                    Description = request.Description?.Trim(),
                    TargetType = request.TargetType,
                    DiscountType = request.DiscountType,
                    DiscountValue = request.DiscountValue,
                    MinOrderAmount = request.MinOrderAmount,
                    MaxDiscountAmount = request.MaxDiscountAmount,
                    StartDate = request.StartDate,
                    EndDate = request.EndDate,
                    UsageLimit = request.UsageLimit,
                    UsageCount = 0,
                    PerUserLimit = perUserLimit,
                    IsActive = request.IsActive
                };

                await _voucherRepository.AddAsync(voucher, cancellationToken);

                if (request.TargetType == VoucherTargetType.AssignedOnly && request.AssignedUserIds != null && request.AssignedUserIds.Any())
                {
                    var distinctUserIds = request.AssignedUserIds.Distinct().ToList();
                    var assignedUsageLimit = Math.Max(1, request.AssignedUsageLimit);
                    var expiresAt = request.ExpiresAt ?? request.EndDate;

                    foreach (var userId in distinctUserIds)
                    {
                        var userDetail = await _userManagementService.GetUserByIdAsync(userId, cancellationToken);
                        if (userDetail == null || !userDetail.IsActive)
                        {
                            throw new BusinessRuleException($"Tài khoản khách hàng (ID: {userId}) không tồn tại hoặc đã bị khóa.");
                        }

                        var uv = new UserVoucher
                        {
                            UserId = userId,
                            VoucherId = voucher.Id,
                            AssignedUsageLimit = assignedUsageLimit,
                            UsedCount = 0,
                            AssignedAt = DateTimeOffset.UtcNow,
                            ExpiresAt = expiresAt,
                            AssignedBy = "SuperAdmin",
                            Note = request.Note?.Trim(),
                            IsActive = true
                        };
                        await _userVoucherRepository.AddAsync(uv, cancellationToken);
                    }
                }

                await transaction.CommitAsync(cancellationToken);
                return voucher.Id;
            }
            catch
            {
                await transaction.RollbackAsync(cancellationToken);
                throw;
            }
        }

        public async Task UpdateVoucherAsync(int id, UpdateVoucherRequest request, CancellationToken cancellationToken = default)
        {
            var voucher = await _voucherRepository.GetByIdAsync(id, cancellationToken);
            if (voucher == null || voucher.IsDeleted)
            {
                throw new NotFoundException(nameof(Voucher), id);
            }

            if (!string.IsNullOrEmpty(request.RowVersion) && voucher.RowVersion != null)
            {
                var currentRv = Convert.ToBase64String(voucher.RowVersion);
                if (currentRv != request.RowVersion)
                {
                    throw new ConcurrencyException("Dữ liệu voucher đã bị thay đổi bởi thao tác khác. Vui lòng tải lại trang.");
                }
            }

            if (request.StartDate >= request.EndDate)
            {
                throw new BusinessRuleException("Ngày bắt đầu hiệu lực phải nhỏ hơn ngày kết thúc.");
            }

            if (request.DiscountValue <= 0)
            {
                throw new BusinessRuleException("Giá trị chiết khấu phải lớn hơn 0.");
            }

            if (request.DiscountType == VoucherDiscountType.Percentage && request.DiscountValue > 100)
            {
                throw new BusinessRuleException("Chiết khấu phần trăm không được vượt quá 100%.");
            }

            if (request.MinOrderAmount.HasValue && request.MinOrderAmount.Value < 0)
            {
                throw new BusinessRuleException("Giá trị đơn hàng tối thiểu không được là số âm.");
            }

            if (request.MaxDiscountAmount.HasValue && request.MaxDiscountAmount.Value < 0)
            {
                throw new BusinessRuleException("Mức giảm tối đa không được là số âm.");
            }

            if (request.UsageLimit.HasValue && request.UsageLimit.Value < voucher.UsageCount)
            {
                throw new BusinessRuleException($"Hạn mức sử dụng toàn sàn ({request.UsageLimit.Value}) không thể nhỏ hơn số lượt đã dùng thực tế ({voucher.UsageCount}).");
            }

            if (request.TargetType != voucher.TargetType)
            {
                var userVouchers = await _userVoucherRepository.ListAsync(cancellationToken);
                var hasAssignments = userVouchers.Any(uv => uv.VoucherId == voucher.Id && !uv.IsDeleted);

                if (voucher.UsageCount > 0 || hasAssignments)
                {
                    throw new BusinessRuleException("Không thể thay đổi hình thức áp dụng khi voucher đã phát sinh lượt sử dụng hoặc danh sách cấp phát.");
                }

                voucher.TargetType = request.TargetType;
            }

            if (voucher.TargetType != VoucherTargetType.AssignedOnly && request.PerUserLimit <= 0)
            {
                throw new BusinessRuleException("Số lượt dùng trên mỗi người dùng phải lớn hơn 0.");
            }

            voucher.Name = !string.IsNullOrWhiteSpace(request.Name) ? request.Name.Trim() : voucher.Code;
            voucher.Description = request.Description?.Trim();
            voucher.DiscountType = request.DiscountType;
            voucher.DiscountValue = request.DiscountValue;
            voucher.MinOrderAmount = request.MinOrderAmount;
            voucher.MaxDiscountAmount = request.MaxDiscountAmount;
            voucher.StartDate = request.StartDate;
            voucher.EndDate = request.EndDate;
            voucher.UsageLimit = request.UsageLimit;
            voucher.PerUserLimit = voucher.TargetType == VoucherTargetType.AssignedOnly ? 1 : request.PerUserLimit;
            voucher.IsActive = request.IsActive;

            await _voucherRepository.UpdateAsync(voucher, cancellationToken);
        }

        public async Task DeleteVoucherAsync(int id, CancellationToken cancellationToken = default)
        {
            var voucher = await _voucherRepository.GetByIdAsync(id, cancellationToken);
            if (voucher == null || voucher.IsDeleted)
            {
                throw new NotFoundException(nameof(Voucher), id);
            }

            voucher.IsDeleted = true;
            voucher.IsActive = false;
            await _voucherRepository.UpdateAsync(voucher, cancellationToken);
        }

        public async Task ToggleStatusAsync(int id, CancellationToken cancellationToken = default)
        {
            var voucher = await _voucherRepository.GetByIdAsync(id, cancellationToken);
            if (voucher == null || voucher.IsDeleted)
            {
                throw new NotFoundException(nameof(Voucher), id);
            }

            voucher.IsActive = !voucher.IsActive;
            await _voucherRepository.UpdateAsync(voucher, cancellationToken);
        }

        public async Task<List<AssignedUserDto>> GetAssignedUsersAsync(int voucherId, CancellationToken cancellationToken = default)
        {
            var voucher = await _voucherRepository.GetByIdAsync(voucherId, cancellationToken);
            if (voucher == null || voucher.IsDeleted)
            {
                throw new NotFoundException(nameof(Voucher), voucherId);
            }

            var userVouchers = await _userVoucherRepository.ListAsync(cancellationToken);
            var activeAssignments = userVouchers.Where(uv => uv.VoucherId == voucherId && !uv.IsDeleted).ToList();

            var result = new List<AssignedUserDto>();
            foreach (var uv in activeAssignments)
            {
                try
                {
                    var userDetail = await _userManagementService.GetUserByIdAsync(uv.UserId, cancellationToken);
                    result.Add(new AssignedUserDto
                    {
                        Id = uv.Id,
                        UserId = uv.UserId,
                        Email = userDetail.Email,
                        UserName = userDetail.UserName,
                        FullName = userDetail.FullName,
                        PhoneNumber = userDetail.PhoneNumber,
                        AssignedUsageLimit = uv.AssignedUsageLimit,
                        UsedCount = uv.UsedCount,
                        RemainingUses = Math.Max(0, uv.AssignedUsageLimit - uv.UsedCount),
                        AssignedAt = uv.AssignedAt,
                        ExpiresAt = uv.ExpiresAt,
                        Note = uv.Note,
                        IsActive = uv.IsActive
                    });
                }
                catch
                {
                    result.Add(new AssignedUserDto
                    {
                        Id = uv.Id,
                        UserId = uv.UserId,
                        Email = $"user_{uv.UserId}@apple-store.com",
                        UserName = $"user_{uv.UserId}",
                        FullName = $"Khách hàng #{uv.UserId}",
                        AssignedUsageLimit = uv.AssignedUsageLimit,
                        UsedCount = uv.UsedCount,
                        RemainingUses = Math.Max(0, uv.AssignedUsageLimit - uv.UsedCount),
                        AssignedAt = uv.AssignedAt,
                        ExpiresAt = uv.ExpiresAt,
                        Note = uv.Note,
                        IsActive = uv.IsActive
                    });
                }
            }

            return result;
        }

        public async Task AssignUsersAsync(int voucherId, AssignVoucherUsersRequest request, CancellationToken cancellationToken = default)
        {
            var voucher = await _voucherRepository.GetByIdAsync(voucherId, cancellationToken);
            if (voucher == null || voucher.IsDeleted)
            {
                throw new NotFoundException(nameof(Voucher), voucherId);
            }

            if (voucher.TargetType != VoucherTargetType.AssignedOnly)
            {
                throw new BusinessRuleException("Chỉ có thể gán khách hàng cho voucher có hình thức áp dụng là Đặc quyền (AssignedOnly).");
            }

            if (request.UserIds == null || !request.UserIds.Any())
            {
                throw new BusinessRuleException("Vui lòng chọn ít nhất một khách hàng để cấp phát.");
            }

            var distinctUserIds = request.UserIds.Distinct().ToList();
            var assignedUsageLimit = Math.Max(1, request.AssignedUsageLimit);
            var expiresAt = request.ExpiresAt ?? voucher.EndDate;

            await using var transaction = await _appDbContext.BeginTransactionAsync(cancellationToken);
            try
            {
                var existingUserVouchers = await _userVoucherRepository.ListAsync(cancellationToken);
                var voucherAssignments = existingUserVouchers.Where(uv => uv.VoucherId == voucherId && !uv.IsDeleted).ToList();

                foreach (var userId in distinctUserIds)
                {
                    var userDetail = await _userManagementService.GetUserByIdAsync(userId, cancellationToken);
                    if (userDetail == null || !userDetail.IsActive)
                    {
                        throw new BusinessRuleException($"Tài khoản khách hàng (ID: {userId}) không tồn tại hoặc đã bị khóa.");
                    }

                    var existing = voucherAssignments.FirstOrDefault(uv => uv.UserId == userId);
                    if (existing != null)
                    {
                        if (assignedUsageLimit < existing.UsedCount)
                        {
                            throw new BusinessRuleException($"Hạn mức cấp ({assignedUsageLimit}) không thể nhỏ hơn số lượt khách đã dùng ({existing.UsedCount}).");
                        }

                        existing.AssignedUsageLimit = assignedUsageLimit;
                        existing.ExpiresAt = expiresAt;
                        existing.Note = request.Note?.Trim() ?? existing.Note;
                        existing.IsActive = true;
                        existing.AssignedBy = "SuperAdmin";
                        await _userVoucherRepository.UpdateAsync(existing, cancellationToken);
                    }
                    else
                    {
                        var uv = new UserVoucher
                        {
                            UserId = userId,
                            VoucherId = voucher.Id,
                            AssignedUsageLimit = assignedUsageLimit,
                            UsedCount = 0,
                            AssignedAt = DateTimeOffset.UtcNow,
                            ExpiresAt = expiresAt,
                            AssignedBy = "SuperAdmin",
                            Note = request.Note?.Trim(),
                            IsActive = true
                        };
                        await _userVoucherRepository.AddAsync(uv, cancellationToken);
                    }
                }

                await transaction.CommitAsync(cancellationToken);
            }
            catch
            {
                await transaction.RollbackAsync(cancellationToken);
                throw;
            }
        }

        public async Task RemoveAssignedUserAsync(int voucherId, int userId, CancellationToken cancellationToken = default)
        {
            var userVouchers = await _userVoucherRepository.ListAsync(cancellationToken);
            var uv = userVouchers.FirstOrDefault(x => x.VoucherId == voucherId && x.UserId == userId && !x.IsDeleted);

            if (uv == null)
            {
                throw new NotFoundException("Không tìm thấy thông tin cấp phát voucher cho khách hàng này.");
            }

            uv.IsActive = false;
            await _userVoucherRepository.UpdateAsync(uv, cancellationToken);
        }

        public async Task<List<CustomerOptionDto>> GetCustomerOptionsAsync(string? searchTerm, CancellationToken cancellationToken = default)
        {
            var pagedResult = await _userManagementService.GetPagedUsersAsync(new UserPagedRequest
            {
                PageNumber = 1,
                PageSize = 50,
                Search = searchTerm,
                Status = "active"
            }, cancellationToken);

            return pagedResult.Items.Select(u => new CustomerOptionDto
            {
                Id = u.Id,
                FullName = u.FullName,
                Email = u.Email,
                PhoneNumber = u.PhoneNumber,
                UserName = u.UserName
            }).ToList();
        }
    }
}
