import { useMemo, useState } from 'react';
import { CELL_SIZE, GRID_COLS, GRID_ROWS, OVERSCAN } from '../utils/constants.js';

export const useVirtualGrid = () => {
  const [viewport, setViewport] = useState({ width: 0, height: 0, scrollLeft: 0, scrollTop: 0 });
  const virtual = useMemo(() => {
    const startRow = Math.max(0, Math.floor(viewport.scrollTop / CELL_SIZE) - OVERSCAN);
    const endRow = Math.min(GRID_ROWS - 1, Math.ceil((viewport.scrollTop + viewport.height) / CELL_SIZE) + OVERSCAN);
    const startCol = Math.max(0, Math.floor(viewport.scrollLeft / CELL_SIZE) - OVERSCAN);
    const endCol = Math.min(GRID_COLS - 1, Math.ceil((viewport.scrollLeft + viewport.width) / CELL_SIZE) + OVERSCAN);
    const cells = [];
    for (let row = startRow; row <= endRow; row += 1) {
      for (let col = startCol; col <= endCol; col += 1) {
        cells.push({ row, col, index: row * GRID_COLS + col });
      }
    }
    return { startRow, endRow, startCol, endCol, cells };
  }, [viewport]);

  return { viewport, setViewport, virtual, totalWidth: GRID_COLS * CELL_SIZE, totalHeight: GRID_ROWS * CELL_SIZE };
};
