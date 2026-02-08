import { useState, useMemo, useEffect, useCallback } from 'react';
import { Plus, Package, Search, MapPin, Tag, X, LogOut, User } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/hooks/useAuth';
import { useSupabaseStorage } from '@/hooks/useSupabaseStorage';
import { useStorage as useLocalStorage } from '@/hooks/useStorage';
import { ItemCard } from '@/sections/ItemCard';
import { AddItemDialog } from '@/sections/AddItemDialog';
import { AuthDialog } from '@/sections/AuthDialog';
import { SearchBar } from '@/sections/SearchBar';
import { CategoryFilter } from '@/sections/CategoryFilter';
import { QRCodeGenerator } from '@/sections/QRCodeGenerator';
import { getFilterFromURL, updateURLParams } from '@/types/item';

import './App.css';

function App() {
  const { user, loading: authLoading, signIn, signUp, signOut, isConfigured } = useAuth();
  const [showAuthDialog, setShowAuthDialog] = useState(false);
  const [useLocalMode, setUseLocalMode] = useState(!isConfigured);
  
  // 根据是否登录和配置选择存储方式
  const isLoggedIn = !!user && isConfigured && !useLocalMode;
  
  // Supabase 存储（登录后使用）
  const supabaseStorage = useSupabaseStorage(user?.id || null);
  
  // 本地存储（未登录或本地模式使用）
  const localStorage = useLocalStorage();
  
  // 实际使用的存储
  const storage = isLoggedIn ? supabaseStorage : localStorage;
  const { items, isLoaded, addItem, deleteItem } = storage;
  
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [selectedLocation, setSelectedLocation] = useState<string | null>(null);
  const [showSearch, setShowSearch] = useState(false);
  const [activeFilter, setActiveFilter] = useState<'none' | 'category' | 'location'>('none');

  // 从 URL 初始化过滤条件
  useEffect(() => {
    if (isLoaded) {
      const { category, location } = getFilterFromURL();
      if (category) {
        setSelectedCategory(category);
        setActiveFilter('category');
      } else if (location) {
        setSelectedLocation(location);
        setActiveFilter('location');
      }
    }
  }, [isLoaded]);

  // 更新 URL 当过滤条件变化
  useEffect(() => {
    if (isLoaded) {
      updateURLParams(selectedCategory, selectedLocation);
    }
  }, [selectedCategory, selectedLocation, isLoaded]);

  // 过滤物品
  const filteredItems = useMemo(() => {
    let result = items;

    if (selectedCategory) {
      result = result.filter(item => item.category === selectedCategory);
    }

    if (selectedLocation) {
      result = result.filter(item => item.location === selectedLocation);
    }

    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      result = result.filter(item =>
        item.name.toLowerCase().includes(query) ||
        item.location.toLowerCase().includes(query) ||
        item.category.toLowerCase().includes(query) ||
        (item.notes && item.notes.toLowerCase().includes(query))
      );
    }

    return result;
  }, [items, selectedCategory, selectedLocation, searchQuery]);

  const handleCategorySelect = useCallback((category: string | null) => {
    setSelectedCategory(category);
    setSelectedLocation(null);
    setActiveFilter(category ? 'category' : 'none');
  }, []);

  const handleLocationSelect = useCallback((location: string | null) => {
    setSelectedLocation(location);
    setSelectedCategory(null);
    setActiveFilter(location ? 'location' : 'none');
  }, []);

  const clearFilters = useCallback(() => {
    setSelectedCategory(null);
    setSelectedLocation(null);
    setSearchQuery('');
    setActiveFilter('none');
  }, []);

  const getCurrentFilterUrl = useCallback(() => {
    const params = new URLSearchParams();
    if (selectedCategory) params.set('category', selectedCategory);
    if (selectedLocation) params.set('location', selectedLocation);
    
    const baseUrl = window.location.origin + window.location.pathname;
    return params.toString() ? `${baseUrl}?${params.toString()}` : baseUrl;
  }, [selectedCategory, selectedLocation]);

  const getQRCodeInfo = useCallback(() => {
    if (selectedCategory) {
      return {
        title: `${selectedCategory}物品`,
        description: `扫描查看${selectedCategory}类物品的存放位置`,
      };
    }
    if (selectedLocation) {
      return {
        title: `${selectedLocation}的物品`,
        description: `扫描查看存放在${selectedLocation}的物品`,
      };
    }
    return {
      title: '物品位置记录',
      description: '扫描查看所有物品存放位置',
    };
  }, [selectedCategory, selectedLocation]);

  const handleLogin = async (email: string, password: string) => {
    const result = await signIn(email, password);
    if (!result.error) {
      setUseLocalMode(false);
    }
    return result;
  };

  const handleRegister = async (email: string, password: string, username: string) => {
    const result = await signUp(email, password, username);
    return { error: result.error };
  };

  const handleLogout = async () => {
    await signOut();
    setUseLocalMode(true);
  };

  if (authLoading || !isLoaded) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900" />
      </div>
    );
  }

  const qrInfo = getQRCodeInfo();

  return (
    <div className="min-h-screen bg-gray-50">
      {/* 头部 */}
      <header className="sticky top-0 z-10 bg-white border-b border-gray-200">
        <div className="max-w-2xl mx-auto px-4 py-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl flex items-center justify-center">
                <Package className="w-5 h-5 text-white" />
              </div>
              <div>
                <h1 className="font-bold text-lg text-gray-900">物品位置记录</h1>
                <p className="text-xs text-gray-500">
                  {items.length} 个物品
                  {isLoggedIn && <span className="ml-1 text-green-600">· 已同步</span>}
                  {!isLoggedIn && isConfigured && <span className="ml-1 text-amber-600">· 本地</span>}
                </p>
              </div>
            </div>
            <div className="flex gap-2">
              {/* 登录/用户信息 */}
              {isLoggedIn ? (
                <div className="flex items-center gap-2">
                  <span className="text-sm text-gray-600 hidden sm:inline">{user?.email}</span>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-10 w-10"
                    onClick={handleLogout}
                    title="退出登录"
                  >
                    <LogOut className="h-5 w-5" />
                  </Button>
                </div>
              ) : (
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-10 w-10"
                  onClick={() => setShowAuthDialog(true)}
                  title="登录"
                >
                  <User className="h-5 w-5" />
                </Button>
              )}
              <Button
                variant="ghost"
                size="icon"
                className="h-10 w-10"
                onClick={() => setShowSearch(!showSearch)}
              >
                <Search className="h-5 w-5" />
              </Button>
              <Button
                size="icon"
                className="h-10 w-10 bg-gradient-to-br from-blue-500 to-purple-600"
                onClick={() => setShowAddDialog(true)}
              >
                <Plus className="h-5 w-5" />
              </Button>
            </div>
          </div>

          {/* 搜索栏 */}
          {showSearch && (
            <div className="mt-3">
              <SearchBar
                value={searchQuery}
                onChange={setSearchQuery}
                placeholder="搜索物品名称、位置..."
              />
            </div>
          )}
        </div>
      </header>

      {/* 主内容 */}
      <main className="max-w-2xl mx-auto px-4 py-4">
        {/* 未登录提示 */}
        {!isLoggedIn && isConfigured && (
          <div className="mb-4 p-3 bg-amber-50 border border-amber-200 rounded-lg flex items-center justify-between">
            <div className="text-sm text-amber-800">
              <span className="font-medium">当前使用本地存储</span>
              <span className="hidden sm:inline">，登录后可云端同步数据</span>
            </div>
            <Button 
              size="sm" 
              variant="outline" 
              onClick={() => setShowAuthDialog(true)}
              className="border-amber-300 text-amber-700 hover:bg-amber-100"
            >
              登录
            </Button>
          </div>
        )}

        {/* 过滤类型切换 */}
        {!searchQuery && (
          <div className="mb-4 flex gap-2">
            <Button
              variant={activeFilter === 'category' ? 'default' : 'outline'}
              size="sm"
              className="flex items-center gap-1.5"
              onClick={() => {
                setActiveFilter(activeFilter === 'category' ? 'none' : 'category');
                setSelectedLocation(null);
              }}
            >
              <Tag className="w-4 h-4" />
              按分类
            </Button>
            <Button
              variant={activeFilter === 'location' ? 'default' : 'outline'}
              size="sm"
              className="flex items-center gap-1.5"
              onClick={() => {
                setActiveFilter(activeFilter === 'location' ? 'none' : 'location');
                setSelectedCategory(null);
              }}
            >
              <MapPin className="w-4 h-4" />
              按位置
            </Button>
            <div className="flex-1" />
            <QRCodeGenerator
              url={getCurrentFilterUrl()}
              title={qrInfo.title}
              description={qrInfo.description}
            />
          </div>
        )}

        {/* 分类筛选 */}
        {!searchQuery && activeFilter === 'category' && (
          <div className="mb-4">
            <CategoryFilter
              selected={selectedCategory}
              onSelect={handleCategorySelect}
              type="category"
            />
          </div>
        )}

        {/* 位置筛选 */}
        {!searchQuery && activeFilter === 'location' && (
          <div className="mb-4">
            <CategoryFilter
              selected={selectedLocation}
              onSelect={handleLocationSelect}
              type="location"
            />
          </div>
        )}

        {/* 物品列表 */}
        {filteredItems.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {filteredItems.map((item) => (
              <ItemCard
                key={item.id}
                item={item}
                onDelete={deleteItem}
              />
            ))}
          </div>
        ) : (
          <div className="text-center py-16">
            <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Package className="w-12 h-12 text-gray-300" />
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-1">
              {searchQuery || selectedCategory || selectedLocation ? '没有找到物品' : '还没有记录物品'}
            </h3>
            <p className="text-gray-500 mb-4">
              {searchQuery || selectedCategory || selectedLocation
                ? '尝试调整搜索条件或分类'
                : '点击右下角的 + 按钮添加第一个物品'}
            </p>
            {(searchQuery || selectedCategory || selectedLocation) && (
              <Button
                variant="outline"
                onClick={clearFilters}
              >
                清除筛选
              </Button>
            )}
          </div>
        )}
      </main>

      {/* 添加按钮（浮动） */}
      {!showAddDialog && (
        <Button
          size="icon"
          className="fixed bottom-6 right-6 h-14 w-14 rounded-full shadow-lg bg-gradient-to-br from-blue-500 to-purple-600 hover:shadow-xl transition-shadow"
          onClick={() => setShowAddDialog(true)}
        >
          <Plus className="h-6 w-6" />
        </Button>
      )}

      {/* 登录/注册弹窗 */}
      <AuthDialog
        open={showAuthDialog}
        onOpenChange={setShowAuthDialog}
        onLogin={handleLogin}
        onRegister={handleRegister}
        isConfigured={isConfigured}
      />

      {/* 添加物品对话框 */}
      <AddItemDialog
        open={showAddDialog}
        onOpenChange={setShowAddDialog}
        onAdd={addItem}
        existingItems={items}
      />
    </div>
  );
}

export default App;
