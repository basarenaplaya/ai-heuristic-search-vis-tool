import { SquareGrid, FiniteGrid } from './grid.js';

// Grid configuration - updated for wider canvas (1000x500)
export const CELL_SIZE = 25;
export const GRID_WIDTH = 40;  // 1000 / 25 = 40 cells wide
export const GRID_HEIGHT = 20; // 500 / 25 = 20 cells tall

// Initialize grid
const infiniteGrid = new SquareGrid(CELL_SIZE);
const shape = FiniteGrid.rectangularShape(0, 0, GRID_WIDTH - 1, GRID_HEIGHT - 1);
export const finiteGrid = new FiniteGrid(infiniteGrid, shape);

// Canvas setup
export const canvas = document.getElementById('pathfindingCanvas');
export const ctx = canvas.getContext('2d');

// Store canvas reference in finiteGrid for convenience
finiteGrid.canvas = canvas;

