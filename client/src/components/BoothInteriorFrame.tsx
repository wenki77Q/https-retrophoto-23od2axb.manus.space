import { motion } from 'framer-motion';

/**
 * BoothInteriorFrame Component
 * 
 * Creates an immersive photo booth interior environment
 * Shows the booth's screen frame, control buttons, and red velvet curtain
 * Wraps around the camera feed to create a realistic booth experience
 */

interface BoothInteriorFrameProps {
  children: React.ReactNode;
  photoCount?: number;
}

export default function BoothInteriorFrame({ children, photoCount = 0 }: BoothInteriorFrameProps) {
  return (
    <div className="relative w-full h-screen bg-gradient-to-b from-gray-900 to-black overflow-hidden flex items-center justify-center">
      {/* Red Velvet Curtain - Left Side */}
      <div className="absolute left-0 top-0 bottom-0 w-16 bg-gradient-to-r from-red-900 via-red-800 to-transparent opacity-80" style={{
        backgroundImage: 'linear-gradient(90deg, #8B1538 0%, #A01D47 50%, transparent 100%)',
        boxShadow: 'inset -10px 0 20px rgba(0,0,0,0.5)',
      }} />

      {/* Red Velvet Curtain - Right Side */}
      <div className="absolute right-0 top-0 bottom-0 w-16 bg-gradient-to-l from-red-900 via-red-800 to-transparent opacity-80" style={{
        backgroundImage: 'linear-gradient(270deg, #8B1538 0%, #A01D47 50%, transparent 100%)',
        boxShadow: 'inset 10px 0 20px rgba(0,0,0,0.5)',
      }} />

      {/* Main Booth Frame Container */}
      <div className="relative w-full max-w-4xl h-5/6 flex flex-col items-center justify-center px-20">
        {/* Top Panel - Booth Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="w-full mb-6 text-center"
        >
          <div className="bg-gradient-to-r from-gray-800 via-gray-700 to-gray-800 px-8 py-4 rounded-t-lg border-4 border-gray-600 shadow-lg">
            <h2 className="text-2xl font-bold text-yellow-300" style={{ fontFamily: 'Playfair Display, serif' }}>
              PHOTO AUTOMAT
            </h2>
            <p className="text-sm text-gray-300 mt-1">4 PHOTOS 3/-</p>
          </div>
        </motion.div>

        {/* Screen/Camera Area */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="relative w-full flex-1 bg-black rounded-lg overflow-hidden border-8 border-gray-700 shadow-2xl"
          style={{
            boxShadow: 'inset 0 0 30px rgba(0,0,0,0.8), 0 0 40px rgba(0,0,0,0.9)',
            maxHeight: '70vh',
          }}
        >
          {/* Screen Bezel */}
          <div className="absolute inset-0 border-4 border-gray-800 rounded-lg pointer-events-none" />

          {/* Camera Feed */}
          <div className="w-full h-full relative">
            {children}
          </div>

          {/* Screen Reflection Effect */}
          <div className="absolute inset-0 bg-gradient-to-b from-white/5 via-transparent to-black/20 pointer-events-none rounded-lg" />
        </motion.div>

        {/* Control Panel - Bottom */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="w-full mt-6 bg-gradient-to-r from-gray-800 via-gray-700 to-gray-800 px-8 py-6 rounded-b-lg border-4 border-t-0 border-gray-600 shadow-lg"
        >
          {/* Photo Counter */}
          <div className="flex items-center justify-between mb-4">
            <div className="text-center flex-1">
              <p className="text-yellow-300 font-bold text-lg">PHOTOS TAKEN</p>
              <div className="flex justify-center gap-2 mt-2">
                {[1, 2, 3, 4].map((num) => (
                  <motion.div
                    key={num}
                    className={`w-8 h-8 rounded border-2 flex items-center justify-center font-bold text-sm ${
                      photoCount >= num
                        ? 'bg-yellow-300 text-gray-800 border-yellow-300'
                        : 'bg-gray-600 text-gray-400 border-gray-500'
                    }`}
                    animate={photoCount >= num ? { scale: [1, 1.2, 1] } : {}}
                    transition={{ duration: 0.3 }}
                  >
                    {num}
                  </motion.div>
                ))}
              </div>
            </div>
          </div>

          {/* Control Buttons */}
          <div className="flex justify-center gap-6">
            {/* Ready Light */}
            <div className="flex flex-col items-center">
              <motion.div
                className="w-6 h-6 rounded-full bg-yellow-300 border-2 border-yellow-400 mb-2"
                animate={{ boxShadow: ['0 0 5px rgba(253, 224, 71, 0.5)', '0 0 15px rgba(253, 224, 71, 1)', '0 0 5px rgba(253, 224, 71, 0.5)'] }}
                transition={{ duration: 1.5, repeat: Infinity }}
              />
              <p className="text-xs text-yellow-300 font-bold">READY</p>
            </div>

            {/* Lights Button */}
            <div className="flex flex-col items-center">
              <motion.div
                className="w-6 h-6 rounded-full bg-yellow-300 border-2 border-yellow-400 mb-2"
                animate={{ boxShadow: ['0 0 5px rgba(253, 224, 71, 0.5)', '0 0 15px rgba(253, 224, 71, 1)', '0 0 5px rgba(253, 224, 71, 0.5)'] }}
                transition={{ duration: 1.5, repeat: Infinity, delay: 0.3 }}
              />
              <p className="text-xs text-yellow-300 font-bold">LIGHTS</p>
            </div>

            {/* Reject Button */}
            <div className="flex flex-col items-center">
              <motion.div
                className="w-6 h-6 rounded-full bg-red-500 border-2 border-red-600 mb-2"
                animate={{ opacity: [0.5, 1, 0.5] }}
                transition={{ duration: 1.5, repeat: Infinity }}
              />
              <p className="text-xs text-red-400 font-bold">REJECT</p>
            </div>
          </div>
        </motion.div>

        {/* Booth Interior Details - Left Side */}
        <div className="absolute left-0 top-1/2 transform -translate-y-1/2 w-12 h-32 bg-gradient-to-r from-gray-900 to-transparent rounded-r-lg opacity-60" />

        {/* Booth Interior Details - Right Side */}
        <div className="absolute right-0 top-1/2 transform -translate-y-1/2 w-12 h-32 bg-gradient-to-l from-gray-900 to-transparent rounded-l-lg opacity-60" />
      </div>

      {/* Ambient Light Effect */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-0 left-1/2 transform -translate-x-1/2 w-96 h-96 bg-yellow-300/10 rounded-full blur-3xl" />
      </div>
    </div>
  );
}
