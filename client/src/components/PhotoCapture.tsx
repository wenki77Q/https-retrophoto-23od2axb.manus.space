import { useState, useRef, useEffect } from 'react';
import { motion } from 'framer-motion';
import { applyDarkRoomFilter, applyAmberFilter } from '@/lib/photoFilters';
import BoothInteriorFrame from './BoothInteriorFrame';

/**
 * PhotoCapture Component
 * 
 * Handles camera access, countdown, and 4-photo capture sequence
 * - Accesses user's webcam
 * - Displays countdown (3 seconds)
 * - Captures 4 photos with 3-second intervals
 * - Applies selected filter to all photos
 * - Displays within immersive booth interior frame
 */

interface PhotoCaptureProps {
  filter: 'darkroom' | 'amber';
  onPhotosCapture: (photos: string[]) => void;
  onCancel: () => void;
}

export default function PhotoCapture({ filter, onPhotosCapture, onCancel }: PhotoCaptureProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [countdown, setCountdown] = useState(3);
  const [isCapturing, setIsCapturing] = useState(false);
  const [capturedPhotos, setCapturedPhotos] = useState<string[]>([]);
  const [currentPhotoIndex, setCurrentPhotoIndex] = useState(0);
  const [error, setError] = useState<string | null>(null);

  // Initialize camera
  useEffect(() => {
    const initCamera = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: 'user' },
          audio: false,
        });

        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      } catch (err) {
        setError('无法访问摄像头。请检查权限设置。');
        console.error('Camera access error:', err);
      }
    };

    initCamera();

    return () => {
      if (videoRef.current && videoRef.current.srcObject) {
        const tracks = (videoRef.current.srcObject as MediaStream).getTracks();
        tracks.forEach(track => track.stop());
      }
    };
  }, []);

  // Start countdown
  useEffect(() => {
    if (!isCapturing) return;

    if (countdown > 0) {
      const timer = setTimeout(() => setCountdown(countdown - 1), 1000);
      return () => clearTimeout(timer);
    } else if (countdown === 0 && isCapturing && currentPhotoIndex < 4) {
      capturePhoto();
      setCountdown(3);
    }
  }, [countdown, isCapturing, currentPhotoIndex]);

  const capturePhoto = () => {
    if (!videoRef.current || !canvasRef.current) return;

    const context = canvasRef.current.getContext('2d');
    if (!context) return;

    // Draw video frame to canvas
    context.drawImage(videoRef.current, 0, 0, canvasRef.current.width, canvasRef.current.height);

    // Get image data
    let imageData = context.getImageData(0, 0, canvasRef.current.width, canvasRef.current.height);

    // Apply filter
    if (filter === 'darkroom') {
      imageData = applyDarkRoomFilter(imageData);
    } else if (filter === 'amber') {
      imageData = applyAmberFilter(imageData);
    }

    context.putImageData(imageData, 0, 0);

    // Convert to data URL with better quality
    const photoDataUrl = canvasRef.current.toDataURL('image/jpeg', 0.95);
    const newPhotos = [...capturedPhotos, photoDataUrl];
    setCapturedPhotos(newPhotos);
    const newIndex = currentPhotoIndex + 1;
    setCurrentPhotoIndex(newIndex);

    // Play camera shutter sound
    playShutterSound();

    // Check if we've captured 4 photos
    if (newPhotos.length === 4) {
      setIsCapturing(false);
      setTimeout(() => {
        onPhotosCapture(newPhotos);
      }, 500);
    }
  };

  const playShutterSound = () => {
    const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();

    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);

    // Shutter sound: quick pitch drop
    oscillator.frequency.setValueAtTime(800, audioContext.currentTime);
    oscillator.frequency.exponentialRampToValueAtTime(200, audioContext.currentTime + 0.1);
    oscillator.type = 'sine';

    gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.1);

    oscillator.start(audioContext.currentTime);
    oscillator.stop(audioContext.currentTime + 0.1);
  };

  const handleStartCapture = () => {
    setIsCapturing(true);
    setCapturedPhotos([]);
    setCurrentPhotoIndex(0);
    setCountdown(3);
  };

  const filterName = filter === 'darkroom' ? '暗室黑白' : '琥珀胶片';

  return (
    <BoothInteriorFrame photoCount={capturedPhotos.length}>
      {/* Hidden Canvas for processing */}
      <canvas
        ref={canvasRef}
        width={640}
        height={480}
        className="hidden"
      />

      {/* Video Feed */}
      <div className="relative w-full h-full flex items-center justify-center">
        <video
          ref={videoRef}
          autoPlay
          playsInline
          className="w-full h-full object-cover"
          style={{ aspectRatio: '4/3' }}
        />

        {/* Countdown Overlay */}
        {isCapturing && (
          <motion.div
            className="absolute inset-0 flex items-center justify-center bg-black/30"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          >
            <motion.div
              key={countdown}
              initial={{ scale: 2, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.5, opacity: 0 }}
              className="text-8xl font-black text-accent drop-shadow-lg"
              style={{ fontFamily: 'Playfair Display, serif' }}
            >
              {countdown}
            </motion.div>
          </motion.div>
        )}
      </div>

      {/* Control Section - Positioned below in the booth frame */}
      <div className="absolute bottom-0 left-0 right-0 flex flex-col items-center gap-4 pb-4">
        {/* Filter Info */}
        <div className="text-center">
          <h2 className="text-lg font-bold text-yellow-300" style={{ fontFamily: 'Playfair Display, serif' }}>
            {filterName}
          </h2>
          <p className="text-xs text-gray-300">准备好了吗？点击开始拍照</p>
        </div>

        {/* Error Message */}
        {error && (
          <div className="bg-red-500/20 border-2 border-red-500 text-white px-4 py-2 rounded text-sm">
            {error}
          </div>
        )}

        {/* Control Buttons */}
        <div className="flex gap-4">
          {!isCapturing ? (
            <>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={handleStartCapture}
                disabled={!!error}
                className="px-6 py-2 bg-primary text-white font-bold text-sm rounded-lg hover:bg-opacity-80 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              >
                开始拍照
              </motion.button>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={onCancel}
                className="px-6 py-2 bg-secondary text-white font-bold text-sm rounded-lg hover:bg-opacity-80 transition-all"
              >
                返回
              </motion.button>
            </>
          ) : (
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={onCancel}
              className="px-6 py-2 bg-secondary text-white font-bold text-sm rounded-lg hover:bg-opacity-80 transition-all"
            >
              取消
            </motion.button>
          )}
        </div>
      </div>
    </BoothInteriorFrame>
  );
}
