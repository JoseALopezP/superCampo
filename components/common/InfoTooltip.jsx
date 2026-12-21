"use client";
import { useState, useRef, useEffect } from 'react';
import { HelpCircle } from 'lucide-react';

/**
 * Botón informativo contextual que muestra al pasar el cursor (hover) o hacer foco/clic
 * una explicación clara de cómo funciona cada elemento y para qué sirve.
 */
export function InfoTooltip({ title, text, align = 'center' }) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef(null);

  useEffect(() => {
    if (!open) return;
    const handleOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, [open]);

  const alignmentClass =
    align === 'left'
      ? 'left-0'
      : align === 'right'
      ? 'right-0'
      : 'left-1/2 -translate-x-1/2';

  return (
    <span
      ref={containerRef}
      className="relative inline-flex items-center align-middle ml-1.5"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
    >
      <button
        type="button"
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          setOpen((prev) => !prev);
        }}
        onFocus={() => setOpen(true)}
        onBlur={() => setOpen(false)}
        aria-label={title || 'Información de ayuda'}
        className="w-5 h-5 rounded-full bg-amber-100 text-emerald-800 border border-amber-300 hover:bg-amber-200 hover:text-emerald-900 inline-flex items-center justify-center transition-colors cursor-help"
      >
        <HelpCircle className="w-3.5 h-3.5" />
      </button>

      {open && (
        <span
          role="tooltip"
          className={`absolute bottom-full mb-2 ${alignmentClass} w-72 sm:w-80 bg-emerald-900 text-white border-2 border-amber-400 rounded-lg shadow-2xl p-3.5 text-left z-50 pointer-events-none`}
        >
          {title && (
            <span className="block font-serif text-sm text-amber-300 mb-1">
              {title}
            </span>
          )}
          <span className="block text-xs text-amber-50 leading-relaxed font-normal">
            {text}
          </span>
        </span>
      )}
    </span>
  );
}
