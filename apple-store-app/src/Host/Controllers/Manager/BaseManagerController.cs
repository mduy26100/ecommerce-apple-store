using Domain.Constants;

namespace Host.Controllers.Manager
{
    [ApiController]
    [Authorize(Roles = $"{RoleConstants.SuperAdmin},{RoleConstants.Staff}")]
    public abstract class BaseManagerController : ControllerBase
    {
    }
}
