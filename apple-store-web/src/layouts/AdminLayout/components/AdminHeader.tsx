import { Layout, Button, Dropdown, Avatar } from "antd";
import { useNavigate, Link } from "react-router-dom";
import {
  MenuFoldOutlined,
  MenuUnfoldOutlined,
  UserOutlined,
  LogoutOutlined,
  ShopOutlined,
} from "@ant-design/icons";
import { useAuthStore, useLogout } from "@features/auth";

const { Header } = Layout;

interface AdminHeaderProps {
  collapsed: boolean;
  onCollapseToggle: () => void;
  onMobileToggle: () => void;
}

export const AdminHeader = ({
  collapsed,
  onCollapseToggle,
  onMobileToggle,
}: AdminHeaderProps) => {
  const user = useAuthStore((state) => state.user);
  const { mutate: logout } = useLogout("/admin/auth/login");
  const navigate = useNavigate();

  const handleMenuClick = ({ key }: { key: string }) => {
    if (key === "logout") {
      logout(undefined, {
        onSettled: () => {
          navigate("/admin/auth/login");
        },
      });
    } else if (key === "profile") {
      navigate("/admin/profile");
    }
  };

  const profileMenuItems = [
    {
      key: "profile",
      icon: <UserOutlined />,
      label: "Hồ sơ của tôi",
    },
    {
      type: "divider" as const,
    },
    {
      key: "logout",
      icon: <LogoutOutlined className="text-red-500" />,
      label: <span className="text-red-500 font-medium">Đăng xuất</span>,
    },
  ];

  return (
    <Header className="sticky top-0 right-0 z-20 flex items-center justify-between w-full h-16 px-6 bg-white border-b border-slate-200/60 shadow-xs select-none">
      <div className="flex items-center gap-3">
        <div className="hidden md:block">
          <Button
            type="text"
            icon={collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
            onClick={onCollapseToggle}
            className="flex items-center justify-center w-9 h-9 text-slate-600 hover:bg-slate-100 rounded-lg text-lg"
          />
        </div>

        <div className="block md:hidden">
          <Button
            type="text"
            icon={<MenuUnfoldOutlined />}
            onClick={onMobileToggle}
            className="flex items-center justify-center w-9 h-9 text-slate-600 hover:bg-slate-100 rounded-lg text-lg"
          />
        </div>

        <Link
          to="/"
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-600 hover:text-blue-600 hover:bg-slate-50 border border-slate-200 transition-colors"
        >
          <ShopOutlined className="text-sm" />
          <span>Xem Cửa Hàng</span>
        </Link>
      </div>

      <div className="flex items-center gap-1.5 sm:gap-3">
        <Dropdown menu={{ items: profileMenuItems, onClick: handleMenuClick }} trigger={["click"]} placement="bottomRight">
          <div data-testid="admin-avatar-btn" className="flex items-center gap-3 pl-1.5 py-1 pr-1 sm:pr-2 hover:bg-slate-50 rounded-lg cursor-pointer select-none transition-all duration-150">
            <div className="relative inline-flex shrink-0">
              <Avatar
                size={40}
                src={user?.avatarUrl || undefined}
                onError={() => false}
                icon={<UserOutlined />}
                className="border border-slate-200 bg-slate-100 flex items-center justify-center overflow-hidden text-slate-600"
              />
              <span className="absolute bottom-0.5 right-0.5 w-3 h-3 bg-emerald-500 border-2 border-white rounded-full shadow-xs pointer-events-none" />
            </div>
            <div className="hidden sm:flex flex-col text-left">
              <span className="text-sm font-semibold text-slate-800 leading-tight">{user?.fullName || "Quản trị viên"}</span>
              <span className="text-xs text-slate-500 font-medium leading-tight">{user?.role || "SuperAdmin"}</span>
            </div>
          </div>
        </Dropdown>
      </div>
    </Header>
  );
};

export default AdminHeader;
