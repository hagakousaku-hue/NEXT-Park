import { useCallback, useEffect, useState } from 'react';
import { DEFAULT_STORE_STATE } from '../data/defaultStore';
import {
  DigitalOrder,
  DigitalProduct,
  Language,
  NewsItem,
  SetDiscountConfig,
  SiteSettings,
  StoreState,
  TutorialItem,
} from '../types/shop';

const STORAGE_KEY = 'framepark_store_v2';
const CART_STORAGE_KEY = 'framepark_cart_v2';
const CHANNEL_NAME = 'framepark_store_sync_v2';

function mergeSettings(partial?: Partial<SiteSettings>): SiteSettings {
  const base = DEFAULT_STORE_STATE.settings;
  return {
    ...base,
    ...(partial ?? {}),
    mouseAnimations: { ...base.mouseAnimations, ...(partial?.mouseAnimations ?? {}) },
    sectionVisibility: { ...base.sectionVisibility, ...(partial?.sectionVisibility ?? {}) },
    paymentMethods: { ...base.paymentMethods, ...(partial?.paymentMethods ?? {}) },
    terms: {
      ...base.terms,
      ...(partial?.terms ?? {}),
      translations: {
        ...(base.terms.translations ?? {}),
        ...(partial?.terms?.translations ?? {}),
      },
    },
  };
}

function loadInitialStore(): StoreState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_STORE_STATE;
    const parsed = JSON.parse(raw) as Partial<StoreState>;
    return {
      settings: mergeSettings(parsed.settings),
      products: Array.isArray(parsed.products) ? parsed.products : DEFAULT_STORE_STATE.products,
      news: Array.isArray(parsed.news) ? parsed.news : DEFAULT_STORE_STATE.news,
      tutorials: Array.isArray(parsed.tutorials)
        ? parsed.tutorials
        : DEFAULT_STORE_STATE.tutorials,
      setDiscount: { ...DEFAULT_STORE_STATE.setDiscount, ...(parsed.setDiscount ?? {}) },
      coupons: Array.isArray(parsed.coupons) ? parsed.coupons : DEFAULT_STORE_STATE.coupons,
      orders: Array.isArray(parsed.orders) ? parsed.orders : [],
    };
  } catch {
    return DEFAULT_STORE_STATE;
  }
}

function loadInitialCart(): string[] {
  try {
    const raw = localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((id) => typeof id === 'string') : [];
  } catch {
    return [];
  }
}

export interface CartTotals {
  items: DigitalProduct[];
  eligibleCount: number;
  subtotal: number;
  discountPercent: number;
  discountAmount: number;
  discountLabel: string;
  total: number;
  nextTierRemaining: number;
  nextTierPercent: number;
}

export function calculateCartTotals(
  cartIds: string[],
  products: DigitalProduct[],
  setDiscount: SetDiscountConfig,
  lang: Language = 'ja'
): CartTotals {
  const items = cartIds
    .map((id) => products.find((p) => p.id === id && p.published))
    .filter((p): p is DigitalProduct => Boolean(p));

  const subtotal = items.reduce((sum, item) => sum + item.price, 0);
  const eligibleItems = items.filter((item) => !item.excludeFromSetDiscount);
  const eligibleSubtotal = eligibleItems.reduce((sum, item) => sum + item.price, 0);
  const count = eligibleItems.length;

  let discountPercent = 0;
  let discountLabel = '';
  let nextTierRemaining = 0;
  let nextTierPercent = 0;

  const formatDiscountLabel = (tierText: string, percent: number) => {
    if (lang === 'en') return `Set Discount (${tierText} ${percent}% OFF)`;
    if (lang === 'zh') return `套装折扣 (${tierText} ${percent}% OFF)`;
    return `セット割引 (${tierText} ${percent}%OFF)`;
  };

  if (setDiscount.enabled) {
    if (count >= setDiscount.tier3Threshold) {
      discountPercent = setDiscount.tier3DiscountPercent;
      const tierText =
        lang === 'en'
          ? `${setDiscount.tier3Threshold}+ items`
          : lang === 'zh'
          ? `${setDiscount.tier3Threshold}件以上`
          : `${setDiscount.tier3Threshold}点以上`;
      discountLabel = formatDiscountLabel(tierText, discountPercent);
    } else if (count >= setDiscount.tier2Threshold) {
      discountPercent = setDiscount.tier2DiscountPercent;
      const tierText =
        lang === 'en'
          ? `${setDiscount.tier2Threshold}–${setDiscount.tier3Threshold - 1} items`
          : lang === 'zh'
          ? `${setDiscount.tier2Threshold}–${setDiscount.tier3Threshold - 1}件`
          : `${setDiscount.tier2Threshold}〜${setDiscount.tier3Threshold - 1}点`;
      discountLabel = formatDiscountLabel(tierText, discountPercent);
      nextTierRemaining = setDiscount.tier3Threshold - count;
      nextTierPercent = setDiscount.tier3DiscountPercent;
    } else if (count >= setDiscount.tier1Threshold) {
      discountPercent = setDiscount.tier1DiscountPercent;
      const tierText =
        lang === 'en'
          ? `${setDiscount.tier1Threshold} items`
          : lang === 'zh'
          ? `${setDiscount.tier1Threshold}件`
          : `${setDiscount.tier1Threshold}点`;
      discountLabel = formatDiscountLabel(tierText, discountPercent);
      nextTierRemaining = setDiscount.tier2Threshold - count;
      nextTierPercent = setDiscount.tier2DiscountPercent;
    } else {
      nextTierRemaining = setDiscount.tier1Threshold - count;
      nextTierPercent = setDiscount.tier1DiscountPercent;
    }
  }

  const discountAmount = Math.round((eligibleSubtotal * discountPercent) / 100);
  const total = Math.max(0, subtotal - discountAmount);

  return {
    items,
    eligibleCount: count,
    subtotal,
    discountPercent,
    discountAmount,
    discountLabel,
    total,
    nextTierRemaining,
    nextTierPercent,
  };
}

export function useShopStore(lang: Language = 'ja') {
  const [store, setStore] = useState<StoreState>(loadInitialStore);
  const [cartIds, setCartIds] = useState<string[]>(loadInitialCart);

  useEffect(() => {
    const root = document.documentElement;
    if (store.settings.themeMode === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [store.settings.themeMode]);

  useEffect(() => {
    let channel: BroadcastChannel | null = null;
    if (typeof BroadcastChannel !== 'undefined') {
      channel = new BroadcastChannel(CHANNEL_NAME);
      channel.onmessage = (event) => {
        if (event.data?.type === 'STORE_UPDATED' && event.data.payload) {
          setStore(event.data.payload as StoreState);
        }
      };
    }

    const handleStorage = (e: StorageEvent) => {
      if (e.key === STORAGE_KEY && e.newValue) {
        try {
          setStore(JSON.parse(e.newValue) as StoreState);
        } catch {
          // ignore
        }
      }
      if (e.key === CART_STORAGE_KEY && e.newValue) {
        try {
          setCartIds(JSON.parse(e.newValue) as string[]);
        } catch {
          // ignore
        }
      }
    };

    window.addEventListener('storage', handleStorage);
    return () => {
      window.removeEventListener('storage', handleStorage);
      channel?.close();
    };
  }, []);

  const persistStore = useCallback((updater: (prev: StoreState) => StoreState) => {
    setStore((prev) => {
      const next = updater(prev);
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
        if (typeof BroadcastChannel !== 'undefined') {
          const channel = new BroadcastChannel(CHANNEL_NAME);
          channel.postMessage({ type: 'STORE_UPDATED', payload: next });
          channel.close();
        }
      } catch (err) {
        console.error('Failed to persist store', err);
      }
      return next;
    });
  }, []);

  const persistCart = useCallback((updater: (prev: string[]) => string[]) => {
    setCartIds((prev) => {
      const next = updater(prev);
      try {
        localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  }, []);

  const updateSettings = useCallback(
    (patch: Partial<SiteSettings>) => {
      persistStore((prev) => ({
        ...prev,
        settings: { ...prev.settings, ...patch },
      }));
    },
    [persistStore]
  );

  const updateSetDiscount = useCallback(
    (patch: Partial<SetDiscountConfig>) => {
      persistStore((prev) => ({
        ...prev,
        setDiscount: { ...prev.setDiscount, ...patch },
      }));
    },
    [persistStore]
  );

  const addProduct = useCallback(
    (product: DigitalProduct) => {
      persistStore((prev) => ({
        ...prev,
        products: [product, ...prev.products],
      }));
    },
    [persistStore]
  );

  const updateProduct = useCallback(
    (id: string, patch: Partial<DigitalProduct>) => {
      persistStore((prev) => ({
        ...prev,
        products: prev.products.map((p) => (p.id === id ? { ...p, ...patch } : p)),
      }));
    },
    [persistStore]
  );

  const deleteProduct = useCallback(
    (id: string) => {
      persistStore((prev) => ({
        ...prev,
        products: prev.products.filter((p) => p.id !== id),
      }));
      persistCart((prev) => prev.filter((itemId) => itemId !== id));
    },
    [persistStore, persistCart]
  );

  const moveProduct = useCallback(
    (id: string, direction: 'up' | 'down') => {
      persistStore((prev) => {
        const idx = prev.products.findIndex((p) => p.id === id);
        if (idx === -1) return prev;
        const targetIdx = direction === 'up' ? idx - 1 : idx + 1;
        if (targetIdx < 0 || targetIdx >= prev.products.length) return prev;
        const copy = [...prev.products];
        const [item] = copy.splice(idx, 1);
        copy.splice(targetIdx, 0, item);
        return { ...prev, products: copy };
      });
    },
    [persistStore]
  );

  const addNews = useCallback(
    (item: NewsItem) => {
      persistStore((prev) => ({
        ...prev,
        news: [
          item,
          ...(item.featured ? prev.news.map((n) => ({ ...n, featured: false })) : prev.news),
        ],
      }));
    },
    [persistStore]
  );

  const updateNews = useCallback(
    (id: string, patch: Partial<NewsItem>) => {
      persistStore((prev) => ({
        ...prev,
        news: prev.news.map((n) => {
          if (n.id === id) return { ...n, ...patch };
          return patch.featured ? { ...n, featured: false } : n;
        }),
      }));
    },
    [persistStore]
  );

  const deleteNews = useCallback(
    (id: string) => {
      persistStore((prev) => ({
        ...prev,
        news: prev.news.filter((n) => n.id !== id),
      }));
    },
    [persistStore]
  );

  const addTutorial = useCallback(
    (item: TutorialItem) => {
      persistStore((prev) => ({
        ...prev,
        tutorials: [item, ...prev.tutorials],
      }));
    },
    [persistStore]
  );

  const updateTutorial = useCallback(
    (id: string, patch: Partial<TutorialItem>) => {
      persistStore((prev) => ({
        ...prev,
        tutorials: prev.tutorials.map((t) => (t.id === id ? { ...t, ...patch } : t)),
      }));
    },
    [persistStore]
  );

  const deleteTutorial = useCallback(
    (id: string) => {
      persistStore((prev) => ({
        ...prev,
        tutorials: prev.tutorials.filter((t) => t.id !== id),
      }));
    },
    [persistStore]
  );

  const addToCart = useCallback(
    (productId: string) => {
      persistCart((prev) => (prev.includes(productId) ? prev : [...prev, productId]));
    },
    [persistCart]
  );

  const addManyToCart = useCallback(
    (productIds: string[]) => {
      persistCart((prev) => {
        const merged = [...prev];
        for (const id of productIds) {
          if (!merged.includes(id)) merged.push(id);
        }
        return merged;
      });
    },
    [persistCart]
  );

  const removeFromCart = useCallback(
    (productId: string) => {
      persistCart((prev) => prev.filter((id) => id !== productId));
    },
    [persistCart]
  );

  const updateCoupons = useCallback(
    (coupons: StoreState['coupons']) => {
      persistStore((prev) => ({
        ...prev,
        coupons,
      }));
    },
    [persistStore]
  );

  const completeDigitalCheckout = useCallback(
    (params: {
      customerName: string;
      customerEmail: string;
      userId?: string;
      paymentMethod?: 'card' | 'applepay' | 'paypal' | 'bank';
      couponCode?: string;
      termsAccepted?: boolean;
    }): DigitalOrder => {
      const totals = calculateCartTotals(cartIds, store.products, store.setDiscount, lang);
      const cleanCoupon = params.couponCode?.trim().toUpperCase();
      const matchedCoupon = cleanCoupon
        ? store.coupons.find((c) => c.active && c.code.toUpperCase() === cleanCoupon)
        : undefined;
      const couponDiscountAmount = matchedCoupon
        ? Math.round((totals.total * matchedCoupon.discountPercent) / 100)
        : 0;
      const finalTotal = Math.max(0, totals.total - couponDiscountAmount);

      const prefix = store.settings.orderPrefix || 'VP-';
      const orderNum = `${prefix}${Math.floor(100000 + Math.random() * 900000)}`;
      const newOrder: DigitalOrder = {
        id: `ord-${Date.now()}`,
        orderNumber: orderNum,
        userId: params.userId,
        customerName: params.customerName.trim(),
        customerEmail: params.customerEmail.trim(),
        paymentMethod: params.paymentMethod ?? 'card',
        couponCode: matchedCoupon?.code,
        couponDiscountAmount,
        termsAcceptedAt: params.termsAccepted ? new Date().toISOString() : undefined,
        items: totals.items.map((item) => ({
          productId: item.id,
          title: item.title,
          categoryLabel: item.categoryLabel,
          price: item.price,
          fileFormat: item.fileFormat,
          fileSize: item.fileSize,
        })),
        subtotal: totals.subtotal,
        discountAmount: totals.discountAmount,
        discountLabel: totals.discountLabel,
        total: finalTotal,
        createdAt: new Date().toISOString(),
      };

      persistStore((prev) => ({
        ...prev,
        orders: [newOrder, ...prev.orders],
      }));
      persistCart(() => []);
      return newOrder;
    },
    [cartIds, store.products, store.setDiscount, store.coupons, store.settings.orderPrefix, lang, persistStore, persistCart]
  );

  const resetToDefault = useCallback(() => {
    persistStore(() => DEFAULT_STORE_STATE);
    persistCart(() => []);
  }, [persistStore, persistCart]);

  const importStoreState = useCallback(
    (nextState: StoreState) => {
      persistStore(() => ({
        settings: mergeSettings(nextState.settings),
        products: Array.isArray(nextState.products) ? nextState.products : DEFAULT_STORE_STATE.products,
        news: Array.isArray(nextState.news) ? nextState.news : DEFAULT_STORE_STATE.news,
        tutorials: Array.isArray(nextState.tutorials)
          ? nextState.tutorials
          : DEFAULT_STORE_STATE.tutorials,
        setDiscount: { ...DEFAULT_STORE_STATE.setDiscount, ...nextState.setDiscount },
        coupons: Array.isArray(nextState.coupons) ? nextState.coupons : DEFAULT_STORE_STATE.coupons,
        orders: Array.isArray(nextState.orders) ? nextState.orders : [],
      }));
    },
    [persistStore]
  );

  const cartTotals = calculateCartTotals(cartIds, store.products, store.setDiscount, lang);
  const purchasedProductIds = new Set(
    store.orders.flatMap((o) => o.items.map((item) => item.productId))
  );

  return {
    store,
    cartIds,
    cartTotals,
    purchasedProductIds,
    updateSettings,
    updateSetDiscount,
    updateCoupons,
    addProduct,
    updateProduct,
    deleteProduct,
    moveProduct,
    addNews,
    updateNews,
    deleteNews,
    addTutorial,
    updateTutorial,
    deleteTutorial,
    addToCart,
    addManyToCart,
    removeFromCart,
    completeDigitalCheckout,
    resetToDefault,
    importStoreState,
  };
}
