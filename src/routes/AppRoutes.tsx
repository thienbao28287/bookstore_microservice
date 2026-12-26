import { Navigate, Route, Routes, useLocation } from "react-router-dom";
import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import type { AppDispatch, RootState } from "../app/store";
import { setUser } from "../features/client/auth/slices/authSlice";
import { ROUTES } from "../constants/routes";
import { Storefront } from "../pages/Storefront";
import { AuthPage } from "../pages/AuthPage";
import { CheckoutPage } from "../pages/CheckoutPage";
import type { ReactNode } from "react";

export function AppRoutes(): ReactNode {
  const user = useSelector((state: RootState) => state.auth.user);
  const expired = useSelector((state: RootState) => state.auth.expired);
  const dispatch = useDispatch<AppDispatch>();
  const location = useLocation();
  useEffect((): void => {
    if (expired) dispatch(setUser(null));
  }, [expired, dispatch]);
  if (expired) return <Navigate to={ROUTES.LOGIN} state="expired" replace />;
  const from: unknown = location.state?.from;
  const destination =
    typeof from === "string" && /^\/(?:books\/\d+(?:\?tab=reviews)?|\?.*|checkout|profile(?:\?mode=password)?|orders(?:\/\d+)?(?:\?.*)?)$/.test(from)
      ? from
      : ROUTES.HOME;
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
