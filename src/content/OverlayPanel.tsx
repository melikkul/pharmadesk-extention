import React, { useState } from 'react';

const OverlayPanel = () => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="font-sans text-slate-800">
      {/* --- TETİKLEYİCİ BUTON (SAĞ ALT) --- */}
      <button
        onClick={() => setIsOpen(true)}
        className="fixed bottom-6 right-6 w-14 h-14 bg-[#1ABC9C] hover:bg-[#16a085] text-white rounded-full shadow-lg flex items-center justify-center transition-all hover:scale-110 cursor-pointer z-[99998]"
        title="PharmaDesk Asistanı"
      >
        {/* Mesaj/Chat İkonu (SVG) */}
        <svg 
          xmlns="http://www.w3.org/2000/svg" 
          width="24" 
          height="24" 
          viewBox="0 0 24 24" 
          fill="none" 
          stroke="currentColor" 
          strokeWidth="2" 
          strokeLinecap="round" 
          strokeLinejoin="round"
        >
          <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path>
        </svg>
      </button>

      {/* --- OVERLAY (ARKA PLAN KARARTMA) --- */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black/40 backdrop-blur-[2px] z-[99998] transition-opacity duration-300"
          onClick={() => setIsOpen(false)}
        />
      )}

      {/* --- SLIDE PANEL (SAĞDAN GELEN) --- */}
      <div 
        className={`fixed top-0 right-0 w-[400px] max-w-[90%] h-full bg-white shadow-2xl z-[99999] flex flex-col transition-transform duration-300 ease-in-out ${
          isOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-gray-100 bg-white">
          <div className="flex items-center gap-3">
             {/* Logo İkonu (Küçük) */}
             <div className="w-8 h-8 bg-[#1ABC9C]/10 rounded-lg flex items-center justify-center text-[#1ABC9C]">
                <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
             </div>
             <h3 className="text-lg font-semibold text-slate-700 m-0">PharmaDesk</h3>
          </div>
          
          <button 
            onClick={() => setIsOpen(false)}
            className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-full transition-colors"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-6 bg-[#F4F7FC]">
          <div className="bg-white p-5 rounded-xl border border-gray-100 shadow-sm text-center">
            <p className="text-slate-500 mb-4">PharmaDesk eklentisi başarıyla yüklendi!</p>
            <button className="w-full py-2.5 bg-[#1ABC9C] text-white rounded-lg font-medium hover:bg-[#16a085] transition-colors">
              İşlem Yap
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OverlayPanel;