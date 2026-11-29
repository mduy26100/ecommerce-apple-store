using Application.Features.Identity.DTOs;
using Application.Features.Identity.Services;
using Domain.Constants;

namespace Host.Controllers.Manager
{
    [Tags("Manager - Staffs")]
    [Route("api/manager/staffs")]
    [Authorize(Roles = RoleConstants.SuperAdmin)]
    public class StaffsController : BaseManagerController
    {
        private readonly IStaffManagementService _staffService;

        public StaffsController(IStaffManagementService staffService)
        {
            _staffService = staffService;
        }

        [HttpGet]
        public async Task<IActionResult> GetPaged([FromQuery] StaffPagedRequest request, CancellationToken cancellationToken)
        {
            var result = await _staffService.GetPagedStaffsAsync(request, cancellationToken);
            return Ok(result);
        }

        [HttpGet("{id:int}")]
        public async Task<IActionResult> GetById(int id, CancellationToken cancellationToken)
        {
            var result = await _staffService.GetStaffByIdAsync(id, cancellationToken);
            return Ok(result);
        }

        [HttpPost]
        public async Task<IActionResult> Create([FromBody] CreateStaffRequest request, CancellationToken cancellationToken)
        {
            var id = await _staffService.CreateStaffAsync(request, cancellationToken);
            return Ok(new { id });
        }

        [HttpPut("{id:int}")]
        public async Task<IActionResult> Update(int id, [FromBody] UpdateStaffRequest request, CancellationToken cancellationToken)
        {
            await _staffService.UpdateStaffAsync(id, request, cancellationToken);
            return Ok();
        }

        [HttpPost("{id:int}/lock")]
        public async Task<IActionResult> Lock(int id, [FromBody] LockUserRequest request, CancellationToken cancellationToken)
        {
            await _staffService.LockStaffAsync(id, request, cancellationToken);
            return Ok();
        }

        [HttpPost("{id:int}/unlock")]
        public async Task<IActionResult> Unlock(int id, CancellationToken cancellationToken)
        {
            await _staffService.UnlockStaffAsync(id, cancellationToken);
            return Ok();
        }

        [HttpPost("{id:int}/reset-password")]
        public async Task<IActionResult> ResetPassword(int id, [FromBody] ResetPasswordByAdminRequest request, CancellationToken cancellationToken)
        {
            await _staffService.ResetStaffPasswordAsync(id, request, cancellationToken);
            return Ok();
        }
    }
}
