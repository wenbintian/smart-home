export interface Item {
  id: string;
  name: string;
  location: string;
  category: string;
  photo?: string;
  notes?: string;
  createdAt: number;
  updatedAt: number;
}

export interface Category {
  id: string;
  name: string;
  icon: string;
  color: string;
}

export interface Location {
  id: string;
  name: string;
  icon: string;
  color: string;
}

// 预设分类
export const DEFAULT_CATEGORIES: Category[] = [
  { id: 'clothes', name: '衣物', icon: '👔', color: 'bg-blue-100 text-blue-700' },
  { id: 'electronics', name: '电子产品', icon: '💻', color: 'bg-purple-100 text-purple-700' },
  { id: 'books', name: '书籍', icon: '📚', color: 'bg-green-100 text-green-700' },
  { id: 'medicine', name: '药品', icon: '💊', color: 'bg-red-100 text-red-700' },
  { id: 'documents', name: '证件', icon: '📄', color: 'bg-yellow-100 text-yellow-700' },
  { id: 'tools', name: '工具', icon: '🔧', color: 'bg-gray-100 text-gray-700' },
  { id: 'food', name: '食品', icon: '🍔', color: 'bg-orange-100 text-orange-700' },
  { id: 'other', name: '其他', icon: '📦', color: 'bg-slate-100 text-slate-700' },
];

// 预设常用位置
export const DEFAULT_LOCATIONS: Location[] = [
  { id: 'living-room', name: '客厅', icon: '🛋️', color: 'bg-amber-100 text-amber-700' },
  { id: 'bedroom', name: '卧室', icon: '🛏️', color: 'bg-indigo-100 text-indigo-700' },
  { id: 'kitchen', name: '厨房', icon: '🍳', color: 'bg-orange-100 text-orange-700' },
  { id: 'bathroom', name: '卫生间', icon: '🚿', color: 'bg-cyan-100 text-cyan-700' },
  { id: 'study', name: '书房', icon: '📖', color: 'bg-emerald-100 text-emerald-700' },
  { id: 'balcony', name: '阳台', icon: '🌱', color: 'bg-green-100 text-green-700' },
  { id: 'wardrobe', name: '衣柜', icon: '👗', color: 'bg-pink-100 text-pink-700' },
  { id: 'storage', name: '储物间', icon: '📦', color: 'bg-gray-100 text-gray-700' },
  { id: 'entrance', name: '玄关', icon: '🚪', color: 'bg-stone-100 text-stone-700' },
  { id: 'car', name: '车内', icon: '🚗', color: 'bg-blue-100 text-blue-700' },
  { id: 'office', name: '办公室', icon: '💼', color: 'bg-slate-100 text-slate-700' },
  { id: 'other-location', name: '其他位置', icon: '📍', color: 'bg-gray-100 text-gray-700' },
];

// 从 URL 参数获取过滤条件
export function getFilterFromURL(): { category: string | null; location: string | null } {
  const params = new URLSearchParams(window.location.search);
  return {
    category: params.get('category'),
    location: params.get('location'),
  };
}

// 更新 URL 参数
export function updateURLParams(category: string | null, location: string | null) {
  const params = new URLSearchParams();
  if (category) params.set('category', category);
  if (location) params.set('location', location);
  
  const newUrl = params.toString() 
    ? `${window.location.pathname}?${params.toString()}`
    : window.location.pathname;
  
  window.history.replaceState({}, '', newUrl);
}
