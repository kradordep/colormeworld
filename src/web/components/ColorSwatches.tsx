import { useState } from 'react';
import { PAINT_SWATCHES, type PaintSwatch } from '../data/site';

interface ColorSwatchesProps {
  onSelectForQuote: (swatchName: string) => void;
}

export function ColorSwatches({ onSelectForQuote }: ColorSwatchesProps) {
  const [selected, setSelected] = useState<PaintSwatch>(PAINT_SWATCHES[0]);

  return (
    <section id="colors" className="px-4 sm:px-6 lg:px-8 py-10 lg:py-14">
      <div className="max-w-6xl mx-auto">
        <div className="flex items-center justify-between mb-1">
          <span className="text-[12px] font-bold tracking-wider uppercase text-sage">
            Color Inspiration
          </span>
          <span className="text-[11.5px] font-medium text-text-muted">Tap to inspect tone</span>
        </div>

        <h2 className="text-[24px] sm:text-[30px] font-bold text-text-charcoal mb-1">
          Popular Colors Homeowners Love
        </h2>
        <p className="text-[14.5px] text-text-muted mb-5">
          Tested, livable palettes that feel natural and inviting in real homes.
        </p>

        <div className="flex md:grid md:grid-cols-5 gap-3 overflow-x-auto pb-2 -mx-4 px-4 md:mx-0 md:px-0 no-scrollbar">
          {PAINT_SWATCHES.map((swatch) => {
            const isSelected = swatch.id === selected.id;
            return (
              <button
                key={swatch.id}
                type="button"
                onClick={() => setSelected(swatch)}
                aria-pressed={isSelected}
                className={`flex-none w-[148px] md:w-auto p-2.5 text-left rounded-xl border-2 transition-all active:scale-95 cursor-pointer ${
                  isSelected
                    ? 'border-sage bg-sage-light/60 shadow-xs'
                    : 'border-transparent bg-surface-sand hover:border-sage/40'
                }`}
              >
                <div
                  className={`w-full h-16 rounded-lg shadow-inner mb-2 flex items-end justify-end p-1.5 border ${
                    swatch.lightSwatch ? 'border-sand-border' : 'border-sand-border/40'
                  }`}
                  style={{ backgroundColor: swatch.hex }}
                >
                  <span className="text-[9.5px] font-bold px-1.5 py-0.5 rounded bg-white/90 text-text-charcoal">
                    {swatch.badge}
                  </span>
                </div>
                <p className="text-[13px] font-bold text-text-charcoal truncate">
                  {swatch.shortName}
                </p>
                <p className="text-[11.5px] text-text-muted truncate">{swatch.roomUse}</p>
              </button>
            );
          })}
        </div>

        <div className="mt-3 p-4 rounded-xl bg-surface-sand border border-sand-border flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-3">
            <div
              className="w-8 h-8 rounded-lg border border-sand-border shrink-0 mt-0.5 shadow-inner"
              style={{ backgroundColor: selected.hex }}
            />
            <div>
              <span className="text-[14px] font-bold text-text-charcoal block">
                {selected.fullName}
              </span>
              <p className="text-[13px] text-text-muted mt-0.5 leading-snug">
                {selected.description}
              </p>
            </div>
          </div>

          <a
            href="#estimate"
            onClick={() => onSelectForQuote(selected.fullName)}
            className="inline-flex items-center justify-center gap-1.5 h-9 px-3.5 rounded-lg bg-white border border-sand-border text-[12.5px] font-semibold text-sage hover:border-sage/50 transition-colors shrink-0 self-start sm:self-center"
          >
            <span className="material-symbols-outlined text-[16px]">format_color_fill</span>
            <span>Ask about this color</span>
          </a>
        </div>
      </div>
    </section>
  );
}
