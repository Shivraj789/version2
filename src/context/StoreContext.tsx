"use client";

import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import {
  DeliveryAddress,
  Order,
  Product,
  PublicCustomerAccount,
} from "@/types/ecommerce";

export interface CartItem {
  productId: string;
  skuId: string;
  name: string;
  image: string;
  mrp: number;
  sellingPrice: number;
  purchasePrice: number;
  gstRate: number;
  hsnCode: string;
  quantity: number;
  selectedColor?: string;
  selectedSize?: string;
}

interface ToastMessage {
  id: string;
  text: string;
  type: "success" | "info" | "error";
}

interface StoreContextValue {
  cart: CartItem[];
  wishlist: string[];
  customer: PublicCustomerAccount | null;
  customerOrders: Order[];
  authLoading: boolean;
  cartOpen: boolean;
  setCartOpen: (open: boolean) => void;
  addToCart: (
    product: Product,
    qty?: number,
    selectedColor?: string,
    selectedSize?: string
  ) => void;
  removeFromCart: (productId: string, selectedColor?: string, selectedSize?: string) => void;
  updateQuantity: (
    productId: string,
    qty: number,
    selectedColor?: string,
    selectedSize?: string
  ) => void;
  clearCart: () => void;
  toggleWishlist: (productId: string) => void;
  loginCustomer: (account: PublicCustomerAccount, orders?: Order[]) => void;
  logoutCustomer: () => Promise<void>;
  refreshAuth: () => Promise<void>;
  saveCustomerAddress: (address: DeliveryAddress) => Promise<void>;
  removeCustomerAddress: (index: number) => Promise<void>;
  updateCustomerProfile: (patch: { name?: string; phone?: string }) => Promise<void>;
  cartCount: number;
  cartSubtotal: number;
  cartSavings: number;
  showToast: (text: string, type?: "success" | "info" | "error") => void;
}

const StoreContext = createContext<StoreContextValue | undefined>(undefined);

const CART_KEY = "sinchi_cart_v1";
const WISHLIST_KEY = "sinchi_wishlist_v1";

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [wishlist, setWishlist] = useState<string[]>([]);
  const [customer, setCustomer] = useState<PublicCustomerAccount | null>(null);
  const [customerOrders, setCustomerOrders] = useState<Order[]>([]);
  const [authLoading, setAuthLoading] = useState(true);
  const [cartOpen, setCartOpen] = useState(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [hydrated, setHydrated] = useState(false);

  const showToast = useCallback(
    (text: string, type: "success" | "info" | "error" = "success") => {
      const id = `${Date.now()}-${Math.random()}`;
      setToasts((prev) => [...prev, { id, text, type }]);
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 3400);
    },
    []
  );

  const refreshAuth = useCallback(async () => {
    try {
      const res = await fetch("/api/auth/me", { credentials: "include" });
      if (res.ok) {
        const data = await res.json();
        if (data.customer) {
          setCustomer(data.customer);
          setCustomerOrders(data.orders || []);
          if (Array.isArray(data.customer.wishlist) && data.customer.wishlist.length > 0) {
            setWishlist((prev) =>
              Array.from(new Set([...prev, ...data.customer.wishlist]))
            );
          }
        } else {
          setCustomer(null);
          setCustomerOrders([]);
        }
      }
    } catch {
      // Ignore network errors
    } finally {
      setAuthLoading(false);
    }
  }, []);

  useEffect(() => {
    let initialCart: CartItem[] = [];
    try {
      const savedCart = localStorage.getItem(CART_KEY);
      if (savedCart) {
        initialCart = JSON.parse(savedCart);
        setCart(initialCart);
      }
      const savedWish = localStorage.getItem(WISHLIST_KEY);
      if (savedWish) setWishlist(JSON.parse(savedWish));
    } catch {
      // Ignore storage errors
    }
    setHydrated(true);
    refreshAuth();

    if (initialCart.length > 0) {
      fetch("/api/products", { cache: "no-store" })
        .then((r) => (r.ok ? r.json() : null))
        .then((data: { products?: Product[] } | null) => {
          if (!data?.products?.length) return;
          const byId = new Map(data.products.map((p) => [p.id, p]));
          setCart((prev) =>
            prev.map((item) => {
              const live = byId.get(item.productId);
              if (!live) return item;
              return {
                ...item,
                name: live.name,
                image: live.images[0] || item.image,
                mrp: live.mrp,
                sellingPrice: live.sellingPrice,
                purchasePrice: live.purchasePrice,
                gstRate: live.gstRate,
                hsnCode: live.hsnCode,
              };
            })
          );
        })
        .catch(() => {});
    }
  }, [refreshAuth]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(CART_KEY, JSON.stringify(cart));
    } catch {}
  }, [cart, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(WISHLIST_KEY, JSON.stringify(wishlist));
    } catch {}
  }, [wishlist, hydrated]);

  const addToCart = (
    product: Product,
    qty = 1,
    selectedColor?: string,
    selectedSize?: string
  ) => {
    const color = selectedColor || product.colors[0] || "Standard";
    const size = selectedSize || product.sizes[0] || "Standard";

    setCart((prev) => {
      const idx = prev.findIndex(
        (i) =>
          i.productId === product.id &&
          i.selectedColor === color &&
          i.selectedSize === size
      );
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = { ...next[idx], quantity: next[idx].quantity + qty };
        return next;
      }
      return [
        ...prev,
        {
          productId: product.id,
          skuId: product.skuId,
          name: product.name,
          image: product.images[0] || "/images/products/merch-lamp.jpg",
          mrp: product.mrp,
          sellingPrice: product.sellingPrice,
          purchasePrice: product.purchasePrice,
          gstRate: product.gstRate,
          hsnCode: product.hsnCode,
          quantity: qty,
          selectedColor: color,
          selectedSize: size,
        },
      ];
    });
    showToast(`Added "${product.name.slice(0, 34)}..." to cart`);
    setCartOpen(true);
  };

  const removeFromCart = (
    productId: string,
    selectedColor?: string,
    selectedSize?: string
  ) => {
    setCart((prev) =>
      prev.filter(
        (i) =>
          !(
            i.productId === productId &&
            (selectedColor === undefined || i.selectedColor === selectedColor) &&
            (selectedSize === undefined || i.selectedSize === selectedSize)
          )
      )
    );
  };

  const updateQuantity = (
    productId: string,
    qty: number,
    selectedColor?: string,
    selectedSize?: string
  ) => {
    if (qty <= 0) {
      removeFromCart(productId, selectedColor, selectedSize);
      return;
    }
    setCart((prev) =>
      prev.map((i) =>
        i.productId === productId &&
        (selectedColor === undefined || i.selectedColor === selectedColor) &&
        (selectedSize === undefined || i.selectedSize === selectedSize)
          ? { ...i, quantity: qty }
          : i
      )
    );
  };

  const clearCart = () => setCart([]);

  const toggleWishlist = (productId: string) => {
    setWishlist((prev) => {
      const exists = prev.includes(productId);
      const next = exists
        ? prev.filter((id) => id !== productId)
        : [...prev, productId];
      showToast(exists ? "Removed from wishlist" : "Saved to wishlist", "info");

      if (customer) {
        fetch("/api/auth/me", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify({ wishlist: next }),
        }).catch(() => {});
      }
      return next;
    });
  };

  const loginCustomer = (account: PublicCustomerAccount, orders: Order[] = []) => {
    setCustomer(account);
    setCustomerOrders(orders);
    if (Array.isArray(account.wishlist) && account.wishlist.length > 0) {
      setWishlist((prev) => Array.from(new Set([...prev, ...account.wishlist])));
    }
    showToast(`Welcome, ${account.name}!`);
  };

  const logoutCustomer = async () => {
    try {
      await fetch("/api/auth/me", { method: "DELETE", credentials: "include" });
    } catch {}
    setCustomer(null);
    setCustomerOrders([]);
    showToast("Signed out successfully", "info");
  };

  const saveCustomerAddress = async (address: DeliveryAddress) => {
    if (!customer) return;
    try {
      const res = await fetch("/api/auth/me", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ addAddress: address }),
      });
      if (res.ok) {
        const data = await res.json();
        setCustomer(data.customer);
        setCustomerOrders(data.orders || []);
        showToast("Delivery address saved to your account");
      }
    } catch {
      showToast("Failed to save address", "error");
    }
  };

  const removeCustomerAddress = async (index: number) => {
    if (!customer) return;
    try {
      const res = await fetch("/api/auth/me", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ removeAddressIndex: index }),
      });
      if (res.ok) {
        const data = await res.json();
        setCustomer(data.customer);
        showToast("Address removed", "info");
      }
    } catch {
      showToast("Failed to remove address", "error");
    }
  };

  const updateCustomerProfile = async (patch: { name?: string; phone?: string }) => {
    if (!customer) return;
    try {
      const res = await fetch("/api/auth/me", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(patch),
      });
      if (res.ok) {
        const data = await res.json();
        setCustomer(data.customer);
        setCustomerOrders(data.orders || []);
        showToast("Profile updated in database");
      }
    } catch {
      showToast("Failed to update profile", "error");
    }
  };

  const cartCount = cart.reduce((acc, item) => acc + item.quantity, 0);
  const cartSubtotal = cart.reduce(
    (acc, item) => acc + item.sellingPrice * item.quantity,
    0
  );
  const cartSavings = cart.reduce(
    (acc, item) => acc + Math.max(0, item.mrp - item.sellingPrice) * item.quantity,
    0
  );

  return (
    <StoreContext.Provider
      value={{
        cart,
        wishlist,
        customer,
        customerOrders,
        authLoading,
        cartOpen,
        setCartOpen,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        toggleWishlist,
        loginCustomer,
        logoutCustomer,
        refreshAuth,
        saveCustomerAddress,
        removeCustomerAddress,
        updateCustomerProfile,
        cartCount,
        cartSubtotal,
        cartSavings,
        showToast,
      }}
    >
      {children}

      {/* Floating Toast Stack */}
      <div className="fixed bottom-5 left-1/2 -translate-x-1/2 z-[100] flex flex-col gap-2 pointer-events-none no-print">
        {toasts.map((t) => (
          <div
            key={t.id}
            className={`px-4 py-2.5 rounded-full shadow-lg text-sm font-medium text-white backdrop-blur-md transition-all ${
              t.type === "error"
                ? "bg-rose-600/95"
                : t.type === "info"
                ? "bg-slate-900/90"
                : "bg-brand-600/95"
            }`}
          >
            {t.text}
          </div>
        ))}
      </div>
    </StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) {
    throw new Error("useStore must be used within StoreProvider");
  }
  return ctx;
}
