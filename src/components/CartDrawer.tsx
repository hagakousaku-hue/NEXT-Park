import { useEffect, useState } from 'react';
import {
  CheckCircle2,
  CreditCard,
  Download,
  FileArchive,
  Landmark,
  Lock,
  ShoppingBag,
  Smartphone,
  Tag,
  Trash2,
  UserCheck,
  X,
} from 'lucide-react';
import { localizeProduct, localizeTerms } from '../i18n/contentTranslations';
import { UI_TRANSLATIONS } from '../i18n/translations';
import { CartTotals } from '../store/useShopStore';
import {
  CouponCode,
  DigitalOrder,
  DigitalProduct,
  Language,
  MemberUser,
  PaymentMethodType,
  SetDiscountConfig,
  SiteSettings,
} from '../types/shop';
import { downloadOrderBundleZip } from '../utils/downloadPackage';
import { ACCENT_TOKENS, formatJPY } from '../utils/theme';
import { SoftwareBox3D } from './SoftwareBox3D';

interface CartDrawerProps {
  isOpen: boolean;
  settings: SiteSettings;
  lang: Language;
  currentUser: MemberUser | null;
  cartTotals: CartTotals;
  setDiscount: SetDiscountConfig;
  coupons: CouponCode[];
  allProducts: DigitalProduct[];
  termsAcceptedExternal?: boolean;
  onTermsAcceptedChange?: (accepted: boolean) => void;
  onClose: () => void;
  onOpenLogin: () => void;
  onOpenTerms: () => void;
  onOpenDownloads: () => void;
  onLogout: () => void;
  onRemoveItem: (productId: string) => void;
  onCheckout: (params: {
    customerName: string;
    customerEmail: string;
    userId?: string;
    paymentMethod?: PaymentMethodType;
    couponCode?: string;
    termsAccepted?: boolean;
  }) => DigitalOrder;
  onDownloadProduct: (product: DigitalProduct, orderNumber?: string) => Promise<void>;
}

export function CartDrawer({
  isOpen,
  settings,
  lang,
  currentUser,
  cartTotals,
  setDiscount,
  coupons,
  allProducts,
  termsAcceptedExternal,
  onTermsAcceptedChange,
  onClose,
  onOpenLogin,
  onOpenTerms,
  onOpenDownloads,
  onLogout,
  onRemoveItem,
  onCheckout,
  onDownloadProduct,
}: CartDrawerProps) {
  const [customerName, setCustomerName] = useState(currentUser?.name || '');
  const [customerEmail, setCustomerEmail] = useState(currentUser?.email || '');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethodType>('card');
  const [couponInput, setCouponInput] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState<CouponCode | null>(null);
  const [couponError, setCouponError] = useState('');
  const [termsAcceptedInternal, setTermsAcceptedInternal] = useState(false);
  const [formError, setFormError] = useState('');
  const [completedOrder, setCompletedOrder] = useState<DigitalOrder | null>(null);
  const [downloadingId, setDownloadingId] = useState<string | null>(null);
  const [downloadingAll, setDownloadingAll] = useState(false);

  const termsAccepted =
    termsAcceptedExternal !== undefined ? termsAcceptedExternal : termsAcceptedInternal;
  const setTermsAccepted = (val: boolean) => {
    setTermsAcceptedInternal(val);
    onTermsAcceptedChange?.(val);
  };

  useEffect(() => {
    if (currentUser) {
      setCustomerName(currentUser.name);
      setCustomerEmail(currentUser.email);
    }
  }, [currentUser]);

  // Keep payment method aligned with enabled methods in Editor
  useEffect(() => {
    const pm = settings.paymentMethods;
    if (paymentMethod === 'card' && !pm.card) {
      if (pm.applePay) setPaymentMethod('applepay');
      else if (pm.paypal) setPaymentMethod('paypal');
      else if (pm.bankTransfer) setPaymentMethod('bank');
    } else if (paymentMethod === 'applepay' && !pm.applePay) {
      setPaymentMethod(pm.card ? 'card' : pm.paypal ? 'paypal' : 'bank');
    } else if (paymentMethod === 'paypal' && !pm.paypal) {
      setPaymentMethod(pm.card ? 'card' : pm.applePay ? 'applepay' : 'bank');
    } else if (paymentMethod === 'bank' && !pm.bankTransfer) {
      setPaymentMethod(pm.card ? 'card' : pm.applePay ? 'applepay' : 'paypal');
    }
  }, [settings.paymentMethods, paymentMethod]);

  if (!isOpen) return null;

  const t = UI_TRANSLATIONS[lang];
  const accent = ACCENT_TOKENS[settings.accentColor] ?? ACCENT_TOKENS.crimson;
  const localizedTerms = localizeTerms(settings.terms, lang);
  const mustLogin = settings.requireLoginForCheckout && !currentUser;

  const couponDiscountAmount = appliedCoupon
    ? Math.round((cartTotals.total * appliedCoupon.discountPercent) / 100)
    : 0;
  const finalPayableTotal = Math.max(0, cartTotals.total - couponDiscountAmount);

  const handleClose = () => {
    setCompletedOrder(null);
    setFormError('');
    setCouponError('');
    onClose();
  };

  const handleApplyCoupon = () => {
    const code = couponInput.trim().toUpperCase();
    if (!code) return;
    const found = coupons.find((c) => c.active && c.code.toUpperCase() === code);
    if (!found) {
      setCouponError(t.couponInvalidMsg);
      setAppliedCoupon(null);
      return;
    }
    setCouponError('');
    setAppliedCoupon(found);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (mustLogin) {
      setFormError(t.loginRequiredNotice);
      return;
    }
    const finalName = (currentUser?.name || customerName).trim();
    const finalEmail = (currentUser?.email || customerEmail).trim();
    if (!finalName) {
      setFormError(t.nameRequiredError);
      return;
    }
    if (!finalEmail || !finalEmail.includes('@')) {
      setFormError(t.emailInvalidError);
      return;
    }
    if (settings.terms.required && !termsAccepted) {
      setFormError(t.termsRequiredError);
      return;
    }

    setFormError('');
    const order = onCheckout({
      customerName: finalName,
      customerEmail: finalEmail,
      userId: currentUser?.id,
      paymentMethod,
      couponCode: appliedCoupon?.code,
      termsAccepted,
    });
    setCompletedOrder(order);
    setAppliedCoupon(null);
    setCouponInput('');
    setTermsAccepted(false);
  };

  const handleDownloadItem = async (productId: string, orderNumber: string) => {
    const prod = allProducts.find((p) => p.id === productId);
    if (!prod) return;
    setDownloadingId(productId);
    try {
      await onDownloadProduct(prod, orderNumber);
    } finally {
      setDownloadingId(null);
    }
  };

  const handleDownloadAll = async (order: DigitalOrder) => {
    const orderedProducts = order.items
      .map((item) => allProducts.find((p) => p.id === item.productId))
      .filter((p): p is DigitalProduct => Boolean(p));
    if (orderedProducts.length === 0) return;
    setDownloadingAll(true);
    try {
      await downloadOrderBundleZip(
        orderedProducts,
        settings.brandName,
        order.orderNumber,
        settings.downloadLicenseNote
      );
    } finally {
      setDownloadingAll(false);
    }
  };

  const getDisplayTitle = (productId: string, fallback: string) => {
    const found = allProducts.find((p) => p.id === productId);
    return found ? localizeProduct(found, lang).title : fallback;
  };

  const availableMethods: { id: PaymentMethodType; label: string; icon: React.ReactNode }[] = [];
  if (settings.paymentMethods.card) {
    availableMethods.push({
      id: 'card',
      label: t.paymentCardLabel,
      icon: <CreditCard className="w-3.5 h-3.5" />,
    });
  }
  if (settings.paymentMethods.applePay) {
    availableMethods.push({
      id: 'applepay',
      label: t.paymentApplePayLabel,
      icon: <Smartphone className="w-3.5 h-3.5" />,
    });
  }
  if (settings.paymentMethods.paypal) {
    availableMethods.push({
      id: 'paypal',
      label: t.paymentPaypalLabel,
      icon: <span className="font-display font-bold italic text-xs">P</span>,
    });
  }
  if (settings.paymentMethods.bankTransfer) {
    availableMethods.push({
      id: 'bank',
      label: t.paymentBankLabel,
      icon: <Landmark className="w-3.5 h-3.5" />,
    });
  }

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/70 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label={t.cartTitle}
      onClick={handleClose}
    >
      <div
        className="w-full max-w-md h-full bg-white dark:bg-[#141418] text-zinc-900 dark:text-zinc-100 border-l border-zinc-200 dark:border-zinc-800 flex flex-col shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-4 border-b border-zinc-200 dark:border-zinc-800 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="w-4 h-4 text-zinc-500" />
            <h2 className="font-display text-base font-bold">
              {completedOrder ? t.orderCompleteTitle : `${t.cartTitle} (${cartTotals.items.length})`}
            </h2>
          </div>
          <button
            type="button"
            onClick={handleClose}
            aria-label={t.close}
            className="p-2 rounded-full text-zinc-500 hover:text-zinc-900 dark:hover:text-white transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          {completedOrder ? (
            <div className="space-y-6">
              <div className="p-4 rounded-xl bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800">
                <div className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400 text-sm font-semibold">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>{t.orderConfirmedLine(completedOrder.orderNumber)}</span>
                </div>
                <p className="mt-2 text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
                  {t.orderIssuedMessage(completedOrder.customerName, completedOrder.customerEmail)}
                </p>
              </div>

              {completedOrder.items.length > 1 && (
                <button
                  type="button"
                  onClick={() => handleDownloadAll(completedOrder)}
                  disabled={downloadingAll}
                  className={`w-full py-3 px-4 rounded-full text-xs font-semibold inline-flex items-center justify-center gap-2 cursor-pointer ${accent.solidBtn}`}
                >
                  <FileArchive className="w-4 h-4" />
                  <span>{downloadingAll ? t.generatingPackage : t.downloadAllZipBtn}</span>
                </button>
              )}

              <div className="space-y-3">
                <h3 className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">
                  {t.purchasedDigitalFiles}
                </h3>
                {completedOrder.items.map((item) => (
                  <div
                    key={item.productId}
                    className="p-4 rounded-xl border border-zinc-200 dark:border-zinc-800 flex items-center justify-between gap-4"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-semibold truncate">
                        {getDisplayTitle(item.productId, item.title)}
                      </p>
                      <p className="text-xs font-mono-nums text-zinc-500 dark:text-zinc-400 mt-0.5">
                        {item.fileFormat} · {item.fileSize}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDownloadItem(item.productId, completedOrder.orderNumber)}
                      disabled={downloadingId === item.productId}
                      className="px-3.5 py-2 rounded-full text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 bg-[#111113] dark:bg-white text-white dark:text-zinc-950 cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>
                        {downloadingId === item.productId ? t.generatingPackage : t.downloadZipBtn}
                      </span>
                    </button>
                  </div>
                ))}
              </div>

              <div className="pt-4 border-t border-zinc-200 dark:border-zinc-800 space-y-1.5 text-xs">
                <div className="flex justify-between text-zinc-500 dark:text-zinc-400">
                  <span>{t.subtotalLabel}</span>
                  <span className="font-mono-nums">{formatJPY(completedOrder.subtotal)}</span>
                </div>
                {completedOrder.discountAmount > 0 && (
                  <div className="flex justify-between text-rose-500">
                    <span>{completedOrder.discountLabel}</span>
                    <span className="font-mono-nums">-{formatJPY(completedOrder.discountAmount)}</span>
                  </div>
                )}
                {(completedOrder.couponDiscountAmount ?? 0) > 0 && (
                  <div className="flex justify-between text-emerald-600 dark:text-emerald-400">
                    <span>{completedOrder.couponCode}</span>
                    <span className="font-mono-nums">
                      -{formatJPY(completedOrder.couponDiscountAmount ?? 0)}
                    </span>
                  </div>
                )}
                <div className="flex justify-between text-sm font-bold pt-2 border-t border-zinc-200 dark:border-zinc-800">
                  <span>{t.totalLabel}</span>
                  <span className="font-mono-nums">
                    {formatJPY(completedOrder.total)} {t.taxIncluded}
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  handleClose();
                  onOpenDownloads();
                }}
                className="w-full py-2.5 px-4 rounded-full text-xs font-semibold border border-zinc-300 dark:border-zinc-700 hover:bg-zinc-100 dark:hover:bg-zinc-800 cursor-pointer"
              >
                {t.openLibraryBtn}
              </button>
            </div>
          ) : cartTotals.items.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-16">
              <ShoppingBag className="w-10 h-10 text-zinc-300 dark:text-zinc-700 mb-3" strokeWidth={1.5} />
              <p className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
                {t.cartEmptyTitle}
              </p>
              <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400 max-w-xs">
                {t.cartEmptyDesc}
              </p>
            </div>
          ) : (
            <div className="space-y-6">
              {setDiscount.enabled && (
                <div className="p-3.5 rounded-xl bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-xs">
                  {cartTotals.discountPercent > 0 ? (
                    <p className="font-semibold text-emerald-600 dark:text-emerald-400">
                      {t.discountActiveInCart(cartTotals.discountLabel)}
                      {cartTotals.nextTierRemaining > 0 &&
                        ` (${t.addMoreForDiscount(cartTotals.nextTierRemaining, cartTotals.nextTierPercent)})`}
                    </p>
                  ) : (
                    <p className="text-zinc-600 dark:text-zinc-300">
                      {t.discountRemainingInCart(
                        cartTotals.nextTierRemaining,
                        cartTotals.nextTierPercent
                      )}
                    </p>
                  )}
                </div>
              )}

              <ul className="divide-y divide-zinc-200 dark:divide-zinc-800">
                {cartTotals.items.map((rawItem) => {
                  const item = localizeProduct(rawItem, lang);
                  return (
                    <li key={item.id} className="py-4 flex items-center gap-4">
                      <div className="w-16 h-16 rounded-lg bg-zinc-100 dark:bg-zinc-900 flex items-center justify-center shrink-0 overflow-hidden p-1">
                        <SoftwareBox3D
                          title={item.title}
                          imageUrl={item.imageUrl}
                          use3DBox={item.use3DBox}
                          boxStyle={item.boxStyle}
                          compact
                        />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
                          {item.categoryLabel}
                          {item.excludeFromSetDiscount ? ` · ${t.excludedFromSetDiscount}` : ''}
                        </p>
                        <p className="text-sm font-semibold truncate">{item.title}</p>
                        <p className="text-xs font-mono-nums text-zinc-700 dark:text-zinc-300 mt-0.5">
                          {formatJPY(item.price)} {t.taxIncluded}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => onRemoveItem(item.id)}
                        aria-label={`Remove ${item.title}`}
                        className="p-2 text-zinc-400 hover:text-rose-500 transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </li>
                  );
                })}
              </ul>

              {/* Coupon Box */}
              {coupons.some((c) => c.active) && (
                <div className="pt-3 border-t border-zinc-200 dark:border-zinc-800 space-y-2">
                  <label className="block text-xs font-medium text-zinc-600 dark:text-zinc-400">
                    {t.couponLabel}
                  </label>
                  {appliedCoupon ? (
                    <div className="flex items-center justify-between px-3 py-2 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-xs text-emerald-700 dark:text-emerald-300">
                      <span className="inline-flex items-center gap-1.5 font-semibold">
                        <Tag className="w-3.5 h-3.5" />
                        {t.couponAppliedMsg(appliedCoupon.code, appliedCoupon.discountPercent)}
                      </span>
                      <button
                        type="button"
                        onClick={() => setAppliedCoupon(null)}
                        className="underline font-medium cursor-pointer"
                      >
                        {t.removeCouponBtn}
                      </button>
                    </div>
                  ) : (
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={couponInput}
                        onChange={(e) => setCouponInput(e.target.value)}
                        placeholder={t.couponPlaceholder}
                        className="flex-1 px-3 py-1.5 text-xs font-mono-nums uppercase rounded-lg bg-zinc-50 dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700"
                      />
                      <button
                        type="button"
                        onClick={handleApplyCoupon}
                        className="px-3.5 py-1.5 rounded-lg text-xs font-semibold border border-zinc-300 dark:border-zinc-700 hover:bg-zinc-100 dark:hover:bg-zinc-800 cursor-pointer"
                      >
                        {t.applyCouponBtn}
                      </button>
                    </div>
                  )}
                  {couponError && <p className="text-[11px] text-rose-500">{couponError}</p>}
                </div>
              )}

              {/* Mandatory Login Gate vs Checkout Form */}
              {mustLogin ? (
                <div className="p-5 rounded-xl bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 space-y-3.5">
                  <div className="flex items-start gap-3">
                    <div className="w-9 h-9 rounded-full bg-zinc-900 dark:bg-white text-white dark:text-zinc-950 flex items-center justify-center shrink-0">
                      <Lock className="w-4 h-4" />
                    </div>
                    <div>
                      <h3 className="text-sm font-bold">{t.loginRequiredNotice}</h3>
                      <p className="mt-1 text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
                        {t.loginRequiredDesc}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={onOpenLogin}
                    className={`w-full py-2.5 px-4 rounded-full text-xs font-semibold cursor-pointer ${accent.solidBtn}`}
                  >
                    {t.openLoginBtn}
                  </button>
                </div>
              ) : (
                <form
                  onSubmit={handleSubmit}
                  className="pt-4 border-t border-zinc-200 dark:border-zinc-800 space-y-4"
                >
                  {currentUser ? (
                    <div className="p-3 rounded-xl bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 flex items-center justify-between gap-3">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <UserCheck className="w-4 h-4 text-emerald-500 shrink-0" />
                        <div className="min-w-0">
                          <p className="text-xs font-bold truncate">{currentUser.name}</p>
                          <p className="text-[11px] text-zinc-500 truncate">{currentUser.email}</p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={onLogout}
                        className="text-[11px] text-zinc-500 hover:text-zinc-900 dark:hover:text-white underline shrink-0 cursor-pointer"
                      >
                        {t.switchAccountBtn}
                      </button>
                    </div>
                  ) : (
                    <div>
                      <h3 className="text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-3">
                        {t.licenseDeliveryHeading}
                      </h3>
                      <div className="space-y-3">
                        <div>
                          <label
                            htmlFor="checkout-name"
                            className="block text-xs text-zinc-500 dark:text-zinc-400 mb-1"
                          >
                            {t.customerNameLabel}
                          </label>
                          <input
                            id="checkout-name"
                            type="text"
                            value={customerName}
                            onChange={(e) => setCustomerName(e.target.value)}
                            placeholder={t.customerNamePlaceholder}
                            className="w-full px-3 py-2 text-sm rounded-lg bg-zinc-50 dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700 focus:outline-none focus:ring-2 focus:ring-zinc-900 dark:focus:ring-white"
                          />
                        </div>
                        <div>
                          <label
                            htmlFor="checkout-email"
                            className="block text-xs text-zinc-500 dark:text-zinc-400 mb-1"
                          >
                            {t.customerEmailLabel}
                          </label>
                          <input
                            id="checkout-email"
                            type="email"
                            value={customerEmail}
                            onChange={(e) => setCustomerEmail(e.target.value)}
                            placeholder={t.customerEmailPlaceholder}
                            className="w-full px-3 py-2 text-sm rounded-lg bg-zinc-50 dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700 focus:outline-none focus:ring-2 focus:ring-zinc-900 dark:focus:ring-white"
                          />
                        </div>
                      </div>
                    </div>
                  )}

                  {/* In-Site Payment Method Selection */}
                  {availableMethods.length > 0 && (
                    <div>
                      <p className="text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-2">
                        {t.paymentMethodHeading}
                      </p>
                      <div className="grid grid-cols-2 gap-2">
                        {availableMethods.map((m) => (
                          <button
                            key={m.id}
                            type="button"
                            onClick={() => setPaymentMethod(m.id)}
                            className={`px-3 py-2 rounded-lg text-xs font-medium flex items-center gap-2 border transition-colors cursor-pointer ${
                              paymentMethod === m.id
                                ? 'border-zinc-900 dark:border-white bg-zinc-900/5 dark:bg-white/10 font-semibold'
                                : 'border-zinc-200 dark:border-zinc-800 text-zinc-600 dark:text-zinc-400 hover:border-zinc-400'
                            }`}
                          >
                            {m.icon}
                            <span className="truncate">{m.label}</span>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Totals Summary */}
                  <div className="pt-3 border-t border-zinc-200 dark:border-zinc-800 space-y-1.5 text-sm">
                    <div className="flex justify-between text-zinc-500 dark:text-zinc-400">
                      <span>{t.subtotalLabel}</span>
                      <span className="font-mono-nums">{formatJPY(cartTotals.subtotal)}</span>
                    </div>
                    {cartTotals.discountAmount > 0 && (
                      <div className="flex justify-between text-rose-500 text-xs font-medium">
                        <span>{cartTotals.discountLabel}</span>
                        <span className="font-mono-nums">
                          -{formatJPY(cartTotals.discountAmount)}
                        </span>
                      </div>
                    )}
                    {couponDiscountAmount > 0 && appliedCoupon && (
                      <div className="flex justify-between text-emerald-600 dark:text-emerald-400 text-xs font-medium">
                        <span>{appliedCoupon.code}</span>
                        <span className="font-mono-nums">-{formatJPY(couponDiscountAmount)}</span>
                      </div>
                    )}
                    <div className="flex justify-between text-base font-bold pt-2 border-t border-zinc-200 dark:border-zinc-800">
                      <span>{t.totalToPay}</span>
                      <span className="font-mono-nums">
                        {formatJPY(finalPayableTotal)} {t.taxIncluded}
                      </span>
                    </div>
                  </div>

                  {/* Mandatory Terms of Service Checkbox */}
                  {settings.terms.required && (
                    <div className="p-3 rounded-xl bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 space-y-1.5">
                      <label className="flex items-start gap-2.5 text-xs leading-relaxed cursor-pointer">
                        <input
                          type="checkbox"
                          checked={termsAccepted}
                          onChange={(e) => {
                            setTermsAccepted(e.target.checked);
                            if (e.target.checked && formError === t.termsRequiredError) {
                              setFormError('');
                            }
                          }}
                          className="mt-0.5 rounded accent-rose-600 cursor-pointer shrink-0"
                        />
                        <span className="text-zinc-700 dark:text-zinc-300 font-medium">
                          {lang === 'ja' ? settings.terms.checkboxLabel : localizedTerms.checkboxLabel}
                        </span>
                      </label>
                      <button
                        type="button"
                        onClick={onOpenTerms}
                        className="ml-6 text-[11px] font-semibold text-zinc-600 dark:text-zinc-400 underline hover:text-zinc-950 dark:hover:text-white cursor-pointer"
                      >
                        {t.readTermsBtn}
                      </button>
                    </div>
                  )}

                  {formError && (
                    <p className="text-xs text-rose-500 font-medium" role="alert">
                      {formError}
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={settings.terms.required && !termsAccepted}
                    className={`w-full py-3 px-4 rounded-full text-sm font-semibold transition-opacity ${
                      settings.terms.required && !termsAccepted
                        ? 'bg-zinc-300 dark:bg-zinc-800 text-zinc-500 dark:text-zinc-500 cursor-not-allowed'
                        : 'bg-[#111113] dark:bg-white text-white dark:text-zinc-950 hover:opacity-90 cursor-pointer'
                    }`}
                  >
                    {t.completePurchaseBtn}
                  </button>
                </form>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
