import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ARTICLES,
  NAV_SECTIONS,
  type Article,
  type NavSectionId,
  type Product,
  type ProductCategory,
} from './data/meowmoriesData';
import { prefersReducedMotion, scrollToSection } from './utils/interactions';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { ShopSection } from './components/ShopSection';
import { PhotoboothVideoSection } from './components/PhotoboothVideoSection';
import { HelpSection } from './components/HelpSection';
import { SiteFooter } from './components/ContactFooterSection';
import { ShopPage } from '../../../pages/ShopPage';
import { BlogPage } from '../../../pages/BlogPage';
import { ArticlePage } from '../../../pages/ArticlePage';
import { HelpPage } from '../../../pages/HelpPage';
import { ContactPage } from '../../../pages/ContactPage';
import {
  ArticleModal,
  BackToTopButton,
  QuickViewModal,
  ScrollProgressBar,
  ToastNotification,
} from './components/ModalsAndUtils';

type PageRoute = 'home' | 'shop' | 'blog' | 'article' | 'help' | 'contact';

function parseHashRoute(): { page: PageRoute; article: Article | null; section?: NavSectionId } {
  if (typeof window === 'undefined') {
    return { page: 'home', article: null };
  }
  const raw = window.location.hash || '';
  if (raw === '#/shop' || raw.startsWith('#/shop?')) {
    return { page: 'shop', article: null };
  }
  if (raw === '#/blog' || raw.startsWith('#/blog?')) {
    return { page: 'blog', article: null };
  }
  if (raw.startsWith('#/blog/')) {
    const id = decodeURIComponent(raw.slice('#/blog/'.length).split('?')[0]);
    const found = ARTICLES.find((a) => a.id === id) || null;
    if (found) {
      return { page: 'article', article: found };
    }
    return { page: 'blog', article: null };
  }
  if (raw.startsWith('#/article/')) {
    const id = decodeURIComponent(raw.slice('#/article/'.length).split('?')[0]);
    const found = ARTICLES.find((a) => a.id === id) || null;
    if (found) {
      return { page: 'article', article: found };
    }
    return { page: 'blog', article: null };
  }
  if (raw === '#/help' || raw.startsWith('#/help?')) {
    return { page: 'help', article: null };
  }
  if (raw === '#/contact' || raw.startsWith('#/contact?')) {
    return { page: 'contact', article: null };
  }
  const sec = raw.replace(/^#/, '') as NavSectionId;
  if (NAV_SECTIONS.includes(sec)) {
    return { page: 'home', article: null, section: sec };
  }
  return { page: 'home', article: null };
}

export default function App() {
  const initialRoute = parseHashRoute();
  const [currentPage, setCurrentPage] = useState<PageRoute>(initialRoute.page);
  const [activeNav, setActiveNav] = useState<NavSectionId>(initialRoute.section || 'home');
  const [activeCategory, setActiveCategory] = useState<ProductCategory>('Semua');
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearchOpen, setIsSearchOpen] = useState(false);

  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);
  const [selectedArticle, setSelectedArticle] = useState<Article | null>(initialRoute.article);
  const [modalArticle, setModalArticle] = useState<Article | null>(null);

  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const [headerScrolled, setHeaderScrolled] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [showBackToTop, setShowBackToTop] = useState(false);
  const reducedMotion = prefersReducedMotion();

  const showToast = useCallback((message: string) => {
    setToastMessage(message);
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToastMessage(null);
      toastTimerRef.current = null;
    }, 3200);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const scrollTop = useCallback(() => {
    window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' });
  }, [reducedMotion]);

  const handleNavigate = useCallback(
    (page: 'home' | 'shop' | 'blog' | 'help' | 'contact', section?: NavSectionId) => {
      if (page === 'home') {
        const targetSection = section || 'home';
        const nextHash = `#${targetSection}`;
        if (window.location.hash !== nextHash) {
          window.history.pushState(null, '', nextHash);
        }
        setCurrentPage('home');
        setActiveNav(targetSection);
        if (targetSection === 'home') {
          scrollTop();
        } else {
          window.setTimeout(() => scrollToSection(targetSection), 60);
        }
        return;
      }

      const nextHash = `#/${page}`;
      if (window.location.hash !== nextHash) {
        window.history.pushState(null, '', nextHash);
      }
      setCurrentPage(page);
      setActiveNav(page);
      scrollTop();
    },
    [scrollTop]
  );

  const handleOpenShopPage = useCallback(() => {
    handleNavigate('shop');
  }, [handleNavigate]);

  const handleOpenBlogPage = useCallback(() => {
    handleNavigate('blog');
  }, [handleNavigate]);

  const handleOpenHelpPage = useCallback(() => {
    handleNavigate('help');
  }, [handleNavigate]);

  const handleOpenContactPage = useCallback(() => {
    handleNavigate('contact');
  }, [handleNavigate]);

  const handleSelectCategoryAndNavigate = useCallback(
    (category: ProductCategory) => {
      setActiveCategory(category);
      handleNavigate('shop');
    },
    [handleNavigate]
  );

  const handleOpenArticle = useCallback(
    (article: Article) => {
      setSelectedArticle(article);
      const nextHash = `#/blog/${encodeURIComponent(article.id)}`;
      if (window.location.hash !== nextHash) {
        window.history.pushState(null, '', nextHash);
      }
      setCurrentPage('article');
      setActiveNav('blog');
      scrollTop();
    },
    [scrollTop]
  );

  const handleNavigateHome = useCallback(
    (section?: NavSectionId) => {
      handleNavigate('home', section);
    },
    [handleNavigate]
  );

  // Sync with browser back/forward hash navigation
  useEffect(() => {
    const onHashChange = () => {
      const route = parseHashRoute();
      setCurrentPage(route.page);
      if (route.article) {
        setSelectedArticle(route.article);
      }
      if (route.page === 'home') {
        const target = route.section || 'home';
        setActiveNav(target);
        if (target !== 'home') {
          window.setTimeout(() => scrollToSection(target), 60);
        }
      } else if (route.page === 'article') {
        setActiveNav('blog');
      } else {
        setActiveNav(route.page);
      }
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  // Scroll progress, header shadow, back-to-top button, and home section spy
  useEffect(() => {
    const handleScroll = () => {
      const y = window.scrollY;
      setHeaderScrolled(y > 12);
      setShowBackToTop(y > 420);

      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const progress = docHeight > 0 ? Math.min(1, Math.max(0, y / docHeight)) : 0;
      setScrollProgress(progress);

      if (currentPage === 'home') {
        const pivot = window.innerHeight * 0.35;
        let current: NavSectionId = 'home';
        for (const id of NAV_SECTIONS) {
          const el = document.getElementById(id);
          if (!el) continue;
          const rect = el.getBoundingClientRect();
          if (rect.top <= pivot) {
            current = id;
          }
        }
        setActiveNav(current);
      }
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleScroll);
    };
  }, [currentPage]);

  // Bidirectional IntersectionObserver so .reveal-el sections animate smoothly into view
  useEffect(() => {
    if (currentPage === 'shop') return;
    const targets = Array.from(document.querySelectorAll<HTMLElement>('.reveal-el'));
    if (targets.length === 0) return;

    if (reducedMotion || typeof IntersectionObserver === 'undefined') {
      targets.forEach((el) => el.classList.add('is-visible'));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const el = entry.target;
          if (entry.isIntersecting) {
            el.classList.add('is-visible');
          } else {
            el.classList.remove('is-visible');
            if (entry.boundingClientRect.top < 0) {
              el.classList.remove('from-bottom');
              el.classList.add('from-top');
            } else {
              el.classList.remove('from-top');
              el.classList.add('from-bottom');
            }
          }
        });
      },
      {
        rootMargin: '0px 0px 0px 0px',
        threshold: 0.04,
      }
    );

    targets.forEach((el) => {
      const rect = el.getBoundingClientRect();
      if (rect.top < window.innerHeight && rect.bottom > 0) {
        el.classList.add('is-visible');
      }
      observer.observe(el);
    });

    return () => observer.disconnect();
  }, [currentPage, selectedArticle, reducedMotion]);

  const activeArticle = selectedArticle || ARTICLES[0];

  return (
    <div className="min-h-screen bg-canvas text-espresso flex flex-col">
      <ScrollProgressBar progress={scrollProgress} />

      <Navbar
        currentPage={currentPage}
        activeNav={activeNav}
        onNavigate={handleNavigate}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        headerScrolled={headerScrolled}
        isSearchOpen={isSearchOpen}
        setIsSearchOpen={setIsSearchOpen}
      />

      <main className="flex-1">
        {currentPage === 'home' && (
          <>
            <HeroSection />
            <ShopSection
              searchQuery={searchQuery}
              onResetSearch={() => setSearchQuery('')}
              onOpenQuickView={setQuickViewProduct}
              onOpenShopPage={handleOpenShopPage}
            />
            <HelpSection onOpenHelpPage={handleOpenHelpPage} />
            <PhotoboothVideoSection onOpenShopPage={handleOpenShopPage} />
            <div id="contact" className="bg-espresso text-canvas scroll-mt-20">
              <SiteFooter
                onSelectCategoryAndScroll={handleSelectCategoryAndNavigate}
                onNavigateSection={(sec) => {
                  if (sec === 'shop') {
                    handleNavigate('shop');
                  } else if (sec === 'blog') {
                    handleNavigate('blog');
                  } else if (sec === 'help') {
                    handleNavigate('help');
                  } else if (sec === 'contact') {
                    handleNavigate('contact');
                  } else if (sec === 'home') {
                    scrollTop();
                  } else {
                    scrollToSection(sec);
                  }
                }}
              />
            </div>
          </>
        )}

        {currentPage === 'shop' && (
          <ShopPage
            activeCategory={activeCategory}
            onSelectCategory={setActiveCategory}
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            onOpenQuickView={setQuickViewProduct}
            onNavigateHome={handleNavigateHome}
            onOpenBlogPage={handleOpenBlogPage}
            onOpenHelpPage={handleOpenHelpPage}
            onOpenContactPage={handleOpenContactPage}
            onShowToast={showToast}
          />
        )}

        {currentPage === 'blog' && (
          <BlogPage
            onOpenArticle={handleOpenArticle}
            onNavigateHome={handleNavigateHome}
            onSelectCategoryShop={handleSelectCategoryAndNavigate}
            onOpenShopPage={handleOpenShopPage}
            onOpenHelpPage={handleOpenHelpPage}
            onOpenContactPage={handleOpenContactPage}
          />
        )}

        {currentPage === 'article' && (
          <ArticlePage
            article={activeArticle}
            onBackToBlog={handleOpenBlogPage}
            onOpenArticle={handleOpenArticle}
            onOpenShopPage={handleOpenShopPage}
            onOpenHelpPage={handleOpenHelpPage}
            onOpenContactPage={handleOpenContactPage}
            onNavigateHome={handleNavigateHome}
            onSelectCategoryShop={handleSelectCategoryAndNavigate}
          />
        )}

        {currentPage === 'help' && (
          <HelpPage
            onNavigateHome={handleNavigateHome}
            onOpenShopPage={handleOpenShopPage}
            onOpenBlogPage={handleOpenBlogPage}
            onOpenContactPage={handleOpenContactPage}
            onSelectCategoryShop={handleSelectCategoryAndNavigate}
            onShowToast={showToast}
          />
        )}

        {currentPage === 'contact' && (
          <ContactPage
            onNavigateHome={handleNavigateHome}
            onOpenShopPage={handleOpenShopPage}
            onOpenBlogPage={handleOpenBlogPage}
            onOpenHelpPage={handleOpenHelpPage}
            onSelectCategoryShop={handleSelectCategoryAndNavigate}
            onShowToast={showToast}
          />
        )}
      </main>

      <BackToTopButton
        visible={showBackToTop}
        progress={scrollProgress}
        reducedMotion={reducedMotion}
      />

      <QuickViewModal
        product={quickViewProduct}
        onClose={() => setQuickViewProduct(null)}
      />

      <ArticleModal
        article={modalArticle}
        onClose={() => setModalArticle(null)}
        onExploreTemplates={() => handleSelectCategoryAndNavigate('Semua')}
      />

      <ToastNotification message={toastMessage} />
    </div>
  );
}
