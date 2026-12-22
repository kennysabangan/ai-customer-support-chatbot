import Image from "next/image";

interface Props {
  src: string;
  name: string;
  size?: number;
  online?: boolean;
  className?: string;
}

export function Avatar({ src, name, size = 32, online, className = "" }: Props) {
  return (
    <span className={`relative inline-block shrink-0 ${className}`} style={{ width: size, height: size }}>
      <Image src={src} alt={name} width={size} height={size} loading="eager" className="size-full rounded-full bg-soft object-cover" />
      {online && (
        <span
          className="absolute right-0 bottom-0 rounded-full border-2 border-white bg-online"
          style={{ width: Math.max(10, size * 0.3), height: Math.max(10, size * 0.3) }}
        >
          <span className="sr-only">Online</span>
        </span>
      )}
    </span>
  );
}

/** The Halden assistant uses the store's logo mark, never a pretend person. */
export function LogoMark({ size = 28, className = "" }: { size?: number; className?: string }) {
  return (
    <svg viewBox="0 0 32 32" width={size} height={size} aria-hidden className={`shrink-0 ${className}`}>
      <rect width="32" height="32" rx="8" fill="#111827" />
      <path d="M10.5 8.5v15M21.5 8.5v15M10.5 16h11" stroke="#fff" strokeWidth="3.5" strokeLinecap="round" />
    </svg>
  );
}
