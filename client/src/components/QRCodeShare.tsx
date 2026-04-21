import { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { QRCodeSVG as QRCode } from 'qrcode.react';
import { X, Download, Share2 } from 'lucide-react';

/**
 * QRCodeShare Component
 * 
 * Generates and displays QR code for sharing photos
 * - Creates a QR code containing photo data
 * - Allows downloading the QR code
 * - Shows sharing instructions
 */

interface QRCodeShareProps {
  photos: string[];
  onClose: () => void;
}

export default function QRCodeShare({ photos, onClose }: QRCodeShareProps) {
  const [showQR, setShowQR] = useState(false);
  const qrRef = useRef<HTMLDivElement>(null);

  // Create a data URL string from all photos (base64 encoded)
  const generateShareData = () => {
    // For simplicity, we'll create a JSON string with photo data
    const photoData = {
      timestamp: new Date().toISOString(),
      photos: photos,
      type: 'retro-photo-booth'
    };
    return JSON.stringify(photoData);
  };

  const downloadQRCode = () => {
    const qrSvg = qrRef.current?.querySelector('svg') as SVGElement;
    if (qrSvg) {
      const svgData = new XMLSerializer().serializeToString(qrSvg);
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      const img = new Image();
      
      img.onload = () => {
        canvas.width = img.width;
        canvas.height = img.height;
        ctx?.drawImage(img, 0, 0);
        const link = document.createElement('a');
        link.href = canvas.toDataURL('image/png');
        link.download = `photo-booth-qr-${Date.now()}.png`;
        link.click();
      };
      
      img.src = 'data:image/svg+xml;base64,' + btoa(svgData);
    }
  };

  const downloadPhotos = () => {
    // Create a composite image with all 4 photos
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    
    if (!ctx) return;

    // Set canvas size for 4 photos in a strip (assuming each photo is ~200x200)
    canvas.width = 200;
    canvas.height = 800; // 4 photos stacked
    canvas.style.backgroundColor = '#F5F1E8';

    // Load and draw each photo
    let loadedCount = 0;
    photos.forEach((photoData, idx) => {
      const img = new Image();
      img.onload = () => {
        ctx.drawImage(img, 0, idx * 200, 200, 200);
        loadedCount++;
        
        if (loadedCount === photos.length) {
          // All photos loaded, download
          const link = document.createElement('a');
          link.href = canvas.toDataURL('image/png');
          link.download = `photo-booth-${Date.now()}.png`;
          link.click();
        }
      };
      img.src = photoData;
    });
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-black/80 backdrop-blur flex items-center justify-center z-50"
        onClick={onClose}
      >
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.8, opacity: 0 }}
          onClick={(e) => e.stopPropagation()}
          className="bg-gradient-to-b from-gray-900 to-black border-4 border-accent rounded-lg p-8 max-w-md w-full shadow-2xl"
        >
          {/* Header */}
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-accent" style={{ fontFamily: 'Playfair Display, serif' }}>
              分享你的照片
            </h2>
            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.95 }}
              onClick={onClose}
              className="p-2 hover:bg-gray-800 rounded-lg transition-colors"
            >
              <X size={24} className="text-white" />
            </motion.button>
          </div>

          {/* QR Code Section */}
          {!showQR ? (
            <div className="space-y-4">
              {/* Download Photos Button */}
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={downloadPhotos}
                className="w-full bg-accent text-secondary font-bold py-3 rounded-lg flex items-center justify-center gap-2 hover:bg-accent/90 transition-colors"
              >
                <Download size={20} />
                下载照片条
              </motion.button>

              {/* Generate QR Code Button */}
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => setShowQR(true)}
                className="w-full bg-secondary text-primary font-bold py-3 rounded-lg flex items-center justify-center gap-2 hover:bg-secondary/90 transition-colors"
              >
                <Share2 size={20} />
                生成分享二维码
              </motion.button>

              {/* Info Text */}
              <div className="bg-white/10 rounded-lg p-4 text-sm text-gray-300 text-center">
                <p>用手机扫描二维码可以快速分享你的照片</p>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              {/* QR Code Display */}
              <div
                ref={qrRef}
                className="bg-white p-4 rounded-lg flex justify-center"
              >
                <QRCode
                  value={generateShareData()}
                  size={256}
                  level="H"
                  includeMargin={true}
                  fgColor="#000000"
                  bgColor="#FFFFFF"
                />
              </div>

              {/* Download QR Code Button */}
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={downloadQRCode}
                className="w-full bg-accent text-secondary font-bold py-3 rounded-lg flex items-center justify-center gap-2 hover:bg-accent/90 transition-colors"
              >
                <Download size={20} />
                保存二维码
              </motion.button>

              {/* Back Button */}
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => setShowQR(false)}
                className="w-full bg-gray-700 text-white font-bold py-3 rounded-lg hover:bg-gray-600 transition-colors"
              >
                返回
              </motion.button>

              {/* Info Text */}
              <div className="bg-white/10 rounded-lg p-4 text-sm text-gray-300 text-center">
                <p>用手机摄像头或二维码扫描器扫描此二维码</p>
              </div>
            </div>
          )}
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
