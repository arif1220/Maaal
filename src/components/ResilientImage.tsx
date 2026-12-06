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
            ? 'bg-gradient-to-br from-[#FFFFFF] via-[#FAF8F4] to-[#F3EFE7] text-[#1F1A17]'
            : 'bg-gradient-to-br from-[#FBF4F6] via-[#FAF8F4] to-[#F3EFE7] text-[#1F1A17]'
        } ${className}`}
        role="img"
        aria-label={alt}
      >
        <div className="pointer-events-none absolute inset-3 border border-[#D8CEBE]" />
        <div className="mb-3 flex h-12 w-12 items-center justify-center border border-[#D8CEBE] bg-white text-[#7A1C33]">
          {isPrime ? <Package className="h-5 w-5" /> : storeType === 'fashion' ? <ShoppingBag className="h-5 w-5" /> : <Sparkles className="h-5 w-5" />}
        </div>
        <p className="font-display text-lg font-semibold tracking-wide text-[#1F1A17]">
          {title || alt}
        </p>
        {subtitle && (
          <p className="mt-1 text-xs tracking-wider text-[#645A52]">{subtitle}</p>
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
