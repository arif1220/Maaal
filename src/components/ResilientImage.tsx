import { useEffect, useState } from 'react';
import { Package, ShoppingBag, Sparkles } from 'lucide-react';
import { isSafeUrl } from '../utils/commerce';

interface ResilientImageProps {
  src?: string;
  alt: string;
  title?: string;
  subtitle?: string;
  storeType?: 'fashion' | 'prime_mart';
  className?: string;
}

export function ResilientImage({
  src,
  alt,
  title,
  subtitle,
  storeType = 'fashion',
  className = 'w-full h-full object-cover',
}: ResilientImageProps) {
  const [failed, setFailed] = useState(false);
  const validSrc = src && isSafeUrl(src) ? src : '';

  useEffect(() => {
    setFailed(false);
  }, [validSrc]);

  if (!validSrc || failed) {
    const isPrime = storeType === 'prime_mart';
    return (
      <div
        className={`relative flex flex-col items-center justify-center overflow-hidden p-6 text-center ${
          isPrime
            ? 'bg-gradient-to-br from-[#16161B] via-[#261116] to-[#111114] text-[#FAF8F5]'
            : 'bg-gradient-to-br from-[#2B060C] via-[#4A0E17] to-[#141418] text-[#FAF8F5]'
        } ${className}`}
        role="img"
        aria-label={alt}
      >
        <div className="pointer-events-none absolute inset-3 border border-[#C8A24E]/30" />
        <div className="mb-3 flex h-12 w-12 items-center justify-center border border-[#C8A24E]/50 bg-[#0B0B0E]/60 text-[#C8A24E]">
          {isPrime ? <Package className="h-5 w-5" /> : storeType === 'fashion' ? <ShoppingBag className="h-5 w-5" /> : <Sparkles className="h-5 w-5" />}
        </div>
        <p className="font-display text-lg font-semibold tracking-wide text-[#FAF8F5]">
          {title || alt}
        </p>
        {subtitle && (
          <p className="mt-1 text-xs tracking-wider text-[#C8A24E]">{subtitle}</p>
        )}
      </div>
    );
  }

  return (
    <img
      src={validSrc}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
