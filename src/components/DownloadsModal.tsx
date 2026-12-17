import { useState } from 'react';
import { Download, FileArchive, Lock, X } from 'lucide-react';
import { localizeProduct } from '../i18n/contentTranslations';
import { UI_TRANSLATIONS } from '../i18n/translations';
import { AccentColorKey, DigitalOrder, DigitalProduct, Language, MemberUser } from '../types/shop';
import { ACCENT_TOKENS, formatJPY } from '../utils/theme';

interface DownloadsModalProps {
  isOpen: boolean;
  lang: Language;
  orders: DigitalOrder[];
  products: DigitalProduct[];
  accentColor: AccentColorKey;
  currentUser: MemberUser | null;
  requireLogin: boolean;
  onOpenLogin: () => void;
  onClose: () => void;
  onDownloadProduct: (product: DigitalProduct, orderNumber?: string) => Promise<void>;
}

export function DownloadsModal({
  isOpen,
  lang,
  orders,
  products,
  accentColor,
  currentUser,
  requireLogin,
  onOpenLogin,
  onClose,
  onDownloadProduct,
}: DownloadsModalProps) {
  const [downloadingKey, setDownloadingKey] = useState<string | null>(null);

  if (!isOpen) return null;

  const t = UI_TRANSLATIONS[lang];
  const accent = ACCENT_TOKENS[accentColor] ?? ACCENT_TOKENS.cobalt;
  const dateLocale = lang === 'en' ? 'en-US' : lang === 'zh' ? 'zh-CN' : 'ja-JP';

  const visibleOrders = currentUser
    ? orders.filter(
        (o) =>
          o.userId === currentUser.id ||
          o.customerEmail.toLowerCase() === currentUser.email.toLowerCase()
      )
    : orders;

  const handleDownload = async (orderNumber: string, productId: string) => {
    const product = products.find((p) => p.id === productId);
    if (!product) return;
    const key = `${orderNumber}:${productId}`;
    setDownloadingKey(key);
    try {
      await onDownloadProduct(product, orderNumber);
    } finally {
      setDownloadingKey(null);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label={t.downloadsLibraryTitle}
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl max-h-[85vh] flex flex-col bg-white dark:bg-[#141418] text-zinc-900 dark:text-zinc-100 rounded-xl border border-zinc-200 dark:border-zinc-800 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-4 border-b border-zinc-200 dark:border-zinc-800 flex items-center justify-between">
          <div>
            <h2 className="font-display text-lg font-bold">{t.downloadsLibraryTitle}</h2>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              {t.downloadsLibraryDesc}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.close}
            className="p-2 rounded-lg text-zinc-500 hover:text-zinc-900 dark:hover:text-white transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          {requireLogin && !currentUser ? (
            <div className="py-14 text-center space-y-4">
              <div className="w-12 h-12 rounded-full bg-zinc-100 dark:bg-zinc-900 flex items-center justify-center mx-auto">
                <Lock className="w-5 h-5 text-zinc-500" />
              </div>
              <div>
                <p className="text-sm font-semibold text-zinc-800 dark:text-zinc-200">
                  {t.loginRequiredNotice}
                </p>
                <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400 max-w-sm mx-auto">
                  {t.loginToViewDownloads}
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenLogin();
                }}
                className="px-5 py-2.5 rounded-full text-xs font-semibold bg-[#111113] dark:bg-white text-white dark:text-zinc-950 hover:opacity-90 cursor-pointer"
              >
                {t.openLoginBtn}
              </button>
            </div>
          ) : visibleOrders.length === 0 ? (
            <div className="py-16 text-center">
              <FileArchive className="w-10 h-10 mx-auto text-zinc-300 dark:text-zinc-700 mb-3" strokeWidth={1.5} />
              <p className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
                {t.noPurchasedYet}
              </p>
              <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
                {t.noPurchasedDesc}
              </p>
            </div>
          ) : (
            <div className="space-y-6">
              {visibleOrders.map((order) => (
                <div
                  key={order.id}
                  className="rounded-lg border border-zinc-200 dark:border-zinc-800 overflow-hidden"
                >
                  <div className="px-4 py-3 bg-zinc-50 dark:bg-zinc-900/70 border-b border-zinc-200 dark:border-zinc-800 flex flex-wrap items-center justify-between gap-2 text-xs">
                    <div className="flex items-center gap-2 text-zinc-600 dark:text-zinc-300">
                      <span className="font-mono-nums font-semibold">
                        {t.orderNumberPrefix} #{order.orderNumber}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono-nums">
                        {new Date(order.createdAt).toLocaleDateString(dateLocale)}
                      </span>
                    </div>
                    <span className="font-mono-nums font-semibold text-zinc-900 dark:text-zinc-100">
                      {t.totalLabel} {formatJPY(order.total)}
                    </span>
                  </div>
                  <div className="divide-y divide-zinc-200 dark:divide-zinc-800">
                    {order.items.map((item) => {
                      const foundProd = products.find((p) => p.id === item.productId);
                      const displayTitle = foundProd
                        ? localizeProduct(foundProd, lang).title
                        : item.title;
                      const key = `${order.orderNumber}:${item.productId}`;
                      return (
                        <div
                          key={item.productId}
                          className="px-4 py-3.5 flex items-center justify-between gap-4"
                        >
                          <div className="min-w-0">
                            <p className="text-sm font-semibold truncate">{displayTitle}</p>
                            <p className="text-xs font-mono-nums text-zinc-500 dark:text-zinc-400">
                              {item.categoryLabel} · {item.fileFormat} · {item.fileSize}
                            </p>
                          </div>
                          {foundProd ? (
                            <button
                              type="button"
                              onClick={() => handleDownload(order.orderNumber, item.productId)}
                              disabled={downloadingKey === key}
                              className={`px-3 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer ${accent.solidBtn}`}
                            >
                              <Download className="w-3.5 h-3.5" />
                              <span>
                                {downloadingKey === key ? t.generatingPackage : t.downloadBtn}
                              </span>
                            </button>
                          ) : (
                            <span className="text-xs text-zinc-400">{t.archivedLabel}</span>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
