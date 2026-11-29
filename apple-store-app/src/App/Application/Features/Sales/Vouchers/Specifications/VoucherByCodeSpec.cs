using Domain.Entities.Sales;

namespace Application.Features.Sales.Vouchers.Specifications
{
    public sealed class VoucherByCodeSpec : Specification<Voucher>, ISingleResultSpecification<Voucher>
    {
        public VoucherByCodeSpec(string code)
        {
            var normalizedCode = code.Trim().ToUpperInvariant();
            Query.Where(v => v.Code == normalizedCode)
                 .IgnoreQueryFilters();
        }
    }
}
