import { Tile } from './grid.js';
import { finiteGrid } from './config.js';
import { AnimationController } from './animationController.js';
import { MouseHandler } from './mouseHandler.js';
import { waitForIconAndRedraw } from './renderer.js';

// Initialize start tile (centered in new grid: 40x20)
const startTile = finiteGrid.lookupTile.get(new Tile(20, 10).key);

// Create animation controller
const animationController = new AnimationController(startTile);

// Create mouse handler
const mouseHandler = new MouseHandler(animationController);
mouseHandler.setupEventListeners();

// Set up UI event listeners
const slider = document.getElementById('animation-slider');
const stepLabel = document.getElementById('step-label');

function updateUI() {
    animationController.updateUIImpl();
}

document.getElementById('start-bfs-button').addEventListener('click', () => {
    animationController.startAnimation();
});

slider.addEventListener('input', (e) => {
    animationController.onSliderInput(e.target.value);
});

document.getElementById('step-backward-button').addEventListener('click', () => {
    animationController.stepBackward();
});

document.getElementById('step-forward-button').addEventListener('click', () => {
    animationController.stepForward();
});

// Toggle switch for showing arrows
document.getElementById('arrows-toggle').addEventListener('change', (e) => {
    animationController.setShowArrows(e.target.checked);
});

// Initialize
animationController.runBFS();
updateUI();

// Re-draw when icon loads
waitForIconAndRedraw(() => {
    updateUI();
});

