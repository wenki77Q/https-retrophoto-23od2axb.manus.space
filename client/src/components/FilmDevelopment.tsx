import { motion } from 'framer-motion';
import { useEffect, useState } from 'react';

/**
 * FilmDevelopment Component
 * 
 * Creates a retro film developing effect transition
 * - Simulates chemical bath developing process
 * - Gradually reveals photos with analog film aesthetic
 * - Includes vintage darkroom atmosphere
 */

interface FilmDevelopmentProps {
  photos: string[];
  onComplete: () => void;
}

export default function FilmDevelopment({ photos, onComplete }: FilmDevelopmentProps) {
  const [developmentPhase, setDevelopmentPhase] = useState(0);
  const [revealedPhotos, setRevealedPhotos] = useState<boolean[]>([false, false, false, false]);

  useEffect(() => {
    // Phase progression timeline
    const timings = [
      { delay: 0, duration: 1500, phase: 1 }, // Chemical bath effect
      { delay: 1500, duration: 1000, phase: 2 }, // First photo appears
      { delay: 2500, duration: 800, phase: 2 },  // Second photo appears
      { delay: 3300, duration: 800, phase: 2 },  // Third photo appears
      { delay: 4100, duration: 800, phase: 2 },  // Fourth photo appears
      { delay: 4900, duration: 1200, phase: 3 }, // Fixing phase
      { delay: 6100, duration: 0, phase: 4 },    // Complete
    ];

    timings.forEach((timing, idx) => {
      const timer = setTimeout(() => {
        if (timing.phase === 2 && idx > 0) {
          // Photo reveal
          const photoIdx = idx - 2;
          if (photoIdx < 4) {
            setRevealedPhotos(prev => {
              const newRevealed = [...prev];
              newRevealed[photoIdx] = true;
              return newRevealed;
            });
          }
        }
        setDevelopmentPhase(timing.phase);
      }, timing.delay);

      return () => clearTimeout(timer);
    });

    // Complete after all phases
    const completeTimer = setTimeout(() => {
      onComplete();
    }, 6100);

    return () => clearTimeout(completeTimer);
  }, [onComplete]);

  return (
    <div className="relative w-full h-screen bg-gradient-to-b from-red-900 via-red-950 to-black overflow-hidden flex items-center justify-center">
      {/* Darkroom Red Light */}
      <motion.div
        className="absolute inset-0 bg-red-900/30"
        animate={{ opacity: [0.3, 0.5, 0.3] }}
        transition={{ duration: 2, repeat: Infinity }}
      />

      {/* Main Container */}
      <div className="relative z-10 w-full max-w-4xl h-5/6 flex flex-col items-center justify-center px-8">
        {/* Phase 1: Chemical Bath Effect */}
        {developmentPhase >= 1 && (
          <motion.div
            className="absolute inset-0 flex items-center justify-center"
            initial={{ opacity: 0 }}
            animate={{ opacity: developmentPhase === 1 ? 1 : 0 }}
            transition={{ duration: 0.5 }}
          >
            <div className="relative w-full h-full flex items-center justify-center">
              {/* Liquid ripple effect */}
              <motion.div
                className="absolute w-96 h-96 rounded-full border-4 border-yellow-400/30"
                animate={{ scale: [1, 1.2, 1], opacity: [0.5, 0.2, 0.5] }}
                transition={{ duration: 1.5, repeat: Infinity }}
              />
              <motion.div
                className="absolute w-80 h-80 rounded-full border-4 border-yellow-300/20"
                animate={{ scale: [1.2, 1, 1.2], opacity: [0.2, 0.5, 0.2] }}
                transition={{ duration: 1.5, repeat: Infinity, delay: 0.3 }}
              />

              {/* Text */}
              <motion.div
                className="text-center z-20"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8 }}
              >
                <p className="text-3xl font-bold text-yellow-300 mb-4" style={{ fontFamily: 'Playfair Display, serif' }}>
                  显影中...
                </p>
                <p className="text-lg text-yellow-200">Developing Film</p>
              </motion.div>

              {/* Particle effects */}
              {[...Array(8)].map((_, i) => (
                <motion.div
                  key={i}
                  className="absolute w-2 h-2 bg-yellow-300 rounded-full"
                  animate={{
                    x: Math.cos((i / 8) * Math.PI * 2) * 150,
                    y: Math.sin((i / 8) * Math.PI * 2) * 150,
                    opacity: [0, 1, 0],
                  }}
                  transition={{
                    duration: 2,
                    repeat: Infinity,
                    delay: i * 0.1,
                  }}
                />
              ))}
            </div>
          </motion.div>
        )}

        {/* Phase 2: Photo Reveal */}
        {developmentPhase >= 2 && (
          <motion.div
            className="w-full h-full flex items-center justify-center"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5 }}
          >
            {/* Photo Grid Container */}
            <div className="grid grid-cols-2 gap-6 p-8 bg-black/50 rounded-lg backdrop-blur border-4 border-yellow-400/30">
              {photos.map((photo, idx) => (
                <motion.div
                  key={idx}
                  className="relative w-40 h-40 rounded-lg overflow-hidden border-4 border-yellow-300/50 bg-black"
                  initial={{ opacity: 0, scale: 0.5 }}
                  animate={
                    revealedPhotos[idx]
                      ? { opacity: 1, scale: 1 }
                      : { opacity: 0, scale: 0.5 }
                  }
                  transition={{ duration: 0.8, ease: 'easeOut' }}
                >
                  {/* Film grain overlay */}
                  <div className="absolute inset-0 bg-gradient-to-b from-white/10 via-transparent to-black/20 pointer-events-none" />

                  {/* Photo */}
                  <img
                    src={photo}
                    alt={`Developed Photo ${idx + 1}`}
                    className="w-full h-full object-cover"
                  />

                  {/* Developing liquid drip effect */}
                  {revealedPhotos[idx] && (
                    <motion.div
                      className="absolute inset-0 bg-gradient-to-b from-yellow-300/20 via-transparent to-transparent pointer-events-none"
                      initial={{ y: -40, opacity: 0 }}
                      animate={{ y: 40, opacity: [1, 0.5, 0] }}
                      transition={{ duration: 1, ease: 'easeOut' }}
                    />
                  )}

                  {/* Polaroid-style label */}
                  <div className="absolute bottom-0 left-0 right-0 h-8 bg-white/10 flex items-center justify-center">
                    <p className="text-xs text-white/70 font-bold">{idx + 1}/4</p>
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}

        {/* Phase 3: Fixing/Drying */}
        {developmentPhase === 3 && (
          <motion.div
            className="absolute inset-0 flex items-center justify-center"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5 }}
          >
            <div className="text-center">
              <motion.p
                className="text-2xl font-bold text-yellow-300 mb-4"
                style={{ fontFamily: 'Playfair Display, serif' }}
                animate={{ opacity: [0.5, 1, 0.5] }}
                transition={{ duration: 1, repeat: Infinity }}
              >
                定影中...
              </motion.p>
              <p className="text-lg text-yellow-200">Fixing & Drying</p>

              {/* Drying effect */}
              <motion.div
                className="mt-8 flex justify-center gap-2"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
              >
                {[...Array(5)].map((_, i) => (
                  <motion.div
                    key={i}
                    className="w-1 h-12 bg-gradient-to-t from-yellow-300 to-transparent rounded-full"
                    animate={{ scaleY: [0.3, 1, 0.3] }}
                    transition={{
                      duration: 0.8,
                      repeat: Infinity,
                      delay: i * 0.1,
                    }}
                  />
                ))}
              </motion.div>
            </div>
          </motion.div>
        )}

        {/* Vintage Film Frame Border */}
        <motion.div
          className="absolute inset-0 border-8 border-gray-800 rounded-lg pointer-events-none"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5, duration: 0.5 }}
        >
          {/* Film sprocket holes - top */}
          <div className="absolute -top-6 left-0 right-0 flex justify-between px-4">
            {[...Array(12)].map((_, i) => (
              <div key={`top-${i}`} className="w-2 h-3 bg-gray-700 rounded-sm" />
            ))}
          </div>

          {/* Film sprocket holes - bottom */}
          <div className="absolute -bottom-6 left-0 right-0 flex justify-between px-4">
            {[...Array(12)].map((_, i) => (
              <div key={`bottom-${i}`} className="w-2 h-3 bg-gray-700 rounded-sm" />
            ))}
          </div>
        </motion.div>
      </div>

      {/* Ambient light rays */}
      <motion.div
        className="absolute inset-0 pointer-events-none"
        initial={{ opacity: 0 }}
        animate={{ opacity: 0.3 }}
        transition={{ duration: 1 }}
      >
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-yellow-300/10 rounded-full blur-3xl" />
      </motion.div>

      {/* Progress indicator */}
      <motion.div
        className="absolute bottom-8 left-1/2 transform -translate-x-1/2 text-center"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.5 }}
      >
        <div className="flex justify-center gap-2 mb-2">
          {[...Array(4)].map((_, i) => (
            <motion.div
              key={i}
              className="w-2 h-2 rounded-full bg-yellow-300"
              animate={{
                scale: developmentPhase >= 2 && revealedPhotos[i] ? 1.5 : 1,
                opacity: developmentPhase >= 2 && revealedPhotos[i] ? 1 : 0.3,
              }}
              transition={{ duration: 0.3 }}
            />
          ))}
        </div>
        <p className="text-xs text-yellow-300/70 font-bold">
          {developmentPhase === 1 && '显影中...'}
          {developmentPhase === 2 && '显现中...'}
          {developmentPhase === 3 && '定影中...'}
          {developmentPhase >= 4 && '完成！'}
        </p>
      </motion.div>
    </div>
  );
}
