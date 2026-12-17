import { useCallback, useEffect, useState } from 'react';
import { Language } from '../types/shop';

const LANG_STORAGE_KEY = 'framepark_lang_v1';
const LANG_CHANNEL = 'framepark_lang_sync_v1';

export function detectInitialLanguage(): Language {
  try {
    const saved = localStorage.getItem(LANG_STORAGE_KEY);
    if (saved === 'ja' || saved === 'en' || saved === 'zh') return saved;
  } catch {
    // ignore
  }
  if (typeof navigator !== 'undefined') {
    const navLang = navigator.language.toLowerCase();
    if (navLang.startsWith('zh')) return 'zh';
    if (navLang.startsWith('en')) return 'en';
  }
  return 'ja';
}

export function useLanguage() {
  const [lang, setLangState] = useState<Language>(detectInitialLanguage);

  useEffect(() => {
    document.documentElement.lang = lang === 'zh' ? 'zh-Hans' : lang;
  }, [lang]);

  useEffect(() => {
    let channel: BroadcastChannel | null = null;
    if (typeof BroadcastChannel !== 'undefined') {
      channel = new BroadcastChannel(LANG_CHANNEL);
      channel.onmessage = (e) => {
        if (e.data?.type === 'LANG_CHANGED' && (e.data.lang === 'ja' || e.data.lang === 'en' || e.data.lang === 'zh')) {
          setLangState(e.data.lang);
        }
      };
    }
    const onStorage = (e: StorageEvent) => {
      if (e.key === LANG_STORAGE_KEY && (e.newValue === 'ja' || e.newValue === 'en' || e.newValue === 'zh')) {
        setLangState(e.newValue);
      }
    };
    window.addEventListener('storage', onStorage);
    return () => {
      window.removeEventListener('storage', onStorage);
      channel?.close();
    };
  }, []);

  const setLang = useCallback((next: Language) => {
    setLangState(next);
    try {
      localStorage.setItem(LANG_STORAGE_KEY, next);
      if (typeof BroadcastChannel !== 'undefined') {
        const channel = new BroadcastChannel(LANG_CHANNEL);
        channel.postMessage({ type: 'LANG_CHANGED', lang: next });
        channel.close();
      }
    } catch {
      // ignore
    }
  }, []);

  return { lang, setLang };
}

export interface UIMessages {
  navNews: string;
  navStore: string;
  navSetDiscount: string;
  navTutorials: string;
  navContact: string;
  navDownloads: string;
  navCart: string;
  close: string;
  closeAnnouncement: string;
  showAll: string;
  taxIncluded: string;
  purchasedBadge: string;
  dlShort: string;
  allFilter: string;
  searchPlaceholder: string;
  viewDetails: string;
  newsArchiveTitle: string;
  storeCatalogTitle: string;
  purchasedDownloadsLink: string;
  // Set Discount
  selectedItemsUnit: string;
  tierCountUnit: string;
  tierCountRangeSep: string;
  tierCountOrMore: string;
  addMoreForDiscount: (remaining: number, percent: number) => string;
  discountApplied: (percent: number) => string;
  listPrice: string;
  discountLabel: string;
  totalLabel: string;
  simulatorNote: string;
  selectItemsPrompt: string;
  addSelectedSet: string;
  addedToCartFeedback: string;
  viewCartArrow: string;
  securePaymentTitle: string;
  securePaymentSubtitle: string;
  bankTransferLabel: string;
  paypalLabel: string;
  // Tutorials
  readFullGuide: string;
  allTutorialsTitle: string;
  videoLabel: string;
  blogLabel: string;
  // PDP Modal
  instantDownload: string;
  bundleExcluded: string;
  taxInclDigitalOnly: string;
  compatibilityLabel: string;
  fileFormatLabel: string;
  fileSizeLabel: string;
  includedFilesHeading: string;
  lutSliderLabel: string;
  downloadZipPurchased: string;
  generatingPackage: string;
  addedToCart: string;
  addToCartWithPrice: (price: string) => string;
  digitalDeliveryNote: string;
  // Cart Drawer
  cartTitle: string;
  orderCompleteTitle: string;
  orderConfirmedLine: (orderNumber: string) => string;
  orderIssuedMessage: (name: string, email: string) => string;
  purchasedDigitalFiles: string;
  downloadZipBtn: string;
  subtotalLabel: string;
  cartEmptyTitle: string;
  cartEmptyDesc: string;
  discountActiveInCart: (label: string) => string;
  discountRemainingInCart: (remaining: number, percent: number) => string;
  excludedFromSetDiscount: string;
  licenseDeliveryHeading: string;
  customerNameLabel: string;
  customerNamePlaceholder: string;
  customerEmailLabel: string;
  customerEmailPlaceholder: string;
  nameRequiredError: string;
  emailInvalidError: string;
  totalToPay: string;
  completePurchaseBtn: string;
  // Downloads Modal
  downloadsLibraryTitle: string;
  downloadsLibraryDesc: string;
  noPurchasedYet: string;
  noPurchasedDesc: string;
  orderNumberPrefix: string;
  downloadBtn: string;
  archivedLabel: string;
  // Editor
  editorStudioSuffix: string;
  previewNewTab: string;
  backToShop: string;
  tabGeneral: string;
  tabCommerce: string;
  tabProducts: string;
  tabNews: string;
  tabTutorials: string;
  tabDiscount: string;
  tabOrders: string;
  tabBackup: string;
  // Auth & Account
  signInBtn: string;
  signOutBtn: string;
  accountTitle: string;
  loginTab: string;
  registerTab: string;
  passwordLabel: string;
  passwordPlaceholder: string;
  loginSubmitBtn: string;
  registerSubmitBtn: string;
  demoLoginBtn: string;
  loginRequiredNotice: string;
  loginRequiredDesc: string;
  openLoginBtn: string;
  loggedInAs: string;
  authInvalidInput: string;
  authShortPassword: string;
  authEmailExists: string;
  authBadCredentials: string;
  switchAccountBtn: string;
  // Terms & Checkout Enhancements
  termsNavLink: string;
  readTermsBtn: string;
  agreeAndCloseTerms: string;
  termsRequiredError: string;
  paymentMethodHeading: string;
  paymentCardLabel: string;
  paymentApplePayLabel: string;
  paymentPaypalLabel: string;
  paymentBankLabel: string;
  couponLabel: string;
  couponPlaceholder: string;
  applyCouponBtn: string;
  couponAppliedMsg: (code: string, pct: number) => string;
  couponInvalidMsg: string;
  removeCouponBtn: string;
  downloadAllZipBtn: string;
  openLibraryBtn: string;
  buyNowBtn: string;
  inSiteInstantNote: string;
  loginToViewDownloads: string;
  // Contact Page
  contactEyebrow: string;
  contactHeading: string;
  contactSubtitle: string;
  contactSupportHoursLabel: string;
  contactSupportHoursValue: string;
  contactEmailLabel: string;
  contactPrePurchaseNote: string;
  contactBackToStore: string;
  contactFormLoading: string;
}

export const UI_TRANSLATIONS: Record<Language, UIMessages> = {
  ja: {
    navNews: 'News',
    navStore: 'Store',
    navSetDiscount: 'Set Discount',
    navTutorials: 'Tutorials',
    navContact: 'お問い合わせ',
    navDownloads: '購入履歴',
    navCart: 'Cart',
    close: '閉じる',
    closeAnnouncement: 'お知らせを閉じる',
    showAll: 'Show All',
    taxIncluded: '税込',
    purchasedBadge: '購入済み',
    dlShort: 'DL',
    allFilter: 'すべて',
    searchPlaceholder: '検索...',
    viewDetails: '詳細を見る',
    newsArchiveTitle: 'News 一覧',
    storeCatalogTitle: 'Store Catalog',
    purchasedDownloadsLink: '購入済みダウンロード',
    selectedItemsUnit: '点 選択中',
    tierCountUnit: '点',
    tierCountRangeSep: '〜',
    tierCountOrMore: '点以上',
    addMoreForDiscount: (r, p) => `あと${r}点で ${p}%OFF`,
    discountApplied: (p) => `${p}%OFF 適用中`,
    listPrice: '定価',
    discountLabel: '割引',
    totalLabel: '合計',
    simulatorNote: '※カートに入っている商品も含めた目安です。最終的な金額はカートでご確認ください。',
    selectItemsPrompt: '商品を選んでください',
    addSelectedSet: '選択したセットをカートに入れる',
    addedToCartFeedback: 'カートに追加しました',
    viewCartArrow: 'カートを見る →',
    securePaymentTitle: 'Secure Payment',
    securePaymentSubtitle: '安心・安全にお支払いいただけます。',
    bankTransferLabel: '銀行振込：国内のみ',
    paypalLabel: 'PayPal：海外のみ',
    readFullGuide: 'ガイド全文を開く',
    allTutorialsTitle: 'すべてのチュートリアル・記事',
    videoLabel: 'Video',
    blogLabel: 'Blog',
    instantDownload: '即時ダウンロード',
    bundleExcluded: 'バンドル商品（セット割対象外）',
    taxInclDigitalOnly: '税込・ダウンロード販売のみ',
    compatibilityLabel: '対応環境',
    fileFormatLabel: 'ファイル形式',
    fileSizeLabel: 'データ容量',
    includedFilesHeading: '収録ファイル一覧（ダウンロードZIP内）',
    lutSliderLabel: 'LUT比較スライダー',
    downloadZipPurchased: '購入済み — ZIPをダウンロード',
    generatingPackage: 'パッケージ生成中...',
    addedToCart: 'カートに追加済み',
    addToCartWithPrice: (price) => `カートに追加する — ${price}`,
    digitalDeliveryNote: 'デジタル商品のため発送はありません。決済後すぐにご利用いただけます。',
    cartTitle: 'カート',
    orderCompleteTitle: '購入完了・ダウンロード',
    orderConfirmedLine: (num) => `注文 #${num} 確定 — ダウンロード可能`,
    orderIssuedMessage: (name, email) =>
      `${name} 様（${email}）宛にデジタルライセンスを発行しました。以下から即時ダウンロードできます。`,
    purchasedDigitalFiles: '購入済みデジタルファイル',
    downloadZipBtn: 'ZIPをDL',
    subtotalLabel: '小計',
    cartEmptyTitle: 'カートに商品が入っていません',
    cartEmptyDesc: 'Store または SET DISCOUNT セクションから商品を追加すると、即時ダウンロード購入できます。',
    discountActiveInCart: (label) => `${label} が適用されています`,
    discountRemainingInCart: (r, p) => `対象商品あと ${r} 点の追加で ${p}%OFF が自動適用されます。`,
    excludedFromSetDiscount: 'セット割対象外',
    licenseDeliveryHeading: 'ダウンロードライセンス発行情報（配送なし）',
    customerNameLabel: 'お名前',
    customerNamePlaceholder: '山田 太郎',
    customerEmailLabel: 'メールアドレス（領収書・DLリンク控）',
    customerEmailPlaceholder: 'creator@example.com',
    nameRequiredError: 'お名前を入力してください。',
    emailInvalidError: '有効なメールアドレスを入力してください。',
    totalToPay: 'お支払い合計',
    completePurchaseBtn: '購入を確定してダウンロード',
    downloadsLibraryTitle: '購入済みダウンロードライブラリ',
    downloadsLibraryDesc: '購入したデジタルアセットはいつでも再ダウンロードできます。',
    noPurchasedYet: 'まだ購入済みのデジタル商品はありません',
    noPurchasedDesc: '商品をカートに入れて購入を完了すると、こちらからいつでもZIPをダウンロードできます。',
    orderNumberPrefix: '注文',
    downloadBtn: 'ダウンロード',
    archivedLabel: 'アーカイブ終了',
    editorStudioSuffix: 'サイト編集スタジオ',
    previewNewTab: '別タブでプレビュー',
    backToShop: 'ショップページへ戻る',
    tabGeneral: '外観・アニメーション・表示',
    tabCommerce: '購入・ログイン・規約',
    tabProducts: '商品管理',
    tabNews: 'News 編集',
    tabTutorials: 'Tutorials 編集',
    tabDiscount: 'セット割引設定',
    tabOrders: '注文・会員・DL履歴',
    tabBackup: 'バックアップ・初期化',
    signInBtn: 'ログイン',
    signOutBtn: 'ログアウト',
    accountTitle: 'メンバーログイン / アカウント登録',
    loginTab: 'ログイン',
    registerTab: '新規会員登録',
    passwordLabel: 'パスワード（6文字以上）',
    passwordPlaceholder: '••••••••',
    loginSubmitBtn: 'ログインして続行',
    registerSubmitBtn: '会員登録してログイン',
    demoLoginBtn: 'デモ会員としてワンクリックログイン',
    loginRequiredNotice: '購入にはログインが必要です',
    loginRequiredDesc: 'ご購入手続きとライセンス・ダウンロード履歴の管理のため、ログインまたは新規会員登録を行ってください。',
    openLoginBtn: 'ログイン / 新規登録へ',
    loggedInAs: 'ログイン中',
    authInvalidInput: 'お名前と有効なメールアドレスを入力してください。',
    authShortPassword: 'パスワードは6文字以上で入力してください。',
    authEmailExists: 'このメールアドレスはすでに登録されています。',
    authBadCredentials: 'メールアドレスまたはパスワードが正しくありません。',
    switchAccountBtn: 'ログアウト',
    termsNavLink: '利用規約',
    readTermsBtn: '利用規約を読む',
    agreeAndCloseTerms: '利用規約に同意して閉じる',
    termsRequiredError: '購入前に利用規約への同意チェックが必要です。',
    paymentMethodHeading: 'お支払い方法（サイト内決済）',
    paymentCardLabel: 'クレジットカード',
    paymentApplePayLabel: 'Apple Pay',
    paymentPaypalLabel: 'PayPal',
    paymentBankLabel: '銀行振込',
    couponLabel: 'クーポンコード（任意）',
    couponPlaceholder: '例: VISUAL10',
    applyCouponBtn: '適用',
    couponAppliedMsg: (code, pct) => `クーポン ${code}（${pct}%OFF）適用中`,
    couponInvalidMsg: '無効または期限切れのクーポンコードです。',
    removeCouponBtn: '解除',
    downloadAllZipBtn: 'すべてまとめてZIPダウンロード',
    openLibraryBtn: 'マイライブラリを開く',
    buyNowBtn: '今すぐ購入する',
    inSiteInstantNote: 'サイト内決済完了後、外部移動なしで即座にZIPをダウンロードできます。',
    loginToViewDownloads: '購入済みファイルの閲覧・再ダウンロードにはログインしてください。',
    contactEyebrow: 'CONTACT & SUPPORT',
    contactHeading: 'お問い合わせ',
    contactSubtitle: 'プラグインの対応環境、LUTの適用方法、法人・複数シートでの導入、ダウンロードに関するご質問はこちらからお送りください。',
    contactSupportHoursLabel: 'サポート受付時間',
    contactSupportHoursValue: '平日 10:00 – 18:00（土日祝除く・通常1〜2営業日以内に返信）',
    contactEmailLabel: 'サポートメール',
    contactPrePurchaseNote: 'ご購入後のダウンロード不具合の場合は、注文番号（例: VP-1001）をお書き添えください。',
    contactBackToStore: 'ストアトップへ戻る',
    contactFormLoading: 'お問い合わせフォームを読み込んでいます...',
  },
  en: {
    navNews: 'News',
    navStore: 'Store',
    navSetDiscount: 'Set Discount',
    navTutorials: 'Tutorials',
    navContact: 'Contact',
    navDownloads: 'Downloads',
    navCart: 'Cart',
    close: 'Close',
    closeAnnouncement: 'Dismiss announcement',
    showAll: 'Show All',
    taxIncluded: 'Tax incl.',
    purchasedBadge: 'Owned',
    dlShort: 'DL',
    allFilter: 'All',
    searchPlaceholder: 'Search...',
    viewDetails: 'View Details',
    newsArchiveTitle: 'All News',
    storeCatalogTitle: 'Store Catalog',
    purchasedDownloadsLink: 'Purchased Downloads',
    selectedItemsUnit: 'selected',
    tierCountUnit: ' items',
    tierCountRangeSep: '–',
    tierCountOrMore: '+ items',
    addMoreForDiscount: (r, p) => `Add ${r} more for ${p}% OFF`,
    discountApplied: (p) => `${p}% OFF Applied`,
    listPrice: 'Subtotal',
    discountLabel: 'Discount',
    totalLabel: 'Total',
    simulatorNote: '*Estimate including items in your cart. Final discount is calculated at checkout.',
    selectItemsPrompt: 'Select items above',
    addSelectedSet: 'Add Selected Set to Cart',
    addedToCartFeedback: 'Added to Cart',
    viewCartArrow: 'View Cart →',
    securePaymentTitle: 'Secure Payment',
    securePaymentSubtitle: 'Safe, encrypted digital checkout.',
    bankTransferLabel: 'Bank Transfer: Japan Only',
    paypalLabel: 'PayPal: International',
    readFullGuide: 'Read Full Guide',
    allTutorialsTitle: 'All Tutorials & Guides',
    videoLabel: 'Video',
    blogLabel: 'Blog',
    instantDownload: 'Instant Download',
    bundleExcluded: 'Bundle (Excluded from Set Discount)',
    taxInclDigitalOnly: 'Tax incl. · Digital Download Only',
    compatibilityLabel: 'Compatibility',
    fileFormatLabel: 'File Format',
    fileSizeLabel: 'File Size',
    includedFilesHeading: 'Included Files (Inside ZIP)',
    lutSliderLabel: 'LUT Comparison Slider',
    downloadZipPurchased: 'Owned — Download ZIP',
    generatingPackage: 'Generating ZIP...',
    addedToCart: 'Added to Cart',
    addToCartWithPrice: (price) => `Add to Cart — ${price}`,
    digitalDeliveryNote: 'Digital download only. No physical shipping; available immediately after checkout.',
    cartTitle: 'Cart',
    orderCompleteTitle: 'Order Complete & Downloads',
    orderConfirmedLine: (num) => `Order #${num} Confirmed — Ready to Download`,
    orderIssuedMessage: (name, email) =>
      `Digital license issued for ${name} (${email}). Download your assets directly below.`,
    purchasedDigitalFiles: 'Purchased Digital Files',
    downloadZipBtn: 'Download ZIP',
    subtotalLabel: 'Subtotal',
    cartEmptyTitle: 'Your cart is empty',
    cartEmptyDesc: 'Add plugins or LUT packs from the Store or Set Discount section for instant download.',
    discountActiveInCart: (label) => `${label} is applied`,
    discountRemainingInCart: (r, p) => `Add ${r} more eligible item(s) to unlock ${p}% OFF.`,
    excludedFromSetDiscount: 'Excluded from set discount',
    licenseDeliveryHeading: 'License Delivery Details (Digital Only)',
    customerNameLabel: 'Full Name',
    customerNamePlaceholder: 'Alex Morgan',
    customerEmailLabel: 'Email Address (Receipt & License)',
    customerEmailPlaceholder: 'creator@example.com',
    nameRequiredError: 'Please enter your name.',
    emailInvalidError: 'Please enter a valid email address.',
    totalToPay: 'Total',
    completePurchaseBtn: 'Complete Purchase & Download',
    downloadsLibraryTitle: 'Purchased Downloads Library',
    downloadsLibraryDesc: 'Re-download your purchased digital assets anytime.',
    noPurchasedYet: 'No purchased digital items yet',
    noPurchasedDesc: 'Complete an order from the cart to unlock instant ZIP downloads here.',
    orderNumberPrefix: 'Order',
    downloadBtn: 'Download',
    archivedLabel: 'Archived',
    editorStudioSuffix: 'Site Editor Studio',
    previewNewTab: 'Preview in New Tab',
    backToShop: 'Back to Storefront',
    tabGeneral: 'Design, Motion & Layout',
    tabCommerce: 'Checkout, Login & Terms',
    tabProducts: 'Products',
    tabNews: 'News',
    tabTutorials: 'Tutorials',
    tabDiscount: 'Set Discount',
    tabOrders: 'Orders & Members',
    tabBackup: 'Backup & Reset',
    signInBtn: 'Sign In',
    signOutBtn: 'Sign Out',
    accountTitle: 'Member Sign In / Create Account',
    loginTab: 'Sign In',
    registerTab: 'Create Account',
    passwordLabel: 'Password (min. 6 characters)',
    passwordPlaceholder: '••••••••',
    loginSubmitBtn: 'Sign In & Continue',
    registerSubmitBtn: 'Create Account & Sign In',
    demoLoginBtn: 'One-Click Demo Member Sign In',
    loginRequiredNotice: 'Sign in required before purchase',
    loginRequiredDesc: 'Please sign in or create an account to complete digital checkout and bind downloads to your library.',
    openLoginBtn: 'Sign In / Register',
    loggedInAs: 'Signed in as',
    authInvalidInput: 'Please enter your name and a valid email address.',
    authShortPassword: 'Password must be at least 6 characters.',
    authEmailExists: 'An account with this email already exists.',
    authBadCredentials: 'Incorrect email or password.',
    switchAccountBtn: 'Sign Out',
    termsNavLink: 'Terms of Service',
    readTermsBtn: 'Read Terms',
    agreeAndCloseTerms: 'Agree & Close',
    termsRequiredError: 'Please check the Terms of Service box before completing purchase.',
    paymentMethodHeading: 'Payment Method (In-Site Checkout)',
    paymentCardLabel: 'Credit Card',
    paymentApplePayLabel: 'Apple Pay',
    paymentPaypalLabel: 'PayPal',
    paymentBankLabel: 'Bank Transfer',
    couponLabel: 'Promo Code (Optional)',
    couponPlaceholder: 'e.g. VISUAL10',
    applyCouponBtn: 'Apply',
    couponAppliedMsg: (code, pct) => `Promo ${code} (${pct}% OFF) applied`,
    couponInvalidMsg: 'Invalid or inactive promo code.',
    removeCouponBtn: 'Remove',
    downloadAllZipBtn: 'Download All ZIPs',
    openLibraryBtn: 'Open Downloads Library',
    buyNowBtn: 'Buy Now',
    inSiteInstantNote: 'Complete payment and download your ZIP packages directly inside this site.',
    loginToViewDownloads: 'Please sign in to access and re-download your purchased files.',
    contactEyebrow: 'CONTACT & SUPPORT',
    contactHeading: 'Contact Us',
    contactSubtitle: 'Questions about plugin compatibility, LUT workflows, team licensing, or your digital downloads? Send us a message using the form.',
    contactSupportHoursLabel: 'Support Hours',
    contactSupportHoursValue: 'Mon–Fri 10:00 – 18:00 JST (Replies typically within 1–2 business days)',
    contactEmailLabel: 'Support Email',
    contactPrePurchaseNote: 'For download assistance after purchase, please include your order number (e.g. VP-1001).',
    contactBackToStore: 'Back to Store',
    contactFormLoading: 'Loading contact form...',
  },
  zh: {
    navNews: 'News',
    navStore: 'Store',
    navSetDiscount: 'Set Discount',
    navTutorials: 'Tutorials',
    navContact: '联系我们',
    navDownloads: '已购下载',
    navCart: 'Cart',
    close: '关闭',
    closeAnnouncement: '关闭公告',
    showAll: 'Show All',
    taxIncluded: '含税',
    purchasedBadge: '已购买',
    dlShort: '下载',
    allFilter: '全部',
    searchPlaceholder: '搜索...',
    viewDetails: '查看详情',
    newsArchiveTitle: 'News 全部公告',
    storeCatalogTitle: 'Store Catalog',
    purchasedDownloadsLink: '已购数字资源',
    selectedItemsUnit: '件 已选择',
    tierCountUnit: '件',
    tierCountRangeSep: '–',
    tierCountOrMore: '件以上',
    addMoreForDiscount: (r, p) => `再选 ${r} 件享 ${p}% OFF`,
    discountApplied: (p) => `已享 ${p}% OFF 折扣`,
    listPrice: '原价',
    discountLabel: '折扣',
    totalLabel: '合计',
    simulatorNote: '※此为包含购物车商品的预估价格，最终金额请在购物车中确认。',
    selectItemsPrompt: '请选择商品',
    addSelectedSet: '将所选套装加入购物车',
    addedToCartFeedback: '已加入购物车',
    viewCartArrow: '查看购物车 →',
    securePaymentTitle: 'Secure Payment',
    securePaymentSubtitle: '安全加密的在线支付体验。',
    bankTransferLabel: '银行转账：仅限日本国内',
    paypalLabel: 'PayPal：仅限海外',
    readFullGuide: '阅读完整指南',
    allTutorialsTitle: '全部教程与文章',
    videoLabel: 'Video',
    blogLabel: 'Blog',
    instantDownload: '即时下载',
    bundleExcluded: '组合套装（不参与套装折扣）',
    taxInclDigitalOnly: '含税 · 仅限数字下载',
    compatibilityLabel: '兼容软件',
    fileFormatLabel: '文件格式',
    fileSizeLabel: '文件大小',
    includedFilesHeading: '包含文件列表（ZIP 压缩包内）',
    lutSliderLabel: 'LUT 效果对比滑块',
    downloadZipPurchased: '已购买 — 下载 ZIP',
    generatingPackage: '正在打包...',
    addedToCart: '已加入购物车',
    addToCartWithPrice: (price) => `加入购物车 — ${price}`,
    digitalDeliveryNote: '本商品为数字下载版本，无需物流配送，付款后即可立即下载。',
    cartTitle: '购物车',
    orderCompleteTitle: '购买完成与下载',
    orderConfirmedLine: (num) => `订单 #${num} 已确认 — 可立即下载`,
    orderIssuedMessage: (name, email) =>
      `已为 ${name}（${email}）签发数字授权许可，您可在下方立即下载文件。`,
    purchasedDigitalFiles: '已购数字文件',
    downloadZipBtn: '下载 ZIP',
    subtotalLabel: '小计',
    cartEmptyTitle: '购物车为空',
    cartEmptyDesc: '从 Store 或套装折扣区添加插件或 LUT 后，即可立即购买并下载。',
    discountActiveInCart: (label) => `已自动应用 ${label}`,
    discountRemainingInCart: (r, p) => `再添加 ${r} 件符合条件的商品即可享受 ${p}% OFF。`,
    excludedFromSetDiscount: '不参与套装折扣',
    licenseDeliveryHeading: '数字授权信息（无需物流）',
    customerNameLabel: '姓名',
    customerNamePlaceholder: '陈 默',
    customerEmailLabel: '电子邮箱（接收收据与授权信息）',
    customerEmailPlaceholder: 'creator@example.com',
    nameRequiredError: '请输入姓名。',
    emailInvalidError: '请输入有效的电子邮箱地址。',
    totalToPay: '应付总额',
    completePurchaseBtn: '确认购买并立即下载',
    downloadsLibraryTitle: '已购数字资产库',
    downloadsLibraryDesc: '您随时可以在此重新下载已购买的数字素材。',
    noPurchasedYet: '暂无已购买的数字商品',
    noPurchasedDesc: '在购物车完成订单后，即可随时在此下载对应的 ZIP 文件包。',
    orderNumberPrefix: '订单',
    downloadBtn: '下载',
    archivedLabel: '已下架',
    editorStudioSuffix: '站点编辑工作室',
    previewNewTab: '新标签页预览',
    backToShop: '返回商店页面',
    tabGeneral: '外观・动效与布局设置',
    tabCommerce: '购买・登录与条款',
    tabProducts: '商品管理',
    tabNews: 'News 编辑',
    tabTutorials: 'Tutorials 编辑',
    tabDiscount: '套装折扣设置',
    tabOrders: '订单・会员与记录',
    tabBackup: '备份与重置',
    signInBtn: '登录',
    signOutBtn: '退出登录',
    accountTitle: '会员登录 / 注册账号',
    loginTab: '登录',
    registerTab: '注册新会员',
    passwordLabel: '密码（至少 6 位）',
    passwordPlaceholder: '••••••••',
    loginSubmitBtn: '登录并继续',
    registerSubmitBtn: '注册并登录',
    demoLoginBtn: '一键体验演示会员登录',
    loginRequiredNotice: '购买前需要登录会员账号',
    loginRequiredDesc: '为了保存您的数字授权与随时重新下载，请先登录或快速注册账号后再进行购买。',
    openLoginBtn: '前往登录 / 注册',
    loggedInAs: '当前登录',
    authInvalidInput: '请输入姓名和有效的电子邮箱地址。',
    authShortPassword: '密码长度至少需要 6 个字符。',
    authEmailExists: '该邮箱已被注册，请直接登录。',
    authBadCredentials: '邮箱或密码不正确。',
    switchAccountBtn: '退出',
    termsNavLink: '使用条款',
    readTermsBtn: '阅读使用条款',
    agreeAndCloseTerms: '同意条款并关闭',
    termsRequiredError: '购买前请先勾选同意《使用条款》。',
    paymentMethodHeading: '支付方式（站内直接结算）',
    paymentCardLabel: '信用卡',
    paymentApplePayLabel: 'Apple Pay',
    paymentPaypalLabel: 'PayPal',
    paymentBankLabel: '银行转账',
    couponLabel: '优惠码（可选）',
    couponPlaceholder: '例如: VISUAL10',
    applyCouponBtn: '应用',
    couponAppliedMsg: (code, pct) => `已应用优惠码 ${code}（${pct}% OFF）`,
    couponInvalidMsg: '优惠码无效或已停用。',
    removeCouponBtn: '移除',
    downloadAllZipBtn: '一键下载全部 ZIP',
    openLibraryBtn: '打开已购资源库',
    buyNowBtn: '立即购买',
    inSiteInstantNote: '全程无需跳转外部页面，站内完成支付即可立即下载 ZIP 压缩包。',
    loginToViewDownloads: '请登录您的会员账号以查看并重新下载已购资源。',
    contactEyebrow: 'CONTACT & SUPPORT',
    contactHeading: '联系我们',
    contactSubtitle: '如对插件兼容环境、LUT 使用方法、团队授权或数字文件下载有任何疑问，欢迎通过右侧表单与我们联系。',
    contactSupportHoursLabel: '客服支持时间',
    contactSupportHoursValue: '工作日 10:00 – 18:00 JST（通常 1–2 个工作日内回复）',
    contactEmailLabel: '支持邮箱',
    contactPrePurchaseNote: '若涉及已购订单的下载问题，请在留言中附上您的订单号（例如 VP-1001）。',
    contactBackToStore: '返回商店首页',
    contactFormLoading: '正在加载联系表单...',
  },
};
