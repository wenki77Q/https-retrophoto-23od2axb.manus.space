import { useState } from 'react';
import PhotoBoothExterior from '@/components/PhotoBoothExterior';
import PhotoBoothInterior from '@/components/PhotoBoothInterior';
import MusicControl from '@/components/MusicControl';
import '@/styles/home.css';

/**
 * Home Page - Retro Photo Booth Experience
 * 
 * Design Philosophy: Neo-Retro Maximalism
 * - Deep Red (#8B1538), Deep Blue (#003D7A), Cream White (#F5F1E8), Gold (#D4AF37)
 * - Playfair Display for titles, Roboto for body text
 * - Machine-like interactions with film camera aesthetic
 */
export default function Home() {
  const [isInside, setIsInside] = useState(false);

  const handleEnterBooth = () => {
    setIsInside(true);
  };

  const handleExitBooth = () => {
    setIsInside(false);
  };

  return (
    <div className="min-h-screen bg-background overflow-hidden">
      {!isInside ? (
        <PhotoBoothExterior onEnter={handleEnterBooth} />
      ) : (
        <PhotoBoothInterior onExit={handleExitBooth} />
      )}
      <MusicControl />
    </div>
  );
}
