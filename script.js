// Imports and initial setup
import { SquareGrid, FiniteGrid, Tile } from './grid.js';
const canvas = document.getElementById('pathfindingCanvas');
const ctx = canvas.getContext('2d');
const CELL_SIZE = 25;
const GRID_WIDTH = 32;
const GRID_HEIGHT = 28;
const infiniteGrid = new SquareGrid(CELL_SIZE);
const shape = FiniteGrid.rectangularShape(0, 0, GRID_WIDTH - 1, GRID_HEIGHT - 1);
const finiteGrid = new FiniteGrid(infiniteGrid, shape);

// --- State Variables ---
let history = [];
let currentStep = 0;
const startTile = finiteGrid.lookupTile.get(new Tile(10, 8).key);
let animationInterval = null;

// Initialize all tiles with isWall = false
finiteGrid.tiles.forEach(tile => {
    tile.isWall = false;
});

// --- The core BFS algorithm ---
function runBFSAndRecordHistory() {
    // Store the current step to preserve it
    const previousStep = currentStep;
    
    history = [];
    // Don't reset currentStep here - preserve the user's position
    let frontier = [startTile];
    let reached = new Set([startTile.key]);
    history.push(new Set(reached));

    if (startTile.isWall) {
        // If start is blocked, keep current step at 0
        currentStep = 0;
        return;
    }

    while (frontier.length > 0) {
        const currentFrontierSize = frontier.length;
        let newTilesAdded = false;
        for (let i = 0; i < currentFrontierSize; i++) {
            const current = frontier.shift();
            const neighbors = finiteGrid.neighbors(current);
            for (const next of neighbors) {
                const neighborTile = finiteGrid.lookupTile.get(next.key);
                if (neighborTile && !neighborTile.isWall && !reached.has(next.key)) {
                    reached.add(next.key);
                    frontier.push(neighborTile);
                    newTilesAdded = true;
                }
            }
        }
        if (newTilesAdded) {
            history.push(new Set(reached));
        } else {
            break;
        }
    }
    
    // Restore previous step, clamping if necessary
    if (history.length > 0) {
        currentStep = Math.min(previousStep, history.length - 1);
    } else {
        currentStep = 0;
    }
}

// --- Drawing Function (Unchanged) ---
function drawGrid() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const reachedThisStep = (history.length > 0 && history[currentStep]) ? history[currentStep] : new Set();
    const reachedPreviousStep = (currentStep > 0 && history[currentStep - 1]) ? history[currentStep - 1] : new Set();

    for (const tile of finiteGrid.tiles) {
        const topLeftCorner = finiteGrid.vertexToScreen({ q: tile.q, r: tile.r });
        let color = '#f0f0f0';
        if (tile.isWall) { color = '#333'; }
        else if (reachedThisStep.has(tile.key)) {
            color = reachedPreviousStep.has(tile.key) ? 'lightblue' : '#3399ff';
        }
        if (tile.key === startTile.key) { color = '#ff6347'; }
        ctx.fillStyle = color;
        ctx.fillRect(topLeftCorner.x, topLeftCorner.y, CELL_SIZE, CELL_SIZE);
        ctx.strokeStyle = '#ccc';
        ctx.strokeRect(topLeftCorner.x, topLeftCorner.y, CELL_SIZE, CELL_SIZE);
    }
}

// --- UI Handling ---
const slider = document.getElementById('animation-slider');
const stepLabel = document.getElementById('step-label');

function updateUI() {
    slider.max = history.length > 0 ? history.length - 1 : 0;
    slider.value = currentStep;
    stepLabel.textContent = `Step: ${currentStep}`;
    drawGrid();
}

// --- Event Listeners ---

// 1. For the "Play Animation" button
document.getElementById('start-bfs-button').addEventListener('click', () => {
    clearInterval(animationInterval);
    // Animation now starts from the current slider position
    animationInterval = setInterval(() => {
        if (currentStep < history.length - 1) {
            currentStep++;
            updateUI();
        } else {
            clearInterval(animationInterval);
        }
    }, 75);
});

// 2. For the slider
slider.addEventListener('input', (e) => {
    clearInterval(animationInterval);
    currentStep = parseInt(e.target.value, 10);
    updateUI();
});

// 3. For the step buttons
document.getElementById('step-backward-button').addEventListener('click', () => {
    clearInterval(animationInterval);
    if (currentStep > 0) {
        currentStep--;
        updateUI();
    }
});
document.getElementById('step-forward-button').addEventListener('click', () => {
    clearInterval(animationInterval);
    if (history.length > 0 && currentStep < history.length - 1) {
        currentStep++;
        updateUI();
    }
});

// --- Reworked Mouse Interaction for DYNAMIC updates ---
let isMouseDown = false;
let drawMode = null;

function handleMouseInteraction(e) {
    const tile = getTileFromMouseEvent(e);
    if (!tile) return;

    // Determine the tile's new wall state based on the drag mode
    let newWallState;
    if (drawMode === 'drawing') {
        newWallState = true;
    } else if (drawMode === 'erasing') {
        newWallState = false;
    } else {
        return; // Should not happen
    }
    
    // Only proceed if we are actually changing something
    if (tile.key !== startTile.key && tile.isWall !== newWallState) {
        tile.isWall = newWallState;
        
        // Stop any running animation
        clearInterval(animationInterval);
        
        // Re-run BFS to get new history (this preserves the current step automatically)
        runBFSAndRecordHistory();
        
        // Update the UI to show the new path at the preserved slider position
        updateUI();
    }
}

// Helper functions for mouse handling
function getTileFromMouseEvent(e) {
    const rect = canvas.getBoundingClientRect();
    const mouseX = e.clientX - rect.left;
    const mouseY = e.clientY - rect.top;
    const q = Math.floor(mouseX / CELL_SIZE);
    const r = Math.floor(mouseY / CELL_SIZE);
    return finiteGrid.lookupTile.get(new Tile(q, r).key);
}

canvas.addEventListener('mousedown', (e) => {
    isMouseDown = true;
    const tile = getTileFromMouseEvent(e);
    if (tile) {
        drawMode = !tile.isWall ? 'drawing' : 'erasing';
        handleMouseInteraction(e);
    }
});
canvas.addEventListener('mousemove', (e) => {
    if (isMouseDown) { handleMouseInteraction(e); }
});
window.addEventListener('mouseup', () => {
    isMouseDown = false;
    drawMode = null;
});

// --- SCRIPT INITIALIZATION ---
// 1. Run the BFS once on page load to pre-calculate the initial path.
currentStep = 0; // Ensure we start at step 0 on page load
runBFSAndRecordHistory();
// 2. Update the UI to show the initial state.
updateUI();