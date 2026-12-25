import { useEffect, useRef } from 'react';

const SOURCE = '/assets/img/retrato-fade.webp';
const CELL = { width: 4, height: 5 }; // em px de CSS

/**
 * O retrato desenhado só com 0 e 1: cada dígito pega o brilho do ponto correspondente da foto,
 * sobre a silhueta escura dela. Redesenha apenas quando o tamanho muda.
 */
export function BinaryPortrait({ className }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas.getContext('2d');
    const image = new Image();

    const draw = () => {
      const { clientWidth: width, clientHeight: height } = canvas;
      if (!image.naturalWidth || !width || !height) return;
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      context.setTransform(ratio, 0, 0, ratio, 0, 0);

      // Fundo: a silhueta da foto pintada de azul bem escuro.
      context.drawImage(image, 0, 0, width, height);
      context.globalCompositeOperation = 'source-in';
      context.fillStyle = '#030b24';
      context.fillRect(0, 0, width, height);
      context.globalCompositeOperation = 'source-atop';
      // A própria foto, fraca e azulada, por baixo dos dígitos: mantém os traços do rosto.
      context.globalAlpha = 0.45;
      context.filter = 'grayscale(1) sepia(1) hue-rotate(175deg) saturate(4) contrast(1.3)';
      context.drawImage(image, 0, 0, width, height);
      context.globalAlpha = 1;
      context.filter = 'none';

      // A foto reduzida a um pixel por célula dá o brilho de cada dígito.
      const columns = Math.ceil(width / CELL.width);
      const rows = Math.ceil(height / CELL.height);
      const sample = document.createElement('canvas');
      sample.width = columns;
      sample.height = rows;
      const sampler = sample.getContext('2d', { willReadFrequently: true });
      sampler.drawImage(image, 0, 0, width / CELL.width, height / CELL.height);
      const pixels = sampler.getImageData(0, 0, columns, rows).data;

      context.font = `800 ${CELL.height + 1.5}px ui-monospace, Consolas, monospace`;
      context.textBaseline = 'top';
      for (let row = 0; row < rows; row++) {
        for (let column = 0; column < columns; column++) {
          const i = (row * columns + column) * 4;
          if (pixels[i + 3] < 40) continue;
          const light = (0.2126 * pixels[i] + 0.7152 * pixels[i + 1] + 0.0722 * pixels[i + 2]) / 255;
          // Contraste forte entre olhos, boca e pele; a sombra mínima mantém a blusa visível.
          const tone = Math.min(1, Math.max(0, (light - 0.08) / 0.68));
          context.fillStyle = `hsl(212 100% ${26 + tone ** 1.6 * 68}%)`;
          // Sorteio fixo por célula: o desenho não muda ao redimensionar.
          const bit = Math.abs(Math.sin(column * 12.9898 + row * 78.233) * 43758.5453) % 1 > 0.5 ? '1' : '0';
          context.fillText(bit, column * CELL.width, row * CELL.height);
        }
      }
      context.globalCompositeOperation = 'source-over';
    };

    image.onload = draw;
    image.src = SOURCE;
    const observer = new ResizeObserver(draw);
    observer.observe(canvas);

    return () => {
      observer.disconnect();
      image.onload = null;
    };
  }, []);

  return <canvas ref={canvasRef} className={className} aria-hidden="true" />;
}
