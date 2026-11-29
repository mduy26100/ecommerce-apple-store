using Application.Features.Sales.Vouchers.DTOs;
using Domain.Entities.Sales;

namespace Application.Features.Sales.Vouchers.Specifications
{
    public sealed class VoucherFilterSpec : Specification<Voucher>
    {
        public VoucherFilterSpec(VoucherPagedRequest request)
        {
            if (!string.IsNullOrWhiteSpace(request.SearchTerm))
            {
                var term = request.SearchTerm.Trim().ToUpperInvariant();
                Query.Where(v => v.Code.ToUpper().Contains(term) || (v.Description != null && v.Description.ToUpper().Contains(term)));
            }

            if (request.TargetType.HasValue)
            {
                Query.Where(v => v.TargetType == request.TargetType.Value);
            }

            if (request.DiscountType.HasValue)
            {
                Query.Where(v => v.DiscountType == request.DiscountType.Value);
            }

            if (request.IsActive.HasValue)
            {
                Query.Where(v => v.IsActive == request.IsActive.Value);
            }

            var now = DateTimeOffset.UtcNow;
            Query.OrderBy(v =>
                (!v.IsActive || v.EndDate < now || (v.UsageLimit.HasValue && v.UsageCount >= v.UsageLimit.Value)) ? 2 :
                (v.StartDate > now) ? 1 : 0)
            .ThenBy(v => v.EndDate);
        }
    }
}
