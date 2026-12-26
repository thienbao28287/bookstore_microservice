import { Navigate, Route, Routes, useLocation } from "react-router-dom";
import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import type { AppDispatch, RootState } from "../app/store";
import { setUser } from "../features/client/auth/slices/authSlice";
import { ROUTES } from "../constants/routes";
import { AdminRoutes } from "./admin/AdminRoutes";
import { AdminPage } from "../pages/admin/AdminPage";
import { CategoriesPage } from "../pages/admin/CategoriesPage";
import { BooksPage } from "../pages/admin/BooksPage";
import { InventoryPage } from "../pages/admin/InventoryPage";
import { AdminOrdersPage } from "../pages/admin/AdminOrdersPage";
import { PromotionsPage } from "../pages/admin/PromotionsPage";
import { UsersPage } from "../pages/admin/UsersPage";
import { ClientRoutes } from "./client/ClientRoutes";
import type { ReactNode } from "react";

export function AppRoutes(): ReactNode {
  const expired = useSelector((state: RootState) => state.auth.expired);
  const dispatch = useDispatch<AppDispatch>();
  const location = useLocation();
  const expiredLogin = location.pathname === ROUTES.LOGIN && location.state === "expired";
  useEffect((): void => {
    if (expired && expiredLogin) dispatch(setUser(null));
  }, [expired, expiredLogin, dispatch]);
  if (expired && !expiredLogin) return <Navigate to={ROUTES.LOGIN} state="expired" replace />;
  return (
    <Routes>
      <Route element={<AdminRoutes />}>
        <Route path={ROUTES.ADMIN} element={<AdminPage />} />
        <Route path={ROUTES.ADMIN_CATEGORIES} element={<CategoriesPage />} />
        <Route path={ROUTES.ADMIN_BOOKS} element={<BooksPage />} />
        <Route path={ROUTES.ADMIN_INVENTORY} element={<InventoryPage />} />
        <Route path={ROUTES.ADMIN_ORDERS} element={<AdminOrdersPage />} />
        <Route path={ROUTES.ADMIN_PROMOTIONS} element={<PromotionsPage />} />
        <Route path={ROUTES.ADMIN_USERS} element={<UsersPage />} />
      </Route>
      <Route path="/*" element={<ClientRoutes />} />
    </Routes>
  );
}
