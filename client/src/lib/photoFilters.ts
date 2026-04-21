/**
 * Photo Filter Processing Library
 * 
 * Applies retro filters to captured photos:
 * 1. Dark Room B&W: High contrast black and white
 * 2. Amber Film: Warm film-like aesthetic with grain
 */

/**
 * Apply Dark Room B&W filter
 * High contrast black and white with enhanced details
 */
export function applyDarkRoomFilter(imageData: ImageData): ImageData {
  const data = imageData.data;

  for (let i = 0; i < data.length; i += 4) {
    const r = data[i];
    const g = data[i + 1];
    const b = data[i + 2];

    // Convert to grayscale using luminosity method
    const gray = Math.round(0.299 * r + 0.587 * g + 0.114 * b);

    // Apply high contrast (increase difference between light and dark)
    const contrast = 1.5;
    const midpoint = 128;
    const adjusted = Math.round(midpoint + (gray - midpoint) * contrast);
    const final = Math.max(0, Math.min(255, adjusted));

    // Apply to all channels
    data[i] = final;
    data[i + 1] = final;
    data[i + 2] = final;
    // Keep alpha channel unchanged
  }

  return imageData;
}

/**
 * Apply Amber Film filter
 * Warm film-like aesthetic with vintage grain and color cast
 */
export function applyAmberFilter(imageData: ImageData): ImageData {
  const data = imageData.data;

  for (let i = 0; i < data.length; i += 4) {
    const r = data[i];
    const g = data[i + 1];
    const b = data[i + 2];

    // Add warm color cast (amber/yellow tint)
    // Increase red and green, decrease blue
    let newR = Math.round(r * 1.1 + 20);
    let newG = Math.round(g * 1.05 + 10);
    let newB = Math.round(b * 0.85 - 20);

    // Clamp values
    newR = Math.max(0, Math.min(255, newR));
    newG = Math.max(0, Math.min(255, newG));
    newB = Math.max(0, Math.min(255, newB));

    // Add slight grain/noise for film effect
    const noise = (Math.random() - 0.5) * 15;
    newR = Math.max(0, Math.min(255, newR + noise));
    newG = Math.max(0, Math.min(255, newG + noise));
    newB = Math.max(0, Math.min(255, newB + noise));

    // Reduce saturation slightly for vintage look
    const gray = (newR + newG + newB) / 3;
    const saturation = 0.9;
    newR = Math.round(gray + (newR - gray) * saturation);
    newG = Math.round(gray + (newG - gray) * saturation);
    newB = Math.round(gray + (newB - gray) * saturation);

    data[i] = newR;
    data[i + 1] = newG;
    data[i + 2] = newB;
    // Keep alpha channel unchanged
  }

  return imageData;
}

/**
 * Apply Sepia (Sepia Tone) filter
 * Warm brownish tone reminiscent of old photographs
 */
export function applySepiaToneFilter(imageData: ImageData): ImageData {
  const data = imageData.data;

  for (let i = 0; i < data.length; i += 4) {
    const r = data[i];
    const g = data[i + 1];
    const b = data[i + 2];

    // Convert to grayscale
    const gray = Math.round(0.299 * r + 0.587 * g + 0.114 * b);

    // Apply sepia tone
    let newR = Math.round(gray * 0.95 + 30);
    let newG = Math.round(gray * 0.85 + 10);
    let newB = Math.round(gray * 0.65 - 20);

    data[i] = Math.max(0, Math.min(255, newR));
    data[i + 1] = Math.max(0, Math.min(255, newG));
    data[i + 2] = Math.max(0, Math.min(255, newB));
  }

  return imageData;
}

/**
 * Apply Blue Tone filter
 * Cool bluish tone for moody, atmospheric effect
 */
export function applyBlueToneFilter(imageData: ImageData): ImageData {
  const data = imageData.data;

  for (let i = 0; i < data.length; i += 4) {
    const r = data[i];
    const g = data[i + 1];
    const b = data[i + 2];

    // Convert to grayscale
    const gray = Math.round(0.299 * r + 0.587 * g + 0.114 * b);

    // Apply blue tone
    let newR = Math.round(gray * 0.7 - 20);
    let newG = Math.round(gray * 0.8);
    let newB = Math.round(gray * 1.0 + 40);

    data[i] = Math.max(0, Math.min(255, newR));
    data[i + 1] = Math.max(0, Math.min(255, newG));
    data[i + 2] = Math.max(0, Math.min(255, newB));
  }

  return imageData;
}

/**
 * Apply Double Exposure effect
 * Creates a dreamy, layered look with reduced contrast
 */
export function applyDoubleExposureFilter(imageData: ImageData): ImageData {
  const data = imageData.data;

  for (let i = 0; i < data.length; i += 4) {
    const r = data[i];
    const g = data[i + 1];
    const b = data[i + 2];

    // Reduce contrast for dreamy effect
    const midpoint = 128;
    let newR = Math.round(midpoint + (r - midpoint) * 0.6);
    let newG = Math.round(midpoint + (g - midpoint) * 0.6);
    let newB = Math.round(midpoint + (b - midpoint) * 0.6);

    // Add slight color shift
    newR = Math.round(newR * 1.05);
    newG = Math.round(newG * 0.98);
    newB = Math.round(newB * 1.08);

    // Add subtle grain
    const noise = (Math.random() - 0.5) * 8;
    newR = Math.max(0, Math.min(255, newR + noise));
    newG = Math.max(0, Math.min(255, newG + noise));
    newB = Math.max(0, Math.min(255, newB + noise));

    data[i] = newR;
    data[i + 1] = newG;
    data[i + 2] = newB;
  }

  return imageData;
}

/**
 * Apply vignette effect to image
 * Darkens edges for vintage photo booth look
 */
export function applyVignette(imageData: ImageData, intensity: number = 0.5): ImageData {
  const data = imageData.data;
  const width = imageData.width;
  const height = imageData.height;

  const centerX = width / 2;
  const centerY = height / 2;
  const maxDistance = Math.sqrt(centerX * centerX + centerY * centerY);

  for (let i = 0; i < data.length; i += 4) {
    const pixelIndex = i / 4;
    const x = pixelIndex % width;
    const y = Math.floor(pixelIndex / width);

    const distanceX = x - centerX;
    const distanceY = y - centerY;
    const distance = Math.sqrt(distanceX * distanceX + distanceY * distanceY);

    // Calculate vignette factor (0 at edges, 1 at center)
    const vignetteFactor = 1 - (distance / maxDistance) * intensity;

    // Apply vignette to RGB channels
    data[i] = Math.round(data[i] * vignetteFactor);
    data[i + 1] = Math.round(data[i + 1] * vignetteFactor);
    data[i + 2] = Math.round(data[i + 2] * vignetteFactor);
  }

  return imageData;
}

/**
 * Download image from data URL
 */
export function downloadImage(dataUrl: string, filename: string): void {
  const link = document.createElement('a');
  link.href = dataUrl;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

/**
 * Combine multiple photos into a 2x2 grid (photo booth style)
 */
export function createPhotoBoothStrip(photos: string[], customText: string = '', filterType: 'darkroom' | 'amber' | 'sepia' | 'blue' | 'doubleExposure' = 'darkroom'): Promise<string> {
  return new Promise((resolve, reject) => {
    if (photos.length !== 4) {
      reject(new Error('Expected 4 photos'));
      return;
    }

    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      reject(new Error('Could not get canvas context'));
      return;
    }

    const photoWidth = 200;
    const photoHeight = 200;
    const gap = 10;
    const textHeight = customText ? 40 : 0;
    const stripWidth = photoWidth * 2 + gap * 3;
    const stripHeight = photoHeight * 2 + gap * 3 + textHeight;

    canvas.width = stripWidth;
    canvas.height = stripHeight;

    // Fill background with cream color
    ctx.fillStyle = '#F5F1E8';
    ctx.fillRect(0, 0, stripWidth, stripHeight);

    // Load and draw each photo
    let loadedCount = 0;

    photos.forEach((photoUrl, index) => {
      const img = new Image();
      img.onload = () => {
        const row = Math.floor(index / 2);
        const col = index % 2;
        const x = gap + col * (photoWidth + gap);
        const y = gap + row * (photoHeight + gap);

        // Draw image
        ctx.drawImage(img, x, y, photoWidth, photoHeight);
        
        // Apply filter to this region
        const imageData = ctx.getImageData(x, y, photoWidth, photoHeight);
        let filteredData = imageData;
        
        switch (filterType) {
          case 'darkroom':
            filteredData = applyDarkRoomFilter(imageData);
            break;
          case 'amber':
            filteredData = applyAmberFilter(imageData);
            break;
          case 'sepia':
            filteredData = applySepiaToneFilter(imageData);
            break;
          case 'blue':
            filteredData = applyBlueToneFilter(imageData);
            break;
          case 'doubleExposure':
            filteredData = applyDoubleExposureFilter(imageData);
            break;
        }
        
        ctx.putImageData(filteredData, x, y);

        loadedCount++;
        if (loadedCount === 4) {
          // Add custom text if provided
          if (customText) {
            ctx.fillStyle = '#8B1538';
            ctx.font = 'bold 18px "Playfair Display", serif';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            const textY = photoHeight * 2 + gap * 3 + textHeight / 2;
            ctx.fillText(customText, stripWidth / 2, textY);
          }
          resolve(canvas.toDataURL('image/jpeg'));
        }
      };
      img.onerror = () => {
        reject(new Error(`Failed to load photo ${index}`));
      };
      img.src = photoUrl;
    });
  });
}
