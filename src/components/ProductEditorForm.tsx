import { useState } from 'react';
import { ArrowLeft, Check, Globe, Upload, X } from 'lucide-react';
import { BOX_COLOR_PRESETS, CATEGORY_LABELS, PRESET_STUDIO_IMAGES } from '../data/defaultStore';
import { AccentColorKey, DigitalProduct, Language, ProductCategory, SoftwareBadge } from '../types/shop';
import { ACCENT_TOKENS } from '../utils/theme';
import { SoftwareBox3D } from './SoftwareBox3D';

interface ProductEditorFormProps {
  initialProduct: DigitalProduct;
  isNew: boolean;
  lang: Language;
  accentColor: AccentColorKey;
  onSave: (product: DigitalProduct) => void;
  onCancel: () => void;
}

async function compressImageToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const maxW = 960;
        const scale = img.width > maxW ? maxW / img.width : 1;
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(String(reader.result));
          return;
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', 0.82));
      };
      img.onerror = () => reject(new Error('画像の読み込みに失敗しました'));
      img.src = String(reader.result);
    };
    reader.onerror = () => reject(new Error('ファイルの読み込みに失敗しました'));
    reader.readAsDataURL(file);
  });
}

export function ProductEditorForm({
  initialProduct,
  isNew,
  lang,
  accentColor,
  onSave,
  onCancel,
}: ProductEditorFormProps) {
  const [draft, setDraft] = useState<DigitalProduct>(initialProduct);
  const [filesText, setFilesText] = useState(initialProduct.includedFiles.join('\n'));
  const [uploadError, setUploadError] = useState('');
  const [translationTab, setTranslationTab] = useState<'none' | 'en' | 'zh'>('none');

  const accent = ACCENT_TOKENS[accentColor] ?? ACCENT_TOKENS.crimson;

  const labels = {
    ja: {
      backAria: '商品一覧に戻る',
      titleNew: '新規デジタル商品を追加',
      titleEdit: `商品を編集: ${initialProduct.title}`,
      subtitle: '変更を保存するとショップページに即時反映されます。',
      cancel: 'キャンセル',
      saveNew: '商品を追加',
      saveEdit: '変更を保存',
      productTitle: '商品名',
      productSubtitle: 'サブタイトル（1行説明）',
      category: 'カテゴリ',
      softwareBadge: '対応アイコンバッジ',
      price: '販売価格（円・税込）',
      compareAtPrice: '割引前価格（任意）',
      compatibility: '対応ソフトウェア・環境',
      fileFormat: 'ファイル形式',
      fileSize: 'データ容量表記',
      description: '商品詳細説明',
      includedFiles: '収録ファイル一覧（1行につき1ファイル名）',
      licenseText: '同梱ライセンス・インストール手順テキスト',
      translationsHeading: '多言語翻訳（English / 中文）',
      translationsHint: '未入力の場合はデフォルトの翻訳または日本語がそのまま表示されます。',
      hideTranslations: '閉じる',
      boxAppearance: 'パッケージ見た目設定',
      use3DBox: '3Dボックス表示',
      colorPreset: '3Dボックスカラープリセット',
      badgeText: 'ボックス上部の小見出し',
      coverPreset: 'カバー画像（スタジオプリセット）',
      customUrlOpt: 'カスタム画像 / URL',
      uploadImg: 'PCから画像をアップロード',
      deliverableHeading: '配信ファイル設定（ダウンロード専用）',
      uploadDeliverable: '配布ファイル (.zip / .cube 等) を添付',
      optionsHeading: '公開・割引オプション',
      optPublished: 'ショップに公開する',
      optExclude: 'バンドル扱い（セット割引の対象外にする）',
      optLutPreview: 'LUT Before/After 比較スライダーを表示',
    },
    en: {
      backAria: 'Back to products',
      titleNew: 'Add New Digital Product',
      titleEdit: `Edit Product: ${initialProduct.title}`,
      subtitle: 'Saved changes immediately update the storefront.',
      cancel: 'Cancel',
      saveNew: 'Add Product',
      saveEdit: 'Save Changes',
      productTitle: 'Product Title (Default / JP)',
      productSubtitle: 'Subtitle (One-line summary)',
      category: 'Category',
      softwareBadge: 'Software Badge',
      price: 'Price (JPY, Tax incl.)',
      compareAtPrice: 'Compare-at Price (Optional)',
      compatibility: 'Compatibility',
      fileFormat: 'File Format',
      fileSize: 'File Size Label',
      description: 'Description',
      includedFiles: 'Included Files (One per line)',
      licenseText: 'Included License & Install Guide Text',
      translationsHeading: 'Translations (English / 中文)',
      translationsHint: 'Leave blank to use built-in translations or fallback to the default text.',
      hideTranslations: 'Close',
      boxAppearance: 'Package Appearance',
      use3DBox: '3D Box View',
      colorPreset: '3D Box Color Presets',
      badgeText: 'Top Box Label',
      coverPreset: 'Cover Image (Studio Presets)',
      customUrlOpt: 'Custom Image / URL',
      uploadImg: 'Upload Image from Computer',
      deliverableHeading: 'Deliverable File (Digital Download Only)',
      uploadDeliverable: 'Attach Deliverable (.zip / .cube, etc.)',
      optionsHeading: 'Visibility & Discount Options',
      optPublished: 'Published on Storefront',
      optExclude: 'Bundle Item (Exclude from Set Discount)',
      optLutPreview: 'Show LUT Before/After Comparison Slider',
    },
    zh: {
      backAria: '返回商品列表',
      titleNew: '新增数字商品',
      titleEdit: `编辑商品: ${initialProduct.title}`,
      subtitle: '保存更改后将立即同步至前台商店页面。',
      cancel: '取消',
      saveNew: '添加商品',
      saveEdit: '保存更改',
      productTitle: '商品名称（默认 / 日文）',
      productSubtitle: '副标题（一句话简介）',
      category: '商品分类',
      softwareBadge: '兼容软件图标',
      price: '售价（日元・含税）',
      compareAtPrice: '原价对比（可选）',
      compatibility: '兼容软件与环境',
      fileFormat: '文件格式',
      fileSize: '文件大小标注',
      description: '商品详细介绍',
      includedFiles: '包含文件列表（每行一个文件名）',
      licenseText: '附带授权协议与安装说明文本',
      translationsHeading: '多语言翻译（English / 中文）',
      translationsHint: '留空将自动使用内置翻译或回退至默认文本。',
      hideTranslations: '收起',
      boxAppearance: '包装外观设置',
      use3DBox: '显示 3D 包装盒',
      colorPreset: '3D 包装配色预设',
      badgeText: '包装盒顶部小标题',
      coverPreset: '封面图片（工作室预设）',
      customUrlOpt: '自定义图片 / URL',
      uploadImg: '从本地上传图片',
      deliverableHeading: '分发文件设置（仅限数字下载）',
      uploadDeliverable: '上传交付文件（.zip / .cube 等）',
      optionsHeading: '上架与折扣选项',
      optPublished: '在前台商店公开发布',
      optExclude: '组合套装商品（不参与套装折扣）',
      optLutPreview: '显示 LUT 前后对比滑块',
    },
  }[lang];

  const updateTranslation = (targetLang: 'en' | 'zh', field: 'title' | 'subtitle' | 'compatibility' | 'description', value: string) => {
    setDraft((prev) => ({
      ...prev,
      translations: {
        ...prev.translations,
        [targetLang]: {
          ...(prev.translations?.[targetLang] ?? {}),
          [field]: value,
        },
      },
    }));
  };

  const handleCategoryChange = (cat: ProductCategory) => {
    setDraft((prev) => ({
      ...prev,
      category: cat,
      categoryLabel: CATEGORY_LABELS[cat] ?? prev.categoryLabel,
    }));
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadError('');
    try {
      const dataUrl = await compressImageToDataUrl(file);
      setDraft((prev) => ({ ...prev, imageUrl: dataUrl }));
    } catch {
      setUploadError('画像の処理に失敗しました。別の画像をお試しください。');
    }
  };

  const handleDeliverableUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadError('');
    if (file.size > 1.5 * 1024 * 1024) {
      setUploadError('ブラウザ保存の上限のため、配布ファイルの直接アップロードは 1.5MB 以下にしてください。');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const sizeText =
        file.size >= 1024 * 1024
          ? `${(file.size / (1024 * 1024)).toFixed(1)} MB`
          : `${Math.max(1, Math.round(file.size / 1024))} KB`;
      setDraft((prev) => ({
        ...prev,
        customFileName: file.name,
        customFileDataUrl: String(reader.result),
        fileSize: sizeText,
      }));
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft.title.trim()) {
      setUploadError('商品名を入力してください。');
      return;
    }
    const includedFiles = filesText
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean);

    const slug =
      draft.slug.trim() ||
      draft.title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '') ||
      draft.id;

    onSave({
      ...draft,
      slug,
      includedFiles: includedFiles.length > 0 ? includedFiles : ['README_AND_LICENSE.txt'],
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-zinc-200 dark:border-zinc-800">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onCancel}
            className="p-2 rounded-lg border border-zinc-200 dark:border-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
            aria-label={labels.backAria}
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div>
            <h2 className="font-display text-xl font-bold">
              {isNew ? labels.titleNew : labels.titleEdit}
            </h2>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              {labels.subtitle}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-2 rounded-lg text-xs font-medium border border-zinc-300 dark:border-zinc-700 hover:bg-zinc-100 dark:hover:bg-zinc-800 cursor-pointer"
          >
            {labels.cancel}
          </button>
          <button
            type="submit"
            className={`inline-flex items-center gap-1.5 px-5 py-2 rounded-lg text-xs font-semibold cursor-pointer ${accent.solidBtn}`}
          >
            <Check className="w-3.5 h-3.5" />
            <span>{isNew ? labels.saveNew : labels.saveEdit}</span>
          </button>
        </div>
      </div>

      {uploadError && (
        <div className="p-3 rounded-lg bg-rose-500/10 border border-rose-500/30 text-rose-500 text-xs font-medium">
          {uploadError}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-7 space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-zinc-600 dark:text-zinc-400 mb-1.5">
                {labels.productTitle}
              </label>
              <input
                type="text"
                value={draft.title}
                onChange={(e) => setDraft({ ...draft, title: e.target.value })}
                className="w-full px-3.5 py-2 text-sm rounded-lg bg-white dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700"
                required
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-zinc-600 dark:text-zinc-400 mb-1.5">
                {labels.productSubtitle}
              </label>
              <input
                type="text"
                value={draft.subtitle}
                onChange={(e) => setDraft({ ...draft, subtitle: e.target.value })}
                className="w-full px-3.5 py-2 text-sm rounded-lg bg-white dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-zinc-600 dark:text-zinc-400 mb-1.5">
                {labels.category}
              </label>
              <select
                value={draft.category}
                onChange={(e) => handleCategoryChange(e.target.value as ProductCategory)}
                className="w-full px-3.5 py-2 text-sm rounded-lg bg-white dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700"
              >
                <option value="plugin">Plugins</option>
                <option value="color">Colors (LUTs / Presets)</option>
                <option value="font">Fonts</option>
                <option value="sound">Sound</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-zinc-600 dark:text-zinc-400 mb-1.5">
                {labels.softwareBadge}
              </label>
              <select
                value={draft.boxStyle.softwareBadge}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    boxStyle: { ...draft.boxStyle, softwareBadge: e.target.value as SoftwareBadge },
                  })
                }
                className="w-full px-3.5 py-2 text-sm rounded-lg bg-white dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700"
              >
                <option value="resolve">DaVinci Resolve</option>
                <option value="camera">Camera LUT</option>
                <option value="lightroom">Lightroom</option>
                <option value="font">Font / Pack</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-zinc-600 dark:text-zinc-400 mb-1.5">
                {labels.price}
              </label>
              <input
                type="number"
                min={0}
                step={100}
                value={draft.price}
                onChange={(e) => setDraft({ ...draft, price: Math.max(0, Number(e.target.value)) })}
                className="w-full px-3.5 py-2 text-sm font-mono-nums rounded-lg bg-white dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-zinc-600 dark:text-zinc-400 mb-1.5">
                {labels.compareAtPrice}
              </label>
              <input
                type="number"
                min={0}
                step={100}
                value={draft.compareAtPrice || ''}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    compareAtPrice: e.target.value ? Math.max(0, Number(e.target.value)) : undefined,
                  })
                }
                placeholder="54000"
                className="w-full px-3.5 py-2 text-sm font-mono-nums rounded-lg bg-white dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-zinc-600 dark:text-zinc-400 mb-1.5">
                {labels.compatibility}
              </label>
              <input
                type="text"
                value={draft.compatibility}
                onChange={(e) => setDraft({ ...draft, compatibility: e.target.value })}
                className="w-full px-3.5 py-2 text-sm rounded-lg bg-white dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-zinc-600 dark:text-zinc-400 mb-1.5">
                {labels.fileFormat}
              </label>
              <input
                type="text"
                value={draft.fileFormat}
                onChange={(e) => setDraft({ ...draft, fileFormat: e.target.value })}
                className="w-full px-3.5 py-2 text-sm font-mono-nums rounded-lg bg-white dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-zinc-600 dark:text-zinc-400 mb-1.5">
                {labels.fileSize}
              </label>
              <input
                type="text"
                value={draft.fileSize}
                onChange={(e) => setDraft({ ...draft, fileSize: e.target.value })}
                className="w-full px-3.5 py-2 text-sm font-mono-nums rounded-lg bg-white dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-zinc-600 dark:text-zinc-400 mb-1.5">
                {labels.description}
              </label>
              <textarea
                rows={4}
                value={draft.description}
                onChange={(e) => setDraft({ ...draft, description: e.target.value })}
                className="w-full px-3.5 py-2 text-sm rounded-lg bg-white dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-zinc-600 dark:text-zinc-400 mb-1.5">
                {labels.includedFiles}
              </label>
              <textarea
                rows={3}
                value={filesText}
                onChange={(e) => setFilesText(e.target.value)}
                className="w-full px-3.5 py-2 text-xs font-mono-nums rounded-lg bg-white dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-zinc-600 dark:text-zinc-400 mb-1.5">
                {labels.licenseText}
              </label>
              <textarea
                rows={3}
                value={draft.downloadPayloadText}
                onChange={(e) => setDraft({ ...draft, downloadPayloadText: e.target.value })}
                className="w-full px-3.5 py-2 text-xs rounded-lg bg-white dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700"
              />
            </div>

            {/* Multilingual Override Fields (EN / ZH) */}
            <div className="sm:col-span-2 p-4 rounded-xl bg-zinc-50 dark:bg-zinc-900/60 border border-zinc-200 dark:border-zinc-800 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Globe className="w-4 h-4 text-zinc-500" />
                  <span className="text-xs font-bold">{labels.translationsHeading}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setTranslationTab(translationTab === 'en' ? 'none' : 'en')}
                    className={`px-2.5 py-1 rounded text-xs font-medium cursor-pointer ${
                      translationTab === 'en'
                        ? 'bg-[#111113] text-white dark:bg-white dark:text-zinc-950'
                        : 'border border-zinc-300 dark:border-zinc-700'
                    }`}
                  >
                    English
                  </button>
                  <button
                    type="button"
                    onClick={() => setTranslationTab(translationTab === 'zh' ? 'none' : 'zh')}
                    className={`px-2.5 py-1 rounded text-xs font-medium cursor-pointer ${
                      translationTab === 'zh'
                        ? 'bg-[#111113] text-white dark:bg-white dark:text-zinc-950'
                        : 'border border-zinc-300 dark:border-zinc-700'
                    }`}
                  >
                    中文
                  </button>
                </div>
              </div>
              <p className="text-[11px] text-zinc-500">{labels.translationsHint}</p>

              {(translationTab === 'en' || translationTab === 'zh') && (
                <div className="grid grid-cols-1 gap-3 pt-2 border-t border-zinc-200 dark:border-zinc-800">
                  <input
                    type="text"
                    value={draft.translations?.[translationTab]?.title || ''}
                    onChange={(e) => updateTranslation(translationTab, 'title', e.target.value)}
                    placeholder={`${translationTab.toUpperCase()} Title (Optional)`}
                    className="w-full px-3 py-1.5 text-xs rounded-lg bg-white dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700"
                  />
                  <input
                    type="text"
                    value={draft.translations?.[translationTab]?.subtitle || ''}
                    onChange={(e) => updateTranslation(translationTab, 'subtitle', e.target.value)}
                    placeholder={`${translationTab.toUpperCase()} Subtitle`}
                    className="w-full px-3 py-1.5 text-xs rounded-lg bg-white dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700"
                  />
                  <input
                    type="text"
                    value={draft.translations?.[translationTab]?.compatibility || ''}
                    onChange={(e) =>
                      updateTranslation(translationTab, 'compatibility', e.target.value)
                    }
                    placeholder={`${translationTab.toUpperCase()} Compatibility`}
                    className="w-full px-3 py-1.5 text-xs rounded-lg bg-white dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700"
                  />
                  <textarea
                    rows={3}
                    value={draft.translations?.[translationTab]?.description || ''}
                    onChange={(e) =>
                      updateTranslation(translationTab, 'description', e.target.value)
                    }
                    placeholder={`${translationTab.toUpperCase()} Description`}
                    className="w-full px-3 py-1.5 text-xs rounded-lg bg-white dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700"
                  />
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right Column: 3D Box Appearance & Deliverables */}
        <div className="lg:col-span-5 space-y-6">
          <div className="p-5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#141418] space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold">{labels.boxAppearance}</h3>
              <label className="flex items-center gap-2 text-xs cursor-pointer">
                <input
                  type="checkbox"
                  checked={draft.use3DBox}
                  onChange={(e) => setDraft({ ...draft, use3DBox: e.target.checked })}
                  className="rounded accent-rose-600"
                />
                <span>{labels.use3DBox}</span>
              </label>
            </div>

            <div className="h-52 rounded-xl bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 flex items-center justify-center p-4">
              <SoftwareBox3D
                title={draft.title}
                imageUrl={draft.imageUrl}
                use3DBox={draft.use3DBox}
                boxStyle={draft.boxStyle}
              />
            </div>

            {draft.use3DBox && (
              <div className="space-y-3">
                <div>
                  <label className="block text-xs text-zinc-500 dark:text-zinc-400 mb-1">
                    {labels.colorPreset}
                  </label>
                  <div className="grid grid-cols-2 gap-1.5">
                    {BOX_COLOR_PRESETS.map((preset) => (
                      <button
                        key={preset.label}
                        type="button"
                        onClick={() =>
                          setDraft({
                            ...draft,
                            boxStyle: {
                              ...draft.boxStyle,
                              bgFrom: preset.bgFrom,
                              bgTo: preset.bgTo,
                              spineColor: preset.spineColor,
                              textColor: preset.textColor,
                            },
                          })
                        }
                        className="px-2.5 py-1.5 rounded-lg border border-zinc-200 dark:border-zinc-800 text-[11px] flex items-center gap-2 hover:bg-zinc-50 dark:hover:bg-zinc-800 cursor-pointer"
                      >
                        <span
                          className="w-3 h-3 rounded-full shrink-0"
                          style={{ backgroundColor: preset.spineColor }}
                        />
                        <span className="truncate">{preset.label}</span>
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-xs text-zinc-500 dark:text-zinc-400 mb-1">
                    {labels.badgeText}
                  </label>
                  <input
                    type="text"
                    value={draft.boxStyle.badgeLabel}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        boxStyle: { ...draft.boxStyle, badgeLabel: e.target.value },
                      })
                    }
                    className="w-full px-3 py-1.5 text-xs rounded-lg bg-zinc-50 dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="block text-xs text-zinc-500 dark:text-zinc-400 mb-1">
                {labels.coverPreset}
              </label>
              <select
                value={PRESET_STUDIO_IMAGES.some((p) => p.url === draft.imageUrl) ? draft.imageUrl : ''}
                onChange={(e) => {
                  if (e.target.value) setDraft({ ...draft, imageUrl: e.target.value });
                }}
                className="w-full px-3 py-2 text-xs rounded-lg bg-zinc-50 dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700"
              >
                <option value="">{labels.customUrlOpt}</option>
                {PRESET_STUDIO_IMAGES.map((img) => (
                  <option key={img.url} value={img.url}>
                    {img.label}
                  </option>
                ))}
              </select>
            </div>

            <label className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-medium border border-zinc-300 dark:border-zinc-700 hover:bg-zinc-100 dark:hover:bg-zinc-800 cursor-pointer">
              <Upload className="w-3.5 h-3.5" />
              <span>{labels.uploadImg}</span>
              <input
                type="file"
                accept="image/*"
                onChange={handleImageUpload}
                className="sr-only"
              />
            </label>
          </div>

          <div className="p-5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#141418] space-y-4">
            <h3 className="text-sm font-semibold">{labels.deliverableHeading}</h3>
            {draft.customFileName ? (
              <div className="flex items-center justify-between gap-2 p-2.5 rounded-lg bg-zinc-100 dark:bg-zinc-900 text-xs">
                <span className="font-mono-nums truncate">{draft.customFileName}</span>
                <button
                  type="button"
                  onClick={() =>
                    setDraft({ ...draft, customFileName: undefined, customFileDataUrl: undefined })
                  }
                  className="p-1 text-zinc-500 hover:text-rose-500 cursor-pointer"
                  aria-label="Remove attachment"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            ) : null}
            <label className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-medium border border-zinc-300 dark:border-zinc-700 hover:bg-zinc-100 dark:hover:bg-zinc-800 cursor-pointer">
              <Upload className="w-3.5 h-3.5" />
              <span>{labels.uploadDeliverable}</span>
              <input type="file" onChange={handleDeliverableUpload} className="sr-only" />
            </label>
          </div>

          <div className="p-5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#141418] space-y-3">
            <h3 className="text-sm font-semibold">{labels.optionsHeading}</h3>
            <label className="flex items-center gap-2.5 text-sm cursor-pointer">
              <input
                type="checkbox"
                checked={draft.published}
                onChange={(e) => setDraft({ ...draft, published: e.target.checked })}
                className="rounded accent-rose-600"
              />
              <span>{labels.optPublished}</span>
            </label>
            <label className="flex items-center gap-2.5 text-sm cursor-pointer">
              <input
                type="checkbox"
                checked={Boolean(draft.excludeFromSetDiscount)}
                onChange={(e) => setDraft({ ...draft, excludeFromSetDiscount: e.target.checked })}
                className="rounded accent-rose-600"
              />
              <span>{labels.optExclude}</span>
            </label>
            <label className="flex items-center gap-2.5 text-sm cursor-pointer">
              <input
                type="checkbox"
                checked={Boolean(draft.supportsLutPreview)}
                onChange={(e) => setDraft({ ...draft, supportsLutPreview: e.target.checked })}
                className="rounded accent-rose-600"
              />
              <span>{labels.optLutPreview}</span>
            </label>
          </div>
        </div>
      </div>
    </form>
  );
}
