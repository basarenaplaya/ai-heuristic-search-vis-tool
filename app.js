import { Tile } from './grid.js';
import { finiteGrid } from './config.js';
import { AnimationController } from './animationController.js';
import { MouseHandler } from './mouseHandler.js';
import { waitForIconAndRedraw } from './renderer.js';

// Initialize start tile (centered in new grid: 40x20)
const startTile = finiteGrid.lookupTile.get(new Tile(20, 10).key);

// Initialize goal tile (top right corner)
const goalTile = finiteGrid.lookupTile.get(new Tile(35, 5).key);

// Create animation controller
const animationController = new AnimationController(startTile);
animationController.setGoalTile(goalTile);

// Create mouse handler
const mouseHandler = new MouseHandler(animationController);
mouseHandler.setCurrentTool('draw-walls');
mouseHandler.setupEventListeners();

// Set up UI event listeners
const slider = document.getElementById('animation-slider');
const stepLabel = document.getElementById('step-label');

function updateUI() {
    animationController.updateUIImpl();
}

document.getElementById('start-bfs-button').addEventListener('click', () => {
    if (animationController.isPlaying) {
        animationController.stopAnimation();
        document.getElementById('start-bfs-button').textContent = '▶ Play Animation';
    } else {
        animationController.startAnimation();
        document.getElementById('start-bfs-button').textContent = '⏸ Pause Animation';
    }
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

// Algorithm selection
document.getElementById('algorithm-select').addEventListener('change', (e) => {
    animationController.setAlgorithm(e.target.value);
    animationController.stopAnimation();
    animationController.runBFS();
    updateUI();
});

// Tool selection
document.querySelectorAll('input[name="tool"]').forEach(radio => {
    radio.addEventListener('change', (e) => {
        mouseHandler.setCurrentTool(e.target.value);
    });
});

// Early exit toggle
document.getElementById('early-exit-toggle').addEventListener('change', (e) => {
    animationController.setEarlyExit(e.target.checked);
    animationController.stopAnimation();
    animationController.runBFS();
    updateUI();
});

// Show goal toggle
document.getElementById('show-goal-toggle').addEventListener('change', (e) => {
    animationController.setShowGoal(e.target.checked);
});

// Toggle switch for showing arrows
document.getElementById('arrows-toggle').addEventListener('change', (e) => {
    animationController.setShowArrows(e.target.checked);
    // Update cost toggle to reflect mutual exclusivity
    document.getElementById('cost-toggle').checked = false;
});

// Toggle switch for showing cost
document.getElementById('cost-toggle').addEventListener('change', (e) => {
    animationController.setShowCost(e.target.checked);
    // Update arrows toggle to reflect mutual exclusivity
    document.getElementById('arrows-toggle').checked = false;
});

// Reset walls button
document.getElementById('reset-walls-button').addEventListener('click', () => {
    // Reset all walls
    for (const tile of finiteGrid.tiles) {
        tile.isWall = false;
    }
    
    animationController.stopAnimation();
    animationController.runBFS();
    updateUI();
});

// Initialize
animationController.runBFS();
updateUI();

// Re-draw when icon loads
waitForIconAndRedraw(() => {
    updateUI();
});

