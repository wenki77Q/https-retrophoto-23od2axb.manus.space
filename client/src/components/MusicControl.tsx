import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { getAudioGenerator } from '@/lib/audioGenerator';
import { Volume2, VolumeX } from 'lucide-react';

/**
 * MusicControl Component
 * 
 * Controls background music playback
 * - Toggle music on/off
 * - Adjust volume
 * - Display current status
 */

export default function MusicControl() {
  const [isPlaying, setIsPlaying] = useState(false);
  const [volume, setVolume] = useState(0.5);
  const [showVolumeSlider, setShowVolumeSlider] = useState(false);
  const audioGenerator = getAudioGenerator();

  useEffect(() => {
    // Resume audio context on first interaction
    const handleFirstInteraction = async () => {
      await audioGenerator.resumeContext();
      window.removeEventListener('click', handleFirstInteraction);
      window.removeEventListener('touchstart', handleFirstInteraction);
    };

    window.addEventListener('click', handleFirstInteraction);
    window.addEventListener('touchstart', handleFirstInteraction);

    return () => {
      window.removeEventListener('click', handleFirstInteraction);
      window.removeEventListener('touchstart', handleFirstInteraction);
    };
  }, [audioGenerator]);

  const toggleMusic = async () => {
    await audioGenerator.resumeContext();
    
    if (isPlaying) {
      audioGenerator.stopMusic();
      setIsPlaying(false);
    } else {
      audioGenerator.playAmbientMusic();
      setIsPlaying(true);
    }
  };

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newVolume = parseFloat(e.target.value);
    setVolume(newVolume);
    audioGenerator.setVolume(newVolume);
  };

  return (
    <div className="fixed bottom-8 right-8 z-50 flex items-center gap-2">
      {/* Volume Slider */}
      {showVolumeSlider && (
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: 20 }}
          className="flex items-center gap-2 bg-black/80 backdrop-blur px-4 py-2 rounded-lg border-2 border-accent"
        >
          <input
            type="range"
            min="0"
            max="1"
            step="0.1"
            value={volume}
            onChange={handleVolumeChange}
            className="w-24 h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-accent"
            style={{
              background: `linear-gradient(to right, #D4AF37 0%, #D4AF37 ${volume * 100}%, #374151 ${volume * 100}%, #374151 100%)`,
            }}
          />
          <span className="text-xs text-accent font-bold w-8 text-right">
            {Math.round(volume * 100)}%
          </span>
        </motion.div>
      )}

      {/* Music Control Button */}
      <motion.button
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.95 }}
        onClick={toggleMusic}
        onMouseEnter={() => setShowVolumeSlider(true)}
        onMouseLeave={() => setShowVolumeSlider(false)}
        className={`p-3 rounded-full transition-all ${
          isPlaying
            ? 'bg-accent text-secondary shadow-lg shadow-accent/50'
            : 'bg-gray-700 text-white hover:bg-gray-600'
        }`}
        title={isPlaying ? '关闭音乐' : '打开音乐'}
      >
        {isPlaying ? (
          <Volume2 size={24} />
        ) : (
          <VolumeX size={24} />
        )}
      </motion.button>

      {/* Status Indicator */}
      {isPlaying && (
        <motion.div
          animate={{ scale: [1, 1.2, 1] }}
          transition={{ duration: 1.5, repeat: Infinity }}
          className="absolute -top-1 -right-1 w-3 h-3 bg-green-500 rounded-full shadow-lg"
        />
      )}
    </div>
  );
}
