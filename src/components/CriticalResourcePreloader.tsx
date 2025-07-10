"use client";

import Script from "next/script";

export function CriticalResourcePreloader() {
  return (
    <>
      {/* Preload des polices critiques */}
      <link
        rel="preload"
        href="/fonts/inter-var.woff2"
        as="font"
        type="font/woff2"
        crossOrigin="anonymous"
      />

      {/* Prefetch des pages importantes */}
      <link rel="prefetch" href="/api/content/home.json" />
      <link rel="prefetch" href="/api/content/products.json" />
      <link rel="prefetch" href="/content/home.json" />
      <link rel="prefetch" href="/content/products.json" />

      {/* Preconnect pour les domaines externes critiques */}
      <link rel="preconnect" href="https://fonts.googleapis.com" />
      <link
        rel="preconnect"
        href="https://fonts.gstatic.com"
        crossOrigin="anonymous"
      />

      {/* Script pour le préchargement intelligent des composants */}
      <Script
        id="intelligent-preloader"
        strategy="afterInteractive"
        dangerouslySetInnerHTML={{
          __html: `
            // Intersection Observer pour le preloading intelligent
            if (typeof window !== 'undefined' && 'IntersectionObserver' in window) {
              const observer = new IntersectionObserver((entries) => {
                entries.forEach((entry) => {
                  if (entry.isIntersecting) {
                    const element = entry.target;
                    const preloadHref = element.getAttribute('data-preload');
                    if (preloadHref && !document.querySelector('link[href="' + preloadHref + '"]')) {
                      const link = document.createElement('link');
                      link.rel = 'prefetch';
                      link.href = preloadHref;
                      document.head.appendChild(link);
                    }
                  }
                });
              }, { rootMargin: '200px' });
              
              // Observer les sections pour le preloading
              document.addEventListener('DOMContentLoaded', () => {
                document.querySelectorAll('[data-preload]').forEach(el => observer.observe(el));
              });
            }
            
            // Preload des images importantes au scroll
            if (typeof window !== 'undefined') {
              window.addEventListener('scroll', () => {
                const scrollY = window.scrollY;
                const windowHeight = window.innerHeight;
                
                // Preload images quand on s'approche
                document.querySelectorAll('img[data-src]:not([src])').forEach(img => {
                  const imgTop = img.getBoundingClientRect().top + scrollY;
                  if (imgTop < scrollY + windowHeight * 1.5) {
                    const dataSrc = img.getAttribute('data-src');
                    if (dataSrc) {
                      img.src = dataSrc;
                      img.removeAttribute('data-src');
                    }
                  }
                });
              }, { passive: true });
            }
          `,
        }}
      />
    </>
  );
}

export default CriticalResourcePreloader;
