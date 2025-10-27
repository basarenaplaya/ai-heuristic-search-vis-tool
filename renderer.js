import { finiteGrid, canvas, ctx, CELL_SIZE } from './config.js';

// Load the start icon
const startIcon = new Image();
startIcon.src = 'icons/start.png';

// Track if icon is ready
let isIconReady = false;
let iconLoadCallbacks = [];

// Set up onload handler
startIcon.onload = () => {
    isIconReady = true;
    // Call all registered callbacks
    iconLoadCallbacks.forEach(callback => callback());
    iconLoadCallbacks = [];
};

// Export function to check and wait for icon
export function waitForIconAndRedraw(callback) {
    if (isIconReady) {
        callback();
    } else {
        iconLoadCallbacks.push(callback);
    }
}

export function isIconLoaded() {
    return isIconReady;
}

export function drawGrid(history, currentStep, startTileKey) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const reachedThisStep = (history.length > 0 && history[currentStep]) ? history[currentStep] : new Set();
    const reachedPreviousStep = (currentStep > 0 && history[currentStep - 1]) ? history[currentStep - 1] : new Set();

    for (const tile of finiteGrid.tiles) {
        const topLeftCorner = finiteGrid.vertexToScreen({ q: tile.q, r: tile.r });
        
        // Skip drawing background color for the start tile - we'll draw the icon instead
        if (tile.key !== startTileKey) {
            let color = '#f0f0f0';
            if (tile.isWall) { color = '#333'; }
            else if (reachedThisStep.has(tile.key)) {
                color = reachedPreviousStep.has(tile.key) ? 'lightblue' : '#3399ff';
            }
            ctx.fillStyle = color;
            ctx.fillRect(topLeftCorner.x, topLeftCorner.y, CELL_SIZE, CELL_SIZE);
        }
        
        ctx.strokeStyle = '#ccc';
        ctx.strokeRect(topLeftCorner.x, topLeftCorner.y, CELL_SIZE, CELL_SIZE);
    }
    
    // Draw the start icon on top of the start tile
    const startTile = finiteGrid.tiles.find(tile => tile.key === startTileKey);
    if (startTile && isIconReady) {
        const topLeftCorner = finiteGrid.vertexToScreen({ q: startTile.q, r: startTile.r });
        const iconSize = CELL_SIZE; // Icon size matches cell size
        
        // Calculate tile center
        const tileCenterX = topLeftCorner.x + CELL_SIZE / 2;
        const tileCenterY = topLeftCorner.y + CELL_SIZE / 2;
        
        // Position icon so its bottom point (pointy end) is at the tile center
        // For a GPS location pin, the point is at the bottom of the icon
        // So we need to position the bottom of the icon at the tile center
        const iconX = tileCenterX - iconSize / 2;
        const iconY = tileCenterY - iconSize; // Position so bottom of icon is at center
        
        // Allow drawing outside tile bounds for the icon
        ctx.save();
        ctx.drawImage(startIcon, iconX, iconY, iconSize, iconSize);
        ctx.restore();
    }
}

