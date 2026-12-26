import { Navigate, Route, Routes } from "react-router-dom";
import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import type { AppDispatch, RootState } from "../app/store";
import { setUser } from "../features/client/auth/slices/authSlice";
import { ROUTES } from "../constants/routes";
import { AdminRoutes } from "./admin/AdminRoutes";
import { ClientRoutes } from "./client/ClientRoutes";
import type { ReactNode } from "react";

export function AppRoutes(): ReactNode {
  const expired = useSelector((state: RootState) => state.auth.expired);
  const dispatch = useDispatch<AppDispatch>();
  useEffect((): void => {
    if (expired) dispatch(setUser(null));
  }, [expired, dispatch]);
  if (expired) return <Navigate to={ROUTES.LOGIN} state="expired" replace />;
  return (
    <Routes>
      <Route path={ROUTES.ADMIN} element={<AdminRoutes />} />
      <Route path="/*" element={<ClientRoutes />} />
    </Routes>
  );
}
