'use client';

import { useEffect, useRef, useState } from 'react';
import { btn, cx, display } from './ui';

const PhotoDialog = ({ src, nome, onClose }) => {
  const ref = useRef(null);

  useEffect(() => {
    if (!ref.current.open) ref.current.showModal();
  }, []);

  return (
    <dialog
      ref={ref}
      aria-label={`Foto de ${nome}`}
      onClose={onClose}
      onClick={(e) => e.target === e.currentTarget && onClose()}
      className="bar-zoom m-auto max-h-[92dvh] max-w-[92vw] overflow-hidden rounded-2xl border border-bar-border bg-bar-panel p-0 text-bar-fg backdrop:bg-black/80"
    >
      <div className="flex flex-col">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={src}
          alt={nome}
          referrerPolicy="no-referrer"
          className="mx-auto block h-auto max-h-[76dvh] w-auto max-w-full"
        />
        <div className="flex items-center justify-between gap-4 px-4 py-3">
          <span className={cx(display, 'text-xl')}>{nome}</span>
          <button
            type="button"
            className={btn({ size: 'sm' })}
            onClick={onClose}
          >
            Fechar
          </button>
        </div>
      </div>
    </dialog>
  );
};

const DrinkThumb = ({ src, nome }) => {
  const ref = useRef(null);
  const [failed, setFailed] = useState(false);
  const [open, setOpen] = useState(false);

  // A broken link can fail before hydration, when onError is not attached yet.
  useEffect(() => {
    const img = ref.current;
    if (img?.complete && img.naturalWidth === 0) setFailed(true);
  }, []);

  if (!src || failed) return null;
  return (
    <>
      <button
        type="button"
        aria-label={`Ampliar foto de ${nome}`}
        onClick={() => setOpen(true)}
        className="relative z-10 w-20 shrink-0 cursor-zoom-in overflow-hidden rounded-lg border border-bar-border bg-bar-raised p-0 transition-colors hover:border-bar-accent"
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          ref={ref}
          src={src}
          alt=""
          loading="lazy"
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
          className="block aspect-[3/4] w-full object-cover"
        />
      </button>
      {open && (
        <PhotoDialog src={src} nome={nome} onClose={() => setOpen(false)} />
      )}
    </>
  );
};

export default DrinkThumb;
