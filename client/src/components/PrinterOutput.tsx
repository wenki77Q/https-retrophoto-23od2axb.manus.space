import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';

/**
 * PrinterOutput Component
 * 
 * Displays a printer ejecting all 4 photos together
 * - Shows a retro printer with photos coming out as a strip
 * - All photos slide out together smoothly
 * - Creates immersive printing experience
 */

interface PrinterOutputProps {
  photos: string[];
  onComplete: () => void;
}

export default function PrinterOutput({ photos, onComplete }: PrinterOutputProps) {
  const [hasEjected, setHasEjected] = useState(false);

  useEffect(() => {
    // Start ejection after a brief delay
    const timer = setTimeout(() => {
      setHasEjected(true);
      playPrinterSound();
      // Complete after animation finishes
      setTimeout(onComplete, 2000);
    }, 500);

    return () => clearTimeout(timer);
  }, [onComplete]);

  const playPrinterSound = () => {
    const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
    
    // Realistic printer motor sound - continuous whirring
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();
    const filter = audioContext.createBiquadFilter();
    const noise = audioContext.createBufferSource();
    const noiseBuffer = audioContext.createBuffer(1, audioContext.sampleRate * 1.5, audioContext.sampleRate);
    const noiseData = noiseBuffer.getChannelData(0);
    
    // Generate white noise
    for (let i = 0; i < noiseBuffer.length; i++) {
      noiseData[i] = Math.random() * 2 - 1;
    }

    // Motor tone - lower frequency
    oscillator.type = 'sine';
    oscillator.frequency.setValueAtTime(120, audioContext.currentTime);
    oscillator.frequency.exponentialRampToValueAtTime(140, audioContext.currentTime + 0.3);
    oscillator.frequency.exponentialRampToValueAtTime(120, audioContext.currentTime + 1.5);

    // Filter for motor sound
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(400, audioContext.currentTime);
    filter.frequency.exponentialRampToValueAtTime(500, audioContext.currentTime + 1.5);
    filter.Q.setValueAtTime(5, audioContext.currentTime);

    // Envelope
    gainNode.gain.setValueAtTime(0.15, audioContext.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.25, audioContext.currentTime + 0.2);
    gainNode.gain.exponentialRampToValueAtTime(0.1, audioContext.currentTime + 1.5);

    // Connect nodes
    oscillator.connect(filter);
    filter.connect(gainNode);
    gainNode.connect(audioContext.destination);

    // Add some mechanical noise
    const noiseGain = audioContext.createGain();
    noiseGain.gain.setValueAtTime(0.05, audioContext.currentTime);
    noiseGain.gain.exponentialRampToValueAtTime(0.1, audioContext.currentTime + 0.5);
    noiseGain.gain.exponentialRampToValueAtTime(0.02, audioContext.currentTime + 1.5);
    
    noise.buffer = noiseBuffer;
    noise.connect(noiseGain);
    noiseGain.connect(audioContext.destination);

    // Start sounds
    oscillator.start(audioContext.currentTime);
    oscillator.stop(audioContext.currentTime + 1.5);
    noise.start(audioContext.currentTime);
    noise.stop(audioContext.currentTime + 1.5);
  };

  return (
    <div className="relative w-full h-full flex items-center justify-center bg-black overflow-hidden">
      {/* Printer Machine */}
      <div className="relative z-10">
        {/* Printer Body */}
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          className="relative w-80 h-64 bg-gradient-to-b from-gray-800 to-gray-900 rounded-lg border-4 border-gray-700 shadow-2xl"
        >
          {/* Printer Top */}
          <div className="absolute top-0 left-0 right-0 h-12 bg-gradient-to-b from-gray-700 to-gray-800 rounded-t-lg flex items-center justify-center">
            <div className="text-white font-bold text-sm" style={{ fontFamily: 'Playfair Display, serif' }}>
              PHOTO PRINTER
            </div>
          </div>

          {/* Paper Slot */}
          <div className="absolute top-16 left-1/2 transform -translate-x-1/2 w-48 h-2 bg-gray-950 rounded-full shadow-inner" />

          {/* Mechanical Details */}
          <div className="absolute top-20 left-8 w-12 h-12 border-2 border-gray-600 rounded-lg bg-gray-900" />
          <div className="absolute top-20 right-8 w-12 h-12 border-2 border-gray-600 rounded-lg bg-gray-900" />

          {/* Indicator Lights */}
          <div className="absolute bottom-8 left-8 flex gap-3">
            <motion.div
              animate={{ opacity: [0.5, 1, 0.5] }}
              transition={{ duration: 1, repeat: Infinity }}
              className="w-3 h-3 rounded-full bg-green-500 shadow-lg"
            />
            <div className="w-3 h-3 rounded-full bg-gray-600" />
          </div>

          {/* Status Text */}
          <div className="absolute bottom-8 right-8 text-xs text-gray-400">
            {hasEjected ? '完成' : '打印中...'}
          </div>
        </motion.div>

        {/* Output Tray */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="absolute -bottom-20 left-1/2 transform -translate-x-1/2 w-96 h-24 bg-gradient-to-b from-gray-700 to-gray-800 rounded-b-lg border-4 border-gray-700 border-t-0"
        />
      </div>

      {/* Ejected Photo Strip */}
      <motion.div
        initial={{ y: -150, opacity: 0 }}
        animate={hasEjected ? { y: 100, opacity: 1 } : { y: -150, opacity: 0 }}
        transition={{ 
          duration: 1.5,
          ease: 'easeOut',
          type: 'spring',
          stiffness: 50,
          damping: 15
        }}
        className="absolute inset-0 flex items-center justify-center pointer-events-none"
      >
        <div className="relative w-64 flex flex-col gap-2">
          {photos.map((photo, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, scaleX: 0.8 }}
              animate={hasEjected ? { opacity: 1, scaleX: 1 } : { opacity: 0, scaleX: 0.8 }}
              transition={{ 
                delay: idx * 0.1,
                duration: 0.4,
                ease: 'easeOut'
              }}
              className="w-full h-20 rounded-lg overflow-hidden border-4 border-white shadow-2xl"
              style={{
                boxShadow: '0 10px 30px rgba(212, 175, 55, 0.3), 0 0 20px rgba(212, 175, 55, 0.1)',
              }}
            >
              <img 
                src={photo} 
                alt={`Printed ${idx + 1}`} 
                className="w-full h-full object-cover"
              />
              {/* Photo Border Effect */}
              <div className="absolute inset-0 border-2 border-white/30" />
            </motion.div>
          ))}
        </div>
      </motion.div>

      {/* Ambient Light Effect */}
      <motion.div
        className="absolute inset-0 pointer-events-none"
        animate={hasEjected ? { opacity: [0, 0.15, 0] } : { opacity: 0 }}
        transition={{ duration: 0.8, ease: 'easeOut' }}
        style={{
          background: 'radial-gradient(circle at center, rgba(212, 175, 55, 0.3) 0%, transparent 70%)',
        }}
      />

      {/* Progress Text */}
      <motion.div
        className="absolute top-1/4 left-1/2 transform -translate-x-1/2 text-center"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.3 }}
      >
        <h2 className="text-3xl font-bold text-accent mb-2" style={{ fontFamily: 'Playfair Display, serif' }}>
          打印中
        </h2>
        <p className="text-gray-400 text-sm">
          正在冲洗照片...
        </p>
      </motion.div>
    </div>
  );
}
