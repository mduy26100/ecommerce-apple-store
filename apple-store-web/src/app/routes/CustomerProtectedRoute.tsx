import React from "react";
import { Navigate, useLocation } from "react-router-dom";
import { useAuthStore, AUTH_STATUS } from "@features/auth";
import { Spin } from "antd";

interface CustomerProtectedRouteProps {
  children: React.ReactNode;
}

export const CustomerProtectedRoute = ({ children }: CustomerProtectedRouteProps) => {
  const { status, accessToken, user } = useAuthStore();
  const location = useLocation();

  if (status === AUTH_STATUS.CHECKING_AUTH) {
    return (
      <div className="py-24 flex flex-col items-center justify-center gap-3">
        <Spin size="large" />
        <span className="text-sm text-slate-500">Đang kiểm tra quyền truy cập...</span>
      </div>
    );
  }

  if (!accessToken || !user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return <>{children}</>;
};

export default CustomerProtectedRoute;
