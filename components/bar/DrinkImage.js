'use client';

import { useState } from 'react';
import { cx } from './ui';

// Plain <img>: links can point to any host, which next/image would need listed
// in next.config one by one.
const DrinkImage = ({ src, alt, className }) => {
  const [failed, setFailed] = useState(false);
  if (!src) return null;
  if (failed)
    return (
      <p className="m-0 text-sm text-bar-alert">
        Não foi possível carregar a imagem desse link.
      </p>
    );
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={alt}
      loading="lazy"
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={cx(
        'block h-auto w-auto max-w-full self-start rounded-xl border border-bar-border bg-bar-raised',
        className
      )}
    />
  );
};

export default DrinkImage;
