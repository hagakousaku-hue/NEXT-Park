/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useState } from 'react';
import { localizeSettings } from './i18n/contentTranslations';
import { UI_TRANSLATIONS, useLanguage } from './i18n/translations';
import { ContactPage } from './pages/ContactPage';
import { SiteEditorPage } from './pages/SiteEditorPage';
import { StorefrontPage } from './pages/StorefrontPage';
import { useAuthStore } from './store/useAuthStore';
import { useShopStore } from './store/useShopStore';

type AppRoute = 'storefront' | 'contact' | 'editor';

function getRouteFromLocation(): AppRoute {
  const path = window.location.pathname.toLowerCase();
  const hash = window.location.hash.toLowerCase();
  if (
    path.startsWith('/editor') ||
    path.startsWith('/admin') ||
    hash.startsWith('#/editor') ||
    hash.startsWith('#/admin')
  ) {
    return 'editor';
  }
  if (path.startsWith('/contact') || hash.startsWith('#/contact')) {
    return 'contact';
  }
  return 'storefront';
}

export default function App() {
  const [route, setRoute] = useState<AppRoute>(getRouteFromLocation);
  const { lang, setLang } = useLanguage();
  const { currentUser, members, register, login, loginDemoMember, logout } = useAuthStore();
  const {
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
  } = useShopStore(lang);

  useEffect(() => {
    const onPopState = () => {
      setRoute(getRouteFromLocation());
    };
    window.addEventListener('popstate', onPopState);
    window.addEventListener('hashchange', onPopState);
    return () => {
      window.removeEventListener('popstate', onPopState);
      window.removeEventListener('hashchange', onPopState);
    };
  }, []);

  useEffect(() => {
    const localizedSettings = localizeSettings(store.settings, lang);
    const t = UI_TRANSLATIONS[lang];
    const prefix =
      route === 'editor'
        ? `${t.editorStudioSuffix} | `
        : route === 'contact'
        ? `${t.contactHeading} | `
        : '';
    document.title = `${prefix}${localizedSettings.brandName} — ${localizedSettings.tagline}`;
  }, [route, lang, store.settings]);

  const navigateTo = (target: AppRoute, sectionId?: string) => {
    const nextUrl = target === 'editor' ? '/editor' : target === 'contact' ? '/contact' : '/';
    if (window.location.pathname !== nextUrl) {
      window.history.pushState({}, '', nextUrl);
    }
    setRoute(target);
    if (target === 'storefront' && sectionId) {
      window.setTimeout(() => {
        const el = document.getElementById(sectionId);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth' });
        } else {
          window.scrollTo({ top: 0, behavior: 'auto' });
        }
      }, 60);
    } else {
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  };

  if (route === 'editor') {
    return (
      <SiteEditorPage
        store={store}
        members={members}
        lang={lang}
        onChangeLang={setLang}
        onUpdateSettings={updateSettings}
        onUpdateSetDiscount={updateSetDiscount}
        onUpdateCoupons={updateCoupons}
        onAddProduct={addProduct}
        onUpdateProduct={updateProduct}
        onDeleteProduct={deleteProduct}
        onMoveProduct={moveProduct}
        onAddNews={addNews}
        onUpdateNews={updateNews}
        onDeleteNews={deleteNews}
        onAddTutorial={addTutorial}
        onUpdateTutorial={updateTutorial}
        onDeleteTutorial={deleteTutorial}
        onResetStore={resetToDefault}
        onImportStore={importStoreState}
        onNavigateStorefront={() => navigateTo('storefront')}
      />
    );
  }

  if (route === 'contact') {
    return (
      <ContactPage
        settings={store.settings}
        products={store.products}
        setDiscount={store.setDiscount}
        coupons={store.coupons}
        orders={store.orders}
        cartTotals={cartTotals}
        currentUser={currentUser}
        lang={lang}
        onChangeLang={setLang}
        onLogin={login}
        onRegister={register}
        onDemoLogin={loginDemoMember}
        onLogout={logout}
        onRemoveFromCart={removeFromCart}
        onCheckout={completeDigitalCheckout}
        onNavigateStorefront={(sectionId) => navigateTo('storefront', sectionId)}
      />
    );
  }

  return (
    <StorefrontPage
      settings={store.settings}
      products={store.products}
      news={store.news}
      tutorials={store.tutorials}
      setDiscount={store.setDiscount}
      coupons={store.coupons}
      orders={store.orders}
      cartIds={cartIds}
      cartTotals={cartTotals}
      purchasedProductIds={purchasedProductIds}
      currentUser={currentUser}
      lang={lang}
      onChangeLang={setLang}
      onLogin={login}
      onRegister={register}
      onDemoLogin={loginDemoMember}
      onLogout={logout}
      onAddToCart={addToCart}
      onAddManyToCart={addManyToCart}
      onRemoveFromCart={removeFromCart}
      onCheckout={completeDigitalCheckout}
      onNavigateContact={() => navigateTo('contact')}
    />
  );
}
