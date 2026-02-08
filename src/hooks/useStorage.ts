import { useState, useEffect, useCallback } from 'react';
import type { Item } from '@/types/item';

const STORAGE_KEY = 'item-location-storage';

export function useStorage() {
  const [items, setItems] = useState<Item[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  // 从 localStorage 加载数据
  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        setItems(parsed);
      }
    } catch (error) {
      console.error('Failed to load items from storage:', error);
    }
    setIsLoaded(true);
  }, []);

  // 保存到 localStorage
  const saveToStorage = useCallback((newItems: Item[]) => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(newItems));
    } catch (error) {
      console.error('Failed to save items to storage:', error);
    }
  }, []);

  const addItem = useCallback((item: Omit<Item, 'id' | 'createdAt' | 'updatedAt'>) => {
    const newItem: Item = {
      ...item,
      id: Date.now().toString(),
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };
    const newItems = [newItem, ...items];
    setItems(newItems);
    saveToStorage(newItems);
    return newItem;
  }, [items, saveToStorage]);

  const updateItem = useCallback((id: string, updates: Partial<Item>) => {
    const newItems = items.map(item =>
      item.id === id
        ? { ...item, ...updates, updatedAt: Date.now() }
        : item
    );
    setItems(newItems);
    saveToStorage(newItems);
  }, [items, saveToStorage]);

  const deleteItem = useCallback((id: string) => {
    const newItems = items.filter(item => item.id !== id);
    setItems(newItems);
    saveToStorage(newItems);
  }, [items, saveToStorage]);

  const searchItems = useCallback((query: string) => {
    if (!query.trim()) return items;
    const lowerQuery = query.toLowerCase();
    return items.filter(item =>
      item.name.toLowerCase().includes(lowerQuery) ||
      item.location.toLowerCase().includes(lowerQuery) ||
      item.category.toLowerCase().includes(lowerQuery) ||
      (item.notes && item.notes.toLowerCase().includes(lowerQuery))
    );
  }, [items]);

  const getItemsByCategory = useCallback((category: string) => {
    return items.filter(item => item.category === category);
  }, [items]);

  return {
    items,
    isLoaded,
    addItem,
    updateItem,
    deleteItem,
    searchItems,
    getItemsByCategory,
  };
}
