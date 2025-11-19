import React from 'react';
import { Navigate, Outlet } from "react-router-dom";
import AuthService from "../services/authService.ts"; 

interface PrivateRouteProps {
  allowedRoles?: string[];
}

const PrivateRoute: React.FC<PrivateRouteProps> = ({ allowedRoles }) => {
  const isAuthenticated = AuthService.isAuthenticated();
  const userRole = AuthService.getStoredUserType(); 

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && userRole) {
    const hasPermission = allowedRoles.map(r => r.toLowerCase()).includes(userRole.toLowerCase());

    if (!hasPermission) {
      return <Navigate to="/contents" replace />;
    }
  }
  return <Outlet />;
};

export default PrivateRoute;