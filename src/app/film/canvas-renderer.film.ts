import type { GrainRenderer } from '../interfaces/grain-renderer.interface';
import { MIN_BRIGHTNESS, grainColour } from './ramp.film';

export function createCanvasRenderer(canvas: HTMLCanvasElement): GrainRenderer | null {
  const context = canvas.getContext('2d');
  if (!context) return null;
  let width = 0;
  let height = 0;

  return {
    resize(nextWidth, nextHeight, pixelRatio) {
      width = nextWidth;
      height = nextHeight;
      canvas.width = width * pixelRatio;
      canvas.height = height * pixelRatio;
      context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
    },
    draw(data, count) {
      context.clearRect(0, 0, width, height);
      for (let i = 0; i < count * 4; i += 4) {
        const brightness = data[i + 3];
        if (brightness < MIN_BRIGHTNESS) continue;
        const size = data[i + 2];
        context.fillStyle = grainColour(brightness);
        context.fillRect(data[i] - size / 2, data[i + 1] - size / 2, size, size);
      }
    },
    dispose() {
      context.clearRect(0, 0, width, height);
    },
  };
}
