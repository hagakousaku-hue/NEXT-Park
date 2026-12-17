import { useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  BookOpen,
  Copy,
  Download,
  ExternalLink,
  Eye,
  EyeOff,
  Globe,
  Layers,
  MousePointer,
  Newspaper,
  Package,
  Percent,
  Plus,
  Receipt,
  RotateCcw,
  Search,
  Settings,
  ShieldCheck,
  Store,
  Tag,
  Trash2,
  Upload,
} from 'lucide-react';
import { ProductEditorForm } from '../components/ProductEditorForm';
import { SoftwareBox3D } from '../components/SoftwareBox3D';
import { BOX_COLOR_PRESETS } from '../data/defaultStore';
import { UI_TRANSLATIONS } from '../i18n/translations';
import {
  AccentColorKey,
  AnimationIntensity,
  CardRadiusStyle,
  CouponCode,
  DigitalProduct,
  Language,
  MemberUser,
  NewsItem,
  SetDiscountConfig,
  SiteSettings,
  StoreState,
  TutorialItem,
} from '../types/shop';
import { ACCENT_TOKENS, formatJPY } from '../utils/theme';

interface SiteEditorPageProps {
  store: StoreState;
  members: MemberUser[];
  lang: Language;
  onChangeLang: (lang: Language) => void;
  onUpdateSettings: (patch: Partial<SiteSettings>) => void;
  onUpdateSetDiscount: (patch: Partial<SetDiscountConfig>) => void;
  onUpdateCoupons: (coupons: CouponCode[]) => void;
  onAddProduct: (product: DigitalProduct) => void;
  onUpdateProduct: (id: string, patch: Partial<DigitalProduct>) => void;
  onDeleteProduct: (id: string) => void;
  onMoveProduct: (id: string, direction: 'up' | 'down') => void;
  onAddNews: (item: NewsItem) => void;
  onUpdateNews: (id: string, patch: Partial<NewsItem>) => void;
  onDeleteNews: (id: string) => void;
  onAddTutorial: (item: TutorialItem) => void;
  onUpdateTutorial: (id: string, patch: Partial<TutorialItem>) => void;
  onDeleteTutorial: (id: string) => void;
  onResetStore: () => void;
  onImportStore: (state: StoreState) => void;
  onNavigateStorefront: () => void;
}

type EditorTab =
  | 'general'
  | 'commerce'
  | 'products'
  | 'news'
  | 'tutorials'
  | 'discount'
  | 'orders'
  | 'backup';

export function SiteEditorPage({
  store,
  members,
  lang,
  onChangeLang,
  onUpdateSettings,
  onUpdateSetDiscount,
  onUpdateCoupons,
  onAddProduct,
  onUpdateProduct,
  onDeleteProduct,
  onMoveProduct,
  onAddNews,
  onUpdateNews,
  onDeleteNews,
  onAddTutorial,
  onUpdateTutorial,
  onDeleteTutorial,
  onResetStore,
  onImportStore,
  onNavigateStorefront,
}: SiteEditorPageProps) {
  const t = UI_TRANSLATIONS[lang];
  const [activeTab, setActiveTab] = useState<EditorTab>('general');
  const [editingProduct, setEditingProduct] = useState<DigitalProduct | null>(null);
  const [isCreatingNew, setIsCreatingNew] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const [statusMessage, setStatusMessage] = useState('');

  const [productSearch, setProductSearch] = useState('');
  const [productFilter, setProductFilter] = useState<'all' | 'plugin' | 'color' | 'font' | 'sound'>('all');

  const [generalTransLang, setGeneralTransLang] = useState<'none' | 'en' | 'zh'>('none');
  const [termsTransLang, setTermsTransLang] = useState<'none' | 'en' | 'zh'>('none');
  const [discountTransLang, setDiscountTransLang] = useState<'none' | 'en' | 'zh'>('none');
  const [newsTransTarget, setNewsTransTarget] = useState<Record<string, 'none' | 'en' | 'zh'>>({});
  const [tutTransTarget, setTutTransTarget] = useState<Record<string, 'none' | 'en' | 'zh'>>({});

  // New coupon draft
  const [newCouponCode, setNewCouponCode] = useState('');
  const [newCouponPct, setNewCouponPct] = useState(10);
  const [newCouponDesc, setNewCouponDesc] = useState('');

  const copy = {
    ja: {
      generalDesc: '外観・アクセントカラー・マウスアニメーション・セクション表示・見出しを細かく設定できます。',
      appearanceMode: '外観・カラー・角丸スタイル',
      lightMode: 'ライトギャラリー（標準）',
      darkMode: 'ダークスタジオ',
      accentColorLabel: 'アクセントカラー',
      cardRadiusLabel: 'カード角丸スタイル',
      radiusRounded: '標準（角丸）',
      radiusSharp: 'シャープ',
      radiusSoft: 'ソフト（丸め）',
      mouseAnimHeading: 'マウス連動アニメーション設定',
      mouseAnimEnable: 'マウスカーソル連動アニメーションを有効にする',
      mouseAnimIntensity: '動きの強さ',
      intensitySubtle: '控えめ',
      intensityStandard: '標準',
      intensityDynamic: 'ダイナミック',
      animCardTilt: '商品カードの3Dチルト＆光沢反射',
      animSpotlight: 'ダークセクションのカーソル・スポットライト',
      animParallax: 'Newsカードの3Dボックス視差追従',
      animMagnetic: '主要ボタンのマグネット追従',
      sectionVisibilityHeading: 'セクション表示制御',
      visNews: 'News セクションを表示',
      visPlugins: 'Plugins 行を表示',
      visColors: 'Colors 行を表示',
      visDiscount: 'SET DISCOUNT セクションを表示',
      visTutorials: 'Tutorials セクションを表示',
      toastLight: 'ライトギャラリー（標準）に変更しました',
      toastDark: 'ダークスタジオに変更しました',
      brandHeadings: 'ブランド・セクション見出し・フッター',
      shopName: 'ショップ名',
      scriptTagline: 'Store スクリプト見出し（斜体）',
      newsHeading: 'News セクション見出し',
      storeHeading: 'Store セクション見出し',
      pluginsHeading: 'Plugins 行見出し',
      colorsHeading: 'Colors 行見出し',
      tutorialsHeading: 'Tutorials 見出し',
      tutorialsSubtext: 'Tutorials サブテキスト',
      showAnnouncement: '上部お知らせバナーを表示する',
      footerDesc: 'フッター説明文',
      supportEmail: 'サポート連絡先メール',
      copyright: '著作権表記',
      multilingualCopy: '多言語テキスト上書き（English / 中文）',
      // Commerce / Auth / Terms tab
      commerceTitle: '購入・ログイン・利用規約設定',
      commerceDesc: '購入時のログイン必須化、利用規約チェックボックス、決済手段、クーポンコードを設定します。',
      authRulesHeading: 'ログイン・会員ルール',
      reqLoginLabel: '購入・ダウンロード履歴の閲覧時に会員ログインを必須にする',
      allowRegLabel: '新規会員登録を受け付ける',
      allowDemoLabel: 'ワンクリックのデモ会員ログインボタンを表示する',
      paymentDeliveryHeading: '決済方法・配信設定',
      payCard: 'クレジットカード',
      payApple: 'Apple Pay',
      payPaypal: 'PayPal',
      payBank: '銀行振込',
      orderPrefixLabel: '注文番号プレフィックス',
      licenseNoteLabel: 'ZIP同梱ライセンス証明書メッセージ',
      couponsHeading: 'クーポンコード管理',
      couponCodePlh: '例: CREATOR15',
      couponPctLabel: '割引率(%)',
      couponDescPlh: '説明（例: 期間限定15%OFF）',
      addCouponBtn: 'クーポン追加',
      couponActive: '有効',
      couponInactive: '停止中',
      termsHeading: '利用規約（購入前チェック必須設定）',
      termsReqLabel: '購入前に利用規約への同意チェックを必須にする',
      termsTitleLabel: '利用規約モーダルタイトル',
      termsCheckboxLabel: 'チェックボックス表示文言',
      termsContentLabel: '利用規約本文',
      // Products
      productsTitle: '商品管理',
      productsDesc: 'Plugins / Colors 商品の追加・複製・編集・3Dパッケージ色・公開切り替えができます。',
      addProduct: '新規商品を追加',
      duplicate: '複製',
      published: '公開中',
      hidden: '非公開',
      edit: '編集',
      confirm: '確定',
      revert: '戻す',
      newsTitle: 'News 編集',
      newsDesc: 'トップ上部のFEATUREDカードとお知らせ一覧を編集します。',
      addNews: 'お知らせを追加',
      featuredToggle: 'トップのFEATUREDカードに表示',
      delete: '削除',
      tutorialsTitle: 'Tutorials 編集',
      tutorialsDesc: 'Video解説とBlog記事を細かく編集できます。',
      addTutorial: 'チュートリアルを追加',
      discountTitle: 'セット割引ルール (3段階)',
      discountDesc: 'TRY THE SET DISCOUNT の3段階割引を設定します。',
      enableDiscount: '自動セット割引・シミュレーターを表示する',
      kicker: '見出しキッカー',
      headline: '見出し',
      footnote: '注記テキスト',
      tier1Count: '段階1：必要点数',
      tier1Pct: '段階1：割引率 (%)',
      tier2Count: '段階2：必要点数',
      tier2Pct: '段階2：割引率 (%)',
      tier3Count: '段階3：必要点数',
      tier3Pct: '段階3：割引率 (%)',
      ordersTitle: '注文・会員・ダウンロード履歴',
      ordersDesc: '完了したデジタル注文、登録会員アカウント、売上サマリーを確認・CSV書き出しできます。',
      exportCsv: '注文CSV書き出し',
      orderCount: '注文件数',
      orderCountUnit: '件',
      memberCount: '登録会員',
      totalRevenue: '累計売上',
      noOrders: 'まだ注文履歴はありません。',
      thOrderNum: '注文番号',
      thCustomer: '購入者 / 決済',
      thAssets: '購入アセット',
      thAmount: '金額',
      thDate: '日時',
      membersHeading: '登録会員アカウント一覧',
      noMembers: 'まだ会員アカウントは登録されていません。',
      backupTitle: 'バックアップ・初期化',
      backupDesc: '編集したショップ構成や商品データをJSONファイルとして保存・復元できます。',
      exportJson: 'サイト設定・商品をJSON書き出し',
      importJson: 'JSONから復元する',
      resetTitle: '初期状態へリセット',
      resetDesc: 'すべての設定、追加した商品、注文履歴を初期状態に戻します。',
      resetConfirmBtn: 'リセットを実行する',
      resetBtn: '初期状態に戻す',
      cancel: 'キャンセル',
      toastAddedProd: (name: string) => `「${name}」を追加しました`,
      toastUpdatedProd: (name: string) => `「${name}」を更新しました`,
      toastDeletedProd: (name: string) => `「${name}」を削除しました`,
      toastDuplicatedProd: (name: string) => `「${name}」を複製しました`,
      toastAddedNews: '新しいNewsを追加しました',
      toastSwitchedFeatured: 'トップのFEATUREDニュースを切り替えました',
      toastDeletedNews: 'お知らせを削除しました',
      toastAddedTut: '新しいチュートリアルを追加しました',
      toastDeletedTut: 'チュートリアルを削除しました',
      toastExported: 'バックアップJSONを書き出しました',
      toastCsvExported: '注文CSVを書き出しました',
      toastInvalidJson: '形式が正しくないJSONファイルです',
      toastRestored: 'サイトデータを復元しました',
      toastJsonFail: 'JSONの読み込みに失敗しました',
      toastReset: '初期状態にリセットしました',
    },
    en: {
      generalDesc: 'Configure theme, accent colors, mouse-tracking animations, section visibility, and headings.',
      appearanceMode: 'Appearance, Accent & Corner Style',
      lightMode: 'Light Gallery (Default)',
      darkMode: 'Dark Studio',
      accentColorLabel: 'Accent Color',
      cardRadiusLabel: 'Card Corner Radius',
      radiusRounded: 'Standard',
      radiusSharp: 'Sharp',
      radiusSoft: 'Soft',
      mouseAnimHeading: 'Mouse-Tracking Animations',
      mouseAnimEnable: 'Enable pointer-following animations',
      mouseAnimIntensity: 'Animation Intensity',
      intensitySubtle: 'Subtle',
      intensityStandard: 'Standard',
      intensityDynamic: 'Dynamic',
      animCardTilt: '3D product card tilt & specular glare',
      animSpotlight: 'Dark section cursor spotlight glow',
      animParallax: 'Featured News 3D box parallax depth',
      animMagnetic: 'Magnetic hover pull on primary buttons',
      sectionVisibilityHeading: 'Section Visibility',
      visNews: 'Show News Section',
      visPlugins: 'Show Plugins Row',
      visColors: 'Show Colors Row',
      visDiscount: 'Show Set Discount Section',
      visTutorials: 'Show Tutorials Section',
      toastLight: 'Switched to Light Gallery mode',
      toastDark: 'Switched to Dark Studio mode',
      brandHeadings: 'Brand, Section Headings & Footer',
      shopName: 'Store Name',
      scriptTagline: 'Store Script Tagline (Italic)',
      newsHeading: 'News Section Heading',
      storeHeading: 'Store Section Heading',
      pluginsHeading: 'Plugins Row Heading',
      colorsHeading: 'Colors Row Heading',
      tutorialsHeading: 'Tutorials Heading',
      tutorialsSubtext: 'Tutorials Subtitle',
      showAnnouncement: 'Show top announcement bar',
      footerDesc: 'Footer Description',
      supportEmail: 'Support Email',
      copyright: 'Copyright Text',
      multilingualCopy: 'Multilingual Overrides (English / 中文)',
      commerceTitle: 'Checkout, Login & Terms Settings',
      commerceDesc: 'Configure mandatory login at checkout, Terms of Service agreement, payment methods, and promo codes.',
      authRulesHeading: 'Member Login & Registration Rules',
      reqLoginLabel: 'Require member login before checkout & accessing downloads library',
      allowRegLabel: 'Allow new member registration',
      allowDemoLabel: 'Show one-click Demo Member sign-in button',
      paymentDeliveryHeading: 'Payment Methods & License Delivery',
      payCard: 'Credit Card',
      payApple: 'Apple Pay',
      payPaypal: 'PayPal',
      payBank: 'Bank Transfer',
      orderPrefixLabel: 'Order Number Prefix',
      licenseNoteLabel: 'License Certificate Note (inside ZIP)',
      couponsHeading: 'Promo / Coupon Codes',
      couponCodePlh: 'e.g. CREATOR15',
      couponPctLabel: 'Discount %',
      couponDescPlh: 'Description (e.g. 15% OFF Promo)',
      addCouponBtn: 'Add Code',
      couponActive: 'Active',
      couponInactive: 'Paused',
      termsHeading: 'Terms of Service (Pre-Checkout Agreement)',
      termsReqLabel: 'Require checking Terms of Service before purchase',
      termsTitleLabel: 'Terms Modal Title',
      termsCheckboxLabel: 'Checkbox Label',
      termsContentLabel: 'Terms Full Text',
      productsTitle: 'Products',
      productsDesc: 'Add, duplicate, edit, reorder, and customize 3D software boxes.',
      addProduct: 'Add New Product',
      duplicate: 'Duplicate',
      published: 'Published',
      hidden: 'Hidden',
      edit: 'Edit',
      confirm: 'Confirm',
      revert: 'Cancel',
      newsTitle: 'News Editor',
      newsDesc: 'Manage the top Featured card and announcements.',
      addNews: 'Add News',
      featuredToggle: 'Show in Top FEATURED Card',
      delete: 'Delete',
      tutorialsTitle: 'Tutorials Editor',
      tutorialsDesc: 'Manage Video tutorials and Blog guides.',
      addTutorial: 'Add Tutorial',
      discountTitle: 'Set Discount Tiers (3 Levels)',
      discountDesc: 'Configure automatic bundle discounts.',
      enableDiscount: 'Show Set Discount simulator & apply automatically',
      kicker: 'Eyebrow Label',
      headline: 'Headline',
      footnote: 'Footnote',
      tier1Count: 'Tier 1: Min Items',
      tier1Pct: 'Tier 1: Discount (%)',
      tier2Count: 'Tier 2: Min Items',
      tier2Pct: 'Tier 2: Discount (%)',
      tier3Count: 'Tier 3: Min Items',
      tier3Pct: 'Tier 3: Discount (%)',
      ordersTitle: 'Orders, Members & Downloads',
      ordersDesc: 'Review completed orders, registered members, and export order CSV.',
      exportCsv: 'Export Orders CSV',
      orderCount: 'Orders',
      orderCountUnit: '',
      memberCount: 'Members',
      totalRevenue: 'Revenue',
      noOrders: 'No orders yet.',
      thOrderNum: 'Order #',
      thCustomer: 'Customer / Method',
      thAssets: 'Purchased Assets',
      thAmount: 'Total',
      thDate: 'Date',
      membersHeading: 'Registered Members',
      noMembers: 'No registered members yet.',
      backupTitle: 'Backup & Reset',
      backupDesc: 'Export or import your full site configuration and catalog as JSON.',
      exportJson: 'Export Store JSON',
      importJson: 'Import from JSON',
      resetTitle: 'Reset to Defaults',
      resetDesc: 'Restore all settings, products, and orders back to the initial state.',
      resetConfirmBtn: 'Confirm Reset',
      resetBtn: 'Reset Storefront',
      cancel: 'Cancel',
      toastAddedProd: (name: string) => `Added "${name}"`,
      toastUpdatedProd: (name: string) => `Updated "${name}"`,
      toastDeletedProd: (name: string) => `Deleted "${name}"`,
      toastDuplicatedProd: (name: string) => `Duplicated "${name}"`,
      toastAddedNews: 'Added new announcement',
      toastSwitchedFeatured: 'Updated FEATURED news card',
      toastDeletedNews: 'Deleted announcement',
      toastAddedTut: 'Added new tutorial',
      toastDeletedTut: 'Deleted tutorial',
      toastExported: 'Exported backup JSON',
      toastCsvExported: 'Exported orders CSV',
      toastInvalidJson: 'Invalid backup JSON file',
      toastRestored: 'Restored site data from JSON',
      toastJsonFail: 'Failed to parse JSON file',
      toastReset: 'Reset storefront to defaults',
    },
    zh: {
      generalDesc: '精细调整明暗主题、主题强调色、鼠标跟随动画、区块显隐及标题文字。',
      appearanceMode: '外观模式、强调色与卡片圆角',
      lightMode: '浅色画廊（默认）',
      darkMode: '深色工作室',
      accentColorLabel: '主题强调色',
      cardRadiusLabel: '卡片圆角风格',
      radiusRounded: '标准圆角',
      radiusSharp: '利落直角',
      radiusSoft: '柔和圆角',
      mouseAnimHeading: '鼠标跟随动画设置',
      mouseAnimEnable: '启用鼠标指针交互动画',
      mouseAnimIntensity: '动画强度',
      intensitySubtle: '轻微',
      intensityStandard: '标准',
      intensityDynamic: '动感',
      animCardTilt: '商品卡片 3D 倾斜与高光反射',
      animSpotlight: '深色区块鼠标聚光灯晕',
      animParallax: 'News 焦点卡片 3D 包装视差跟随',
      animMagnetic: '主要按钮磁吸微动效果',
      sectionVisibilityHeading: '页面区块显示控制',
      visNews: '显示 News 区块',
      visPlugins: '显示 Plugins 行',
      visColors: '显示 Colors 行',
      visDiscount: '显示套装折扣区块',
      visTutorials: '显示 Tutorials 区块',
      toastLight: '已切换至浅色画廊模式',
      toastDark: '已切换至深色工作室模式',
      brandHeadings: '品牌、区块标题与页脚设置',
      shopName: '商店名称',
      scriptTagline: 'Store 斜体标语',
      newsHeading: 'News 区块标题',
      storeHeading: 'Store 区块标题',
      pluginsHeading: 'Plugins 行标题',
      colorsHeading: 'Colors 行标题',
      tutorialsHeading: 'Tutorials 标题',
      tutorialsSubtext: 'Tutorials 副标题',
      showAnnouncement: '显示顶部公告横幅',
      footerDesc: '页脚简介',
      supportEmail: '客服联系邮箱',
      copyright: '版权信息',
      multilingualCopy: '多语言文本覆写（English / 中文）',
      commerceTitle: '购买、登录与使用条款设置',
      commerceDesc: '配置购买前强制登录、使用条款勾选、支付方式以及优惠码管理。',
      authRulesHeading: '会员登录与注册规则',
      reqLoginLabel: '购买及查看已购下载时强制要求登录会员账号',
      allowRegLabel: '允许新会员注册',
      allowDemoLabel: '显示一键演示会员登录按钮',
      paymentDeliveryHeading: '支付方式与授权交付设置',
      payCard: '信用卡',
      payApple: 'Apple Pay',
      payPaypal: 'PayPal',
      payBank: '银行转账',
      orderPrefixLabel: '订单号前缀',
      licenseNoteLabel: 'ZIP 内置授权许可声明文字',
      couponsHeading: '优惠码管理',
      couponCodePlh: '例如: CREATOR15',
      couponPctLabel: '折扣比例(%)',
      couponDescPlh: '说明（例如: 限时 15% OFF）',
      addCouponBtn: '添加优惠码',
      couponActive: '启用中',
      couponInactive: '已停用',
      termsHeading: '使用条款（购买前必选同意）',
      termsReqLabel: '购买前必须勾选同意《使用条款》',
      termsTitleLabel: '使用条款弹窗标题',
      termsCheckboxLabel: '勾选框提示文本',
      termsContentLabel: '使用条款正文',
      productsTitle: '商品管理',
      productsDesc: '添加、复制、编辑、排序 Plugins 与 Colors 数字商品并配置 3D 包装。',
      addProduct: '新增数字商品',
      duplicate: '复制',
      published: '已上架',
      hidden: '已下架',
      edit: '编辑',
      confirm: '确认',
      revert: '取消',
      newsTitle: 'News 编辑',
      newsDesc: '管理顶部 FEATURED 焦点卡片与公告列表。',
      addNews: '添加公告',
      featuredToggle: '设为顶部 FEATURED 卡片显示',
      delete: '删除',
      tutorialsTitle: 'Tutorials 编辑',
      tutorialsDesc: '管理视频教程与图文指南。',
      addTutorial: '添加教程',
      discountTitle: '套装折扣规则（3 档）',
      discountDesc: '配置实时试算与购物车自动折扣。',
      enableDiscount: '显示套装折扣模拟器并自动生效',
      kicker: '顶部小标题',
      headline: '主标题',
      footnote: '底部说明',
      tier1Count: '第 1 档：最低件数',
      tier1Pct: '第 1 档：折扣率 (%)',
      tier2Count: '第 2 档：最低件数',
      tier2Pct: '第 2 档：折扣率 (%)',
      tier3Count: '第 3 档：最低件数',
      tier3Pct: '第 3 档：折扣率 (%)',
      ordersTitle: '订单、会员与下载记录',
      ordersDesc: '查看已完成的数字资产订单、注册会员并导出 CSV 报表。',
      exportCsv: '导出订单 CSV',
      orderCount: '订单数量',
      orderCountUnit: '笔',
      memberCount: '注册会员',
      totalRevenue: '累计营收',
      noOrders: '暂无订单记录。',
      thOrderNum: '订单编号',
      thCustomer: '购买用户 / 支付',
      thAssets: '已购资产',
      thAmount: '金额',
      thDate: '时间',
      membersHeading: '注册会员列表',
      noMembers: '暂无注册会员。',
      backupTitle: '备份与重置',
      backupDesc: '将站点配置与商品目录导出为 JSON 文件，或从 JSON 恢复。',
      exportJson: '导出站点配置 JSON',
      importJson: '从 JSON 恢复数据',
      resetTitle: '重置为初始状态',
      resetDesc: '将所有设置、自定义商品与订单记录恢复至默认初始状态。',
      resetConfirmBtn: '确认执行重置',
      resetBtn: '重置全部数据',
      cancel: '取消',
      toastAddedProd: (name: string) => `已添加「${name}」`,
      toastUpdatedProd: (name: string) => `已更新「${name}」`,
      toastDeletedProd: (name: string) => `已删除「${name}」`,
      toastDuplicatedProd: (name: string) => `已复制「${name}」`,
      toastAddedNews: '已添加新公告',
      toastSwitchedFeatured: '已更新顶部 FEATURED 公告',
      toastDeletedNews: '已删除公告',
      toastAddedTut: '已添加新教程',
      toastDeletedTut: '已删除教程',
      toastExported: '已导出备份 JSON',
      toastCsvExported: '已导出订单 CSV',
      toastInvalidJson: 'JSON 文件格式无效',
      toastRestored: '已从 JSON 恢复站点数据',
      toastJsonFail: '读取 JSON 失败',
      toastReset: '已重置为初始状态',
    },
  }[lang];

  const showToast = (msg: string) => {
    setStatusMessage(msg);
    window.setTimeout(() => setStatusMessage(''), 3000);
  };

  const filteredProducts = useMemo(() => {
    const q = productSearch.trim().toLowerCase();
    return store.products.filter((p) => {
      if (productFilter !== 'all' && p.category !== productFilter) return false;
      if (!q) return true;
      return (
        p.title.toLowerCase().includes(q) ||
        p.subtitle.toLowerCase().includes(q) ||
        p.compatibility.toLowerCase().includes(q)
      );
    });
  }, [store.products, productSearch, productFilter]);

  const handleCreateProductClick = () => {
    const preset = BOX_COLOR_PRESETS[0];
    const newProd: DigitalProduct = {
      id: `prod-${Date.now()}`,
      slug: `digital-pack-${Date.now()}`,
      title: 'NEW DIGITAL PACK',
      subtitle: '新しいデジタルアセットの1行説明文',
      category: 'plugin',
      categoryLabel: 'Plugins',
      price: 12800,
      imageUrl: '/src/assets/images/product_resolve_pack_1797496071372.jpg',
      use3DBox: true,
      boxStyle: {
        bgFrom: preset.bgFrom,
        bgTo: preset.bgTo,
        spineColor: preset.spineColor,
        textColor: preset.textColor,
        badgeLabel: 'FOR DAVINCI RESOLVE',
        softwareBadge: 'resolve',
      },
      compatibility: 'DaVinci Resolve 18 / 19',
      fileFormat: '.drfx',
      fileSize: '48 MB',
      description: '商品の特徴、収録内容、推奨ワークフローを記載してください。',
      includedFiles: ['Pack_Preset.drfx', 'README_JP.txt'],
      downloadPayloadText: 'ご購入ありがとうございます。同梱のREADMEをご確認ください。',
      featured: false,
      published: true,
      excludeFromSetDiscount: false,
    };
    setIsCreatingNew(true);
    setEditingProduct(newProd);
    setActiveTab('products');
  };

  const handleDuplicateProduct = (product: DigitalProduct) => {
    const cloned: DigitalProduct = {
      ...product,
      id: `prod-${Date.now()}`,
      slug: `${product.slug}-copy-${Date.now().toString().slice(-4)}`,
      title: `${product.title} (Copy)`,
    };
    onAddProduct(cloned);
    showToast(copy.toastDuplicatedProd(product.title));
  };

  const handleSaveProduct = (saved: DigitalProduct) => {
    if (isCreatingNew) {
      onAddProduct(saved);
      showToast(copy.toastAddedProd(saved.title));
    } else {
      onUpdateProduct(saved.id, saved);
      showToast(copy.toastUpdatedProd(saved.title));
    }
    setEditingProduct(null);
    setIsCreatingNew(false);
  };

  const handleCreateNewsClick = () => {
    const newItem: NewsItem = {
      id: `news-${Date.now()}`,
      title: '新パッケージのリリースについて',
      date: new Date().toLocaleDateString('ja-JP', { year: 'numeric', month: 'long', day: 'numeric' }),
      categoryLabel: 'NEW',
      summary: 'お知らせの概要テキストをここに入力してください。',
      body: 'お知らせの詳細本文をここに入力してください。',
      featured: false,
    };
    onAddNews(newItem);
    showToast(copy.toastAddedNews);
  };

  const handleCreateTutorialClick = () => {
    const newItem: TutorialItem = {
      id: `tut-${Date.now()}`,
      type: 'video',
      title: '新しいチュートリアル',
      subtitle: '解説動画を見る',
      productLabel: 'New Pack',
      software: 'DaVinci Resolve',
      accentFrom: '#18181b',
      accentTo: '#3b82f6',
      content: '使い方・インストール手順の解説テキストを入力してください。',
    };
    onAddTutorial(newItem);
    showToast(copy.toastAddedTut);
  };

  const handleAddCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = newCouponCode.trim().toUpperCase().replace(/[^A-Z0-9_-]/g, '');
    if (!clean) return;
    const item: CouponCode = {
      id: `cpn-${Date.now()}`,
      code: clean,
      discountPercent: Math.min(90, Math.max(1, newCouponPct)),
      active: true,
      description: newCouponDesc.trim() || `${clean} (${newCouponPct}% OFF)`,
    };
    onUpdateCoupons([item, ...store.coupons]);
    setNewCouponCode('');
    setNewCouponDesc('');
    setNewCouponPct(10);
  };

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(store, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `visualpark-site-backup-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showToast(copy.toastExported);
  };

  const handleExportOrdersCsv = () => {
    const header = ['OrderNumber', 'CustomerName', 'CustomerEmail', 'PaymentMethod', 'Coupon', 'Subtotal', 'Discount', 'Total', 'Date'];
    const rows = store.orders.map((o) => [
      o.orderNumber,
      `"${o.customerName.replace(/"/g, '""')}"`,
      o.customerEmail,
      o.paymentMethod || 'card',
      o.couponCode || '',
      o.subtotal,
      o.discountAmount + (o.couponDiscountAmount ?? 0),
      o.total,
      o.createdAt,
    ]);
    const csv = [header.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `visualpark-orders-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showToast(copy.toastCsvExported);
  };

  const handleImportJson = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result)) as StoreState;
        if (!parsed.settings || !Array.isArray(parsed.products)) {
          showToast(copy.toastInvalidJson);
          return;
        }
        onImportStore(parsed);
        showToast(copy.toastRestored);
      } catch {
        showToast(copy.toastJsonFail);
      }
    };
    reader.readAsText(file);
  };

  const updateSettingsTrans = (
    targetLang: 'en' | 'zh',
    field: 'tagline' | 'announcementText' | 'tutorialsSubtitle' | 'footerDescription',
    value: string
  ) => {
    onUpdateSettings({
      translations: {
        ...store.settings.translations,
        [targetLang]: {
          ...(store.settings.translations?.[targetLang] ?? {}),
          [field]: value,
        },
      },
    });
  };

  const updateTermsTrans = (targetLang: 'en' | 'zh', field: 'title' | 'content', value: string) => {
    onUpdateSettings({
      terms: {
        ...store.settings.terms,
        translations: {
          ...store.settings.terms.translations,
          [targetLang]: {
            ...(store.settings.terms.translations?.[targetLang] ?? {}),
            [field]: value,
          },
        },
      },
    });
  };

  const updateDiscountTrans = (
    targetLang: 'en' | 'zh',
    field: 'eyebrow' | 'headline' | 'footnote',
    value: string
  ) => {
    onUpdateSetDiscount({
      translations: {
        ...store.setDiscount.translations,
        [targetLang]: {
          ...(store.setDiscount.translations?.[targetLang] ?? {}),
          [field]: value,
        },
      },
    });
  };

  const updateNewsTrans = (
    item: NewsItem,
    targetLang: 'en' | 'zh',
    field: 'title' | 'date' | 'summary' | 'body',
    value: string
  ) => {
    onUpdateNews(item.id, {
      translations: {
        ...item.translations,
        [targetLang]: {
          ...(item.translations?.[targetLang] ?? {}),
          [field]: value,
        },
      },
    });
  };

  const updateTutorialTrans = (
    item: TutorialItem,
    targetLang: 'en' | 'zh',
    field: 'title' | 'subtitle' | 'date' | 'content',
    value: string
  ) => {
    onUpdateTutorial(item.id, {
      translations: {
        ...item.translations,
        [targetLang]: {
          ...(item.translations?.[targetLang] ?? {}),
          [field]: value,
        },
      },
    });
  };

  const totalRevenue = store.orders.reduce((sum, o) => sum + o.total, 0);
  const dateLocale = lang === 'en' ? 'en-US' : lang === 'zh' ? 'zh-CN' : 'ja-JP';

  const navItems: { id: EditorTab; label: string; icon: React.ReactNode }[] = [
    { id: 'general', label: t.tabGeneral, icon: <Settings className="w-4 h-4" /> },
    { id: 'commerce', label: t.tabCommerce, icon: <ShieldCheck className="w-4 h-4" /> },
    { id: 'products', label: `${t.tabProducts} (${store.products.length})`, icon: <Package className="w-4 h-4" /> },
    { id: 'news', label: `${t.tabNews} (${store.news.length})`, icon: <Newspaper className="w-4 h-4" /> },
    { id: 'tutorials', label: `${t.tabTutorials} (${store.tutorials.length})`, icon: <BookOpen className="w-4 h-4" /> },
    { id: 'discount', label: t.tabDiscount, icon: <Percent className="w-4 h-4" /> },
    { id: 'orders', label: `${t.tabOrders} (${store.orders.length})`, icon: <Receipt className="w-4 h-4" /> },
    { id: 'backup', label: t.tabBackup, icon: <Layers className="w-4 h-4" /> },
  ];

  return (
    <div className="min-h-screen bg-[#F7F7F8] dark:bg-[#0D0D10] text-zinc-900 dark:text-zinc-100 flex flex-col">
      <header className="sticky top-0 z-30 h-16 bg-white/95 dark:bg-[#121216]/95 backdrop-blur-md border-b border-zinc-200 dark:border-zinc-800 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4 sm:gap-6">
        <div className="flex items-center gap-3 min-w-0">
          <span className="font-display text-base sm:text-lg font-bold tracking-tight whitespace-nowrap truncate">
            {store.settings.brandName} {t.editorStudioSuffix}
          </span>
          {statusMessage && (
            <span className="text-xs font-medium text-emerald-600 dark:text-emerald-400 truncate">
              — {statusMessage}
            </span>
          )}
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <label className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-xs font-medium text-zinc-700 dark:text-zinc-200 cursor-pointer">
            <Globe className="w-3.5 h-3.5 text-zinc-500 shrink-0" />
            <select
              aria-label="Language"
              value={lang}
              onChange={(e) => onChangeLang(e.target.value as Language)}
              className="bg-transparent text-xs font-medium focus:outline-none cursor-pointer pr-0.5"
            >
              <option value="ja" className="text-zinc-900 bg-white">日本語</option>
              <option value="en" className="text-zinc-900 bg-white">English</option>
              <option value="zh" className="text-zinc-900 bg-white">中文</option>
            </select>
          </label>

          <a
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-medium border border-zinc-300 dark:border-zinc-700 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors whitespace-nowrap"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            <span>{t.previewNewTab}</span>
          </a>
          <button
            type="button"
            onClick={onNavigateStorefront}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold bg-[#111113] dark:bg-white text-white dark:text-zinc-950 hover:opacity-90 transition-opacity whitespace-nowrap cursor-pointer"
          >
            <Store className="w-3.5 h-3.5" />
            <span>{t.backToShop}</span>
          </button>
        </div>
      </header>

      <div className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
        <aside className="lg:col-span-3">
          <nav aria-label="Editor Menu" className="flex lg:flex-col gap-1.5 overflow-x-auto pb-2 lg:pb-0">
            {navItems.map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setActiveTab(item.id);
                    setEditingProduct(null);
                    setIsCreatingNew(false);
                  }}
                  className={`flex items-center gap-2.5 px-3.5 py-2.5 rounded-lg text-xs sm:text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer text-left ${
                    active
                      ? 'bg-[#111113] text-white dark:bg-white dark:text-zinc-950'
                      : 'text-zinc-600 dark:text-zinc-400 hover:bg-zinc-200/60 dark:hover:bg-zinc-800/60'
                  }`}
                >
                  {item.icon}
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </aside>

        <main className="lg:col-span-9">
          {activeTab === 'general' && (
            <div className="space-y-6">
              <div>
                <h1 className="font-display text-2xl font-bold tracking-tight">{t.tabGeneral}</h1>
                <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">{copy.generalDesc}</p>
              </div>

              {/* Appearance, Accent Color & Card Radius */}
              <section className="p-6 rounded-xl bg-white dark:bg-[#141418] border border-zinc-200 dark:border-zinc-800 space-y-5">
                <h2 className="text-sm font-bold">{copy.appearanceMode}</h2>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div>
                    <p className="text-xs text-zinc-500 mb-2">Theme</p>
                    <div className="inline-flex p-1 rounded-lg bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800">
                      <button
                        type="button"
                        onClick={() => {
                          onUpdateSettings({ themeMode: 'light' });
                          showToast(copy.toastLight);
                        }}
                        className={`px-3 py-1.5 rounded-md text-xs font-medium cursor-pointer ${
                          store.settings.themeMode === 'light'
                            ? 'bg-white text-zinc-950 shadow-xs'
                            : 'text-zinc-600 dark:text-zinc-400'
                        }`}
                      >
                        {copy.lightMode}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          onUpdateSettings({ themeMode: 'dark' });
                          showToast(copy.toastDark);
                        }}
                        className={`px-3 py-1.5 rounded-md text-xs font-medium cursor-pointer ${
                          store.settings.themeMode === 'dark'
                            ? 'bg-zinc-900 text-white'
                            : 'text-zinc-600 dark:text-zinc-400'
                        }`}
                      >
                        {copy.darkMode}
                      </button>
                    </div>
                  </div>

                  <div>
                    <p className="text-xs text-zinc-500 mb-2">{copy.accentColorLabel}</p>
                    <div className="flex items-center gap-2">
                      {(Object.keys(ACCENT_TOKENS) as AccentColorKey[]).map((key) => (
                        <button
                          key={key}
                          type="button"
                          onClick={() => onUpdateSettings({ accentColor: key })}
                          title={ACCENT_TOKENS[key].label}
                          className={`w-8 h-8 rounded-full ${ACCENT_TOKENS[key].swatchClass} cursor-pointer transition-transform ${
                            store.settings.accentColor === key
                              ? 'ring-2 ring-offset-2 ring-zinc-900 dark:ring-white scale-110'
                              : 'opacity-70 hover:opacity-100'
                          }`}
                        />
                      ))}
                    </div>
                  </div>

                  <div>
                    <p className="text-xs text-zinc-500 mb-2">{copy.cardRadiusLabel}</p>
                    <div className="inline-flex p-1 rounded-lg bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800">
                      {(
                        [
                          { id: 'rounded', label: copy.radiusRounded },
                          { id: 'sharp', label: copy.radiusSharp },
                          { id: 'soft', label: copy.radiusSoft },
                        ] as { id: CardRadiusStyle; label: string }[]
                      ).map((r) => (
                        <button
                          key={r.id}
                          type="button"
                          onClick={() => onUpdateSettings({ cardRadius: r.id })}
                          className={`px-2.5 py-1.5 rounded-md text-xs font-medium cursor-pointer ${
                            store.settings.cardRadius === r.id
                              ? 'bg-white dark:bg-zinc-800 text-zinc-950 dark:text-white shadow-xs'
                              : 'text-zinc-500'
                          }`}
                        >
                          {r.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </section>

              {/* Mouse Animation Controls */}
              <section className="p-6 rounded-xl bg-white dark:bg-[#141418] border border-zinc-200 dark:border-zinc-800 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h2 className="text-sm font-bold flex items-center gap-2">
                    <MousePointer className="w-4 h-4 text-zinc-500" />
                    <span>{copy.mouseAnimHeading}</span>
                  </h2>
                  <label className="flex items-center gap-2 text-xs font-semibold cursor-pointer">
                    <input
                      type="checkbox"
                      checked={store.settings.mouseAnimations.enabled}
                      onChange={(e) =>
                        onUpdateSettings({
                          mouseAnimations: {
                            ...store.settings.mouseAnimations,
                            enabled: e.target.checked,
                          },
                        })
                      }
                      className="rounded accent-rose-600"
                    />
                    <span>{copy.mouseAnimEnable}</span>
                  </label>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t border-zinc-200 dark:border-zinc-800">
                  <div>
                    <p className="text-xs text-zinc-500 mb-2">{copy.mouseAnimIntensity}</p>
                    <div className="inline-flex p-1 rounded-lg bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800">
                      {(
                        [
                          { id: 'subtle', label: copy.intensitySubtle },
                          { id: 'standard', label: copy.intensityStandard },
                          { id: 'dynamic', label: copy.intensityDynamic },
                        ] as { id: AnimationIntensity; label: string }[]
                      ).map((lvl) => (
                        <button
                          key={lvl.id}
                          type="button"
                          onClick={() =>
                            onUpdateSettings({
                              mouseAnimations: {
                                ...store.settings.mouseAnimations,
                                intensity: lvl.id,
                              },
                            })
                          }
                          className={`px-3 py-1.5 rounded-md text-xs font-medium cursor-pointer ${
                            store.settings.mouseAnimations.intensity === lvl.id
                              ? 'bg-white dark:bg-zinc-800 text-zinc-950 dark:text-white shadow-xs'
                              : 'text-zinc-500'
                          }`}
                        >
                          {lvl.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-2 text-xs">
                    {[
                      { key: 'cardTilt' as const, label: copy.animCardTilt },
                      { key: 'spotlightGlow' as const, label: copy.animSpotlight },
                      { key: 'parallaxShowcase' as const, label: copy.animParallax },
                      { key: 'magneticButtons' as const, label: copy.animMagnetic },
                    ].map((opt) => (
                      <label key={opt.key} className="flex items-center gap-2 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={store.settings.mouseAnimations[opt.key]}
                          onChange={(e) =>
                            onUpdateSettings({
                              mouseAnimations: {
                                ...store.settings.mouseAnimations,
                                [opt.key]: e.target.checked,
                              },
                            })
                          }
                          className="rounded accent-rose-600"
                        />
                        <span>{opt.label}</span>
                      </label>
                    ))}
                  </div>
                </div>
              </section>

              {/* Section Visibility */}
              <section className="p-6 rounded-xl bg-white dark:bg-[#141418] border border-zinc-200 dark:border-zinc-800 space-y-3">
                <h2 className="text-sm font-bold">{copy.sectionVisibilityHeading}</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs pt-1">
                  {[
                    { key: 'news' as const, label: copy.visNews },
                    { key: 'plugins' as const, label: copy.visPlugins },
                    { key: 'colors' as const, label: copy.visColors },
                    { key: 'setDiscount' as const, label: copy.visDiscount },
                    { key: 'tutorials' as const, label: copy.visTutorials },
                  ].map((vis) => (
                    <label key={vis.key} className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={store.settings.sectionVisibility[vis.key]}
                        onChange={(e) =>
                          onUpdateSettings({
                            sectionVisibility: {
                              ...store.settings.sectionVisibility,
                              [vis.key]: e.target.checked,
                            },
                          })
                        }
                        className="rounded accent-rose-600"
                      />
                      <span>{vis.label}</span>
                    </label>
                  ))}
                </div>
              </section>

              {/* Headings, Tagline & Footer */}
              <section className="p-6 rounded-xl bg-white dark:bg-[#141418] border border-zinc-200 dark:border-zinc-800 space-y-4">
                <h2 className="text-sm font-bold">{copy.brandHeadings}</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs text-zinc-500 dark:text-zinc-400 mb-1">
                      {copy.shopName}
                    </label>
                    <input
                      type="text"
                      value={store.settings.brandName}
                      onChange={(e) => onUpdateSettings({ brandName: e.target.value })}
                      className="w-full px-3.5 py-2 text-sm rounded-lg bg-zinc-50 dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-zinc-500 dark:text-zinc-400 mb-1">
                      {copy.scriptTagline}
                    </label>
                    <input
                      type="text"
                      value={store.settings.storeScriptTagline}
                      onChange={(e) => onUpdateSettings({ storeScriptTagline: e.target.value })}
                      className="w-full px-3.5 py-2 text-sm rounded-lg bg-zinc-50 dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-zinc-500 dark:text-zinc-400 mb-1">
                      {copy.newsHeading}
                    </label>
                    <input
                      type="text"
                      value={store.settings.newsHeading}
                      onChange={(e) => onUpdateSettings({ newsHeading: e.target.value })}
                      className="w-full px-3.5 py-2 text-sm rounded-lg bg-zinc-50 dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-zinc-500 dark:text-zinc-400 mb-1">
                      {copy.storeHeading}
                    </label>
                    <input
                      type="text"
                      value={store.settings.storeHeading}
                      onChange={(e) => onUpdateSettings({ storeHeading: e.target.value })}
                      className="w-full px-3.5 py-2 text-sm rounded-lg bg-zinc-50 dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-zinc-500 dark:text-zinc-400 mb-1">
                      {copy.pluginsHeading}
                    </label>
                    <input
                      type="text"
                      value={store.settings.pluginsHeading}
                      onChange={(e) => onUpdateSettings({ pluginsHeading: e.target.value })}
                      className="w-full px-3.5 py-2 text-sm rounded-lg bg-zinc-50 dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-zinc-500 dark:text-zinc-400 mb-1">
                      {copy.colorsHeading}
                    </label>
                    <input
                      type="text"
                      value={store.settings.colorsHeading}
                      onChange={(e) => onUpdateSettings({ colorsHeading: e.target.value })}
                      className="w-full px-3.5 py-2 text-sm rounded-lg bg-zinc-50 dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-zinc-500 dark:text-zinc-400 mb-1">
                      {copy.tutorialsHeading}
                    </label>
                    <input
                      type="text"
                      value={store.settings.tutorialsHeading}
                      onChange={(e) => onUpdateSettings({ tutorialsHeading: e.target.value })}
                      className="w-full px-3.5 py-2 text-sm rounded-lg bg-zinc-50 dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-zinc-500 dark:text-zinc-400 mb-1">
                      {copy.tutorialsSubtext}
                    </label>
                    <input
                      type="text"
                      value={store.settings.tutorialsSubtitle}
                      onChange={(e) => onUpdateSettings({ tutorialsSubtitle: e.target.value })}
                      className="w-full px-3.5 py-2 text-sm rounded-lg bg-zinc-50 dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700"
                    />
                  </div>
                  <div className="sm:col-span-2 pt-2">
                    <label className="flex items-center gap-2 text-xs font-medium mb-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={store.settings.announcementEnabled}
                        onChange={(e) => onUpdateSettings({ announcementEnabled: e.target.checked })}
                        className="rounded accent-rose-600"
                      />
                      <span>{copy.showAnnouncement}</span>
                    </label>
                    <input
                      type="text"
                      value={store.settings.announcementText}
                      onChange={(e) => onUpdateSettings({ announcementText: e.target.value })}
                      className="w-full px-3.5 py-2 text-sm rounded-lg bg-zinc-50 dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700"
                    />
                  </div>
                  <div className="sm:col-span-2 grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
                    <div>
                      <label className="block text-xs text-zinc-500 dark:text-zinc-400 mb-1">
                        {copy.footerDesc}
                      </label>
                      <input
                        type="text"
                        value={store.settings.footerDescription}
                        onChange={(e) => onUpdateSettings({ footerDescription: e.target.value })}
                        className="w-full px-3.5 py-2 text-sm rounded-lg bg-zinc-50 dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-zinc-500 dark:text-zinc-400 mb-1">
                        {copy.supportEmail}
                      </label>
                      <input
                        type="email"
                        value={store.settings.supportEmail}
                        onChange={(e) => onUpdateSettings({ supportEmail: e.target.value })}
                        className="w-full px-3.5 py-2 text-sm rounded-lg bg-zinc-50 dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-zinc-500 dark:text-zinc-400 mb-1">
                        {copy.copyright}
                      </label>
                      <input
                        type="text"
                        value={store.settings.copyrightText}
                        onChange={(e) => onUpdateSettings({ copyrightText: e.target.value })}
                        className="w-full px-3.5 py-2 text-sm rounded-lg bg-zinc-50 dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700"
                      />
                    </div>
                  </div>
                </div>

                <div className="pt-4 border-t border-zinc-200 dark:border-zinc-800 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-bold flex items-center gap-1.5">
                      <Globe className="w-3.5 h-3.5 text-zinc-500" />
                      {copy.multilingualCopy}
                    </span>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => setGeneralTransLang(generalTransLang === 'en' ? 'none' : 'en')}
                        className={`px-2.5 py-1 rounded text-xs font-medium cursor-pointer ${
                          generalTransLang === 'en'
                            ? 'bg-[#111113] text-white dark:bg-white dark:text-zinc-950'
                            : 'border border-zinc-300 dark:border-zinc-700'
                        }`}
                      >
                        English
                      </button>
                      <button
                        type="button"
                        onClick={() => setGeneralTransLang(generalTransLang === 'zh' ? 'none' : 'zh')}
                        className={`px-2.5 py-1 rounded text-xs font-medium cursor-pointer ${
                          generalTransLang === 'zh'
                            ? 'bg-[#111113] text-white dark:bg-white dark:text-zinc-950'
                            : 'border border-zinc-300 dark:border-zinc-700'
                        }`}
                      >
                        中文
                      </button>
                    </div>
                  </div>

                  {(generalTransLang === 'en' || generalTransLang === 'zh') && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                      <input
                        type="text"
                        value={store.settings.translations?.[generalTransLang]?.announcementText || ''}
                        onChange={(e) =>
                          updateSettingsTrans(generalTransLang, 'announcementText', e.target.value)
                        }
                        placeholder={`${generalTransLang.toUpperCase()} Announcement`}
                        className="px-3 py-2 text-xs rounded-lg bg-zinc-50 dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700"
                      />
                      <input
                        type="text"
                        value={store.settings.translations?.[generalTransLang]?.tutorialsSubtitle || ''}
                        onChange={(e) =>
                          updateSettingsTrans(generalTransLang, 'tutorialsSubtitle', e.target.value)
                        }
                        placeholder={`${generalTransLang.toUpperCase()} Tutorials Subtitle`}
                        className="px-3 py-2 text-xs rounded-lg bg-zinc-50 dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700"
                      />
                      <input
                        type="text"
                        value={store.settings.translations?.[generalTransLang]?.footerDescription || ''}
                        onChange={(e) =>
                          updateSettingsTrans(generalTransLang, 'footerDescription', e.target.value)
                        }
                        placeholder={`${generalTransLang.toUpperCase()} Footer Description`}
                        className="sm:col-span-2 px-3 py-2 text-xs rounded-lg bg-zinc-50 dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700"
                      />
                    </div>
                  )}
                </div>
              </section>
            </div>
          )}

          {/* Tab: Commerce, Login, Coupons & Terms */}
          {activeTab === 'commerce' && (
            <div className="space-y-6">
              <div>
                <h1 className="font-display text-2xl font-bold tracking-tight">
                  {copy.commerceTitle}
                </h1>
                <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
                  {copy.commerceDesc}
                </p>
              </div>

              {/* Login & Member Rules */}
              <section className="p-6 rounded-xl bg-white dark:bg-[#141418] border border-zinc-200 dark:border-zinc-800 space-y-3">
                <h2 className="text-sm font-bold">{copy.authRulesHeading}</h2>
                <div className="space-y-2.5 text-xs pt-1">
                  <label className="flex items-center gap-2.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={store.settings.requireLoginForCheckout}
                      onChange={(e) =>
                        onUpdateSettings({ requireLoginForCheckout: e.target.checked })
                      }
                      className="rounded accent-rose-600"
                    />
                    <span className="font-medium">{copy.reqLoginLabel}</span>
                  </label>
                  <label className="flex items-center gap-2.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={store.settings.allowRegistration}
                      onChange={(e) => onUpdateSettings({ allowRegistration: e.target.checked })}
                      className="rounded accent-rose-600"
                    />
                    <span>{copy.allowRegLabel}</span>
                  </label>
                  <label className="flex items-center gap-2.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={store.settings.allowDemoLogin}
                      onChange={(e) => onUpdateSettings({ allowDemoLogin: e.target.checked })}
                      className="rounded accent-rose-600"
                    />
                    <span>{copy.allowDemoLabel}</span>
                  </label>
                </div>
              </section>

              {/* Payment Methods & License Delivery */}
              <section className="p-6 rounded-xl bg-white dark:bg-[#141418] border border-zinc-200 dark:border-zinc-800 space-y-4">
                <h2 className="text-sm font-bold">{copy.paymentDeliveryHeading}</h2>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                  {[
                    { key: 'card' as const, label: copy.payCard },
                    { key: 'applePay' as const, label: copy.payApple },
                    { key: 'paypal' as const, label: copy.payPaypal },
                    { key: 'bankTransfer' as const, label: copy.payBank },
                  ].map((pm) => (
                    <label key={pm.key} className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={store.settings.paymentMethods[pm.key]}
                        onChange={(e) =>
                          onUpdateSettings({
                            paymentMethods: {
                              ...store.settings.paymentMethods,
                              [pm.key]: e.target.checked,
                            },
                          })
                        }
                        className="rounded accent-rose-600"
                      />
                      <span>{pm.label}</span>
                    </label>
                  ))}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2 border-t border-zinc-200 dark:border-zinc-800">
                  <div>
                    <label className="block text-xs text-zinc-500 mb-1">
                      {copy.orderPrefixLabel}
                    </label>
                    <input
                      type="text"
                      value={store.settings.orderPrefix}
                      onChange={(e) => onUpdateSettings({ orderPrefix: e.target.value })}
                      className="w-full px-3 py-2 text-xs font-mono-nums rounded-lg bg-zinc-50 dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs text-zinc-500 mb-1">
                      {copy.licenseNoteLabel}
                    </label>
                    <input
                      type="text"
                      value={store.settings.downloadLicenseNote}
                      onChange={(e) => onUpdateSettings({ downloadLicenseNote: e.target.value })}
                      className="w-full px-3 py-2 text-xs rounded-lg bg-zinc-50 dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700"
                    />
                  </div>
                </div>
              </section>

              {/* Coupon Codes Manager */}
              <section className="p-6 rounded-xl bg-white dark:bg-[#141418] border border-zinc-200 dark:border-zinc-800 space-y-4">
                <h2 className="text-sm font-bold flex items-center gap-2">
                  <Tag className="w-4 h-4 text-zinc-500" />
                  <span>{copy.couponsHeading}</span>
                </h2>

                <form onSubmit={handleAddCoupon} className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
                  <input
                    type="text"
                    value={newCouponCode}
                    onChange={(e) => setNewCouponCode(e.target.value)}
                    placeholder={copy.couponCodePlh}
                    className="sm:col-span-4 px-3 py-2 text-xs font-mono-nums uppercase rounded-lg bg-zinc-50 dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700"
                  />
                  <input
                    type="number"
                    min={1}
                    max={90}
                    value={newCouponPct}
                    onChange={(e) => setNewCouponPct(Number(e.target.value))}
                    aria-label={copy.couponPctLabel}
                    className="sm:col-span-2 px-3 py-2 text-xs font-mono-nums rounded-lg bg-zinc-50 dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700"
                  />
                  <input
                    type="text"
                    value={newCouponDesc}
                    onChange={(e) => setNewCouponDesc(e.target.value)}
                    placeholder={copy.couponDescPlh}
                    className="sm:col-span-4 px-3 py-2 text-xs rounded-lg bg-zinc-50 dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700"
                  />
                  <button
                    type="submit"
                    className="sm:col-span-2 px-3 py-2 rounded-lg text-xs font-semibold bg-[#111113] dark:bg-white text-white dark:text-zinc-950 cursor-pointer"
                  >
                    {copy.addCouponBtn}
                  </button>
                </form>

                <div className="divide-y divide-zinc-200 dark:divide-zinc-800">
                  {store.coupons.map((cpn) => (
                    <div key={cpn.id} className="py-2.5 flex items-center justify-between gap-3 text-xs">
                      <div className="min-w-0">
                        <span className="font-mono-nums font-bold">{cpn.code}</span>
                        <span className="mx-2 text-zinc-400">·</span>
                        <span className="font-mono-nums text-rose-500 font-semibold">
                          -{cpn.discountPercent}%
                        </span>
                        <span className="mx-2 text-zinc-400">·</span>
                        <span className="text-zinc-500">{cpn.description}</span>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateCoupons(
                              store.coupons.map((c) =>
                                c.id === cpn.id ? { ...c, active: !c.active } : c
                              )
                            )
                          }
                          className={`px-2.5 py-1 rounded text-[11px] font-medium cursor-pointer ${
                            cpn.active
                              ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
                              : 'bg-zinc-200 dark:bg-zinc-800 text-zinc-500'
                          }`}
                        >
                          {cpn.active ? copy.couponActive : copy.couponInactive}
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateCoupons(store.coupons.filter((c) => c.id !== cpn.id))
                          }
                          className="p-1 text-zinc-400 hover:text-rose-500 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </section>

              {/* Terms of Service Editor */}
              <section className="p-6 rounded-xl bg-white dark:bg-[#141418] border border-zinc-200 dark:border-zinc-800 space-y-4">
                <h2 className="text-sm font-bold">{copy.termsHeading}</h2>

                <label className="flex items-center gap-2.5 text-xs font-semibold cursor-pointer">
                  <input
                    type="checkbox"
                    checked={store.settings.terms.required}
                    onChange={(e) =>
                      onUpdateSettings({
                        terms: { ...store.settings.terms, required: e.target.checked },
                      })
                    }
                    className="rounded accent-rose-600"
                  />
                  <span>{copy.termsReqLabel}</span>
                </label>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs text-zinc-500 mb-1">
                      {copy.termsTitleLabel}
                    </label>
                    <input
                      type="text"
                      value={store.settings.terms.title}
                      onChange={(e) =>
                        onUpdateSettings({
                          terms: { ...store.settings.terms, title: e.target.value },
                        })
                      }
                      className="w-full px-3 py-2 text-xs rounded-lg bg-zinc-50 dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-zinc-500 mb-1">
                      {copy.termsCheckboxLabel}
                    </label>
                    <input
                      type="text"
                      value={store.settings.terms.checkboxLabel}
                      onChange={(e) =>
                        onUpdateSettings({
                          terms: { ...store.settings.terms, checkboxLabel: e.target.value },
                        })
                      }
                      className="w-full px-3 py-2 text-xs rounded-lg bg-zinc-50 dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs text-zinc-500 mb-1">
                      {copy.termsContentLabel}
                    </label>
                    <textarea
                      rows={6}
                      value={store.settings.terms.content}
                      onChange={(e) =>
                        onUpdateSettings({
                          terms: { ...store.settings.terms, content: e.target.value },
                        })
                      }
                      className="w-full px-3 py-2 text-xs rounded-lg bg-zinc-50 dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700"
                    />
                  </div>
                </div>

                <div className="pt-3 border-t border-zinc-200 dark:border-zinc-800 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-bold flex items-center gap-1.5">
                      <Globe className="w-3.5 h-3.5 text-zinc-500" />
                      {copy.multilingualCopy}
                    </span>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => setTermsTransLang(termsTransLang === 'en' ? 'none' : 'en')}
                        className={`px-2.5 py-1 rounded text-xs font-medium cursor-pointer ${
                          termsTransLang === 'en'
                            ? 'bg-[#111113] text-white dark:bg-white dark:text-zinc-950'
                            : 'border border-zinc-300 dark:border-zinc-700'
                        }`}
                      >
                        English
                      </button>
                      <button
                        type="button"
                        onClick={() => setTermsTransLang(termsTransLang === 'zh' ? 'none' : 'zh')}
                        className={`px-2.5 py-1 rounded text-xs font-medium cursor-pointer ${
                          termsTransLang === 'zh'
                            ? 'bg-[#111113] text-white dark:bg-white dark:text-zinc-950'
                            : 'border border-zinc-300 dark:border-zinc-700'
                        }`}
                      >
                        中文
                      </button>
                    </div>
                  </div>
                  {(termsTransLang === 'en' || termsTransLang === 'zh') && (
                    <div className="grid grid-cols-1 gap-3">
                      <input
                        type="text"
                        value={store.settings.terms.translations?.[termsTransLang]?.title || ''}
                        onChange={(e) => updateTermsTrans(termsTransLang, 'title', e.target.value)}
                        placeholder={`${termsTransLang.toUpperCase()} Terms Title`}
                        className="px-3 py-1.5 text-xs rounded-lg bg-zinc-50 dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700"
                      />
                      <textarea
                        rows={4}
                        value={store.settings.terms.translations?.[termsTransLang]?.content || ''}
                        onChange={(e) => updateTermsTrans(termsTransLang, 'content', e.target.value)}
                        placeholder={`${termsTransLang.toUpperCase()} Terms Content`}
                        className="px-3 py-1.5 text-xs rounded-lg bg-zinc-50 dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700"
                      />
                    </div>
                  )}
                </div>
              </section>
            </div>
          )}

          {activeTab === 'products' && (
            <div>
              {editingProduct ? (
                <ProductEditorForm
                  initialProduct={editingProduct}
                  isNew={isCreatingNew}
                  lang={lang}
                  accentColor={store.settings.accentColor}
                  onSave={handleSaveProduct}
                  onCancel={() => {
                    setEditingProduct(null);
                    setIsCreatingNew(false);
                  }}
                />
              ) : (
                <div className="space-y-6">
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                      <h1 className="font-display text-2xl font-bold tracking-tight">
                        {copy.productsTitle}
                      </h1>
                      <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
                        {copy.productsDesc}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={handleCreateProductClick}
                      className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full text-xs font-semibold bg-[#111113] dark:bg-white text-white dark:text-zinc-950 cursor-pointer"
                    >
                      <Plus className="w-4 h-4" />
                      <span>{copy.addProduct}</span>
                    </button>
                  </div>

                  {/* Filter & Search Bar */}
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-1.5">
                      {(['all', 'plugin', 'color', 'font', 'sound'] as const).map((cat) => (
                        <button
                          key={cat}
                          type="button"
                          onClick={() => setProductFilter(cat)}
                          className={`px-3 py-1 rounded-full text-xs font-semibold cursor-pointer ${
                            productFilter === cat
                              ? 'bg-[#111113] text-white dark:bg-white dark:text-zinc-950'
                              : 'bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-600 dark:text-zinc-300'
                          }`}
                        >
                          {cat === 'all' ? t.allFilter : cat}
                        </button>
                      ))}
                    </div>
                    <div className="relative">
                      <Search className="w-3.5 h-3.5 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="search"
                        value={productSearch}
                        onChange={(e) => setProductSearch(e.target.value)}
                        placeholder={t.searchPlaceholder}
                        className="pl-8 pr-3 py-1.5 text-xs rounded-full bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800"
                      />
                    </div>
                  </div>

                  <div className="rounded-xl bg-white dark:bg-[#141418] border border-zinc-200 dark:border-zinc-800 divide-y divide-zinc-200 dark:divide-zinc-800">
                    {filteredProducts.map((product, index) => (
                      <div
                        key={product.id}
                        className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                      >
                        <div className="flex items-center gap-4 min-w-0">
                          <div className="w-20 h-20 rounded-lg bg-zinc-100 dark:bg-zinc-900 flex items-center justify-center shrink-0 overflow-hidden p-1">
                            <SoftwareBox3D
                              title={product.title}
                              imageUrl={product.imageUrl}
                              use3DBox={product.use3DBox}
                              boxStyle={product.boxStyle}
                              compact
                            />
                          </div>
                          <div className="min-w-0">
                            <div className="flex items-center gap-2 text-xs text-zinc-500 dark:text-zinc-400">
                              <span>{product.categoryLabel}</span>
                              <span aria-hidden="true">·</span>
                              <span className="font-mono-nums">{product.fileFormat}</span>
                              <span aria-hidden="true">·</span>
                              <span
                                className={
                                  product.published
                                    ? 'text-emerald-600 dark:text-emerald-400 font-medium'
                                    : 'text-zinc-400'
                                }
                              >
                                {product.published ? copy.published : copy.hidden}
                              </span>
                            </div>
                            <p className="mt-1 text-sm font-bold truncate">{product.title}</p>
                            <p className="mt-0.5 text-xs font-mono-nums font-semibold text-zinc-700 dark:text-zinc-300">
                              {formatJPY(product.price)} {t.taxIncluded}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-1.5 shrink-0 flex-wrap">
                          <button
                            type="button"
                            onClick={() => onMoveProduct(product.id, 'up')}
                            disabled={index === 0}
                            className="p-2 rounded-lg border border-zinc-200 dark:border-zinc-800 disabled:opacity-30 hover:bg-zinc-100 dark:hover:bg-zinc-800 cursor-pointer"
                          >
                            <ArrowUp className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onMoveProduct(product.id, 'down')}
                            disabled={index === filteredProducts.length - 1}
                            className="p-2 rounded-lg border border-zinc-200 dark:border-zinc-800 disabled:opacity-30 hover:bg-zinc-100 dark:hover:bg-zinc-800 cursor-pointer"
                          >
                            <ArrowDown className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              onUpdateProduct(product.id, { published: !product.published })
                            }
                            className="p-2 rounded-lg border border-zinc-200 dark:border-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-800 cursor-pointer"
                          >
                            {product.published ? (
                              <Eye className="w-3.5 h-3.5" />
                            ) : (
                              <EyeOff className="w-3.5 h-3.5 text-zinc-400" />
                            )}
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDuplicateProduct(product)}
                            title={copy.duplicate}
                            className="p-2 rounded-lg border border-zinc-200 dark:border-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-800 cursor-pointer"
                          >
                            <Copy className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setIsCreatingNew(false);
                              setEditingProduct(product);
                            }}
                            className="px-3.5 py-2 rounded-lg text-xs font-semibold border border-zinc-300 dark:border-zinc-700 hover:bg-zinc-100 dark:hover:bg-zinc-800 cursor-pointer"
                          >
                            {copy.edit}
                          </button>

                          {confirmDeleteId === product.id ? (
                            <div className="flex items-center gap-1">
                              <button
                                type="button"
                                onClick={() => {
                                  onDeleteProduct(product.id);
                                  setConfirmDeleteId(null);
                                  showToast(copy.toastDeletedProd(product.title));
                                }}
                                className="px-2.5 py-2 rounded-lg text-xs font-semibold bg-rose-600 text-white cursor-pointer"
                              >
                                {copy.confirm}
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(null)}
                                className="px-2.5 py-2 rounded-lg text-xs border border-zinc-300 dark:border-zinc-700 cursor-pointer"
                              >
                                {copy.revert}
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(product.id)}
                              className="p-2 rounded-lg border border-zinc-200 dark:border-zinc-800 text-zinc-500 hover:text-rose-500 cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {activeTab === 'news' && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h1 className="font-display text-2xl font-bold tracking-tight">{copy.newsTitle}</h1>
                  <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">{copy.newsDesc}</p>
                </div>
                <button
                  type="button"
                  onClick={handleCreateNewsClick}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full text-xs font-semibold bg-[#111113] dark:bg-white text-white dark:text-zinc-950 cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>{copy.addNews}</span>
                </button>
              </div>

              <div className="space-y-4">
                {store.news.map((item) => {
                  const transLang = newsTransTarget[item.id] ?? 'none';
                  return (
                    <div
                      key={item.id}
                      className="p-5 rounded-xl bg-white dark:bg-[#141418] border border-zinc-200 dark:border-zinc-800 space-y-4"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <label className="flex items-center gap-2 text-xs font-semibold cursor-pointer">
                          <input
                            type="radio"
                            name="featured-news"
                            checked={item.featured}
                            onChange={() => {
                              onUpdateNews(item.id, { featured: true });
                              showToast(copy.toastSwitchedFeatured);
                            }}
                            className="accent-rose-600"
                          />
                          <span>{copy.featuredToggle}</span>
                        </label>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() =>
                              setNewsTransTarget((p) => ({
                                ...p,
                                [item.id]: transLang === 'en' ? 'none' : 'en',
                              }))
                            }
                            className={`px-2 py-0.5 rounded text-[11px] font-medium cursor-pointer ${
                              transLang === 'en'
                                ? 'bg-[#111113] text-white dark:bg-white dark:text-zinc-950'
                                : 'border border-zinc-300 dark:border-zinc-700'
                            }`}
                          >
                            EN
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setNewsTransTarget((p) => ({
                                ...p,
                                [item.id]: transLang === 'zh' ? 'none' : 'zh',
                              }))
                            }
                            className={`px-2 py-0.5 rounded text-[11px] font-medium cursor-pointer ${
                              transLang === 'zh'
                                ? 'bg-[#111113] text-white dark:bg-white dark:text-zinc-950'
                                : 'border border-zinc-300 dark:border-zinc-700'
                            }`}
                          >
                            中文
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              onDeleteNews(item.id);
                              showToast(copy.toastDeletedNews);
                            }}
                            className="text-xs text-zinc-500 hover:text-rose-500 cursor-pointer ml-2"
                          >
                            {copy.delete}
                          </button>
                        </div>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <input
                          type="text"
                          value={item.categoryLabel}
                          onChange={(e) => onUpdateNews(item.id, { categoryLabel: e.target.value })}
                          placeholder="FEATURED"
                          className="px-3 py-2 text-xs font-bold rounded-lg bg-zinc-50 dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700"
                        />
                        <input
                          type="text"
                          value={item.date}
                          onChange={(e) => onUpdateNews(item.id, { date: e.target.value })}
                          className="px-3 py-2 text-xs font-mono-nums rounded-lg bg-zinc-50 dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700 sm:col-span-2"
                        />
                        <input
                          type="text"
                          value={item.title}
                          onChange={(e) => onUpdateNews(item.id, { title: e.target.value })}
                          className="sm:col-span-3 px-3 py-2 text-sm font-bold rounded-lg bg-zinc-50 dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700"
                        />
                        <input
                          type="text"
                          value={item.summary}
                          onChange={(e) => onUpdateNews(item.id, { summary: e.target.value })}
                          placeholder="Summary"
                          className="sm:col-span-3 px-3 py-2 text-xs rounded-lg bg-zinc-50 dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700"
                        />
                        <textarea
                          rows={3}
                          value={item.body}
                          onChange={(e) => onUpdateNews(item.id, { body: e.target.value })}
                          className="sm:col-span-3 px-3 py-2 text-xs rounded-lg bg-zinc-50 dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700"
                        />
                      </div>

                      {(transLang === 'en' || transLang === 'zh') && (
                        <div className="pt-3 border-t border-zinc-200 dark:border-zinc-800 grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <input
                            type="text"
                            value={item.translations?.[transLang]?.title || ''}
                            onChange={(e) => updateNewsTrans(item, transLang, 'title', e.target.value)}
                            placeholder={`${transLang.toUpperCase()} Title`}
                            className="px-3 py-1.5 text-xs rounded-lg bg-zinc-50 dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700"
                          />
                          <input
                            type="text"
                            value={item.translations?.[transLang]?.date || ''}
                            onChange={(e) => updateNewsTrans(item, transLang, 'date', e.target.value)}
                            placeholder={`${transLang.toUpperCase()} Date`}
                            className="px-3 py-1.5 text-xs rounded-lg bg-zinc-50 dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700"
                          />
                          <textarea
                            rows={2}
                            value={item.translations?.[transLang]?.body || ''}
                            onChange={(e) => updateNewsTrans(item, transLang, 'body', e.target.value)}
                            placeholder={`${transLang.toUpperCase()} Body`}
                            className="sm:col-span-2 px-3 py-1.5 text-xs rounded-lg bg-zinc-50 dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700"
                          />
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {activeTab === 'tutorials' && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h1 className="font-display text-2xl font-bold tracking-tight">
                    {copy.tutorialsTitle}
                  </h1>
                  <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
                    {copy.tutorialsDesc}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleCreateTutorialClick}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full text-xs font-semibold bg-[#111113] dark:bg-white text-white dark:text-zinc-950 cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>{copy.addTutorial}</span>
                </button>
              </div>

              <div className="space-y-4">
                {store.tutorials.map((item) => {
                  const transLang = tutTransTarget[item.id] ?? 'none';
                  return (
                    <div
                      key={item.id}
                      className="p-5 rounded-xl bg-white dark:bg-[#141418] border border-zinc-200 dark:border-zinc-800 space-y-3"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <select
                            value={item.type}
                            onChange={(e) =>
                              onUpdateTutorial(item.id, { type: e.target.value as 'video' | 'blog' })
                            }
                            className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-zinc-50 dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700"
                          >
                            <option value="video">Video</option>
                            <option value="blog">Blog</option>
                          </select>
                          <input
                            type="color"
                            value={item.accentFrom}
                            onChange={(e) => onUpdateTutorial(item.id, { accentFrom: e.target.value })}
                            title="Gradient From"
                            className="w-7 h-7 rounded cursor-pointer border-0 bg-transparent"
                          />
                          <input
                            type="color"
                            value={item.accentTo}
                            onChange={(e) => onUpdateTutorial(item.id, { accentTo: e.target.value })}
                            title="Gradient To"
                            className="w-7 h-7 rounded cursor-pointer border-0 bg-transparent"
                          />
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() =>
                              setTutTransTarget((p) => ({
                                ...p,
                                [item.id]: transLang === 'en' ? 'none' : 'en',
                              }))
                            }
                            className={`px-2 py-0.5 rounded text-[11px] font-medium cursor-pointer ${
                              transLang === 'en'
                                ? 'bg-[#111113] text-white dark:bg-white dark:text-zinc-950'
                                : 'border border-zinc-300 dark:border-zinc-700'
                            }`}
                          >
                            EN
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setTutTransTarget((p) => ({
                                ...p,
                                [item.id]: transLang === 'zh' ? 'none' : 'zh',
                              }))
                            }
                            className={`px-2 py-0.5 rounded text-[11px] font-medium cursor-pointer ${
                              transLang === 'zh'
                                ? 'bg-[#111113] text-white dark:bg-white dark:text-zinc-950'
                                : 'border border-zinc-300 dark:border-zinc-700'
                            }`}
                          >
                            中文
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              onDeleteTutorial(item.id);
                              showToast(copy.toastDeletedTut);
                            }}
                            className="text-xs text-zinc-500 hover:text-rose-500 cursor-pointer ml-2"
                          >
                            {copy.delete}
                          </button>
                        </div>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <input
                          type="text"
                          value={item.title}
                          onChange={(e) => onUpdateTutorial(item.id, { title: e.target.value })}
                          className="sm:col-span-2 px-3 py-2 text-sm font-bold rounded-lg bg-zinc-50 dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700"
                        />
                        <input
                          type="text"
                          value={item.software}
                          onChange={(e) => onUpdateTutorial(item.id, { software: e.target.value })}
                          className="px-3 py-2 text-xs rounded-lg bg-zinc-50 dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700"
                        />
                        <input
                          type="text"
                          value={item.subtitle}
                          onChange={(e) => onUpdateTutorial(item.id, { subtitle: e.target.value })}
                          className="px-3 py-2 text-xs rounded-lg bg-zinc-50 dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700"
                        />
                        <input
                          type="text"
                          value={item.productLabel}
                          onChange={(e) =>
                            onUpdateTutorial(item.id, { productLabel: e.target.value })
                          }
                          className="px-3 py-2 text-xs rounded-lg bg-zinc-50 dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700"
                        />
                        <input
                          type="text"
                          value={item.date || item.duration || ''}
                          onChange={(e) =>
                            onUpdateTutorial(
                              item.id,
                              item.type === 'video'
                                ? { duration: e.target.value }
                                : { date: e.target.value }
                            )
                          }
                          placeholder={item.type === 'video' ? '04:20' : '2026年11月'}
                          className="px-3 py-2 text-xs font-mono-nums rounded-lg bg-zinc-50 dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700"
                        />
                        <textarea
                          rows={3}
                          value={item.content}
                          onChange={(e) => onUpdateTutorial(item.id, { content: e.target.value })}
                          className="sm:col-span-3 px-3 py-2 text-xs rounded-lg bg-zinc-50 dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700"
                        />
                      </div>

                      {(transLang === 'en' || transLang === 'zh') && (
                        <div className="pt-3 border-t border-zinc-200 dark:border-zinc-800 grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <input
                            type="text"
                            value={item.translations?.[transLang]?.title || ''}
                            onChange={(e) =>
                              updateTutorialTrans(item, transLang, 'title', e.target.value)
                            }
                            placeholder={`${transLang.toUpperCase()} Title`}
                            className="px-3 py-1.5 text-xs rounded-lg bg-zinc-50 dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700"
                          />
                          <input
                            type="text"
                            value={item.translations?.[transLang]?.subtitle || ''}
                            onChange={(e) =>
                              updateTutorialTrans(item, transLang, 'subtitle', e.target.value)
                            }
                            placeholder={`${transLang.toUpperCase()} Subtitle`}
                            className="px-3 py-1.5 text-xs rounded-lg bg-zinc-50 dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700"
                          />
                          <textarea
                            rows={2}
                            value={item.translations?.[transLang]?.content || ''}
                            onChange={(e) =>
                              updateTutorialTrans(item, transLang, 'content', e.target.value)
                            }
                            placeholder={`${transLang.toUpperCase()} Content`}
                            className="sm:col-span-2 px-3 py-1.5 text-xs rounded-lg bg-zinc-50 dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700"
                          />
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {activeTab === 'discount' && (
            <div className="space-y-6">
              <div>
                <h1 className="font-display text-2xl font-bold tracking-tight">
                  {copy.discountTitle}
                </h1>
                <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
                  {copy.discountDesc}
                </p>
              </div>

              <div className="p-6 rounded-xl bg-white dark:bg-[#141418] border border-zinc-200 dark:border-zinc-800 space-y-5">
                <label className="flex items-center gap-2.5 text-sm font-semibold cursor-pointer">
                  <input
                    type="checkbox"
                    checked={store.setDiscount.enabled}
                    onChange={(e) => onUpdateSetDiscount({ enabled: e.target.checked })}
                    className="rounded accent-rose-600"
                  />
                  <span>{copy.enableDiscount}</span>
                </label>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs text-zinc-500 dark:text-zinc-400 mb-1">
                      {copy.kicker}
                    </label>
                    <input
                      type="text"
                      value={store.setDiscount.eyebrow}
                      onChange={(e) => onUpdateSetDiscount({ eyebrow: e.target.value })}
                      className="w-full px-3.5 py-2 text-sm rounded-lg bg-zinc-50 dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-zinc-500 dark:text-zinc-400 mb-1">
                      {copy.headline}
                    </label>
                    <input
                      type="text"
                      value={store.setDiscount.headline}
                      onChange={(e) => onUpdateSetDiscount({ headline: e.target.value })}
                      className="w-full px-3.5 py-2 text-sm rounded-lg bg-zinc-50 dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs text-zinc-500 dark:text-zinc-400 mb-1">
                      {copy.footnote}
                    </label>
                    <textarea
                      rows={2}
                      value={store.setDiscount.footnote}
                      onChange={(e) => onUpdateSetDiscount({ footnote: e.target.value })}
                      className="w-full px-3.5 py-2 text-xs rounded-lg bg-zinc-50 dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700"
                    />
                  </div>

                  <div>
                    <label className="block text-xs text-zinc-500 mb-1">{copy.tier1Count}</label>
                    <input
                      type="number"
                      min={2}
                      value={store.setDiscount.tier1Threshold}
                      onChange={(e) =>
                        onUpdateSetDiscount({ tier1Threshold: Math.max(2, Number(e.target.value)) })
                      }
                      className="w-full px-3.5 py-2 text-sm font-mono-nums rounded-lg bg-zinc-50 dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-zinc-500 mb-1">{copy.tier1Pct}</label>
                    <input
                      type="number"
                      min={1}
                      max={90}
                      value={store.setDiscount.tier1DiscountPercent}
                      onChange={(e) =>
                        onUpdateSetDiscount({ tier1DiscountPercent: Number(e.target.value) })
                      }
                      className="w-full px-3.5 py-2 text-sm font-mono-nums rounded-lg bg-zinc-50 dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700"
                    />
                  </div>

                  <div>
                    <label className="block text-xs text-zinc-500 mb-1">{copy.tier2Count}</label>
                    <input
                      type="number"
                      min={2}
                      value={store.setDiscount.tier2Threshold}
                      onChange={(e) =>
                        onUpdateSetDiscount({ tier2Threshold: Math.max(2, Number(e.target.value)) })
                      }
                      className="w-full px-3.5 py-2 text-sm font-mono-nums rounded-lg bg-zinc-50 dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-zinc-500 mb-1">{copy.tier2Pct}</label>
                    <input
                      type="number"
                      min={1}
                      max={90}
                      value={store.setDiscount.tier2DiscountPercent}
                      onChange={(e) =>
                        onUpdateSetDiscount({ tier2DiscountPercent: Number(e.target.value) })
                      }
                      className="w-full px-3.5 py-2 text-sm font-mono-nums rounded-lg bg-zinc-50 dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700"
                    />
                  </div>

                  <div>
                    <label className="block text-xs text-zinc-500 mb-1">{copy.tier3Count}</label>
                    <input
                      type="number"
                      min={2}
                      value={store.setDiscount.tier3Threshold}
                      onChange={(e) =>
                        onUpdateSetDiscount({ tier3Threshold: Math.max(2, Number(e.target.value)) })
                      }
                      className="w-full px-3.5 py-2 text-sm font-mono-nums rounded-lg bg-zinc-50 dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-zinc-500 mb-1">{copy.tier3Pct}</label>
                    <input
                      type="number"
                      min={1}
                      max={90}
                      value={store.setDiscount.tier3DiscountPercent}
                      onChange={(e) =>
                        onUpdateSetDiscount({ tier3DiscountPercent: Number(e.target.value) })
                      }
                      className="w-full px-3.5 py-2 text-sm font-mono-nums rounded-lg bg-zinc-50 dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700"
                    />
                  </div>
                </div>

                <div className="pt-4 border-t border-zinc-200 dark:border-zinc-800 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-bold flex items-center gap-1.5">
                      <Globe className="w-3.5 h-3.5 text-zinc-500" />
                      {copy.multilingualCopy}
                    </span>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() =>
                          setDiscountTransLang(discountTransLang === 'en' ? 'none' : 'en')
                        }
                        className={`px-2.5 py-1 rounded text-xs font-medium cursor-pointer ${
                          discountTransLang === 'en'
                            ? 'bg-[#111113] text-white dark:bg-white dark:text-zinc-950'
                            : 'border border-zinc-300 dark:border-zinc-700'
                        }`}
                      >
                        English
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setDiscountTransLang(discountTransLang === 'zh' ? 'none' : 'zh')
                        }
                        className={`px-2.5 py-1 rounded text-xs font-medium cursor-pointer ${
                          discountTransLang === 'zh'
                            ? 'bg-[#111113] text-white dark:bg-white dark:text-zinc-950'
                            : 'border border-zinc-300 dark:border-zinc-700'
                        }`}
                      >
                        中文
                      </button>
                    </div>
                  </div>
                  {(discountTransLang === 'en' || discountTransLang === 'zh') && (
                    <div className="grid grid-cols-1 gap-3 pt-2">
                      <input
                        type="text"
                        value={store.setDiscount.translations?.[discountTransLang]?.headline || ''}
                        onChange={(e) =>
                          updateDiscountTrans(discountTransLang, 'headline', e.target.value)
                        }
                        placeholder={`${discountTransLang.toUpperCase()} Headline`}
                        className="px-3 py-1.5 text-xs rounded-lg bg-zinc-50 dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700"
                      />
                      <textarea
                        rows={2}
                        value={store.setDiscount.translations?.[discountTransLang]?.footnote || ''}
                        onChange={(e) =>
                          updateDiscountTrans(discountTransLang, 'footnote', e.target.value)
                        }
                        placeholder={`${discountTransLang.toUpperCase()} Footnote`}
                        className="px-3 py-1.5 text-xs rounded-lg bg-zinc-50 dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700"
                      />
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'orders' && (
            <div className="space-y-8">
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                  <h1 className="font-display text-2xl font-bold tracking-tight">
                    {copy.ordersTitle}
                  </h1>
                  <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
                    {copy.ordersDesc}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-6 text-sm">
                  <div>
                    <span className="text-xs text-zinc-500 block">{copy.memberCount}</span>
                    <span className="font-mono-nums font-bold">{members.length}</span>
                  </div>
                  <div>
                    <span className="text-xs text-zinc-500 block">{copy.orderCount}</span>
                    <span className="font-mono-nums font-bold">
                      {store.orders.length} {copy.orderCountUnit}
                    </span>
                  </div>
                  <div>
                    <span className="text-xs text-zinc-500 block">{copy.totalRevenue}</span>
                    <span className="font-mono-nums font-bold">{formatJPY(totalRevenue)}</span>
                  </div>
                  {store.orders.length > 0 && (
                    <button
                      type="button"
                      onClick={handleExportOrdersCsv}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-semibold border border-zinc-300 dark:border-zinc-700 hover:bg-zinc-100 dark:hover:bg-zinc-800 cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>{copy.exportCsv}</span>
                    </button>
                  )}
                </div>
              </div>

              {store.orders.length === 0 ? (
                <div className="p-12 text-center rounded-xl bg-white dark:bg-[#141418] border border-zinc-200 dark:border-zinc-800">
                  <p className="text-sm text-zinc-600 dark:text-zinc-400">{copy.noOrders}</p>
                </div>
              ) : (
                <div className="rounded-xl bg-white dark:bg-[#141418] border border-zinc-200 dark:border-zinc-800 overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="border-b border-zinc-200 dark:border-zinc-800 text-zinc-500 dark:text-zinc-400">
                      <tr>
                        <th className="py-3 px-4 font-medium">{copy.thOrderNum}</th>
                        <th className="py-3 px-4 font-medium">{copy.thCustomer}</th>
                        <th className="py-3 px-4 font-medium">{copy.thAssets}</th>
                        <th className="py-3 px-4 font-medium text-right">{copy.thAmount}</th>
                        <th className="py-3 px-4 font-medium text-right">{copy.thDate}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800">
                      {store.orders.map((order) => (
                        <tr key={order.id}>
                          <td className="py-3.5 px-4 font-mono-nums font-semibold">
                            #{order.orderNumber}
                          </td>
                          <td className="py-3.5 px-4">
                            <p className="font-medium">{order.customerName}</p>
                            <p className="text-zinc-500">
                              {order.customerEmail} · {(order.paymentMethod || 'card').toUpperCase()}
                              {order.couponCode ? ` · ${order.couponCode}` : ''}
                            </p>
                          </td>
                          <td className="py-3.5 px-4">
                            {order.items.map((i) => i.title).join(', ')}
                          </td>
                          <td className="py-3.5 px-4 text-right font-mono-nums font-bold">
                            {formatJPY(order.total)}
                          </td>
                          <td className="py-3.5 px-4 text-right font-mono-nums text-zinc-500">
                            {new Date(order.createdAt).toLocaleString(dateLocale)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {/* Registered Members Table */}
              <div className="space-y-3">
                <h2 className="text-sm font-bold">{copy.membersHeading}</h2>
                {members.length === 0 ? (
                  <div className="p-8 text-center rounded-xl bg-white dark:bg-[#141418] border border-zinc-200 dark:border-zinc-800">
                    <p className="text-xs text-zinc-500">{copy.noMembers}</p>
                  </div>
                ) : (
                  <div className="rounded-xl bg-white dark:bg-[#141418] border border-zinc-200 dark:border-zinc-800 divide-y divide-zinc-200 dark:divide-zinc-800">
                    {members.map((m) => (
                      <div key={m.id} className="px-4 py-3 flex items-center justify-between text-xs">
                        <div>
                          <p className="font-semibold">{m.name}</p>
                          <p className="text-zinc-500">{m.email}</p>
                        </div>
                        <span className="font-mono-nums text-zinc-400">
                          {new Date(m.createdAt).toLocaleDateString(dateLocale)}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab === 'backup' && (
            <div className="space-y-6">
              <div>
                <h1 className="font-display text-2xl font-bold tracking-tight">
                  {copy.backupTitle}
                </h1>
                <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">{copy.backupDesc}</p>
              </div>

              <div className="p-6 rounded-xl bg-white dark:bg-[#141418] border border-zinc-200 dark:border-zinc-800 space-y-6">
                <div className="flex flex-wrap items-center gap-4">
                  <button
                    type="button"
                    onClick={handleExportJson}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full text-xs font-semibold bg-[#111113] dark:bg-white text-white dark:text-zinc-950 cursor-pointer"
                  >
                    <Download className="w-4 h-4" />
                    <span>{copy.exportJson}</span>
                  </button>

                  <label className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full text-xs font-medium border border-zinc-300 dark:border-zinc-700 hover:bg-zinc-100 dark:hover:bg-zinc-800 cursor-pointer">
                    <Upload className="w-4 h-4" />
                    <span>{copy.importJson}</span>
                    <input
                      type="file"
                      accept="application/json"
                      onChange={handleImportJson}
                      className="sr-only"
                    />
                  </label>
                </div>

                <div className="pt-6 border-t border-zinc-200 dark:border-zinc-800">
                  <h2 className="text-sm font-bold text-rose-600 dark:text-rose-400">
                    {copy.resetTitle}
                  </h2>
                  <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">{copy.resetDesc}</p>
                  <div className="mt-4">
                    {confirmReset ? (
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            onResetStore();
                            setConfirmReset(false);
                            showToast(copy.toastReset);
                          }}
                          className="px-4 py-2 rounded-full text-xs font-semibold bg-rose-600 text-white cursor-pointer"
                        >
                          {copy.resetConfirmBtn}
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmReset(false)}
                          className="px-4 py-2 rounded-full text-xs border border-zinc-300 dark:border-zinc-700 cursor-pointer"
                        >
                          {copy.cancel}
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmReset(true)}
                        className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-medium border border-rose-500/40 text-rose-600 dark:text-rose-400 hover:bg-rose-500/10 cursor-pointer"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        <span>{copy.resetBtn}</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
