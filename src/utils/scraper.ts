// src/utils/scraper.ts

export interface ScrapedData {
    source: string;
    url: string;
    data: Record<string, any>;
    timestamp: string;
}

// --- AMAZON YARDIMCI FONKSİYONLARI ---

// Parametre olarak "doc" (Document) alıyoruz. 
// Vermezsek varsayılan olarak o anki sayfayı (window.document) kullanır.
export const getAmazonProducts = (doc: Document = document): string[] => {
    const titleElements = doc.querySelectorAll(
        '.s-result-item h2 span, .s-result-item h2 a span'
    );

    return Array.from(titleElements)
        .map(el => el.textContent?.trim())
        .filter(text => text && text.length > 0) as string[];
};

export const getNextPageUrl = (doc: Document = document): string | null => {
    const nextBtn = doc.querySelector('.s-pagination-next');
    
    if (nextBtn && !nextBtn.classList.contains('s-pagination-disabled') && nextBtn.hasAttribute('href')) {
        // Amazon bazen relative path (/s?k=...) verir, bunu tam linke çevirelim
        const href = nextBtn.getAttribute('href');
        if (href && !href.startsWith('http')) {
            return window.location.origin + href;
        }
        return (nextBtn as HTMLAnchorElement).href;
    }
    
    return null;
};