import { Bug, Droplets, Feather, Fish, Leaf, PawPrint } from 'lucide-react';
import type { AnimalCategory } from '../types/animal';

interface CategoryIconProps {
  category: AnimalCategory;
  className?: string;
}

export const CATEGORY_STYLE: Record<
  AnimalCategory,
  { badgeBg: string; badgeText: string; dot: string }
> = {
  mammal: {
    badgeBg: 'bg-[#F5EFE6]',
    badgeText: 'text-[#7A5230]',
    dot: 'bg-[#A16E42]',
  },
  bird: {
    badgeBg: 'bg-[#EDF3F7]',
    badgeText: 'text-[#365D78]',
    dot: 'bg-[#4D7FA1]',
  },
  reptile: {
    badgeBg: 'bg-[#EBF3EE]',
    badgeText: 'text-[#2D5E43]',
    dot: 'bg-[#3F7E5B]',
  },
  amphibian: {
    badgeBg: 'bg-[#EAF4F2]',
    badgeText: 'text-[#2A6660]',
    dot: 'bg-[#3C8A82]',
  },
  fish: {
    badgeBg: 'bg-[#EDF2F8]',
    badgeText: 'text-[#315580]',
    dot: 'bg-[#4672A8]',
  },
  invertebrate: {
    badgeBg: 'bg-[#F8EFEA]',
    badgeText: 'text-[#8C4D30]',
    dot: 'bg-[#BF6C45]',
  },
};

export function CategoryIcon({ category, className = 'w-3.5 h-3.5' }: CategoryIconProps) {
  switch (category) {
    case 'mammal':
      return <PawPrint className={className} strokeWidth={1.9} />;
    case 'bird':
      return <Feather className={className} strokeWidth={1.9} />;
    case 'reptile':
      return <Leaf className={className} strokeWidth={1.9} />;
    case 'amphibian':
      return <Droplets className={className} strokeWidth={1.9} />;
    case 'fish':
      return <Fish className={className} strokeWidth={1.9} />;
    case 'invertebrate':
      return <Bug className={className} strokeWidth={1.9} />;
  }
}
