import { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';

export const SALES_REFERENCE_PHOTOS: string[] = [
  '/assets/aistudio/FB_IMG_1797699578616_aafb6c11.jpg',
  '/assets/aistudio/FB_IMG_1797699582751_8bc2f588.jpg',
  '/assets/aistudio/FB_IMG_1797699587340_abfe65e4.jpg',
  '/assets/aistudio/FB_IMG_1797699592040_fe4d4b09.jpg',
  '/assets/aistudio/FB_IMG_1797699596860_3c8fbc7c.jpg',
  '/assets/aistudio/FB_IMG_1797699602043_edcc5efe.jpg',
  '/assets/aistudio/FB_IMG_1797699607728_027e7866.jpg',
  '/assets/aistudio/FB_IMG_1797699630991_d8f5f38f.jpg',
  '/assets/aistudio/FB_IMG_1797699634456_5717518a.jpg',
  '/assets/aistudio/FB_IMG_1797699639459_c0a5c2f1.jpg',
  '/assets/aistudio/FB_IMG_1797699651872_674a45de.jpg',
  '/assets/aistudio/FB_IMG_1797699655849_8adb308e.jpg',
  '/assets/aistudio/FB_IMG_1797699664006_3d757df5.jpg',
  '/assets/aistudio/FB_IMG_1797699678839_bd8db945.jpg',
  '/assets/aistudio/FB_IMG_1797699695612_67220322.jpg',
  '/assets/aistudio/FB_IMG_1797699698855_84967d3b.jpg',
  '/assets/aistudio/FB_IMG_1797699702656_083c2b4b.jpg',
  '/assets/aistudio/FB_IMG_1797699789965_037376e9.jpg',
  '/assets/aistudio/FB_IMG_1797699798207_9728eb1b.jpg',
  '/assets/aistudio/FB_IMG_1797699801136_b9a0dbae.jpg',
  '/assets/aistudio/FB_IMG_1797699804796_dc6d0c50.jpg',
  '/assets/aistudio/FB_IMG_1797699807162_c48a63e8.jpg',
];

// 4 symmetrical rows (6 + 5 + 6 + 5 = 22) filling the hero frame completely with zero gaps
const ROWS: Array<{ start: number; count: number; colsClass: string }> = [
  { start: 0, count: 6, colsClass: 'grid-cols-6' },
  { start: 6, count: 5, colsClass: 'grid-cols-5' },
  { start: 11, count: 6, colsClass: 'grid-cols-6' },
  { start: 17, count: 5, colsClass: 'grid-cols-5' },
];

interface SalesReferenceCollageProps {
  storeName: string;
}

export function SalesReferenceCollage({ storeName }: SalesReferenceCollageProps) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const total = SALES_REFERENCE_PHOTOS.length;

  useEffect(() => {
    if (activeIndex === null) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActiveIndex(null);
      if (e.key === 'ArrowRight') setActiveIndex((prev) => (prev === null ? 0 : (prev + 1) % total));
      if (e.key === 'ArrowLeft')
        setActiveIndex((prev) => (prev === null ? 0 : (prev - 1 + total) % total));
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [activeIndex, total]);

  return (
    <>
      <div
        className="relative overflow-hidden rounded-2xl border border-[#2C2820] bg-[#0B0B09] p-1 aspect-[16/10] lg:aspect-auto lg:h-full lg:min-h-[340px] flex flex-col gap-1"
        aria-label={`Quadro de referências de vendas de ${storeName}`}
      >
        {ROWS.map((row, rowIdx) => (
          <div key={rowIdx} className={`grid ${row.colsClass} gap-1 flex-1 min-h-0`}>
            {SALES_REFERENCE_PHOTOS.slice(row.start, row.start + row.count).map((src, idx) => {
              const photoIndex = row.start + idx;
              return (
                <button
                  key={src}
                  type="button"
                  onClick={() => setActiveIndex(photoIndex)}
                  aria-label={`Ver referência de venda ${photoIndex + 1} de ${total}`}
                  className="group relative overflow-hidden rounded-[6px] bg-[#141411] focus:outline-none focus:ring-1 focus:ring-[#EAD69F] cursor-pointer"
                >
                  <img
                    src={src}
                    alt={`Referência de venda ${photoIndex + 1} — ${storeName}`}
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-110"
                  />
                </button>
              );
            })}
          </div>
        ))}

        {/* Subtle bottom caption bar */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/45 to-transparent px-3.5 pt-6 pb-2.5 flex items-center justify-between gap-2">
          <span className="text-[11px] sm:text-xs font-medium text-[#EAD69F] tracking-tight">
            Referências de vendas · {total} registros
          </span>
          <span className="text-[10px] sm:text-[11px] text-zinc-200/90 hidden sm:inline">
            Clique em uma foto para ampliar
          </span>
        </div>
      </div>

      {/* Lightbox modal */}
      {activeIndex !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Referência de venda ${activeIndex + 1} de ${total}`}
          onClick={() => setActiveIndex(null)}
          className="fixed inset-0 z-50 bg-black/90 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <button
            type="button"
            onClick={() => setActiveIndex(null)}
            aria-label="Fechar imagem"
            className="absolute top-4 right-4 w-10 h-10 rounded-full bg-zinc-900/90 border border-zinc-700 text-white hover:border-[#EAD69F] flex items-center justify-center cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setActiveIndex((prev) => (prev === null ? 0 : (prev - 1 + total) % total));
            }}
            aria-label="Foto anterior"
            className="absolute left-3 sm:left-6 w-10 h-10 rounded-full bg-zinc-900/90 border border-zinc-700 text-white hover:border-[#EAD69F] flex items-center justify-center cursor-pointer"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>

          <div
            onClick={(e) => e.stopPropagation()}
            className="max-w-3xl max-h-[85vh] flex flex-col items-center gap-3"
          >
            <img
              src={SALES_REFERENCE_PHOTOS[activeIndex]}
              alt={`Referência de venda ${activeIndex + 1} — ${storeName}`}
              className="max-h-[78vh] max-w-full w-auto h-auto rounded-xl border border-[#2C2820] object-contain"
            />
            <p className="text-xs font-medium text-zinc-300 tabular-nums">
              Referência {activeIndex + 1} de {total} · {storeName}
            </p>
          </div>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setActiveIndex((prev) => (prev === null ? 0 : (prev + 1) % total));
            }}
            aria-label="Próxima foto"
            className="absolute right-3 sm:right-6 w-10 h-10 rounded-full bg-zinc-900/90 border border-zinc-700 text-white hover:border-[#EAD69F] flex items-center justify-center cursor-pointer"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      )}
    </>
  );
}
