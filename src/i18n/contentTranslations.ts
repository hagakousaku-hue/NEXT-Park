import {
  DigitalProduct,
  Language,
  NewsItem,
  NewsTranslation,
  ProductTranslation,
  SetDiscountConfig,
  SiteSettings,
  TermsConfig,
  TutorialItem,
  TutorialTranslation,
} from '../types/shop';

const DEFAULT_PRODUCT_TRANSLATIONS: Record<
  string,
  { en: ProductTranslation; zh: ProductTranslation }
> = {
  'prod-youtube-creator': {
    en: {
      subtitle: 'All-in-one titles, animations, and transitions built to speed up YouTube editing.',
      description:
        'A flagship DaVinci Resolve plugin suite packed with animated titles, split screens, sound-synced transitions, and subscribe callouts for fast, polished creator workflows.',
      compatibility: 'DaVinci Resolve 18 / 19 (Free & Studio)',
    },
    zh: {
      subtitle: '专为提升 YouTube 与视频剪辑效率打造的字幕、动画与转场综合套装。',
      description:
        '集成了动态标题字幕、分屏布局、音效联动转场以及订阅提示动画的 DaVinci Resolve 旗舰插件包，大幅缩短剪辑时间。',
      compatibility: 'DaVinci Resolve 18 / 19（免费版与 Studio 版通用）',
    },
  },
  'prod-master-font-bundle': {
    en: {
      subtitle: 'Complete 2-pack title & font bundle combining Business and Mega Font editions.',
      description:
        'An all-purpose commercial title & font bundle covering business explainers, vlogs, and high-impact entertainment edits. (Bundle excluded from Set Discount.)',
      compatibility: 'DaVinci Resolve 18+ / macOS / Windows',
    },
    zh: {
      subtitle: '包含商务与超级字体两大系列的完整商业字体与标题合集。',
      description:
        '覆盖商务解说、Vlog 与娱乐节目等多种风格的全能商业字体及标题套装。（组合套装不参与额外套装折扣）',
      compatibility: 'DaVinci Resolve 18+ / macOS / Windows',
    },
  },
  'prod-pro-font-pack': {
    en: {
      subtitle: 'Broadcast-grade animated title templates with crisp outlines and depth.',
      description:
        'Drop in bold outlined captions, 3D drop shadows, neon glows, and metallic gradient text directly from the DaVinci Resolve Inspector.',
      compatibility: 'DaVinci Resolve 18 / 19',
    },
    zh: {
      subtitle: '兼具高辨识度与质感表现的专业级动态标题与字幕套装。',
      description:
        '可在 DaVinci Resolve 检查器中一键调用立体描边、投影、霓虹发光与金属渐变文字效果，满足专业成片标准。',
      compatibility: 'DaVinci Resolve 18 / 19',
    },
  },
  'prod-cool-text-pack': {
    en: {
      subtitle: '30 minimal & cinematic kinetic typography presets for vlogs and films.',
      description:
        'Refined kinetic typography supporting both horizontal and vertical layouts—crafted for cinematic openings, weddings, and music videos.',
      compatibility: 'DaVinci Resolve 18 / 19',
    },
    zh: {
      subtitle: '适用于 Vlog、婚礼与电影感短片的 30 款极简动态排版字幕预设。',
      description:
        '兼顾克制美学与视觉记忆点的动态文字模板，支持横竖屏切换，轻松打造电影感片头与章节转场。',
      compatibility: 'DaVinci Resolve 18 / 19',
    },
  },
  'prod-text-base-pack': {
    en: {
      subtitle: 'Auto-resizing subtitle boxes, markers, and callouts for explainer videos.',
      description:
        'Smart text backgrounds and highlighter underlines that automatically adapt to your caption length—ideal for tutorials and educational content.',
      compatibility: 'DaVinci Resolve 18 / 19',
    },
    zh: {
      subtitle: '适合教学与解说视频的自适应文字底框、荧光标注与气泡组件。',
      description:
        '根据文字长度自动伸缩背景框与下划线的智能字幕底板套装，包含黑板风、荧光笔与毛玻璃等多种样式。',
      compatibility: 'DaVinci Resolve 18 / 19',
    },
  },
  'prod-background-pack': {
    en: {
      subtitle: '60fps seamless looping animated backgrounds & motion generators.',
      description:
        'Customizable grid, gradient, and particle generators designed to sit cleanly behind titles or chapter cards inside DaVinci Resolve.',
      compatibility: 'DaVinci Resolve 18 / 19',
    },
    zh: {
      subtitle: '支持 60fps 无缝循环的动态背景与网格生成器素材包。',
      description:
        '专为字幕衬底与片头画面设计的网格、渐变与粒子背景生成器，所有配色均可在 Resolve 内自由调整。',
      compatibility: 'DaVinci Resolve 18 / 19',
    },
  },
  'prod-tracker-pack': {
    en: {
      subtitle: '3D callout lines and motion-tracking macros that lock onto subjects.',
      description:
        'Smoothly track vehicles, gear, or people with clean geometric callout lines and floating labels for product reviews and commercials.',
      compatibility: 'DaVinci Resolve 18 / 19',
    },
    zh: {
      subtitle: '可精准追踪画面主体的 3D 指示线与运动追踪宏插件。',
      description:
        '让线条与标注文字流畅跟随汽车、数码产品或人物移动，非常适合科技评测与商业宣传片制作。',
      compatibility: 'DaVinci Resolve 18 / 19',
    },
  },
  'prod-keynote-pack': {
    en: {
      subtitle: 'Clean UI charts, slides, and infographic animations for SaaS & tech videos.',
      description:
        'Build crisp animated graphs, device frames, and bulleted presentation slides right inside your video timeline.',
      compatibility: 'DaVinci Resolve 18 / 19',
    },
    zh: {
      subtitle: '适用于产品介绍与商业演示的极简图表、幻灯片与信息图动画素材。',
      description:
        '无需切换外部软件，直接在时间线内创建动态数据图表、设备展示框与分点演示卡片。',
      compatibility: 'DaVinci Resolve 18 / 19',
    },
  },
  'prod-dji-osmo-lut': {
    en: {
      subtitle: 'Dedicated film-look LUTs calibrated for DJI Osmo Pocket 3 / Action 4 D-Log M.',
      description:
        'Unlock rich cinema-grade dynamic range and natural skin tones from compact D-Log M 10-bit footage with one click.',
      compatibility: 'DaVinci Resolve / Premiere Pro / FCP / DJI Mimo',
    },
    zh: {
      subtitle: '专为大疆 Osmo Pocket 3 / Action 4 D-Log M 调校的电影胶片 LUT。',
      description:
        '一键赋予 D-Log M 10-bit 素材电影机般的宽容度层次与自然肤色表现，兼顾昼夜多种光线场景。',
      compatibility: 'DaVinci Resolve / Premiere Pro / FCP / DJI Mimo',
    },
  },
  'prod-tokyo-film-lut': {
    en: {
      subtitle: '12 cinema film emulation LUTs tailored for Sony S-Log3 / S-Gamut3.Cine.',
      description:
        'Eliminate unwanted green casts and achieve warm 35mm film highlights with deep teal-slate shadows. Supports in-camera Sony User LUT import.',
      compatibility: 'DaVinci Resolve / Premiere Pro / FCP / Sony Camera',
    },
    zh: {
      subtitle: '专为 Sony FX3 / α7S III / ZV-E1 S-Log3 打造的 12 款电影色彩 LUT。',
      description:
        '精准抑制常见偏绿问题，呈现 35mm 胶片般柔和的高光过渡与深邃暗部层次，支持导入相机机内监看。',
      compatibility: 'DaVinci Resolve / Premiere Pro / FCP / Sony 相机',
    },
  },
  'prod-lightroom-proraw': {
    en: {
      subtitle: '16 editorial presets tuned for Apple ProRAW on Lightroom Desktop & Mobile.',
      description:
        'Precision tone curves and color grading profiles tailored for iPhone ProRAW DNG files across architecture, street, and portrait photography.',
      compatibility: 'Adobe Lightroom Classic / CC / Lightroom Mobile',
    },
    zh: {
      subtitle: '专为 Apple ProRAW 调校的 16 款桌面与移动端 Lightroom 预设。',
      description:
        '针对 iPhone ProRAW DNG 的宽容度优化色调曲线与色彩混合，轻松赋予建筑、街拍与人像杂志级高级质感。',
      compatibility: 'Adobe Lightroom Classic / CC / Lightroom Mobile',
    },
  },
};

const DEFAULT_NEWS_TRANSLATIONS: Record<string, { en: NewsTranslation; zh: NewsTranslation }> = {
  'news-1': {
    en: {
      title: 'PRO FONT PACK, Cool Text Pack, Text Base Pack & Background Pack Now Available',
      date: 'November 25, 2026',
      summary:
        'Four new DaVinci Resolve title, subtitle base, and looping background packs are now available for instant download.',
      body:
        'We are excited to release four brand-new packages designed to elevate your editing speed and visual polish: PRO FONT PACK, Cool Text Pack, Text Base Pack, and Background Pack.\n\nAll packs support both DaVinci Resolve 18/19 Free and Studio editions—simply double-click the .drfx file to install immediately. Eligible for automatic Set Discount savings when bundled together.',
    },
    zh: {
      title: 'PRO FONT PACK、Cool Text Pack、Text Base Pack 与 Background Pack 正式发售',
      date: '2026年11月25日',
      summary:
        '四款面向 DaVinci Resolve 的全新标题字幕与动态背景套装现已上线，购买后即可立即下载。',
      body:
        '全新发布的四款制作套装「PRO FONT PACK」「Cool Text Pack」「Text Base Pack」「Background Pack」现已正式开放购买。\n\n全部支持 DaVinci Resolve 18/19 免费版与 Studio 版，双击 .drfx 文件即可快速安装，并支持在套装折扣区组合享受最高 20% 优惠。',
    },
  },
  'news-2': {
    en: {
      title: 'New Color Profiles for DJI Osmo Pocket 3 & Apple Log Released',
      date: 'October 14, 2026',
      summary:
        'One-click filmic LUTs calibrated for D-Log M and Apple Log footage are now live in the Colors section.',
      body:
        'Our latest LUT collections for compact cinema cameras and iPhone Apple Log deliver smooth highlight roll-off and natural skin reproduction right out of the box.',
    },
    zh: {
      title: 'DJI Osmo Pocket 3 / Apple Log 专属色彩预设正式上线',
      date: '2026年10月14日',
      summary: '专为 D-Log M 与 Apple Log 拍摄素材调校的电影胶片 LUT 现已上架 Colors 专区。',
      body:
        '全新针对便携相机与 iPhone Apple Log 的 LUT 合集，在保留自然肤色的同时带来电影机般的高光过渡与立体反差。',
    },
  },
  'news-3': {
    en: {
      title: 'Introducing Interactive Set Discount: Save Up to 20%',
      date: 'September 28, 2026',
      summary:
        'Get 10% off 2 items, 15% off 3–4 items, and 20% off 5+ items with our real-time Set Discount simulator.',
      body:
        'Mix and match any eligible plugins and LUT packs to build your custom creator toolkit and preview your automatic discount live before checking out.',
    },
    zh: {
      title: '全新交互式套装折扣功能上线：多买最高立减 20%',
      date: '2026年9月28日',
      summary: '选购 2 件享 10% OFF、3~4 件享 15% OFF、5 件以上享 20% OFF，实时试算优惠金额。',
      body:
        '您可以在首页的「TRY THE SET DISCOUNT」区域自由组合所需插件与 LUT，系统将自动计算折扣并支持一键加入购物车。',
    },
  },
};

const DEFAULT_TUTORIAL_TRANSLATIONS: Record<
  string,
  { en: TutorialTranslation; zh: TutorialTranslation }
> = {
  'tut-v1': {
    en: {
      title: 'PRO FONT PACK',
      subtitle: 'Watch Video Guide',
      content:
        'Step-by-step walkthrough on installing the font files and customizing kerning, outlines, and animation speed inside DaVinci Resolve Fusion title templates.',
    },
    zh: {
      title: 'PRO FONT PACK',
      subtitle: '观看教程视频',
      content:
        '详细演示字体安装流程，以及如何在 DaVinci Resolve 的 Fusion 字幕模板中微调字距、描边与动画速度。',
    },
  },
  'tut-v2': {
    en: {
      title: 'YouTube Creator Pack',
      subtitle: 'Watch Video Guide',
      content:
        'Learn how to drop emphasis callouts, chapter transitions, and subscribe animations onto your timeline and match your channel brand colors.',
    },
    zh: {
      title: 'YouTube Creator Pack',
      subtitle: '观看教程视频',
      content:
        '演示如何在时间线中快速布置重点提示字幕、章节转场与订阅动画，并统一修改为频道专属配色。',
    },
  },
  'tut-v3': {
    en: {
      title: 'Cool Text Pack',
      subtitle: 'Watch Video Guide',
      content:
        'Practical tips for pairing minimal kinetic titles with vlogs and wedding films, including glow and backdrop blur adjustments.',
    },
    zh: {
      title: 'Cool Text Pack',
      subtitle: '观看教程视频',
      content:
        '分享极简动态文字模板在 Vlog 与婚礼影片中的使用技巧，包含背景模糊与辉光强度的精细调节方法。',
    },
  },
  'tut-b1': {
    en: {
      title: 'How to Install & Use Lightroom Presets',
      subtitle: 'Read Article',
      date: 'September 29, 2026',
      content:
        'After unzipping your download, import the .xmp files directly into Lightroom Classic or Lightroom Mobile and fine-tune exposure for natural skin tones.',
    },
    zh: {
      title: 'Lightroom 预设安装与使用指南',
      subtitle: '阅读文章',
      date: '2026年9月29日',
      content:
        '解压下载包后，将 .xmp 预设一键导入 Lightroom Classic 或手机版 Lightroom，并结合肤色保护预设完成自然调色。',
    },
  },
  'tut-b2': {
    en: {
      title: 'Importing Custom LUTs into Sony Cameras',
      subtitle: 'Read Article',
      date: 'September 29, 2026',
      content:
        'How to load .cube User LUT files onto an SD card for live S-Log3 monitoring on Sony α7S III, FX3, and ZV-E1 cameras.',
    },
    zh: {
      title: '如何将自定义 LUT 导入 Sony 相机监看',
      subtitle: '阅读文章',
      date: '2026年9月29日',
      content:
        '介绍通过 SD 卡将 .cube 文件载入 Sony α7S III / FX3 / ZV-E1 相机用户 LUT 功能，在 S-Log3 拍摄时实时预览成片色彩。',
    },
  },
  'tut-b3': {
    en: {
      title: 'Apple ProRAW Preset Pack Installation Guide',
      subtitle: 'Read Article',
      date: 'September 24, 2026',
      content:
        'Maximize iPhone ProRAW DNG dynamic range with recommended exposure offsets and one-tap Lightroom presets.',
    },
    zh: {
      title: 'Apple ProRAW 预设包安装指南｜Lightroom…',
      subtitle: '阅读文章',
      date: '2026年9月24日',
      content:
        '充分利用 iPhone ProRAW DNG 的宽广动态范围，配合推荐曝光微调与预设实现通透高光与丰富暗部细节。',
    },
  },
};

export function localizeProduct(product: DigitalProduct, lang: Language): DigitalProduct {
  if (lang === 'ja') return product;
  const custom = product.translations?.[lang];
  const fallback = DEFAULT_PRODUCT_TRANSLATIONS[product.id]?.[lang];
  return {
    ...product,
    title: custom?.title || fallback?.title || product.title,
    subtitle: custom?.subtitle || fallback?.subtitle || product.subtitle,
    description: custom?.description || fallback?.description || product.description,
    compatibility: custom?.compatibility || fallback?.compatibility || product.compatibility,
  };
}

export function localizeNews(item: NewsItem, lang: Language): NewsItem {
  if (lang === 'ja') return item;
  const custom = item.translations?.[lang];
  const fallback = DEFAULT_NEWS_TRANSLATIONS[item.id]?.[lang];
  return {
    ...item,
    title: custom?.title || fallback?.title || item.title,
    date: custom?.date || fallback?.date || item.date,
    summary: custom?.summary || fallback?.summary || item.summary,
    body: custom?.body || fallback?.body || item.body,
  };
}

export function localizeTutorial(item: TutorialItem, lang: Language): TutorialItem {
  if (lang === 'ja') return item;
  const custom = item.translations?.[lang];
  const fallback = DEFAULT_TUTORIAL_TRANSLATIONS[item.id]?.[lang];
  return {
    ...item,
    title: custom?.title || fallback?.title || item.title,
    subtitle: custom?.subtitle || fallback?.subtitle || item.subtitle,
    date: custom?.date || fallback?.date || item.date,
    content: custom?.content || fallback?.content || item.content,
  };
}

export function localizeSetDiscount(config: SetDiscountConfig, lang: Language): SetDiscountConfig {
  if (lang === 'ja') return config;
  const custom = config.translations?.[lang];
  const defaultHeadline =
    lang === 'en'
      ? 'Pick & preview your bundle discount.'
      : '自由搭配，实时试算套装折扣。';
  const defaultFootnote =
    lang === 'en'
      ? '*Bundle packs are excluded from set discount tiers and item counts. Final pricing is confirmed in your cart.'
      : '※组合套装商品不参与套装折扣，亦不计入件数统计。最终价格以购物车结算为准。';

  return {
    ...config,
    eyebrow: custom?.eyebrow || config.eyebrow,
    headline: custom?.headline || defaultHeadline,
    footnote: custom?.footnote || defaultFootnote,
  };
}

export function localizeSettings(settings: SiteSettings, lang: Language): SiteSettings {
  if (lang === 'ja') return settings;
  const custom = settings.translations?.[lang];
  const defaults =
    lang === 'en'
      ? {
          tagline: 'LUTs, Color Presets & DaVinci Resolve Plugins',
          announcementText: 'Instant digital download — Save up to 20% with Set Discounts',
          tutorialsSubtitle: 'Learn how to install and master each pack with videos and guides.',
          footerDescription:
            'Digital download store offering DaVinci Resolve plugins, camera Log LUTs, and creator font packs.',
        }
      : {
          tagline: 'LUT、调色预设与 DaVinci Resolve 插件数字商店',
          announcementText: '全站商品付款后即时下载 — 自由组合最高享 20% 套装折扣',
          tutorialsSubtitle: '通过视频与图文指南快速掌握每款插件与预设的使用方法。',
          footerDescription:
            '专注于 DaVinci Resolve 插件、相机 Log LUT 与创意字体包的数字下载专卖店。',
        };

  return {
    ...settings,
    tagline: custom?.tagline || defaults.tagline,
    announcementText: custom?.announcementText || defaults.announcementText,
    tutorialsSubtitle: custom?.tutorialsSubtitle || defaults.tutorialsSubtitle,
    footerDescription: custom?.footerDescription || defaults.footerDescription,
  };
}

export function localizeTerms(terms: TermsConfig, lang: Language): TermsConfig {
  if (lang === 'ja') return terms;
  const custom = terms.translations?.[lang];
  const defaultEn = {
    title: 'Terms of Service & Digital Asset License',
    checkboxLabel: 'I agree to the Terms of Service and Digital Download License',
    content: `Article 1 (Nature of Digital Products & No Refunds)
All products sold in this store (LUTs, DaVinci Resolve plugins, fonts, sound packs) are downloadable digital assets. Due to the nature of digital downloads, cancellations, returns, or refunds cannot be accepted once payment is completed and download access is issued. Please verify software compatibility before purchasing.

Article 2 (Member Account & Download Access)
An authenticated member account is required to complete checkout and manage your download library. Immediately after in-site checkout, you can download your ZIP archive directly from the confirmation view or your Downloads Library.

Article 3 (Commercial & Personal License Grant)
You (or a single production seat managed by the purchasing organization) are granted a perpetual, worldwide license to use purchased assets in personal and commercial projects (YouTube, social media, commercials, client productions).

Article 4 (Prohibited Uses)
Redistribution, resale, sublicensing, sharing on public drives, or repackaging raw asset files (.cube, .drfx, presets, fonts, audio) as competing asset packs is strictly prohibited.`,
  };
  const defaultZh = {
    title: '数字内容使用条款与授权协议',
    checkboxLabel: '我已阅读并同意《使用条款与数字资产授权协议》',
    content: `第一条（数字商品性质与退换说明）
本商店销售的所有商品（LUT、DaVinci Resolve 插件、字体及音效包等）均为可即时下载的数字内容。鉴于数字产品的特殊性质，付款完成并签发下载权限后不支持退货、退款或取消订单。购买前请务必确认您的软件版本与系统兼容性。

第二条（会员登录与下载管理）
完成购买及随时重新下载历史资源均需登录会员账号。在本站完成付款后，您可以立即在完成页面或「已购下载」资源库中下载完整的 ZIP 文件包。

第三条（个人与商业使用授权）
仅限购买者本人（或采购企业名下的单一制作席位）在全球范围内无限期用于个人创作及商业项目（包括 YouTube、社交媒体、广告及客户委托制作等）。

第四条（禁止行为）
严禁将下载的插件、LUT（.cube）、预设、字体或音频原始文件进行二次分发、转售、公开发布、上传至共享网盘，或重新打包作为素材库进行销售。`,
  };
  const fallback = lang === 'en' ? defaultEn : defaultZh;
  return {
    ...terms,
    title: custom?.title || fallback.title,
    checkboxLabel: fallback.checkboxLabel,
    content: custom?.content || fallback.content,
  };
}
