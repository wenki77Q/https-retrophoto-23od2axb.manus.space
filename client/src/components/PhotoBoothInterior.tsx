import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import CurtainAnimation from './CurtainAnimation';
import PhotoCapture from './PhotoCapture';
import PhotoDownload from './PhotoDownload';
import FilmDevelopment from './FilmDevelopment';
import PhotoRetake from './PhotoRetake';
import PrinterOutput from './PrinterOutput';
import QRCodeShare from './QRCodeShare';
import { createPhotoBoothStrip, applySepiaToneFilter, applyBlueToneFilter, applyDoubleExposureFilter } from '@/lib/photoFilters';

/**
 * PhotoBoothInterior Component
 * 
 * Design: Neo-Retro Maximalism
 * - Shows the inside view of the photo booth
 * - Handles camera access, photo capture, and filtering
 * - Features: Retro screen, control buttons, camera integration
 */

interface PhotoBoothInteriorProps {
  onExit: () => void;
}

export default function PhotoBoothInterior({ onExit }: PhotoBoothInteriorProps) {
  const [stage, setStage] = useState<'entering' | 'ready' | 'capturing' | 'processing' | 'developing' | 'printing' | 'results' | 'retaking'>('entering');
  const [photos, setPhotos] = useState<string[]>([]);
  const [selectedFilter, setSelectedFilter] = useState<'darkroom' | 'amber' | null>(null);
  const [showDownload, setShowDownload] = useState(false);
  const [showQRShare, setShowQRShare] = useState(false);
  const [customText, setCustomText] = useState('');
  const [showPreview, setShowPreview] = useState(false);
  const [previewImageUrl, setPreviewImageUrl] = useState<string | null>(null);
  const [previewFilterType, setPreviewFilterType] = useState<'darkroom' | 'amber' | 'sepia' | 'blue' | 'doubleExposure'>('darkroom');
  const [retakingPhotoIndex, setRetakingPhotoIndex] = useState<number | null>(null);

  useEffect(() => {
    // After curtain animation completes, move to ready stage
    const timer = setTimeout(() => {
      if (stage === 'entering') {
        setStage('ready');
      }
    }, 2000);

    return () => clearTimeout(timer);
  }, [stage]);

  const handleFilterSelect = (filter: 'darkroom' | 'amber') => {
    setSelectedFilter(filter);
    setStage('capturing');
  };

  const handlePhotosCapture = (capturedPhotos: string[]) => {
    setPhotos(capturedPhotos);
    setStage('developing');
  };

  const handleDevelopmentComplete = () => {
    setStage('printing');
  };

  const handlePrintingComplete = () => {
    setStage('results');
  };

  const handleRetry = () => {
    setPhotos([]);
    setSelectedFilter(null);
    setStage('ready');
    setShowDownload(false);
  };

  const handleExit = () => {
    setPhotos([]);
    setSelectedFilter(null);
    setShowDownload(false);
    onExit();
  };

  const getFilterName = () => {
    return selectedFilter === 'darkroom' ? '暗室黑白' : '琥珀胶片';
  };

  const handlePhotoRetake = (index: number, newPhoto: string) => {
    const updatedPhotos = [...photos];
    updatedPhotos[index] = newPhoto;
    setPhotos(updatedPhotos);
    setRetakingPhotoIndex(null);
    setStage('results');
  };

  const handleStartRetake = (index: number) => {
    setRetakingPhotoIndex(index);
    setStage('retaking');
  };

  const handleRetakeCancel = () => {
    setRetakingPhotoIndex(null);
    setStage('results');
  };

  return (
    <div className="relative w-full h-screen bg-black overflow-hidden">
      <AnimatePresence mode="wait">
        {stage === 'entering' && (
          <CurtainAnimation key="curtain" onComplete={() => setStage('ready')} />
        )}

        {stage === 'ready' && (
          <motion.div
            key="ready"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="w-full h-full flex flex-col items-center justify-center p-8"
          >
            <h2 className="text-5xl font-bold text-accent mb-4" style={{ fontFamily: 'Playfair Display, serif' }}>
              选择风格
            </h2>
            <p className="text-gray-300 mb-12 text-lg">Choose your photo style</p>

            {/* Filter Selection Buttons */}
            <div className="flex gap-12">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => handleFilterSelect('darkroom')}
                className="relative p-8 rounded-lg overflow-hidden group"
              >
                <div className="absolute inset-0 bg-gradient-to-br from-gray-900 to-black border-4 border-primary" />
                <div className="relative z-10 text-center">
                  <div className="text-5xl mb-4">⬛</div>
                  <h3 className="text-white font-bold text-xl">暗室黑白</h3>
                  <p className="text-gray-400 text-sm mt-2">Dark Room B&W</p>
                </div>
              </motion.button>

              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => handleFilterSelect('amber')}
                className="relative p-8 rounded-lg overflow-hidden group"
              >
                <div className="absolute inset-0 bg-gradient-to-br from-amber-900 to-orange-900 border-4 border-accent" />
                <div className="relative z-10 text-center">
                  <div className="text-5xl mb-4">🟧</div>
                  <h3 className="text-white font-bold text-xl">琥珀胶片</h3>
                  <p className="text-gray-400 text-sm mt-2">Amber Film</p>
                </div>
              </motion.button>
            </div>

            {/* Exit Button */}
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={handleExit}
              className="absolute bottom-8 left-8 px-6 py-3 bg-secondary text-white font-bold rounded-lg hover:bg-opacity-80 transition-all"
            >
              ← 返回
            </motion.button>
          </motion.div>
        )}

        {stage === 'capturing' && selectedFilter && (
          <PhotoCapture
            key="photo-capture"
            filter={selectedFilter}
            onPhotosCapture={handlePhotosCapture}
            onCancel={handleRetry}
          />
        )}

        {stage === 'developing' && photos.length > 0 && (
          <FilmDevelopment
            key="film-development"
            photos={photos}
            onComplete={handleDevelopmentComplete}
          />
        )}

        {stage === 'printing' && photos.length > 0 && (
          <PrinterOutput
            key="printer-output"
            photos={photos}
            onComplete={handlePrintingComplete}
          />
        )}

        {stage === 'retaking' && retakingPhotoIndex !== null && selectedFilter && (
          <PhotoRetake
            key="photo-retake"
            photoIndex={retakingPhotoIndex}
            filter={selectedFilter}
            onPhotoRetake={handlePhotoRetake}
            onCancel={handleRetakeCancel}
          />
        )}

        {stage === 'results' && (
          <motion.div
            key="results"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="w-full h-full flex flex-col items-center justify-center p-8"
          >
            <h2 className="text-4xl font-bold text-white mb-8" style={{ fontFamily: 'Playfair Display, serif' }}>
              你的照片
            </h2>

            {/* Photo Grid with Retake Overlay */}
            <div className="grid grid-cols-2 gap-6 mb-12 bg-white/10 p-8 rounded-lg backdrop-blur">
              {photos.map((photo, idx) => (
                <motion.div
                  key={idx}
                  className="relative group"
                  initial={{ opacity: 0, scale: 0.8, rotateZ: -5 }}
                  animate={{ opacity: 1, scale: 1, rotateZ: 0 }}
                  transition={{ delay: idx * 0.15 }}
                >
                  <div
                    className="relative w-40 h-40 rounded-lg overflow-hidden border-4 border-accent shadow-2xl"
                    style={{
                      boxShadow: '0 10px 30px rgba(212, 175, 55, 0.3), 0 0 20px rgba(212, 175, 55, 0.1)',
                    }}
                  >
                    <img src={photo} alt={`Photo ${idx + 1}`} className="w-full h-full object-cover" />
                    <div className="absolute inset-0 border-2 border-white/20" />
                  </div>

                  {/* Retake Button - Appears on Hover */}
                  <motion.button
                    initial={{ opacity: 0 }}
                    whileHover={{ opacity: 1 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => handleStartRetake(idx)}
                    className="absolute inset-0 w-40 h-40 rounded-lg bg-black/60 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
                  >
                    <span className="text-white font-bold text-center">
                      <div className="text-2xl mb-1">🔄</div>
                      <div className="text-xs">重拍</div>
                    </span>
                  </motion.button>
                </motion.div>
              ))}
            </div>

            {/* Custom Text Input and Preview */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white/10 p-6 rounded-lg backdrop-blur mb-8 w-full max-w-2xl"
            >
              <label className="block text-sm font-bold text-accent mb-2" style={{ fontFamily: 'Playfair Display, serif' }}>
                添加文字标签
              </label>
              <div className="flex gap-4">
                <input
                  type="text"
                  value={customText}
                  onChange={(e) => setCustomText(e.target.value.slice(0, 50))}
                  placeholder="输入你的文字（最多50个字符）"
                  className="flex-1 px-4 py-2 bg-gray-800 text-white border-2 border-accent rounded-lg focus:outline-none focus:border-accent/80 transition-colors placeholder-gray-500"
                  style={{ fontFamily: 'Roboto, sans-serif' }}
                />
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={async () => {
                    const url = await createPhotoBoothStrip(photos, customText);
                    setPreviewImageUrl(url);
                    setShowPreview(true);
                  }}
                  className="px-6 py-2 bg-accent text-secondary font-bold rounded-lg hover:bg-accent/90 transition-colors whitespace-nowrap"
                >
                  预览
                </motion.button>
              </div>
              <p className="text-xs text-gray-400 mt-2">{customText.length}/50</p>
            </motion.div>

            {/* Action Buttons */}
            <div className="flex gap-6">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setShowDownload(true)}
                className="px-8 py-4 bg-accent text-secondary font-bold text-lg rounded-lg hover:bg-opacity-80 transition-all shadow-lg"
              >
                下载照片
              </motion.button>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setShowQRShare(true)}
                className="px-8 py-4 bg-purple-600 text-white font-bold text-lg rounded-lg hover:bg-purple-700 transition-all shadow-lg"
              >
                分享二维码
              </motion.button>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={handleRetry}
                className="px-8 py-4 bg-primary text-white font-bold text-lg rounded-lg hover:bg-opacity-80 transition-all shadow-lg"
              >
                再拍一组
              </motion.button>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={handleExit}
                className="px-8 py-4 bg-secondary text-white font-bold text-lg rounded-lg hover:bg-opacity-80 transition-all shadow-lg"
              >
                返回
              </motion.button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Download Modal */}
      <AnimatePresence>
        {showDownload && photos.length > 0 && (
          <PhotoDownload
            photos={photos}
            filterName={getFilterName()}
            customText={customText}
            onClose={() => setShowDownload(false)}
          />
        )}
      </AnimatePresence>

      {/* QR Code Share Modal */}
      <AnimatePresence>
        {showQRShare && photos.length > 0 && (
          <QRCodeShare
            photos={photos}
            onClose={() => setShowQRShare(false)}
          />
        )}
      </AnimatePresence>

      {/* Preview Modal */}
      <AnimatePresence>
        {showPreview && previewImageUrl && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/80 backdrop-blur flex items-center justify-center z-50"
            onClick={() => setShowPreview(false)}
          >
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.8, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-gradient-to-b from-gray-900 to-black border-4 border-accent rounded-lg p-6 max-w-lg w-full shadow-2xl"
            >
              <h2 className="text-xl font-bold text-accent mb-4" style={{ fontFamily: 'Playfair Display, serif' }}>
                最终效果预览
              </h2>
              
              {/* Filter Selection */}
              <div className="mb-6 grid grid-cols-5 gap-2">
                {[
                  { id: 'darkroom', label: '暗室黑白' },
                  { id: 'amber', label: '琥珀胶片' },
                  { id: 'sepia', label: '棕褐色' },
                  { id: 'blue', label: '蓝调' },
                  { id: 'doubleExposure', label: '双重曝光' },
                ].map((filter) => (
                  <motion.button
                    key={filter.id}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={async () => {
                      setPreviewFilterType(filter.id as any);
                      const url = await createPhotoBoothStrip(photos, customText, filter.id as any);
                      setPreviewImageUrl(url);
                    }}
                    className={`px-3 py-2 rounded-lg font-bold text-xs transition-all ${
                      previewFilterType === filter.id
                        ? 'bg-accent text-secondary border-2 border-accent'
                        : 'bg-gray-700 text-gray-300 border-2 border-gray-600'
                    }`}
                  >
                    {filter.label}
                  </motion.button>
                ))}
              </div>
              
              <img src={previewImageUrl} alt="Preview" className="w-full rounded-lg mb-4 border-2 border-accent" />
              <div className="flex gap-3">
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setShowDownload(true)}
                  className="flex-1 bg-accent text-secondary font-bold py-2 rounded-lg hover:bg-accent/90 transition-colors text-sm"
                >
                  下载
                </motion.button>
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setShowPreview(false)}
                  className="flex-1 bg-gray-700 text-white font-bold py-2 rounded-lg hover:bg-gray-600 transition-colors text-sm"
                >
                  返回
                </motion.button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
