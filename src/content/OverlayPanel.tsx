import { useState, useEffect, useRef } from 'react';
import { getAmazonProducts, getNextPageUrl } from '../utils/scraper';

const OverlayPanel = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [isAmazon, setIsAmazon] = useState(false);
  
  const [isScraping, setIsScraping] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  
  const [productCount, setProductCount] = useState(0);
  const [scrapedList, setScrapedList] = useState<string[]>([]);
  const [statusMsg, setStatusMsg] = useState('Hazır');

  const [nextUrlToFetch, setNextUrlToFetch] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);

  const abortControllerRef = useRef<boolean>(false);

  const log = (msg: string, important = false) => {
    const style = important 
        ? 'background: #E67E22; color: white; padding: 3px 6px; border-radius: 3px; font-weight: bold;'
        : 'background: #2C3E50; color: #1ABC9C;';
    console.log(`%c[PharmaDesk Bot] ${msg}`, style);
  };

  useEffect(() => {
    const hostname = window.location.hostname;
    setIsAmazon(hostname.includes('amazon'));
    
    const savedList = localStorage.getItem('pd_product_list');
    const savedNextUrl = localStorage.getItem('pd_next_url');
    const savedPage = localStorage.getItem('pd_current_page');

    if (savedList) {
        const parsed = JSON.parse(savedList);
        setScrapedList(parsed);
        setProductCount(parsed.length);
        
        if (savedNextUrl) {
            setNextUrlToFetch(savedNextUrl);
            setIsPaused(true);
            setStatusMsg('Önceki oturum duraklatıldı.');
        } else {
            setStatusMsg('Önceki tarama tamamlanmış.');
        }

        if (savedPage) setCurrentPage(parseInt(savedPage));
    }
  }, []);

  const togglePanel = () => setIsOpen(!isOpen);

  const runScrapingEngine = async (resumeMode: boolean) => {
    setIsScraping(true);
    setIsPaused(false);
    abortControllerRef.current = false;
    
    let currentDoc: Document = document;
    let pageIndex = resumeMode ? currentPage : 1;
    let targetUrl = resumeMode ? nextUrlToFetch : null;
    
    let totalProducts = resumeMode ? [...scrapedList] : []; 
    if (!resumeMode) {
        setScrapedList([]);
        setProductCount(0);
        log('Yeni tarama başlatıldı.', true);
    } else {
        log(`Tarama ${pageIndex}. sayfadan devam ediyor...`, true);
    }

    try {
        while (!abortControllerRef.current) {
            
            if (targetUrl) {
                setStatusMsg(`${pageIndex}. Sayfa arka planda çekiliyor...`);
                try {
                    const response = await fetch(targetUrl);
                    const htmlText = await response.text();
                    const parser = new DOMParser();
                    currentDoc = parser.parseFromString(htmlText, 'text/html');
                } catch (err) {
                    console.error('Fetch hatası:', err);
                    setStatusMsg('Hata: Sayfa yüklenemedi.');
                    setIsPaused(true);
                    break;
                }
            }

            const products = getAmazonProducts(currentDoc);
            
            if (products.length > 0) {
                const newItems = products.filter(p => !totalProducts.includes(p));
                totalProducts = [...totalProducts, ...newItems];
                
                setScrapedList(totalProducts);
                setProductCount(totalProducts.length);
                localStorage.setItem('pd_product_list', JSON.stringify(totalProducts));
                
                log(`${pageIndex}. Sayfa tarandı. +${newItems.length} yeni. Toplam: ${totalProducts.length}`);
                if (newItems.length > 0) {
                    console.groupCollapsed(`📄 ${pageIndex}. Sayfa (${newItems.length} Ürün)`);
                    newItems.forEach((name, i) => console.log(`${i + 1}. ${name}`));
                    console.groupEnd();
                }

                setStatusMsg(`${pageIndex}. Sayfa bitti. Toplam: ${totalProducts.length}`);
            }

            const nextLink = getNextPageUrl(currentDoc);

            if (!nextLink) {
                setStatusMsg('✅ Tarama Tamamlandı! (Başka sayfa yok)');
                setNextUrlToFetch(null);
                localStorage.removeItem('pd_next_url');
                setIsScraping(false);
                setIsPaused(false);
                break;
            }

            targetUrl = nextLink;
            pageIndex++; 
            
            setNextUrlToFetch(nextLink);
            setCurrentPage(pageIndex);
            localStorage.setItem('pd_next_url', nextLink);
            localStorage.setItem('pd_current_page', pageIndex.toString());

            setStatusMsg(`Bekleniyor... (${pageIndex - 1}. sayfa tamam)`);
            
            for (let i = 0; i < 20; i++) {
                if (abortControllerRef.current) break;
                await new Promise(r => setTimeout(r, 100));
            }

            if (abortControllerRef.current) break;
        }
    } catch (error) {
        console.error('Genel hata:', error);
        setStatusMsg('Beklenmedik bir hata oluştu.');
    } finally {
        setIsScraping(false);
        if (abortControllerRef.current) {
            setIsPaused(true);
            setStatusMsg(`Duraklatıldı. (${currentPage}. sayfada kaldınız)`);
        }
    }
  };

  const handlePause = () => {
    abortControllerRef.current = true;
    setStatusMsg('Duraklatılıyor...');
  };

  const handleStart = () => {
      runScrapingEngine(false);
  };

  const handleResume = () => {
      runScrapingEngine(true);
  };

  const handleReset = () => {
    setScrapedList([]);
    setProductCount(0);
    setNextUrlToFetch(null);
    setCurrentPage(1);
    setIsPaused(false);
    setStatusMsg('Hazır (Sıfırlandı)');
    
    localStorage.removeItem('pd_product_list');
    localStorage.removeItem('pd_next_url');
    localStorage.removeItem('pd_current_page');
    
    log('Veriler sıfırlandı.', true);
  };

  const copyToClipboard = () => {
      const text = scrapedList.join('\n');
      navigator.clipboard.writeText(text);
      alert(`${scrapedList.length} ürün kopyalandı!`);
  };

  return (
    <div id="pharmadesk-ui" className="!font-sans !text-slate-800 !antialiased">
      
      <button
        onClick={togglePanel}
        className={`
            !pointer-events-auto !fixed !bottom-6 !right-6 !w-14 !h-14 !rounded-full !shadow-xl 
            !flex !items-center !justify-center !transition-all !duration-300 
            hover:!scale-110 !cursor-pointer !border-none !outline-none !p-0 !m-0
            ${isOpen ? '!bg-gray-600 !rotate-90' : '!bg-[#1ABC9C] hover:!bg-[#16a085] !rotate-0'}
            ${isScraping ? '!animate-pulse !bg-orange-500' : ''}
            ${isPaused ? '!bg-yellow-500' : ''}
        `}
        style={{ zIndex: 2147483647 }} 
        title="PharmaDesk"
      >
        {isOpen ? (
           <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="!text-white"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
        ) : (
           <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="!text-white"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path></svg>
        )}
      </button>

      <div 
        className={`
            !pointer-events-auto !fixed !top-4 !bottom-24 !w-[400px] !max-w-[calc(100vw-32px)] 
            !bg-white !shadow-2xl !rounded-2xl !border !border-gray-100 
            !flex !flex-col !transition-[right] !duration-300 !ease-in-out !overflow-hidden
        `}
        style={{ 
            right: isOpen ? '16px' : '-450px',
            zIndex: 2147483647 
        }}
      >
        <div className="!flex !items-center !justify-between !px-6 !py-4 !border-b !border-gray-100 !bg-white !rounded-t-2xl !min-h-[70px]">
          <div className="!flex !items-center !gap-3">
             <div className="!w-10 !h-10 !bg-[#1ABC9C]/10 !rounded-lg !flex !items-center !justify-center !text-[#1ABC9C] !flex-shrink-0">
                <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="!w-6 !h-6"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
             </div>
             <h3 className="!text-lg !font-semibold !text-slate-700 !m-0 !p-0 !leading-none !font-sans">PharmaDesk</h3>
          </div>
          <button onClick={() => setIsOpen(false)} className="!p-2 !text-gray-400 hover:!text-gray-600 hover:!bg-gray-100 !rounded-full !transition-colors !cursor-pointer !border-none !bg-transparent !flex !items-center !justify-center">
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
          </button>
        </div>

        <div className="!flex-1 !overflow-y-auto !p-4 !bg-[#F4F7FC] !rounded-b-2xl">
          
          {!isAmazon ? (
             <div className="!bg-white !p-5 !rounded-xl !border !border-gray-100 !shadow-sm !mb-4 !text-center">
               <p className="!text-sm !text-slate-500">Sadece Amazon sayfalarında çalışır.</p>
             </div>
          ) : (
              <div className="!bg-white !p-5 !rounded-xl !border !border-orange-200 !shadow-sm !mb-4">
                <h4 className="!text-md !font-medium !text-slate-800 !mb-4 !mt-0 !flex !items-center !gap-2">
                    <span className="!text-xl">🕵️‍♂️</span> Gizli Ürün Ajanı
                </h4>
                
                <div className="!bg-orange-50 !p-4 !rounded-lg !mb-4 !text-center">
                    <span className="!block !text-xs !text-orange-600 !uppercase !font-bold !tracking-wider">Toplam Bulunan</span>
                    <span className="!block !text-4xl !font-bold !text-orange-500 !mt-1">{productCount}</span>
                </div>

                <p className="!text-xs !text-slate-500 !mb-4 !text-center !font-mono !bg-gray-100 !p-2 !rounded !break-words">
                    {statusMsg}
                </p>
                
                <div className="!flex !gap-2 !flex-col">
                    
                    {!isScraping && !isPaused && (
                        <button 
                            onClick={handleStart}
                            className="!w-full !py-3 !bg-[#1ABC9C] !text-white !rounded-lg !font-medium hover:!bg-[#16a085] !transition-colors !cursor-pointer !text-sm !border-none !flex !items-center !justify-center !gap-2"
                        >
                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polygon points="5 3 19 12 5 21 5 3"></polygon></svg>
                        Taramayı Başlat
                        </button>
                    )}

                    {isScraping && (
                        <button 
                            onClick={handlePause}
                            className="!w-full !py-3 !bg-[#F39C12] !text-white !rounded-lg !font-medium hover:!bg-[#e67e22] !transition-colors !cursor-pointer !text-sm !border-none !flex !items-center !justify-center !gap-2"
                        >
                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="6" y="4" width="4" height="16"></rect><rect x="14" y="4" width="4" height="16"></rect></svg>
                        Duraklat
                        </button>
                    )}

                    {!isScraping && isPaused && (
                        <button 
                            onClick={handleResume}
                            className="!w-full !py-3 !bg-[#3498DB] !text-white !rounded-lg !font-medium hover:!bg-[#2980b9] !transition-colors !cursor-pointer !text-sm !border-none !flex !items-center !justify-center !gap-2"
                        >
                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polygon points="5 3 19 12 5 21 5 3"></polygon></svg>
                        Devam Et
                        </button>
                    )}
                    
                    {productCount > 0 && !isScraping && (
                        <div className="!flex !gap-2 !mt-2">
                            <button 
                                onClick={copyToClipboard}
                                className="!flex-1 !py-2 !bg-white !text-slate-600 !border !border-slate-200 !rounded-lg !font-medium hover:!bg-slate-50 !transition-colors !cursor-pointer !text-sm !flex !items-center !justify-center !gap-2"
                            >
                            📋 Kopyala
                            </button>
                            
                            <button 
                                onClick={handleReset}
                                className="!flex-1 !py-2 !bg-red-50 !text-red-600 !border !border-red-100 !rounded-lg !font-medium hover:!bg-red-100 !transition-colors !cursor-pointer !text-sm !flex !items-center !justify-center !gap-2"
                            >
                            🗑️ Sıfırla
                            </button>
                        </div>
                    )}
                </div>

                <div className="!mt-4 !text-[10px] !text-gray-400 !text-center !leading-tight">
                    Arka plan taraması.<br/>
                    Duraklatıp istediğiniz zaman devam edebilirsiniz.
                </div>
              </div>
          )}

        </div>
      </div>
    </div>
  );
};

export default OverlayPanel;