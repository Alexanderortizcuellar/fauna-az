import {
  Apple,
  Bean,
  Bug,
  Carrot,
  Cherry,
  Droplets,
  Feather,
  Fish,
  Flower2,
  Leaf,
  PawPrint,
  Sprout,
} from 'lucide-react';
import type { EntryCategory } from '../types/animal';

interface CategoryIconProps {
  category: EntryCategory;
  className?: string;
}

export const CATEGORY_STYLE: Record<
  EntryCategory,
  { badgeBg: string; badgeText: string; dot: string }
> = {
  // Animal categories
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
  // Fruits & Vegetables categories
  fruit: {
    badgeBg: 'bg-[#FBF0EA]',
    badgeText: 'text-[#9C4A27]',
    dot: 'bg-[#C96B40]',
  },
  berry: {
    badgeBg: 'bg-[#F7EEF4]',
    badgeText: 'text-[#7C365D]',
    dot: 'bg-[#A64F7F]',
  },
  vegetable: {
    badgeBg: 'bg-[#EBF4EE]',
    badgeText: 'text-[#2B5D42]',
    dot: 'bg-[#3F805C]',
  },
  root: {
    badgeBg: 'bg-[#F7F1E6]',
    badgeText: 'text-[#825624]',
    dot: 'bg-[#B37A38]',
  },
  legume: {
    badgeBg: 'bg-[#F3F3E7]',
    badgeText: 'text-[#5D6328]',
    dot: 'bg-[#868E3F]',
  },
  herb: {
    badgeBg: 'bg-[#EAF4F0]',
    badgeText: 'text-[#286352]',
    dot: 'bg-[#3B8872]',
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
    case 'fruit':
      return <Apple className={className} strokeWidth={1.9} />;
    case 'berry':
      return <Cherry className={className} strokeWidth={1.9} />;
    case 'vegetable':
      return <Sprout className={className} strokeWidth={1.9} />;
    case 'root':
      return <Carrot className={className} strokeWidth={1.9} />;
    case 'legume':
      return <Bean className={className} strokeWidth={1.9} />;
    case 'herb':
      return <Flower2 className={className} strokeWidth={1.9} />;
  }
}
