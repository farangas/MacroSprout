import type { CategoryId } from '../types';

interface CategoryIconProps {
  categoryId: CategoryId;
  className?: string;
}

/**
 * Warm pastel sticker medallion backgrounds for each food category.
 */
export const CATEGORY_HALO: Record<CategoryId, string> = {
  Protein: 'bg-[#FFEBE3]',
  Iron: 'bg-[#E2F7E9]',
  B12: 'bg-[#E3F3FE]',
  'Vitamin C': 'bg-[#FFF0D4]',
  'Omega-3': 'bg-[#DFF5F9]',
  Peanut: 'bg-[#FBF0D9]',
  'Tree Nuts': 'bg-[#F7E8D8]',
  Egg: 'bg-[#FFF5D6]',
  Shellfish: 'bg-[#FFE6E3]',
  Fish: 'bg-[#E3EEFF]',
  Soy: 'bg-[#ECF6DC]',
  Wheat: 'bg-[#FEF3D1]',
  Sesame: 'bg-[#FAF0DC]',
  Dairy: 'bg-[#FFF7CC]',
};

/**
 * Custom playful duotone SVG icons for all 14 MacroSprout categories (no emoji).
 */
export function CategoryIcon({ categoryId, className = 'w-6 h-6' }: CategoryIconProps) {
  switch (categoryId) {
    case 'Protein':
      return (
        <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
          <path
            d="M11.5 7.5C7.6 8.4 5.5 13 6.8 18.2C8.1 23.4 12.2 26 15.8 25C18.2 24.3 18.5 21.3 16.9 19.3C15.5 17.5 15.1 15.5 16 13.4C17 10.9 15 6.7 11.5 7.5Z"
            fill="#E76F51"
            stroke="#9B3D26"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          <path
            d="M21.8 9.2C18.9 9.2 17 12.3 17.5 16.3C18 20.5 20.7 23.2 23.8 22.8C26.4 22.4 27 19.8 25.6 17.9C24.5 16.4 24.5 14.8 25.2 13.2C26 11.3 24.4 9.2 21.8 9.2Z"
            fill="#F4A261"
            stroke="#9B3D26"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          <circle cx="10.5" cy="13.5" r="1.2" fill="#FFF7ED" />
        </svg>
      );

    case 'Iron':
      return (
        <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
          <path
            d="M24.5 6.5C15.5 6.8 8.5 12.4 8.5 21.5C8.5 22.8 8.9 23.9 9.5 24.8C17.8 25.3 24.8 18.6 24.5 6.5Z"
            fill="#52B788"
            stroke="#1B4332"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          <path
            d="M7.5 25.5C11.2 21.5 15.5 17 21 11.5"
            stroke="#1B4332"
            strokeWidth="1.7"
            strokeLinecap="round"
          />
          <path
            d="M14.5 18.5L13.5 14.5M17.5 15.5L21 16"
            stroke="#D8F3DC"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
        </svg>
      );

    case 'B12':
      return (
        <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
          <path
            d="M12.5 5.5H19.5V9.2L22.2 13.2C22.7 14 23 14.9 23 15.8V24.2C23 25.5 22 26.5 20.7 26.5H11.3C10 26.5 9 25.5 9 24.2V15.8C9 14.9 9.3 14 9.8 13.2L12.5 9.2V5.5Z"
            fill="#E0F2FE"
            stroke="#0369A1"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          <path
            d="M9.5 17.5C12 16.5 14.5 18.5 16 17.5C18 16.2 20.5 16.8 22.5 17.5V24C22.5 25 21.7 25.8 20.7 25.8H11.3C10.3 25.8 9.5 25 9.5 24V17.5Z"
            fill="#7DD3FC"
          />
          <rect x="11.5" y="4.5" width="9" height="2.4" rx="1.2" fill="#38BDF8" stroke="#0369A1" strokeWidth="1.4" />
        </svg>
      );

    case 'Vitamin C':
      return (
        <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
          <circle cx="16" cy="17" r="9.5" fill="#FF9F1C" stroke="#B45309" strokeWidth="1.6" />
          <circle cx="16" cy="17" r="6.5" fill="#FFE08A" />
          <path d="M16 10.8V23.2M9.8 17H22.2M11.6 12.6L20.4 21.4M20.4 12.6L11.6 21.4" stroke="#FF9F1C" strokeWidth="1.4" strokeLinecap="round" />
          <path d="M16 7.5C16.8 5.2 19 4.2 21 4.8C20.2 6.8 18.2 7.8 16 7.5Z" fill="#52B788" stroke="#1B4332" strokeWidth="1.3" strokeLinejoin="round" />
        </svg>
      );

    case 'Omega-3':
      return (
        <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
          <path
            d="M16 5.5C16 5.5 8.5 14.2 8.5 19.5C8.5 23.6 11.9 26.8 16 26.8C20.1 26.8 23.5 23.6 23.5 19.5C23.5 14.2 16 5.5 16 5.5Z"
            fill="#38BDF8"
            stroke="#0F766E"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          <path
            d="M12.2 19.5C13.5 18 15 18 16 19.3C17 20.6 18.5 20.6 19.8 19.2"
            stroke="#E0F2FE"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
          <circle cx="13.5" cy="14.5" r="1.3" fill="#E0F2FE" />
        </svg>
      );

    case 'Peanut':
      return (
        <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
          <path
            d="M19.8 6.5C16.8 5.7 13.7 7.8 13.4 10.9C13.3 12.2 12.7 13.2 11.5 13.8C8.4 15.2 6.8 18.8 8.3 22C9.8 25.1 13.7 26.3 16.9 24.8C19.6 23.5 20.8 20.8 20.4 18.2C20.2 17 20.7 16 21.7 15.2C24.4 13.2 24.4 7.8 19.8 6.5Z"
            fill="#E9C46A"
            stroke="#8D5B23"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          <path d="M15.8 11.2L18.5 12.8M11.8 18.2L15.2 20.2M13.5 15.5L16.5 17.2" stroke="#B5803B" strokeWidth="1.3" strokeLinecap="round" />
        </svg>
      );

    case 'Tree Nuts':
      return (
        <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
          <path
            d="M9.5 14.5H22.5V17.2C22.5 22 19.6 25.2 16 26.2C12.4 25.2 9.5 22 9.5 17.2V14.5Z"
            fill="#DDA15E"
            stroke="#6F3E16"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          <path
            d="M7.5 14.5C7.5 10.5 11.3 8 16 8C20.7 8 24.5 10.5 24.5 14.5H7.5Z"
            fill="#9C6644"
            stroke="#6F3E16"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          <path d="M16 8V5.5C16 5.5 17.8 4.8 18.8 5.4" stroke="#6F3E16" strokeWidth="1.6" strokeLinecap="round" />
          <path d="M13 18.5C13 20.5 14 22 15.2 22.8" stroke="#FFF8EE" strokeWidth="1.4" strokeLinecap="round" />
        </svg>
      );

    case 'Egg':
      return (
        <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
          <path
            d="M16 5.5C11.4 5.5 8 12.5 8 18.5C8 23.2 11.4 26.5 16 26.5C20.6 26.5 24 23.2 24 18.5C24 12.5 20.6 5.5 16 5.5Z"
            fill="#FFFDF7"
            stroke="#C28B3A"
            strokeWidth="1.6"
          />
          <circle cx="16" cy="18.8" r="4.6" fill="#FFB703" stroke="#D97706" strokeWidth="1.3" />
          <circle cx="14.5" cy="17.3" r="1.2" fill="#FEF3C7" />
        </svg>
      );

    case 'Shellfish':
      return (
        <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
          <path
            d="M22.5 12.5C21.5 8.8 18 6.8 14.2 7.5C9.5 8.3 6.8 12.8 7.6 17.6C8.4 22.1 12.5 25 17.2 24.4C19.8 24.1 21.8 22.5 22.6 20.4L18.5 18.8C17.8 20 16.5 20.6 15.1 20.3C13 19.9 11.8 17.9 12.2 15.8C12.6 13.7 14.6 12.4 16.7 12.8L22.5 12.5Z"
            fill="#FF8577"
            stroke="#B9382C"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          <circle cx="18.2" cy="10.2" r="1.1" fill="#7F1D1D" />
          <path d="M22.5 11L25.5 9M22.5 12.5L26 12.5" stroke="#B9382C" strokeWidth="1.4" strokeLinecap="round" />
        </svg>
      );

    case 'Fish':
      return (
        <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
          <path
            d="M25.5 16C23 11.5 18.5 9.5 13.8 10.5C11.2 11 9.2 12.8 8 14.2L5 11.8V20.2L8 17.8C9.2 19.2 11.2 21 13.8 21.5C18.5 22.5 23 20.5 25.5 16Z"
            fill="#60A5FA"
            stroke="#1D4ED8"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          <circle cx="20.5" cy="14.8" r="1.3" fill="#1E3A8A" />
          <path d="M15.5 13.2C14.3 14.8 14.3 17.2 15.5 18.8" stroke="#DBEAFE" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      );

    case 'Soy':
      return (
        <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
          <path
            d="M23.5 7.5C19.8 7.2 14.8 9.8 11.2 13.8C7.8 17.5 6.8 21.8 8.2 24.2C10.5 25.4 15 24.2 18.8 20.5C22.5 16.8 24.5 11.2 23.5 7.5Z"
            fill="#A7C957"
            stroke="#386641"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          <circle cx="19" cy="12.5" r="2.1" fill="#6A994E" stroke="#386641" strokeWidth="1.2" />
          <circle cx="15.3" cy="16.4" r="2.1" fill="#6A994E" stroke="#386641" strokeWidth="1.2" />
          <circle cx="11.6" cy="20.1" r="2" fill="#6A994E" stroke="#386641" strokeWidth="1.2" />
        </svg>
      );

    case 'Wheat':
      return (
        <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
          <path d="M16 26.5V7" stroke="#A16207" strokeWidth="1.8" strokeLinecap="round" />
          <path d="M16 11C13 10.5 11.5 8.5 12 6.5C14.2 6.8 15.8 8.6 16 11Z" fill="#FBBF24" stroke="#A16207" strokeWidth="1.3" strokeLinejoin="round" />
          <path d="M16 11C19 10.5 20.5 8.5 20 6.5C17.8 6.8 16.2 8.6 16 11Z" fill="#FDE68A" stroke="#A16207" strokeWidth="1.3" strokeLinejoin="round" />
          <path d="M16 16.2C12.5 15.8 10.8 13.6 11.4 11.4C13.8 11.8 15.7 13.7 16 16.2Z" fill="#FBBF24" stroke="#A16207" strokeWidth="1.3" strokeLinejoin="round" />
          <path d="M16 16.2C19.5 15.8 21.2 13.6 20.6 11.4C18.2 11.8 16.3 13.7 16 16.2Z" fill="#FDE68A" stroke="#A16207" strokeWidth="1.3" strokeLinejoin="round" />
          <path d="M16 21.5C12.5 21 10.8 18.8 11.4 16.6C13.8 17 15.7 19 16 21.5Z" fill="#FBBF24" stroke="#A16207" strokeWidth="1.3" strokeLinejoin="round" />
          <path d="M16 21.5C19.5 21 21.2 18.8 20.6 16.6C18.2 17 16.3 19 16 21.5Z" fill="#FDE68A" stroke="#A16207" strokeWidth="1.3" strokeLinejoin="round" />
        </svg>
      );

    case 'Sesame':
      return (
        <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
          <path
            d="M16 7.5C13.8 10.8 13.2 14 14.5 16C15.5 17.5 16.5 17.5 17.5 16C18.8 14 18.2 10.8 16 7.5Z"
            fill="#F6D59A"
            stroke="#926227"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          <path
            d="M10 15.5C8.5 18.6 8.8 21.8 10.8 23.2C12.4 24.3 14 23.5 14.4 21.5C14.8 19.2 13 16.8 10 15.5Z"
            fill="#E9B872"
            stroke="#926227"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          <path
            d="M22 15.5C23.5 18.6 23.2 21.8 21.2 23.2C19.6 24.3 18 23.5 17.6 21.5C17.2 19.2 19 16.8 22 15.5Z"
            fill="#FFF3D6"
            stroke="#926227"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
        </svg>
      );

    case 'Dairy':
      return (
        <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
          <path
            d="M6.5 14.5L22.5 8.5L25.5 14.5V23.5H6.5V14.5Z"
            fill="#FDE047"
            stroke="#B45309"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          <path d="M6.5 14.5H25.5" stroke="#B45309" strokeWidth="1.5" />
          <circle cx="12.5" cy="19.5" r="2" fill="#F59E0B" />
          <circle cx="19.8" cy="17.8" r="1.4" fill="#F59E0B" />
          <circle cx="21.5" cy="21.2" r="1.1" fill="#F59E0B" />
        </svg>
      );
  }
}
