import { useRenderer } from '@opentui/react';
import { useState, useEffect } from 'react';

export function useTerminalSize(): { width: number; height: number } {
  const renderer = useRenderer();
  const [size, setSize] = useState({ width: renderer.width, height: renderer.height });

  useEffect(() => {
    const handleResize = () => {
      setSize({ width: renderer.width, height: renderer.height });
    };

    renderer.keyInput.on('resize', handleResize);

    return () => {
      renderer.keyInput.off('resize', handleResize);
    };
  }, [renderer]);

  return size;
}
