using Application.Features.Sales.Vouchers.DTOs;
using Application.Features.Sales.Vouchers.Services;
using Domain.Constants;

namespace Host.Controllers.Manager
{
    [Tags("Manager - Vouchers")]
    [Route("api/manager/vouchers")]
    [Authorize(Roles = RoleConstants.SuperAdmin)]
    public class VouchersController : BaseManagerController
    {
        private readonly IVoucherManagementService _voucherService;

        public VouchersController(IVoucherManagementService voucherService)
        {
            _voucherService = voucherService;
        }

        [HttpGet]
        public async Task<IActionResult> GetPaged([FromQuery] VoucherPagedRequest request, CancellationToken cancellationToken)
        {
            var result = await _voucherService.GetPagedVouchersAsync(request, cancellationToken);
            return Ok(result);
        }

        [HttpGet("{id:int}")]
        public async Task<IActionResult> GetById(int id, CancellationToken cancellationToken)
        {
            var result = await _voucherService.GetVoucherByIdAsync(id, cancellationToken);
            return Ok(result);
        }

        [HttpPost]
        public async Task<IActionResult> Create([FromBody] CreateVoucherRequest request, CancellationToken cancellationToken)
        {
            var id = await _voucherService.CreateVoucherAsync(request, cancellationToken);
            return Ok(new { id });
        }

        [HttpPut("{id:int}")]
        public async Task<IActionResult> Update(int id, [FromBody] UpdateVoucherRequest request, CancellationToken cancellationToken)
        {
            await _voucherService.UpdateVoucherAsync(id, request, cancellationToken);
            return Ok();
        }

        [HttpDelete("{id:int}")]
        public async Task<IActionResult> Delete(int id, CancellationToken cancellationToken)
        {
            await _voucherService.DeleteVoucherAsync(id, cancellationToken);
            return Ok();
        }

        [HttpPut("{id:int}/toggle-status")]
        public async Task<IActionResult> ToggleStatus(int id, CancellationToken cancellationToken)
        {
            await _voucherService.ToggleStatusAsync(id, cancellationToken);
            return Ok();
        }

        [HttpGet("{id:int}/assigned-users")]
        public async Task<IActionResult> GetAssignedUsers(int id, CancellationToken cancellationToken)
        {
            var result = await _voucherService.GetAssignedUsersAsync(id, cancellationToken);
            return Ok(result);
        }

        [HttpPost("{id:int}/assign-users")]
        public async Task<IActionResult> AssignUsers(int id, [FromBody] AssignVoucherUsersRequest request, CancellationToken cancellationToken)
        {
            await _voucherService.AssignUsersAsync(id, request, cancellationToken);
            return Ok();
        }

        [HttpDelete("{id:int}/assigned-users/{userId:int}")]
        public async Task<IActionResult> RemoveAssignedUser(int id, int userId, CancellationToken cancellationToken)
        {
            await _voucherService.RemoveAssignedUserAsync(id, userId, cancellationToken);
            return Ok();
        }

        [HttpGet("customer-options")]
        public async Task<IActionResult> GetCustomerOptions([FromQuery] string? search, CancellationToken cancellationToken)
        {
            var result = await _voucherService.GetCustomerOptionsAsync(search, cancellationToken);
            return Ok(result);
        }
    }
}
