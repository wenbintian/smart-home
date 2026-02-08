import { useState, useEffect, useCallback } from 'react';
import { supabase, isSupabaseConfigured } from '@/lib/supabase';
import type { Item } from '@/types/item';

export function useSupabaseStorage(userId: string | null) {
  const [items, setItems] = useState<Item[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // 加载物品
  useEffect(() => {
    if (!isSupabaseConfigured() || !userId) {
      setIsLoaded(true);
      return;
    }

    const loadItems = async () => {
      try {
        const { data, error } = await supabase
          .from('items')
          .select('*')
          .eq('user_id', userId)
          .order('created_at', { ascending: false });

        if (error) throw error;

        const formattedItems: Item[] = (data || []).map(item => ({
          id: item.id,
          name: item.name,
          location: item.location,
          category: item.category,
          photo: item.photo || undefined,
          notes: item.notes || undefined,
          createdAt: new Date(item.created_at).getTime(),
          updatedAt: new Date(item.updated_at).getTime(),
        }));

        setItems(formattedItems);
      } catch (err) {
        console.error('Failed to load items:', err);
        setError('加载数据失败');
      } finally {
        setIsLoaded(true);
      }
    };

    loadItems();

    // 订阅实时更新
    const subscription = supabase
      .channel(`items:${userId}`)
      .on('postgres_changes', 
        { event: '*', schema: 'public', table: 'items', filter: `user_id=eq.${userId}` },
        (payload) => {
          if (payload.eventType === 'INSERT') {
            const newItem = payload.new as any;
            setItems(prev => [{
              id: newItem.id,
              name: newItem.name,
              location: newItem.location,
              category: newItem.category,
              photo: newItem.photo || undefined,
              notes: newItem.notes || undefined,
              createdAt: new Date(newItem.created_at).getTime(),
              updatedAt: new Date(newItem.updated_at).getTime(),
            }, ...prev]);
          } else if (payload.eventType === 'DELETE') {
            setItems(prev => prev.filter(item => item.id !== payload.old.id));
          } else if (payload.eventType === 'UPDATE') {
            const updatedItem = payload.new as any;
            setItems(prev => prev.map(item => 
              item.id === updatedItem.id
                ? {
                    id: updatedItem.id,
                    name: updatedItem.name,
                    location: updatedItem.location,
                    category: updatedItem.category,
                    photo: updatedItem.photo || undefined,
                    notes: updatedItem.notes || undefined,
                    createdAt: new Date(updatedItem.created_at).getTime(),
                    updatedAt: new Date(updatedItem.updated_at).getTime(),
                  }
                : item
            ));
          }
        }
      )
      .subscribe();

    return () => {
      subscription.unsubscribe();
    };
  }, [userId]);

  const addItem = useCallback(async (item: Omit<Item, 'id' | 'createdAt' | 'updatedAt'>) => {
    if (!isSupabaseConfigured() || !userId) {
      throw new Error('Supabase 未配置或未登录');
    }

    const { data, error } = await supabase
      .from('items')
      .insert([{
        user_id: userId,
        name: item.name,
        location: item.location,
        category: item.category,
        photo: item.photo,
        notes: item.notes,
      }])
      .select()
      .single();

    if (error) throw error;

    return data;
  }, [userId]);

  const updateItem = useCallback(async (id: string, updates: Partial<Item>) => {
    if (!isSupabaseConfigured() || !userId) {
      throw new Error('Supabase 未配置或未登录');
    }

    const { error } = await supabase
      .from('items')
      .update({
        name: updates.name,
        location: updates.location,
        category: updates.category,
        photo: updates.photo,
        notes: updates.notes,
        updated_at: new Date().toISOString(),
      })
      .eq('id', id)
      .eq('user_id', userId);

    if (error) throw error;
  }, [userId]);

  const deleteItem = useCallback(async (id: string) => {
    if (!isSupabaseConfigured() || !userId) {
      throw new Error('Supabase 未配置或未登录');
    }

    const { error } = await supabase
      .from('items')
      .delete()
      .eq('id', id)
      .eq('user_id', userId);

    if (error) throw error;
  }, [userId]);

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
    error,
    addItem,
    updateItem,
    deleteItem,
    searchItems,
    getItemsByCategory,
  };
}
