import { DEFAULT_CATEGORIES, DEFAULT_LOCATIONS } from '@/types/item';
import { cn } from '@/lib/utils';

interface CategoryFilterProps {
  selected: string | null;
  onSelect: (category: string | null) => void;
  type?: 'category' | 'location';
}

export function CategoryFilter({ selected, onSelect, type = 'category' }: CategoryFilterProps) {
  const items = type === 'category' ? DEFAULT_CATEGORIES : DEFAULT_LOCATIONS;
  const label = type === 'category' ? '分类' : '位置';

  return (
    <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
      <button
        onClick={() => onSelect(null)}
        className={cn(
          'flex-shrink-0 px-4 py-2 rounded-full text-sm font-medium transition-all',
          selected === null
            ? 'bg-gray-900 text-white'
            : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
        )}
      >
        全部{label}
      </button>
      {items.map((item) => (
        <button
          key={item.id}
          onClick={() => onSelect(item.name)}
          className={cn(
            'flex-shrink-0 px-4 py-2 rounded-full text-sm font-medium transition-all flex items-center gap-1.5',
            selected === item.name
              ? 'bg-gray-900 text-white'
              : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
          )}
        >
          <span>{item.icon}</span>
          <span>{item.name}</span>
        </button>
      ))}
    </div>
  );
}
