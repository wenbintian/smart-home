import { useState } from 'react';
import type { Item } from '@/types/item';
import { DEFAULT_CATEGORIES } from '@/types/item';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { MapPin, Calendar, FileText, Trash2 } from 'lucide-react';

interface ItemCardProps {
  item: Item;
  onDelete: (id: string) => void;
}

export function ItemCard({ item, onDelete }: ItemCardProps) {
  const [showDetail, setShowDetail] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  const category = DEFAULT_CATEGORIES.find(c => c.name === item.category) || DEFAULT_CATEGORIES[7];

  const handleDelete = () => {
    onDelete(item.id);
    setShowDeleteConfirm(false);
    setShowDetail(false);
  };

  return (
    <>
      <Card
        className="cursor-pointer hover:shadow-lg transition-shadow active:scale-[0.98]"
        onClick={() => setShowDetail(true)}
      >
        <CardContent className="p-3">
          <div className="flex items-start gap-3">
            {/* 图片或分类图标 */}
            <div className="w-16 h-16 rounded-lg bg-gray-100 flex-shrink-0 overflow-hidden">
              {item.photo ? (
                <img
                  src={item.photo}
                  alt={item.name}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className={`w-full h-full flex items-center justify-center text-2xl ${category.color}`}>
                  {category.icon}
                </div>
              )}
            </div>

            {/* 信息 */}
            <div className="flex-1 min-w-0">
              <h3 className="font-semibold text-gray-900 truncate">{item.name}</h3>
              <div className="flex items-center gap-1 text-sm text-gray-500 mt-1">
                <MapPin className="w-3.5 h-3.5" />
                <span className="truncate">{item.location}</span>
              </div>
              <span className={`inline-block mt-2 px-2 py-0.5 text-xs rounded-full ${category.color}`}>
                {category.icon} {item.category}
              </span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* 详情弹窗 - 使用 showCloseButton={false} 隐藏自带的关闭按钮 */}
      <Dialog open={showDetail} onOpenChange={setShowDetail}>
        <DialogContent className="sm:max-w-md max-h-[90vh] overflow-y-auto" showCloseButton={false}>
          <DialogHeader>
            <DialogTitle className="text-lg">{item.name}</DialogTitle>
          </DialogHeader>

          <div className="space-y-4">
            {/* 图片 */}
            {item.photo && (
              <div className="w-full aspect-square rounded-lg overflow-hidden bg-gray-100">
                <img
                  src={item.photo}
                  alt={item.name}
                  className="w-full h-full object-cover"
                />
              </div>
            )}

            {/* 信息 */}
            <div className="space-y-3">
              <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                <span className="text-2xl">{category.icon}</span>
                <div>
                  <p className="text-sm text-gray-500">分类</p>
                  <p className="font-medium">{item.category}</p>
                </div>
              </div>

              <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                <MapPin className="w-6 h-6 text-blue-500" />
                <div>
                  <p className="text-sm text-gray-500">存放位置</p>
                  <p className="font-medium">{item.location}</p>
                </div>
              </div>

              {item.notes && (
                <div className="flex items-start gap-3 p-3 bg-gray-50 rounded-lg">
                  <FileText className="w-6 h-6 text-green-500 mt-0.5" />
                  <div>
                    <p className="text-sm text-gray-500">备注</p>
                    <p className="font-medium">{item.notes}</p>
                  </div>
                </div>
              )}

              <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                <Calendar className="w-6 h-6 text-purple-500" />
                <div>
                  <p className="text-sm text-gray-500">记录时间</p>
                  <p className="font-medium">
                    {new Date(item.createdAt).toLocaleString('zh-CN')}
                  </p>
                </div>
              </div>
            </div>

            {/* 删除按钮 */}
            <Button
              variant="destructive"
              className="w-full"
              onClick={() => setShowDeleteConfirm(true)}
            >
              <Trash2 className="w-4 h-4 mr-2" />
              删除物品
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* 删除确认 */}
      <Dialog open={showDeleteConfirm} onOpenChange={setShowDeleteConfirm}>
        <DialogContent className="sm:max-w-sm" showCloseButton={false}>
          <DialogHeader>
            <DialogTitle>确认删除</DialogTitle>
          </DialogHeader>
          <p className="text-gray-600">确定要删除 "{item.name}" 吗？此操作无法撤销。</p>
          <div className="flex gap-3 mt-4">
            <Button
              variant="outline"
              className="flex-1"
              onClick={() => setShowDeleteConfirm(false)}
            >
              取消
            </Button>
            <Button
              variant="destructive"
              className="flex-1"
              onClick={handleDelete}
            >
              删除
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
