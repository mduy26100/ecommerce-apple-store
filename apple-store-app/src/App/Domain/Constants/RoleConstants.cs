namespace Domain.Constants
{
    public static class RoleConstants
    {
        public const string SuperAdmin = "SuperAdmin";
        public const string Staff = "Staff";
        public const string User = "User";

        public static IReadOnlyList<string> AllRoles => new[] { SuperAdmin, Staff, User };

        public static string GetPrimaryRole(IEnumerable<string> roles)
        {
            var roleList = roles.ToList();
            if (roleList.Contains(SuperAdmin)) return SuperAdmin;
            if (roleList.Contains(Staff)) return Staff;
            if (roleList.Contains(User)) return User;
            return User;
        }
    }
}
