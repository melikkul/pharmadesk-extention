import React from 'react';
import ReactDOM from 'react-dom/client';
import OverlayPanel from './OverlayPanel';
import '../index.css'; 

const rootId = 'pharmadesk-extension-root';

// Renkli ve düzenli loglama fonksiyonu
const logger = (message: string, type: 'info' | 'error' | 'warn' = 'info') => {
  const styles = {
    info: 'background: #1ABC9C; color: white; padding: 2px 5px; border-radius: 3px; font-weight: bold;',
    error: 'background: #E74C3C; color: white; padding: 2px 5px; border-radius: 3px; font-weight: bold;',
    warn: 'background: #F39C12; color: white; padding: 2px 5px; border-radius: 3px; font-weight: bold;',
  };
  console.log(`%c[PharmaDesk]`, styles[type], message);
};

const injectApp = () => {
  try {
    // Zaten varsa tekrar ekleme
    if (document.getElementById(rootId)) {
      return;
    }

    logger('Başlatılıyor... DOM enjekte edilecek.');

    const rootElement = document.createElement('div');
    rootElement.id = rootId;
    
    // --- KRİTİK CSS AYARLARI ---
    // Container'ı sayfanın en üstüne, görünmez bir katman olarak seriyoruz.
    rootElement.style.cssText = `
      position: fixed !important;
      top: 0 !important;
      left: 0 !important;
      width: 100% !important;
      height: 100% !important;
      z-index: 2147483647 !important;
      pointer-events: none !important;
      background: transparent !important;
    `;
    
    document.body.appendChild(rootElement);

    const root = ReactDOM.createRoot(rootElement);
    root.render(
      <React.StrictMode>
          <OverlayPanel />
      </React.StrictMode>
    );
    
    logger('Başarıyla yüklendi ve render edildi.');
    
  } catch (err) {
    logger(`Yükleme hatası: ${err}`, 'error');
  }
};

// 1. İlk yüklemede çalıştır
injectApp();

// 2. Sitenin değişimlerini izle (SPA ve Dinamik Siteler için)
// DÜZELTME: 'mutations' parametresini kaldırdık çünkü kullanmıyoruz.
const observer = new MutationObserver(() => {
  if (!document.getElementById(rootId)) {
    logger('DOM elemanı silindi! Tekrar enjekte ediliyor...', 'warn');
    injectApp();
  }
});

// Tüm vücudu izlemeye al
observer.observe(document.body, {
  childList: true,
  subtree: true,
});

// Test için global erişim (Opsiyonel)
(window as any).pharmaDeskLog = logger;