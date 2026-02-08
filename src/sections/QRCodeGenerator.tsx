import { useState, useEffect, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Download, Share2, QrCode } from 'lucide-react';
import QRCodeLib from 'qrcode';

interface QRCodeGeneratorProps {
  url?: string;
  title?: string;
  description?: string;
}

export function QRCodeGenerator({ 
  url = window.location.href,
  title = '页面二维码',
  description = '扫描二维码访问此页面'
}: QRCodeGeneratorProps) {
  const [open, setOpen] = useState(false);
  const [qrDataUrl, setQrDataUrl] = useState<string>('');
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (open) {
      generateQRCode();
    }
  }, [open, url]);

  const generateQRCode = async () => {
    try {
      const dataUrl = await QRCodeLib.toDataURL(url, {
        width: 300,
        margin: 2,
        color: {
          dark: '#000000',
          light: '#ffffff',
        },
      });
      setQrDataUrl(dataUrl);
    } catch (error) {
      console.error('Failed to generate QR code:', error);
    }
  };

  const handleDownload = () => {
    if (qrDataUrl) {
      const link = document.createElement('a');
      link.href = qrDataUrl;
      link.download = `qrcode-${new Date().getTime()}.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  };

  const handleShare = async () => {
    if (navigator.share && qrDataUrl) {
      try {
        const response = await fetch(qrDataUrl);
        const blob = await response.blob();
        const file = new File([blob], 'qrcode.png', { type: 'image/png' });
        
        await navigator.share({
          title: title,
          text: description,
          url: url,
          files: [file],
        });
      } catch (error) {
        console.error('Share failed:', error);
      }
    } else {
      // 如果不支持分享，复制链接
      navigator.clipboard.writeText(url);
      alert('链接已复制到剪贴板');
    }
  };

  return (
    <>
      <Button
        variant="outline"
        size="sm"
        className="flex items-center gap-1.5"
        onClick={() => setOpen(true)}
      >
        <QrCode className="w-4 h-4" />
        <span className="hidden sm:inline">生成二维码</span>
      </Button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-sm" showCloseButton={false}>
          <DialogHeader>
            <DialogTitle className="text-center">{title}</DialogTitle>
          </DialogHeader>
          
          <div className="flex flex-col items-center gap-4 py-4">
            <p className="text-sm text-gray-500 text-center">{description}</p>
            
            {qrDataUrl && (
              <div className="bg-white p-4 rounded-xl shadow-inner border">
                <img
                  src={qrDataUrl}
                  alt="QR Code"
                  className="w-48 h-48"
                />
              </div>
            )}
            
            <canvas ref={canvasRef} className="hidden" />
            
            <div className="flex gap-2 w-full">
              <Button
                variant="outline"
                className="flex-1"
                onClick={handleDownload}
              >
                <Download className="w-4 h-4 mr-2" />
                保存
              </Button>
              <Button
                className="flex-1"
                onClick={handleShare}
              >
                <Share2 className="w-4 h-4 mr-2" />
                分享
              </Button>
            </div>
            
            <p className="text-xs text-gray-400 text-center">
              打印此二维码并贴在对应位置，方便快速扫码查看
            </p>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
