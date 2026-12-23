
"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: "USER" | "ADMIN";
  phone: string | null;
  address: string | null;
  city: string | null;
  postalCode: string | null;
}

export interface StoreCartItem {
  productId: string;
  name: string;
  price: number;
  imageUrl: string;
  quantity: number;
  stock?: number;
  categoryName?: string;
}

interface StoreContextValue {
  user: AuthUser | null;
  isProfileComplete: boolean;
  authLoading: boolean;
  cart: StoreCartItem[];
  cartLoading: boolean;
  cartCount: number;
  toastMessage: string | null;
  showToast: (msg: string) => void;
  refreshAuth: () => Promise<AuthUser | null>;
  refreshCart: () => Promise<void>;
  addToCart: (item: StoreCartItem) => Promise<void>;
  updateCartQuantity: (productId: string, quantity: number) => Promise<void>;
  removeFromCart: (productId: string) => Promise<void>;
  syncGuestCartToServer: () => Promise<void>;
  logout: () => Promise<void>;
}

const StoreContext = createContext<StoreContextValue | null>(null);

const GUEST_CART_KEY = "clothify-cart";

function readGuestCart(): StoreCartItem[] {
  if (typeof window === "undefined") return [];

  try {
    const raw = localStorage.getItem(GUEST_CART_KEY);
    if (!raw) return [];

    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeGuestCart(items: StoreCartItem[]) {
  if (typeof window === "undefined") return;
  localStorage.setItem(GUEST_CART_KEY, JSON.stringify(items));
}

export function StoreProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const userRef = useRef<AuthUser | null>(null);

  const [isProfileComplete, setIsProfileComplete] = useState(false);
  const [authLoading, setAuthLoading] = useState(true);
  const [cart, setCart] = useState<StoreCartItem[]>([]);
  const [cartLoading, setCartLoading] = useState(true);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);

    setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 3000);
  }, []);

  const mapServerCart = (
    rows: Array<{
      productId: string;
      quantity: number;
      product: {
        name: string;
        price: string | number;
        imageUrl: string | null;
        stock: number;
        category?: { name: string };
      };
    }>
  ): StoreCartItem[] =>
    rows.map((row) => ({
      productId: row.productId,
      name: row.product.name,
      price: Number(row.product.price),
      imageUrl: row.product.imageUrl ?? "",
      quantity: row.quantity,
      stock: row.product.stock,
      categoryName: row.product.category?.name,
    }));

  // Stable callback: does not change when user state changes.
  const refreshCart = useCallback(
    async (currentUser?: AuthUser | null) => {
      setCartLoading(true);

      try {
        const activeUser =
          currentUser !== undefined ? currentUser : userRef.current;

        if (!activeUser) {
          setCart(readGuestCart());
          return;
        }

        const res = await fetch("/api/cart", {
          cache: "no-store",
        });

        if (res.ok) {
          const json = await res.json();

          if (json.success && Array.isArray(json.data)) {
            setCart(mapServerCart(json.data));
          }
        }
      } catch {
        // Keep existing cart on transient failure.
      } finally {
        setCartLoading(false);
      }
    },
    []
  );

  const syncGuestCartToServer = useCallback(async () => {
    const guestItems = readGuestCart();

    if (guestItems.length === 0) {
      await refreshCart();
      return;
    }

    try {
      const res = await fetch("/api/cart", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          syncItems: guestItems.map((item) => ({
            productId: item.productId,
            quantity: item.quantity,
          })),
        }),
      });

      if (res.ok) {
        const json = await res.json();

        localStorage.removeItem(GUEST_CART_KEY);

        if (json.success && Array.isArray(json.data)) {
          setCart(mapServerCart(json.data));
        }
      }
    } catch {
      // Ignore temporary sync failures.
    }
  }, [refreshCart]);

  const refreshAuth = useCallback(
    async (): Promise<AuthUser | null> => {
      setAuthLoading(true);

      try {
        const res = await fetch("/api/auth/me", {
          cache: "no-store",
        });

        if (!res.ok) {
          throw new Error("Failed to check authentication.");
        }

        const json = await res.json();

        const loadedUser: AuthUser | null =
          json?.data?.user ?? null;

        // Update ref immediately so refreshCart sees the latest user.
        userRef.current = loadedUser;

        setUser(loadedUser);

        setIsProfileComplete(
          Boolean(json?.data?.isProfileComplete)
        );

        if (loadedUser) {
          const guestItems = readGuestCart();

          if (guestItems.length > 0) {
            const syncRes = await fetch("/api/cart", {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
              },
              body: JSON.stringify({
                syncItems: guestItems.map((item) => ({
                  productId: item.productId,
                  quantity: item.quantity,
                })),
              }),
            });

            if (syncRes.ok) {
              const syncJson = await syncRes.json();

              localStorage.removeItem(GUEST_CART_KEY);

              if (
                syncJson.success &&
                Array.isArray(syncJson.data)
              ) {
                setCart(mapServerCart(syncJson.data));
                setCartLoading(false);
                return loadedUser;
              }
            }
          }

          await refreshCart(loadedUser);
        } else {
          setCart(readGuestCart());
          setCartLoading(false);
        }

        return loadedUser;
      } catch {
        userRef.current = null;

        setUser(null);
        setIsProfileComplete(false);
        setCart(readGuestCart());
        setCartLoading(false);

        return null;
      } finally {
        setAuthLoading(false);
      }
    },
    [refreshCart]
  );

  // Runs on initial provider mount.
  // refreshAuth is now stable and won't trigger an infinite effect loop.
  useEffect(() => {
    const timer = setTimeout(() => {
      void refreshAuth();
    }, 0);

    return () => clearTimeout(timer);
  }, [refreshAuth]);

  const addToCart = useCallback(
    async (item: StoreCartItem) => {
      if (!userRef.current) {
        const current = readGuestCart();

        const existing = current.find(
          (cartItem) => cartItem.productId === item.productId
        );

        let updated: StoreCartItem[];

        const maxStock = item.stock ?? 99;

        if (existing) {
          updated = current.map((cartItem) =>
            cartItem.productId === item.productId
              ? {
                  ...cartItem,
                  quantity: Math.min(
                    maxStock,
                    cartItem.quantity + item.quantity
                  ),
                }
              : cartItem
          );
        } else {
          updated = [
            ...current,
            {
              ...item,
              quantity: Math.min(
                maxStock,
                Math.max(1, item.quantity)
              ),
            },
          ];
        }

        writeGuestCart(updated);
        setCart(updated);
        showToast(`${item.name} added to bag`);
        return;
      }

      const res = await fetch("/api/cart", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          productId: item.productId,
          quantity: item.quantity,
          mode: "add",
        }),
      });

      const json = await res.json();

      if (res.ok && json.success) {
        setCart(mapServerCart(json.data));
        showToast(`${item.name} added to bag`);
      } else {
        showToast(json.message || "Could not add item to bag");
      }
    },
    [showToast]
  );

  const updateCartQuantity = useCallback(
    async (productId: string, quantity: number) => {
      if (!userRef.current) {
        const current = readGuestCart();

        const updated =
          quantity <= 0
            ? current.filter(
                (item) => item.productId !== productId
              )
            : current.map((item) =>
                item.productId === productId
                  ? { ...item, quantity }
                  : item
              );

        writeGuestCart(updated);
        setCart(updated);
        return;
      }

      const res = await fetch("/api/cart", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          productId,
          quantity,
        }),
      });

      const json = await res.json();

      if (res.ok && json.success) {
        setCart(mapServerCart(json.data));
      }
    },
    []
  );

  const removeFromCart = useCallback(
    async (productId: string) => {
      if (!userRef.current) {
        const updated = readGuestCart().filter(
          (item) => item.productId !== productId
        );

        writeGuestCart(updated);
        setCart(updated);
        return;
      }

      const res = await fetch(
        `/api/cart?productId=${encodeURIComponent(productId)}`,
        { method: "DELETE" }
      );

      const json = await res.json();

      if (res.ok && json.success) {
        setCart(mapServerCart(json.data));
      }
    },
    []
  );

  const logout = useCallback(async () => {
    await fetch("/api/auth/logout", {
      method: "POST",
    });

    userRef.current = null;

    setUser(null);
    setIsProfileComplete(false);
    setCart(readGuestCart());

    showToast("Signed out");
  }, [showToast]);

  const cartCount = cart.reduce(
    (sum, item) => sum + item.quantity,
    0
  );

  return (
    <StoreContext.Provider
      value={{
        user,
        isProfileComplete,
        authLoading,
        cart,
        cartLoading,
        cartCount,
        toastMessage,
        showToast,
        refreshAuth,
        refreshCart,
        addToCart,
        updateCartQuantity,
        removeFromCart,
        syncGuestCartToServer,
        logout,
      }}
    >
      {children}

      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-6 right-6 z-50 border border-[#111111] bg-[#111111] px-5 py-3 text-xs font-medium tracking-wide text-[#F4F3F0] shadow-lg"
        >
          {toastMessage}
        </div>
      )}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);

  if (!ctx) {
    throw new Error("useStore must be used within a StoreProvider");
  }

  return ctx;
}
