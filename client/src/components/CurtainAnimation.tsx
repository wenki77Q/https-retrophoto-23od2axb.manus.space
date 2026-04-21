import { motion } from 'framer-motion';
import { useEffect, useState } from 'react';

/**
 * CurtainAnimation Component
 * 
 * Animates the curtain opening effect when entering the booth
 * - Red velvet curtains slide open from both sides
 * - Accompanied by mechanical sound effect
 */

interface CurtainAnimationProps {
  onComplete: () => void;
}

export default function CurtainAnimation({ onComplete }: CurtainAnimationProps) {
  const [showInterior, setShowInterior] = useState(false);

  useEffect(() => {
    // Play sound effect (optional)
    const playSound = () => {
      // Create a simple beep sound using Web Audio API
      const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
      const oscillator = audioContext.createOscillator();
      const gainNode = audioContext.createGain();

      oscillator.connect(gainNode);
      gainNode.connect(audioContext.destination);

      oscillator.frequency.value = 400;
      oscillator.type = 'sine';

      gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.1);

      oscillator.start(audioContext.currentTime);
      oscillator.stop(audioContext.currentTime + 0.1);
    };

    playSound();

    // Trigger interior reveal after curtain animation
    const timer = setTimeout(() => {
      setShowInterior(true);
      onComplete();
    }, 1500);

    return () => clearTimeout(timer);
  }, [onComplete]);

  return (
    <div className="relative w-full h-screen overflow-hidden bg-black">
      {/* Background - Photo Booth Interior */}
      <div
        className="absolute inset-0 bg-cover bg-center"
        style={{
          backgroundImage: 'url(https://d2xsxph8kpxj0f.cloudfront.net/310519663509325700/23od2AXbnTtRXbR2RWTvyE/photo-booth-interior-BuXdM6zshMpfLvNZn3SP9m.webp)',
        }}
      >
        {/* Dim overlay */}
        <div className="absolute inset-0 bg-black/40" />
      </div>

      {/* Left Curtain */}
      <motion.div
        className="absolute left-0 top-0 bottom-0 w-1/2 bg-red-900"
        style={{
          background: 'linear-gradient(to right, #8B1538 0%, #A01D47 100%)',
        }}
        initial={{ x: 0 }}
        animate={{ x: '-100%' }}
        transition={{
          duration: 1.2,
          ease: 'easeInOut',
        }}
      >
        {/* Curtain texture */}
        <div className="absolute inset-0 opacity-30" style={{
          backgroundImage: 'repeating-linear-gradient(90deg, transparent, transparent 2px, rgba(0,0,0,0.1) 2px, rgba(0,0,0,0.1) 4px)',
        }} />
      </motion.div>

      {/* Right Curtain */}
      <motion.div
        className="absolute right-0 top-0 bottom-0 w-1/2 bg-red-900"
        style={{
          background: 'linear-gradient(to left, #8B1538 0%, #A01D47 100%)',
        }}
        initial={{ x: 0 }}
        animate={{ x: '100%' }}
        transition={{
          duration: 1.2,
          ease: 'easeInOut',
        }}
      >
        {/* Curtain texture */}
        <div className="absolute inset-0 opacity-30" style={{
          backgroundImage: 'repeating-linear-gradient(90deg, transparent, transparent 2px, rgba(0,0,0,0.1) 2px, rgba(0,0,0,0.1) 4px)',
        }} />
      </motion.div>

      {/* Center Light Glow */}
      <motion.div
        className="absolute inset-0 pointer-events-none"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.6, duration: 0.6 }}
      >
        <div className="absolute inset-0 bg-gradient-to-b from-yellow-200/20 via-transparent to-transparent" />
      </motion.div>

      {/* Entering Text */}
      <motion.div
        className="absolute inset-0 flex items-center justify-center"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.8, duration: 0.4 }}
      >
        <div className="text-center">
          <motion.div
            animate={{ scale: [1, 1.1, 1] }}
            transition={{ duration: 1.5, repeat: Infinity }}
            className="text-6xl font-black text-white mb-4"
            style={{ fontFamily: 'Playfair Display, serif' }}
          >
            进入中...
          </motion.div>
          <p className="text-xl text-gray-200">Entering Booth...</p>
        </div>
      </motion.div>
    </div>
  );
}
