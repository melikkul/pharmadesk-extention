import React from 'react';
import ReactDOM from 'react-dom/client';
import OverlayPanel from './OverlayPanel';
// Eğer css dosyanın adı farklıysa (örn: global.css) burayı düzelt
import '../index.css'; 

const rootId = 'pharmadesk-extension-root';

// Sayfada zaten yoksa ekle
if (!document.getElementById(rootId)) {
  const rootElement = document.createElement('div');
  rootElement.id = rootId;
  
  // Shadow DOM kullanıyoruz ki sitenin stilleri bizimkini bozmasın
  const shadowRoot = rootElement.attachShadow({ mode: 'open' });
  
  // Stil dosyasını Shadow DOM içine import etmemiz gerekebilir
  // Ancak Vite HMR ile geliştirme yaparken style'lar bazen head'e eklenir.
  // Shadow DOM içinde Tailwind class'larının çalışması için style'ı manuel ekliyoruz:
  const styleElement = document.createElement('style');
  // Not: Production build'de bu kısım farklı yönetilebilir ama dev modda şu an için yeterli.
  // Daha sağlam bir yöntem için stil dosyasını import edip inject etmek gerekir.
  
  document.body.appendChild(rootElement);

  // React Root oluştur
  const root = ReactDOM.createRoot(shadowRoot);
  
  // Tailwind stillerini Shadow DOM içine geçirmek için bir trick (Dev modda bazen gerekebilir)
  // Normalde content script css'leri sayfaya uygulanır ama shadow dom izole eder.
  // Şimdilik React bileşeni içinde `className` kullanıyoruz, 
  // eğer stiller görünmezse `src/index.css` dosyasını manifest'te css olarak tanımlamıştık, o sayfaya işler.
  // Biz Shadow DOM yerine direkt body'e append edelim ki stilleri gör (daha basit test için):
  
  root.render(
    <React.StrictMode>
        {/* Shadow DOM kullanırsak dış CSS işlemezi, o yüzden stilleri <style> ile içine gömmek lazım.
            Şimdilik kolaylık olsun diye Shadow DOM'un stiline import edilen CSS'i veriyoruz */}
        <style>
            {`@import url('https://fonts.googleapis.com/css2?family=Poppins:wght@300;400;500;600&display=swap');`}
            {/* Tailwind stilleri build edildiğinde buraya gelmeli. 
                Vite eklentisiyle bu otomatik olur ama shadow dom'da manuel gerekebilir.
                Eğer stil görmezsen shadowRoot yerine direkt document.body'e div ekleyip render edebilirsin.
            */}
        </style>
        <OverlayPanel />
    </React.StrictMode>
  );
}