import { motion } from 'framer-motion';
import { Download, Share2, Copy } from 'lucide-react';
import { createPhotoBoothStrip, downloadImage } from '@/lib/photoFilters';
import { useState } from 'react';

/**
 * PhotoDownload Component
 * 
 * Provides download and sharing options for captured photos
 * - Download individual photos
 * - Download 2x2 photo booth strip
 * - Copy to clipboard
 * - Share functionality
 */

interface PhotoDownloadProps {
  photos: string[];
  filterName: string;
  customText?: string;
  onClose: () => void;
}

export default function PhotoDownload({ photos, filterName, customText = '', onClose }: PhotoDownloadProps) {
  const [isCreatingStrip, setIsCreatingStrip] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleDownloadSingle = (photo: string, index: number) => {
    const timestamp = new Date().toISOString().slice(0, 10);
    downloadImage(photo, `photo-automat-${filterName}-${index + 1}-${timestamp}.jpg`);
  };

  const handleDownloadStrip = async () => {
    setIsCreatingStrip(true);
    try {
      const stripDataUrl = await createPhotoBoothStrip(photos, customText);
      const timestamp = new Date().toISOString().slice(0, 10);
      downloadImage(stripDataUrl, `photo-automat-strip-${filterName}-${timestamp}.jpg`);
    } catch (error) {
      console.error('Failed to create photo strip:', error);
    } finally {
      setIsCreatingStrip(false);
    }
  };

  const handleCopyToClipboard = async (photo: string) => {
    try {
      const response = await fetch(photo);
      const blob = await response.blob();
      await navigator.clipboard.write([
        new ClipboardItem({ 'image/jpeg': blob }),
      ]);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      console.error('Failed to copy to clipboard:', error);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 20 }}
      className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-4"
      onClick={onClose}
    >
      <motion.div
        className="bg-white rounded-lg p-8 max-w-2xl w-full shadow-2xl"
        onClick={(e) => e.stopPropagation()}
        initial={{ scale: 0.95 }}
        animate={{ scale: 1 }}
      >
        <h2 className="text-3xl font-bold text-primary mb-6" style={{ fontFamily: 'Playfair Display, serif' }}>
          下载你的照片
        </h2>

        {/* Individual Photos */}
        <div className="mb-8">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">单张照片</h3>
          <div className="grid grid-cols-2 gap-4 mb-4">
            {photos.map((photo, idx) => (
              <div key={idx} className="relative group">
                <img
                  src={photo}
                  alt={`Photo ${idx + 1}`}
                  className="w-full h-32 object-cover rounded-lg border-2 border-gray-200"
                />
                <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity rounded-lg flex items-center justify-center gap-2">
                  <motion.button
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => handleDownloadSingle(photo, idx)}
                    className="p-2 bg-primary text-white rounded-lg hover:bg-opacity-80"
                    title="下载"
                  >
                    <Download size={20} />
                  </motion.button>
                  <motion.button
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => handleCopyToClipboard(photo)}
                    className="p-2 bg-secondary text-white rounded-lg hover:bg-opacity-80"
                    title="复制到剪贴板"
                  >
                    <Copy size={20} />
                  </motion.button>
                </div>
              </div>
            ))}
          </div>
          {copied && (
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-sm text-green-600 font-semibold"
            >
              已复制到剪贴板！
            </motion.p>
          )}
        </div>

        {/* Photo Strip */}
        <div className="mb-8 pb-8 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">照相亭条形照片</h3>
          <p className="text-sm text-gray-600 mb-4">
            将4张照片组合成传统照相亭的2x2网格格式
          </p>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={handleDownloadStrip}
            disabled={isCreatingStrip}
            className="w-full px-6 py-3 bg-accent text-secondary font-bold rounded-lg hover:bg-opacity-90 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            {isCreatingStrip ? (
              <>
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 1, repeat: Infinity }}
                  className="w-5 h-5 border-2 border-secondary border-t-transparent rounded-full"
                />
                生成中...
              </>
            ) : (
              <>
                <Download size={20} />
                下载条形照片
              </>
            )}
          </motion.button>
        </div>

        {/* Filter Info */}
        <div className="mb-6 p-4 bg-gray-50 rounded-lg">
          <p className="text-sm text-gray-600">
            <span className="font-semibold">滤镜风格：</span> {filterName}
          </p>
          <p className="text-xs text-gray-500 mt-2">
            拍摄时间：{new Date().toLocaleString('zh-CN')}
          </p>
        </div>

        {/* Close Button */}
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={onClose}
          className="w-full px-6 py-3 bg-gray-200 text-gray-800 font-bold rounded-lg hover:bg-gray-300 transition-all"
        >
          关闭
        </motion.button>
      </motion.div>
    </motion.div>
  );
}
