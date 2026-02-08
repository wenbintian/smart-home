import { useState, useRef, useMemo } from 'react';
import { DEFAULT_CATEGORIES, DEFAULT_LOCATIONS } from '@/types/item';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Camera, X, Check, MapPin, ChevronRight } from 'lucide-react';
import type { Item } from '@/types/item';

interface AddItemDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onAdd: (item: {
    name: string;
    location: string;
    category: string;
    photo?: string;
    notes?: string;
  }) => void;
  existingItems: Item[];
}

export function AddItemDialog({ open, onOpenChange, onAdd, existingItems }: AddItemDialogProps) {
  const [name, setName] = useState('');
  const [location, setLocation] = useState('');
  const [showLocationDialog, setShowLocationDialog] = useState(false);
  const [category, setCategory] = useState(DEFAULT_CATEGORIES[0].name);
  const [showCategoryDialog, setShowCategoryDialog] = useState(false);
  const [photo, setPhoto] = useState<string>('');
  const [notes, setNotes] = useState('');
  const [step, setStep] = useState<'form' | 'camera'>('form');
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  // 获取已使用的位置列表（去重）
  const usedLocations = useMemo(() => {
    const locations = new Set<string>();
    existingItems.forEach(item => {
      if (item.location) locations.add(item.location);
    });
    return Array.from(locations).sort();
  }, [existingItems]);



  const resetForm = () => {
    setName('');
    setLocation('');
    setShowLocationDialog(false);
    setCategory(DEFAULT_CATEGORIES[0].name);
    setShowCategoryDialog(false);
    setPhoto('');
    setNotes('');
    setStep('form');
  };

  const handleClose = () => {
    resetForm();
    onOpenChange(false);
  };

  const handleSubmit = () => {
    if (!name.trim() || !location.trim()) return;
    onAdd({
      name: name.trim(),
      location: location.trim(),
      category,
      photo: photo || undefined,
      notes: notes.trim() || undefined,
    });
    handleClose();
  };

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' },
        audio: false,
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
      setStep('camera');
    } catch (error) {
      console.error('Failed to access camera:', error);
      alert('无法访问相机，请检查权限设置');
    }
  };

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
  };

  const takePhoto = () => {
    if (videoRef.current) {
      const canvas = document.createElement('canvas');
      canvas.width = videoRef.current.videoWidth;
      canvas.height = videoRef.current.videoHeight;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.drawImage(videoRef.current, 0, 0);
        const dataUrl = canvas.toDataURL('image/jpeg', 0.8);
        setPhoto(dataUrl);
      }
    }
    stopCamera();
    setStep('form');
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setPhoto(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleLocationSelect = (locName: string) => {
    setLocation(locName);
    setShowLocationDialog(false);
  };

  const handleCategorySelect = (catName: string) => {
    setCategory(catName);
    setShowCategoryDialog(false);
  };

  const isValid = name.trim() && location.trim();

  // 获取当前分类的图标
  const currentCategoryIcon = DEFAULT_CATEGORIES.find(c => c.name === category)?.icon || '👔';

  return (
    <>
      {/* 主添加弹窗 */}
      <Dialog open={open} onOpenChange={handleClose}>
        <DialogContent className="sm:max-w-md max-h-[95vh] overflow-y-auto" showCloseButton={false}>
          {step === 'form' ? (
            <>
              <DialogHeader>
                <DialogTitle>添加新物品</DialogTitle>
              </DialogHeader>

              <div className="space-y-4">
                {/* 照片区域 */}
                <div className="space-y-2">
                  <Label>物品照片</Label>
                  {photo ? (
                    <div className="relative w-full aspect-square rounded-lg overflow-hidden bg-gray-100">
                      <img
                        src={photo}
                        alt="Preview"
                        className="w-full h-full object-cover"
                      />
                      <Button
                        variant="destructive"
                        size="icon"
                        className="absolute top-2 right-2 h-8 w-8"
                        onClick={() => setPhoto('')}
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    </div>
                  ) : (
                    <div className="flex gap-2">
                      <Button
                        variant="outline"
                        className="flex-1 h-20 flex flex-col items-center justify-center gap-1"
                        onClick={startCamera}
                      >
                        <Camera className="h-6 w-6" />
                        <span className="text-xs">拍照</span>
                      </Button>
                      <label className="flex-1">
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={handleFileUpload}
                        />
                        <div className="h-20 border-2 border-dashed border-gray-300 rounded-md flex flex-col items-center justify-center gap-1 cursor-pointer hover:border-gray-400">
                          <span className="text-2xl">📁</span>
                          <span className="text-xs text-gray-500">从相册选择</span>
                        </div>
                      </label>
                    </div>
                  )}
                </div>

                {/* 名称 */}
                <div className="space-y-2">
                  <Label htmlFor="name">
                    物品名称 <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="name"
                    placeholder="例如：雨伞、钥匙、护照..."
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                  />
                </div>

                {/* 位置选择 - 点击打开新弹窗 */}
                <div className="space-y-2">
                  <Label>
                    存放位置 <span className="text-red-500">*</span>
                  </Label>
                  <button
                    type="button"
                    onClick={() => setShowLocationDialog(true)}
                    className="w-full flex items-center justify-between p-3 border rounded-lg hover:border-gray-400 transition-colors bg-white"
                  >
                    <div className="flex items-center gap-2">
                      <MapPin className="w-5 h-5 text-gray-400" />
                      <span className={location ? 'text-gray-900' : 'text-gray-400'}>
                        {location || '点击选择或输入位置'}
                      </span>
                    </div>
                    <ChevronRight className="w-4 h-4 text-gray-400" />
                  </button>
                </div>

                {/* 分类选择 - 点击打开新弹窗 */}
                <div className="space-y-2">
                  <Label>分类</Label>
                  <button
                    type="button"
                    onClick={() => setShowCategoryDialog(true)}
                    className="w-full flex items-center justify-between p-3 border rounded-lg hover:border-gray-400 transition-colors bg-white"
                  >
                    <div className="flex items-center gap-2">
                      <span className="text-xl">{currentCategoryIcon}</span>
                      <span>{category}</span>
                    </div>
                    <ChevronRight className="w-4 h-4 text-gray-400" />
                  </button>
                </div>

                {/* 备注 */}
                <div className="space-y-2">
                  <Label htmlFor="notes">备注（可选）</Label>
                  <Textarea
                    id="notes"
                    placeholder="添加一些额外信息..."
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    rows={2}
                  />
                </div>

                {/* 提交按钮 */}
                <Button
                  className="w-full"
                  disabled={!isValid}
                  onClick={handleSubmit}
                >
                  <Check className="w-4 h-4 mr-2" />
                  保存物品
                </Button>
              </div>
            </>
          ) : (
            <>
              <DialogHeader>
                <DialogTitle>拍照</DialogTitle>
              </DialogHeader>
              <div className="space-y-4">
                <div className="relative w-full aspect-[3/4] bg-black rounded-lg overflow-hidden">
                  <video
                    ref={videoRef}
                    autoPlay
                    playsInline
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    className="flex-1"
                    onClick={() => {
                      stopCamera();
                      setStep('form');
                    }}
                  >
                    取消
                  </Button>
                  <Button
                    className="flex-1"
                    onClick={takePhoto}
                  >
                    拍照
                  </Button>
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>

      {/* 位置选择弹窗 */}
      <Dialog open={showLocationDialog} onOpenChange={setShowLocationDialog}>
        <DialogContent className="sm:max-w-md max-h-[80vh] overflow-y-auto" showCloseButton={false}>
          <DialogHeader>
            <DialogTitle>选择存放位置</DialogTitle>
          </DialogHeader>
          
          <div className="space-y-4">
            {/* 手动输入 */}
            <div className="space-y-2">
              <Label>输入新位置</Label>
              <div className="flex gap-2">
                <Input
                  placeholder="例如：床头柜第一层..."
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                />
                {location && (
                  <Button
                    variant="default"
                    size="icon"
                    onClick={() => setShowLocationDialog(false)}
                  >
                    <Check className="w-4 h-4" />
                  </Button>
                )}
              </div>
            </div>

            {/* 已使用的位置 */}
            {usedLocations.length > 0 && (
              <div className="space-y-2">
                <Label>已使用的位置</Label>
                <div className="flex flex-wrap gap-2">
                  {usedLocations.map((loc) => (
                    <button
                      key={loc}
                      type="button"
                      onClick={() => handleLocationSelect(loc)}
                      className={`px-3 py-2 rounded-lg border text-sm transition-all ${
                        location === loc
                          ? 'border-blue-500 bg-blue-50 text-blue-700'
                          : 'border-gray-200 hover:border-gray-300 bg-white'
                      }`}
                    >
                      📍 {loc}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* 预设位置 */}
            <div className="space-y-2">
              <Label>预设位置</Label>
              <div className="grid grid-cols-3 gap-2">
                {DEFAULT_LOCATIONS.map((loc) => (
                  <button
                    key={loc.id}
                    type="button"
                    onClick={() => handleLocationSelect(loc.name)}
                    className={`p-3 rounded-lg border text-center transition-all ${
                      location === loc.name
                        ? 'border-blue-500 bg-blue-50'
                        : 'border-gray-200 hover:border-gray-300 bg-white'
                    }`}
                  >
                    <div className="text-2xl mb-1">{loc.icon}</div>
                    <div className="text-xs">{loc.name}</div>
                  </button>
                ))}
              </div>
            </div>

            {/* 取消按钮 */}
            <Button
              variant="outline"
              className="w-full"
              onClick={() => setShowLocationDialog(false)}
            >
              取消
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* 分类选择弹窗 */}
      <Dialog open={showCategoryDialog} onOpenChange={setShowCategoryDialog}>
        <DialogContent className="sm:max-w-sm max-h-[80vh] overflow-y-auto" showCloseButton={false}>
          <DialogHeader>
            <DialogTitle>选择分类</DialogTitle>
          </DialogHeader>
          
          <div className="space-y-3">
            {DEFAULT_CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => handleCategorySelect(cat.name)}
                className={`w-full flex items-center gap-3 p-3 rounded-lg border transition-all ${
                  category === cat.name
                    ? 'border-blue-500 bg-blue-50'
                    : 'border-gray-200 hover:border-gray-300 bg-white'
                }`}
              >
                <span className="text-2xl">{cat.icon}</span>
                <span className="flex-1 text-left">{cat.name}</span>
                {category === cat.name && (
                  <Check className="w-5 h-5 text-blue-500" />
                )}
              </button>
            ))}
          </div>

          {/* 取消按钮 */}
          <Button
            variant="outline"
            className="w-full mt-4"
            onClick={() => setShowCategoryDialog(false)}
          >
            取消
          </Button>
        </DialogContent>
      </Dialog>
    </>
  );
}
