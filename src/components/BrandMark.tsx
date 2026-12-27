interface BrandMarkProps {
  className?: string;
}

/**
 * Custom playful MacroSprout emblem: a cozy terracotta baby bowl with a cheerful
 * twin-leaf sprout growing out of it.
 */
export function BrandMark({ className = 'w-9 h-9' }: BrandMarkProps) {
  return (
    <svg viewBox="0 0 40 40" fill="none" className={className} aria-hidden="true">
      <rect width="40" height="40" rx="13" fill="#2F855A" />
      {/* Soft warm glow behind sprout */}
      <circle cx="20" cy="18" r="11" fill="#FFF9EE" fillOpacity="0.14" />
      {/* Twin playful sprouting leaves */}
      <path
        d="M20 22V14.5"
        stroke="#FFF9EE"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      <path
        d="M20 18.5C20 12.2 14.8 9.2 9.8 10.4C10.5 16.1 14 19.3 20 18.5Z"
        fill="#B7E4C7"
        stroke="#1C5237"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
      <path
        d="M20 16.5C20 10.2 25.2 7.2 30.2 8.4C29.5 14.1 26 17.3 20 16.5Z"
        fill="#FFF9EE"
        stroke="#1C5237"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
      {/* Cozy terracotta bowl */}
      <path
        d="M9.5 22.5H30.5C30.2 28.2 25.8 31.8 20 31.8C14.2 31.8 9.8 28.2 9.5 22.5Z"
        fill="#F4A261"
        stroke="#9B3D26"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
      {/* Cute subtle smile on the bowl */}
      <path
        d="M16.8 26.8C17.8 28.1 22.2 28.1 23.2 26.8"
        stroke="#7C2D12"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <circle cx="14.5" cy="25.5" r="1" fill="#7C2D12" />
      <circle cx="25.5" cy="25.5" r="1" fill="#7C2D12" />
    </svg>
  );
}
