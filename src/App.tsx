import React, { useState, useEffect } from 'react';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { WhatsAppFloatingButton } from './components/WhatsAppFloatingButton';
import { OrderModal } from './components/OrderModal';
import { QuoteModal } from './components/QuoteModal';

import { HomePage } from './pages/HomePage';
import { AboutPage } from './pages/AboutPage';
import { MenuPage } from './pages/MenuPage';
import { ProductDetailPage } from './pages/ProductDetailPage';
import { ContactPage } from './pages/ContactPage';
import { PrivacyPage } from './pages/PrivacyPage';
import { TermsPage } from './pages/TermsPage';
import { AdminLoginPage } from './pages/AdminLoginPage';
import { AdminDashboardPage } from './pages/AdminDashboardPage';

import { Product, Category, SiteSettings, AdminUser, RecentProject, Testimonial, FAQItem } from './types';
import { dataService } from './services/dataService';
import { supabase } from './lib/supabase';
import { INITIAL_SITE_SETTINGS } from './data/seedData';

export function App() {
  const [currentRoute, setCurrentRoute] = useState<string>(() => {
    return window.location.pathname || '/';
  });

  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [settings, setSettings] = useState<SiteSettings>(INITIAL_SITE_SETTINGS);
  const [recentProjects, setRecentProjects] = useState<RecentProject[]>([]);
  const [testimonials, setTestimonials] = useState<Testimonial[]>([]);
  const [faqs, setFaqs] = useState<FAQItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Authentication state (backed by live Supabase Auth session)
  const [adminUser, setAdminUser] = useState<AdminUser | null>(null);
  const [isCheckingAuth, setIsCheckingAuth] = useState(true);

  // Modal states
  const [selectedProductForOrder, setSelectedProductForOrder] = useState<Product | null>(null);
  const [isOrderModalOpen, setIsOrderModalOpen] = useState(false);
  const [isQuoteModalOpen, setIsQuoteModalOpen] = useState(false);
  const [quotePrefillTitle, setQuotePrefillTitle] = useState<string>('');

  // Navigate function with History API
  const navigate = (route: string) => {
    if (route !== currentRoute) {
      window.history.pushState({}, '', route);
      setCurrentRoute(route);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  // Handle browser back/forward buttons, #admin hash, and discreet Ctrl+Shift+A / Cmd+Shift+A shortcut
  useEffect(() => {
    const handlePopState = () => {
      if (window.location.hash === '#admin') {
        setCurrentRoute('/admin');
      } else {
        setCurrentRoute(window.location.pathname || '/');
      }
      window.scrollTo({ top: 0 });
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === 'a') {
        e.preventDefault();
        window.history.pushState({}, '', '/admin');
        setCurrentRoute('/admin');
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    };

    if (window.location.hash === '#admin') {
      window.history.replaceState({}, '', '/admin');
      setCurrentRoute('/admin');
    }

    window.addEventListener('popstate', handlePopState);
    window.addEventListener('hashchange', handlePopState);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('popstate', handlePopState);
      window.removeEventListener('hashchange', handlePopState);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  // Fetch initial data
  const loadAppData = async () => {
    try {
      const [
        fetchedProducts, 
        fetchedCategories, 
        fetchedSettings,
        fetchedProjects,
        fetchedTestimonials,
        fetchedFaqs
      ] = await Promise.all([
        dataService.getProducts(),
        dataService.getCategories(),
        dataService.getSiteSettings(),
        dataService.getRecentProjects(),
        dataService.getTestimonials(),
        dataService.getFAQs(),
      ]);
      setProducts(fetchedProducts);
      setCategories(fetchedCategories);
      setSettings(fetchedSettings);
      setRecentProjects(fetchedProjects);
      setTestimonials(fetchedTestimonials);
      setFaqs(fetchedFaqs);
    } catch (err) {
      console.error('Failed to load application data:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadAppData();
  }, []);

  // Restore and subscribe to real Supabase Auth admin session
  useEffect(() => {
    let mounted = true;

    const syncSession = async () => {
      try {
        const restored = await dataService.restoreAdminSession();
        if (mounted) {
          setAdminUser(restored);
        }
      } catch (err) {
        console.error('Failed to restore admin session:', err);
        if (mounted) setAdminUser(null);
      } finally {
        if (mounted) setIsCheckingAuth(false);
      }
    };

    syncSession();

    const { data: authListener } = supabase
      ? supabase.auth.onAuthStateChange((event) => {
          if (event === 'SIGNED_OUT') {
            if (mounted) setAdminUser(null);
          } else if (event === 'SIGNED_IN' || event === 'TOKEN_REFRESHED') {
            syncSession();
          }
        })
      : { data: { subscription: null } };

    return () => {
      mounted = false;
      authListener?.subscription?.unsubscribe();
    };
  }, []);

  // Open order modal for a product
  const handleSelectProductForOrder = (product: Product) => {
    setSelectedProductForOrder(product);
    setIsOrderModalOpen(true);
  };

  // Open quote modal with optional prefill
  const handleOpenQuoteModal = (prefillTitle?: string) => {
    setQuotePrefillTitle(prefillTitle || '');
    setIsQuoteModalOpen(true);
  };

  // Logout handler
  const handleLogout = async () => {
    await dataService.logoutAdmin();
    setAdminUser(null);
    navigate('/admin/login');
  };

  // Route parser
  const renderRoute = () => {
    // 1. Admin Dashboard Route
    if (currentRoute === '/admin' || currentRoute.startsWith('/admin/dashboard')) {
      if (isCheckingAuth) {
        return (
          <div className="min-h-[60vh] flex items-center justify-center">
            <div className="w-8 h-8 border-4 border-neutral-200 border-t-[#D71920] rounded-full animate-spin" />
          </div>
        );
      }
      if (!adminUser) {
        return (
          <AdminLoginPage
            onLoginSuccess={(user) => {
              setAdminUser(user);
              navigate('/admin');
            }}
            navigate={navigate}
          />
        );
      }
      return (
        <AdminDashboardPage
          adminUser={adminUser}
          products={products}
          categories={categories}
          recentProjects={recentProjects}
          testimonials={testimonials}
          faqs={faqs}
          settings={settings}
          onRefreshData={loadAppData}
          onLogout={handleLogout}
          navigate={navigate}
        />
      );
    }

    // 2. Admin Login Route
    if (currentRoute === '/admin/login') {
      if (adminUser) {
        navigate('/admin');
        return null;
      }
      return (
        <AdminLoginPage
          onLoginSuccess={(user) => {
            setAdminUser(user);
            navigate('/admin');
          }}
          navigate={navigate}
        />
      );
    }

    // 3. Product Detail Route: /product/:slug
    if (currentRoute.startsWith('/product/')) {
      const rawSlug = currentRoute.replace('/product/', '').split('?')[0].replace(/\/+$/, '');
      let slug = rawSlug;
      try {
        slug = decodeURIComponent(rawSlug);
      } catch {
        slug = rawSlug;
      }
      return (
        <ProductDetailPage
          slug={slug}
          products={products}
          categories={categories}
          navigate={navigate}
          onSelectProductForOrder={handleSelectProductForOrder}
        />
      );
    }

    // 4. Menu / Catalogue Route
    if (currentRoute === '/menu' || currentRoute.startsWith('/menu')) {
      const queryIndex = currentRoute.indexOf('?');
      const urlParams = new URLSearchParams(
        queryIndex >= 0 ? currentRoute.slice(queryIndex + 1) : window.location.search
      );
      const catSlug = urlParams.get('category') || '';
      const searchParam = urlParams.get('search') || '';
      return (
        <MenuPage
          products={products}
          categories={categories}
          initialCategorySlug={catSlug}
          initialSearchQuery={searchParam}
          navigate={navigate}
          onSelectProductForOrder={handleSelectProductForOrder}
        />
      );
    }

    // 5. About Us Route
    if (currentRoute === '/about') {
      return <AboutPage navigate={navigate} />;
    }

    // 6. Contact Route
    if (currentRoute === '/contact') {
      return <ContactPage settings={settings} />;
    }

    // 7. Privacy Policy Route
    if (currentRoute === '/privacy') {
      return <PrivacyPage />;
    }

    // 8. Terms and Conditions Route
    if (currentRoute === '/terms') {
      return <TermsPage />;
    }

    // 9. Default / Home Route
    return (
      <HomePage
        products={products}
        recentProjects={recentProjects}
        testimonials={testimonials}
        faqs={faqs}
        settings={settings}
        navigate={navigate}
        onSelectProductForOrder={handleSelectProductForOrder}
        onOpenQuoteModal={handleOpenQuoteModal}
      />
    );
  };

  const isAdminView = currentRoute.startsWith('/admin') && adminUser !== null;

  return (
    <div className="min-h-screen flex flex-col bg-white text-[#151515] font-sans antialiased">
      {/* Header (hidden in full admin dashboard view for clean workspace) */}
      {!isAdminView && (
        <Header
          currentRoute={currentRoute}
          navigate={navigate}
          onOpenQuoteModal={() => handleOpenQuoteModal()}
          settings={settings}
          products={products}
        />
      )}

      {/* Main Page Content */}
      <main className="flex-1">
        {isLoading ? (
          <div className="min-h-[60vh] flex flex-col items-center justify-center space-y-3">
            <div className="w-8 h-8 border-3 border-[#D71920] border-t-transparent rounded-full animate-spin" />
            <p className="text-xs text-neutral-500 font-mono">Loading The Paraclete Print Shop...</p>
          </div>
        ) : (
          renderRoute()
        )}
      </main>

      {/* Footer (hidden in full admin view) */}
      {!isAdminView && (
        <Footer
          navigate={navigate}
          settings={settings}
          categories={categories}
        />
      )}

      {/* Floating WhatsApp Action Button */}
      {!isAdminView && (
        <WhatsAppFloatingButton whatsappNumber={settings.whatsapp_number} />
      )}

      {/* Ordering Modal */}
      <OrderModal
        product={selectedProductForOrder}
        isOpen={isOrderModalOpen}
        onClose={() => {
          setIsOrderModalOpen(false);
          setSelectedProductForOrder(null);
        }}
      />

      {/* Quote Request Modal */}
      <QuoteModal
        isOpen={isQuoteModalOpen}
        onClose={() => setIsQuoteModalOpen(false)}
      />
    </div>
  );
}

export default App;
