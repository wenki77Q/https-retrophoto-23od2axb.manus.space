import { useState, useRef, useEffect } from 'react';
import { motion } from 'framer-motion';
import { applyDarkRoomFilter, applyAmberFilter } from '@/lib/photoFilters';
import BoothInteriorFrame from './BoothInteriorFrame';

/**
 * PhotoRetake Component
 * 
 * Allows user to retake a single photo from the 4-photo sequence
 * - Displays which photo is being retaken
 * - Captures replacement photo with same filter
 * - Returns to results with updated photo
 */

interface PhotoRetakeProps {
  photoIndex: number;
  filter: 'darkroom' | 'amber';
  onPhotoRetake: (index: number, newPhoto: string) => void;
  onCancel: () => void;
}

export default function PhotoRetake({ photoIndex, filter, onPhotoRetake, onCancel }: PhotoRetakeProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [countdown, setCountdown] = useState(3);
  const [isCapturing, setIsCapturing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [captured, setCaptured] = useState(false);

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

  // Countdown timer
  useEffect(() => {
    if (!isCapturing) return;

    if (countdown > 0) {
      const timer = setTimeout(() => setCountdown(countdown - 1), 1000);
      return () => clearTimeout(timer);
    } else if (countdown === 0 && isCapturing) {
      capturePhoto();
    }
  }, [countdown, isCapturing]);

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

    // Convert to data URL
    const photoDataUrl = canvasRef.current.toDataURL('image/jpeg', 0.95);
    
    // Play camera shutter sound
    playShutterSound();
    
    // Mark as captured and show confirmation
    setCaptured(true);
    setIsCapturing(false);

    // Auto-return after 1 second
    setTimeout(() => {
      onPhotoRetake(photoIndex, photoDataUrl);
    }, 1000);
  };

  const playShutterSound = () => {
    const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();

    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);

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
    setCountdown(3);
    setCaptured(false);
  };

  const filterName = filter === 'darkroom' ? '暗室黑白' : '琥珀胶片';

  return (
    <BoothInteriorFrame photoCount={1}>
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
        {isCapturing && !captured && (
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

        {/* Capture Success Overlay */}
        {captured && (
          <motion.div
            className="absolute inset-0 flex items-center justify-center bg-black/50"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          >
            <motion.div
              className="text-center"
              initial={{ scale: 0.5, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
            >
              <motion.div
                className="text-6xl mb-4"
                animate={{ scale: [1, 1.2, 1] }}
                transition={{ duration: 0.5 }}
              >
                ✓
              </motion.div>
              <p className="text-2xl font-bold text-white">完成！</p>
            </motion.div>
          </motion.div>
        )}
      </div>

      {/* Control Section */}
      <div className="absolute bottom-0 left-0 right-0 flex flex-col items-center gap-4 pb-4">
        {/* Photo Number Indicator */}
        <div className="text-center">
          <h2 className="text-lg font-bold text-yellow-300" style={{ fontFamily: 'Playfair Display, serif' }}>
            重拍第 {photoIndex + 1} 张
          </h2>
          <p className="text-xs text-gray-300">{filterName}</p>
        </div>

        {/* Error Message */}
        {error && (
          <div className="bg-red-500/20 border-2 border-red-500 text-white px-4 py-2 rounded text-sm">
            {error}
          </div>
        )}

        {/* Control Buttons */}
        <div className="flex gap-4">
          {!isCapturing && !captured ? (
            <>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={handleStartCapture}
                disabled={!!error}
                className="px-6 py-2 bg-primary text-white font-bold text-sm rounded-lg hover:bg-opacity-80 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              >
                拍摄
              </motion.button>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={onCancel}
                className="px-6 py-2 bg-secondary text-white font-bold text-sm rounded-lg hover:bg-opacity-80 transition-all"
              >
                取消
              </motion.button>
            </>
          ) : null}
        </div>
      </div>
    </BoothInteriorFrame>
  );
}
