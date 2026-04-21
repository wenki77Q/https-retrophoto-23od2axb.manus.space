import { useState } from 'react';
import { motion } from 'framer-motion';

/**
 * PhotoBoothExterior Component
 * 
 * Design: Neo-Retro Maximalism
 * - Displays the London Underground station background with the photo booth
 * - Interactive booth that triggers enter animation
 * - Features: Retro aesthetic, metallic buttons, deep colors
 */

interface PhotoBoothExteriorProps {
  onEnter: () => void;
}

export default function PhotoBoothExterior({ onEnter }: PhotoBoothExteriorProps) {
  const [isHovering, setIsHovering] = useState(false);

  const handleClick = () => {
    // Trigger enter animation
    onEnter();
  };

  return (
    <div className="relative w-full h-screen overflow-hidden">
      {/* London Underground Station Background */}
      <div
        className="absolute inset-0 bg-cover bg-center"
        style={{
          backgroundImage: 'url(https://d2xsxph8kpxj0f.cloudfront.net/310519663509325700/23od2AXbnTtRXbR2RWTvyE/london-underground-bg-f36KfRpQQhnMNXoiGNFmRo.webp)',
        }}
      >
        {/* Overlay for depth */}
        <div className="absolute inset-0 bg-black/10" />
      </div>

      {/* Photo Booth Container */}
      <div className="absolute inset-0 flex items-center justify-center">
        <motion.div
          className="relative cursor-pointer"
          whileHover={{ scale: 1.02 }}
          onHoverStart={() => setIsHovering(true)}
          onHoverEnd={() => setIsHovering(false)}
          onClick={handleClick}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: 'easeOut' }}
        >
          {/* Photo Booth Image */}
          <img
            src="https://d2xsxph8kpxj0f.cloudfront.net/310519663509325700/23od2AXbnTtRXbR2RWTvyE/photo-booth-exterior-VK76t8RzxG3HdbkiHQdZVT.webp"
            alt="Photo Automat Booth"
            className="h-96 w-auto drop-shadow-2xl transition-all duration-300"
            style={{
              filter: isHovering ? 'drop-shadow(0 0 30px rgba(212, 175, 55, 0.6))' : 'drop-shadow(0 0 20px rgba(0, 0, 0, 0.3))',
            }}
          />

          {/* Interactive Glow Effect */}
          {isHovering && (
            <motion.div
              className="absolute inset-0 rounded-lg"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              style={{
                boxShadow: 'inset 0 0 40px rgba(212, 175, 55, 0.3)',
              }}
            />
          )}

          {/* Click Hint Text */}
          <motion.div
            className="absolute -bottom-16 left-1/2 transform -translate-x-1/2 text-center"
            animate={isHovering ? { opacity: 1, y: 0 } : { opacity: 0, y: -10 }}
            transition={{ duration: 0.3 }}
          >
            <p className="text-sm font-bold text-primary tracking-widest uppercase">
              点击进入
            </p>
          </motion.div>
        </motion.div>
      </div>

      {/* Title Section */}
      <div className="absolute top-12 left-0 right-0 text-center z-10">
        <motion.h1
          className="text-6xl font-black text-primary mb-2"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.2 }}
          style={{ fontFamily: 'Playfair Display, serif' }}
        >
          PHOTO AUTOMAT
        </motion.h1>
        <motion.p
          className="text-lg text-secondary font-semibold tracking-widest"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.8, delay: 0.4 }}
        >
          复古照相亭体验
        </motion.p>
      </div>

      {/* Decorative Elements */}
      <div className="absolute bottom-8 left-8 w-12 h-12 border-4 border-secondary rounded-full opacity-30" />
      <div className="absolute top-1/4 right-12 w-8 h-8 border-2 border-primary rounded opacity-20" />
    </div>
  );
}
