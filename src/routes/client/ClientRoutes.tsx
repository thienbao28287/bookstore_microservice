import { Navigate, Route, Routes, useLocation } from "react-router-dom";
import { useSelector } from "react-redux";
import type { ReactNode } from "react";
import type { RootState } from "../../app/store";
import { ROUTES } from "../../constants/routes";
import { Storefront } from "../../pages/client/Storefront";
import { AuthPage } from "../../pages/client/AuthPage";
import { CheckoutPage } from "../../pages/client/CheckoutPage";

export function ClientRoutes(): ReactNode {
  const user = useSelector((state: RootState) => state.auth.user);
  const location = useLocation();
  const from: unknown = location.state?.from;
  const clientDestination =
    typeof from === "string" &&
    /^\/(?:books\/\d+(?:\?tab=reviews)?|\?.*|checkout|profile(?:\?mode=password)?|orders(?:\/\d+)?(?:\?.*)?)$/.test(from)
      ? from
      : ROUTES.HOME;
  const adminDestination = from === ROUTES.ADMIN_CATEGORIES || from === ROUTES.ADMIN_BOOKS ||
    from === ROUTES.ADMIN_INVENTORY || from === ROUTES.ADMIN_ORDERS ||
    from === ROUTES.ADMIN_PROMOTIONS || from === ROUTES.ADMIN_USERS ? from : ROUTES.ADMIN;
  const destination = user?.role === "ADMIN" ? adminDestination : clientDestination;
  const storefront = <Storefront />;
  const account = user ? storefront : (
    <Navigate to={ROUTES.LOGIN} state={{ from: location.pathname + location.search }} replace />
  );
  return (
    <Routes>
      <Route path={ROUTES.HOME} element={storefront} />
      <Route path={ROUTES.BOOK} element={storefront} />
      <Route path={ROUTES.PROFILE} element={account} />
      <Route path={ROUTES.ORDERS} element={account} />
      <Route path={ROUTES.ORDER} element={account} />
      <Route
        path={ROUTES.CHECKOUT}
        element={user ? <CheckoutPage /> : <Navigate to={ROUTES.LOGIN} state={{ from: ROUTES.CHECKOUT }} replace />}
      />
      <Route
        path={ROUTES.LOGIN}
        element={user ? <Navigate to={destination} replace /> : <AuthPage />}
      />
      <Route
        path={ROUTES.LEGACY_REGISTER}
        element={<Navigate to={ROUTES.REGISTER} replace />}
      />
    </Routes>
  );
}
