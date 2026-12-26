import { Menu } from "@base-ui/react/menu";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faMagnifyingGlass,
  faCartShopping,
  faHeart as faHeartSolid,
  faUser,
  faRightFromBracket,
} from "@fortawesome/free-solid-svg-icons";
import { faHeart, faUser as faUserOutline } from "@fortawesome/free-regular-svg-icons";
import { useCallback, useEffect, useState } from "react";
import type { FormEvent, ReactNode } from "react";
import { useSelector } from "react-redux";
import {
  Link,
  useLocation,
  useNavigate,
  useParams,
  useSearchParams,
} from "react-router-dom";
import type { RootState } from "../../app/store";
import logo from "../../assets/images/badun-logo.webp";
import { StoreLayout } from "../../components/layout/StoreLayout";
import { Button } from "../../components/ui/Button";
import { Notice, Status, Toast } from "../../components/ui/Feedback";
import { Input, Select } from "../../components/ui/Fields";
import { ROUTES } from "../../constants/routes";
import { useRequest } from "../../hooks/useRequest";
import { HomePage } from "./HomePage";
import { BookDetailPage } from "./BookDetailPage";
import { OrdersPage } from "./OrdersPage";
import { ProfilePage } from "./ProfilePage";
import { logout } from "../../features/client/auth/services/authService";
import { ShoppingPanel } from "../../features/client/cart/components/ShoppingPanel";
import { getCart } from "../../features/client/cart/services/shoppingService";
import type { CartFeedback } from "../../features/client/books/components/BookActions";
import type { Panel } from "../../features/client/cart/components/ShoppingPanel";
import {
  getCategories,
  getCollections,
} from "../../features/client/books/services/bookService";
import type { Category } from "../../features/client/books/services/bookService";

function SearchBox({ initial }: { initial: string }): ReactNode {
  const [query, setQuery] = useState(initial);
  const navigate = useNavigate();

  function search(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault();
    const q = query.trim();
    navigate(q ? "/?q=" + encodeURIComponent(q) : "/?sort=newest");
  }

  return (
    <form className="store-search" role="search" onSubmit={search}>
      <Input
        id="store-search"
        type="search"
        label="Tìm sách"
        placeholder="Tìm tên sách, tác giả…"
        value={query}
        onChange={setQuery}
      />
      <button type="submit" className="search-submit" aria-label="Tìm">
        <FontAwesomeIcon icon={faMagnifyingGlass} />
      </button>
    </form>
  );
}

export function Storefront(): ReactNode {
  const { id } = useParams();
  const [params] = useSearchParams();
  const location = useLocation();
  const navigate = useNavigate();
  const user = useSelector((state: RootState) => state.auth.user);
  const categories = useRequest(getCategories);
  const collections = useRequest(getCollections);
  const [panel, setPanel] = useState<Panel | null>(location.state?.openCart ? "cart" : null);
  const [cartCount, setCartCount] = useState<number | null>(null);
  const [toast, setToast] = useState<{ id: number; feedback: CartFeedback } | null>(null);
  const userId = user?.id;
  const loadCartCount = useCallback(async (signal: AbortSignal): Promise<number> => {
    if (userId === undefined) return 0;
    const cart = await getCart(signal);
    return cart.totalQuantity;
  }, [userId]);
  const initialCount = useRequest(loadCartCount);
  const count = cartCount ?? initialCount.data ?? 0;
  const [note, setNote] = useState(typeof location.state?.note === "string" ? location.state.note : "");
  const [logoutError, setLogoutError] = useState(false);
  const [favoritesVersion, setFavoritesVersion] = useState(0);
  const query = params.get("q") ?? "";
  const links = [
    { label: "Trang chủ", path: ROUTES.HOME },
    { label: "Sách mới", path: "/?sort=newest" },
  ];
  const bestSellers = collections.data?.find(
    (item: Category): boolean => item.slug === "ban-chay",
  );
  if (bestSellers)
    links.push({
      label: bestSellers.name,
      path: "/?collection=" + bestSellers.id,
    });
  for (const slug of ["van-hoc", "thieu-nhi"]) {
    const category = categories.data?.find(
      (item: Category): boolean => item.slug === slug,
    );
    if (category)
      links.push({ label: category.name, path: "/?categoryId=" + category.id });
  }

  useEffect((): void => {
    window.scrollTo(0, 0);
  }, [location.pathname, location.search]);

  function openPanel(name: "cart" | "favorites"): void {
    if (!user) {
      navigate(ROUTES.LOGIN, {
        state: { from: location.pathname + location.search },
      });
      return;
    }
    setPanel(name);
  }

  function handleCart(feedback: CartFeedback): void {
    if ("totalQuantity" in feedback) setCartCount(feedback.totalQuantity);
    setToast({ id: Date.now(), feedback });
  }

  async function handleLogout(): Promise<void> {
    setCartCount(null);
    setToast(null);
    setNote("");
    setLogoutError(false);
    setFavoritesVersion(favoritesVersion + 1);
    try {
      await logout();
    } catch {
      setLogoutError(true);
    }
  }

  const accountIcon = (
    <>
      <span className="icon-outline"><FontAwesomeIcon icon={faUserOutline} /></span>
      <span className="icon-fill"><FontAwesomeIcon icon={faUser} /></span>
    </>
  );
  const account = user ? (
    <Menu.Root modal={false}>
      <Menu.Trigger className="account-trigger" aria-label="Tài khoản">
        {accountIcon}
      </Menu.Trigger>
      <Menu.Portal>
        <Menu.Positioner className="account-positioner" align="end" sideOffset={8}>
          <Menu.Popup className="account-menu">
            <Menu.LinkItem closeOnClick render={<Link to={ROUTES.PROFILE} />}>
              <FontAwesomeIcon icon={faUser} />
              Trang cá nhân
            </Menu.LinkItem>
            <Menu.Item onClick={handleLogout}>
              <FontAwesomeIcon icon={faRightFromBracket} />
              Đăng xuất
            </Menu.Item>
          </Menu.Popup>
        </Menu.Positioner>
      </Menu.Portal>
    </Menu.Root>
  ) : (
    <Link to={ROUTES.LOGIN} className="account-trigger" aria-label="Đăng nhập" title="Đăng nhập">
      {accountIcon}
    </Link>
  );

  return (
    <StoreLayout
      brand={<img src={logo} alt="BaDun" width={92} height={92} />}
      homePath={ROUTES.HOME}
      links={links}
      footerLinks={
        user ? links : [...links, { label: "Đăng ký", path: ROUTES.REGISTER }]
      }
      search={<SearchBox key={location.key} initial={query} />}
      categories={
        categories.data && (
          <Select
            id="store-category"
            label="Danh mục"
            value={params.get("categoryId") ?? ""}
            options={[
              { label: "Tất cả sách", value: "" },
              ...categories.data.map((item: Category) => ({
                label: item.name,
                value: String(item.id),
              })),
            ]}
            onChange={(value: string): void => {
              navigate(value ? "/?categoryId=" + value : "/?sort=newest");
            }}
          />
        )
      }
      actions={
        <div className="actions store-actions">
          <Button
            variant="outline"
            label="Sách yêu thích"
            onClick={(): void => openPanel("favorites")}
          >
            <span className="icon-outline"><FontAwesomeIcon icon={faHeart} /></span>
            <span className="icon-fill"><FontAwesomeIcon icon={faHeartSolid} /></span>
          </Button>
          {account}
          <Button
            variant="outline"
            label={"Giỏ hàng, " + count + " cuốn"}
            onClick={(): void => openPanel("cart")}
          >
            <FontAwesomeIcon icon={faCartShopping} />
            <span className="cart-count" aria-hidden="true">{count}</span>
          </Button>
        </div>
      }
    >
      {logoutError && (
        <Notice tone="warning">
          Đã đăng xuất trên trình duyệt. Không thể xác nhận với máy chủ.
        </Notice>
      )}
      {categories.error && (
        <Status
          state="error"
          message="Không thể tải danh mục."
          onRetry={categories.retry}
        />
      )}
      {collections.error && (
        <Status
          state="error"
          message="Không thể tải bộ sưu tập."
          onRetry={collections.retry}
        />
      )}
      {location.pathname === ROUTES.PROFILE ? (
        <ProfilePage />
      ) : location.pathname === ROUTES.ORDERS || location.pathname.startsWith(ROUTES.ORDERS + "/") ? (
        <OrdersPage id={id} />
      ) : id === undefined ? (
        <HomePage
          categories={categories.data ?? []}
          collections={collections.data ?? []}
        />
      ) : (
        <BookDetailPage
          key={id}
          id={id}
          favoritesVersion={favoritesVersion}
          onCart={handleCart}
        />
      )}
      {toast && (
        <Toast key={toast.id} tone={"error" in toast.feedback ? "error" : "success"}
          onClose={(): void => setToast(null)}>
          {"error" in toast.feedback ? toast.feedback.error : toast.feedback.message}
        </Toast>
      )}
      {panel && user && (
        <ShoppingPanel
          panel={panel}
          onCountChange={setCartCount}
          note={note}
          onNoteChange={setNote}
          onClose={(): void => {
            if (panel === "favorites")
              setFavoritesVersion(favoritesVersion + 1);
            setPanel(null);
          }}
        />
      )}
    </StoreLayout>
  );
}
