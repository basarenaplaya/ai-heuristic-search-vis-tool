import { finiteGrid, canvas, ctx, CELL_SIZE } from './config.js';

// Load the start icon
const startIcon = new Image();
startIcon.src = 'icons/start.png';

// Load the goal icon
const goalIcon = new Image();
goalIcon.src = 'icons/goal.png';

// Track if icons are ready
let isStartIconReady = false;
let isGoalIconReady = false;
let iconLoadCallbacks = [];

// Set up onload handlers
startIcon.onload = () => {
    isStartIconReady = true;
    checkIconsReady();
};

goalIcon.onload = () => {
    isGoalIconReady = true;
    checkIconsReady();
};

function checkIconsReady() {
    if (isStartIconReady && isGoalIconReady) {
        // Call all registered callbacks
        iconLoadCallbacks.forEach(callback => callback());
        iconLoadCallbacks = [];
    }
}

export function waitForIconAndRedraw(callback) {
    if (isStartIconReady && isGoalIconReady) {
        callback();
    } else {
        iconLoadCallbacks.push(callback);
    }
}

export function isIconLoaded() {
    return isStartIconReady && isGoalIconReady;
}

export function drawGrid(history, currentStep, startTileKey, parentMap = null, goalTileKey = null, showCost = false, costMap = null) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const reachedThisStep = (history.length > 0 && history[currentStep]) ? history[currentStep] : new Set();
    const reachedPreviousStep = (currentStep > 0 && history[currentStep - 1]) ? history[currentStep - 1] : new Set();

    for (const tile of finiteGrid.tiles) {
        const topLeftCorner = finiteGrid.vertexToScreen({ q: tile.q, r: tile.r });
        
        // Skip drawing background color for the start tile and goal tile - we'll draw icons instead
        if (tile.key !== startTileKey && tile.key !== goalTileKey) {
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
    
    // Draw arrows if enabled and parent map is available (only if cost is not shown)
    if (parentMap && reachedThisStep.size > 0 && !showCost) {
        drawArrows(parentMap, reachedThisStep, startTileKey);
    }
    
    // Draw the start icon on top of the start tile
    const startTile = finiteGrid.tiles.find(tile => tile.key === startTileKey);
    if (startTile && isStartIconReady) {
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
    
    // Draw the goal icon if it exists
    if (goalTileKey) {
        const goalTile = finiteGrid.tiles.find(tile => tile.key === goalTileKey);
        if (goalTile && isGoalIconReady) {
            const topLeftCorner = finiteGrid.vertexToScreen({ q: goalTile.q, r: goalTile.r });
            const iconSize = CELL_SIZE - 2; // Slightly smaller than cell
            
            // Calculate tile center
            const tileCenterX = topLeftCorner.x + CELL_SIZE / 2;
            const tileCenterY = topLeftCorner.y + CELL_SIZE / 2;
            
            // Position icon centered
            const iconX = tileCenterX - iconSize / 2;
            const iconY = tileCenterY - iconSize / 2;
            
            ctx.save();
            ctx.drawImage(goalIcon, iconX, iconY, iconSize, iconSize);
            ctx.restore();
        }
    }
    
    // Draw cost numbers if enabled
    if (showCost && costMap && reachedThisStep.size > 0) {
        drawCosts(costMap, reachedThisStep, startTileKey);
    }
}

function drawArrows(parentMap, reachedTiles, startTileKey) {
    ctx.save();
    ctx.strokeStyle = '#ff6b35';
    ctx.fillStyle = '#ff6b35';
    ctx.lineWidth = 2;
    
    for (const tileKey of reachedTiles) {
        if (tileKey === startTileKey) continue; // Skip start tile
        
        const parentKey = parentMap.get(tileKey);
        if (!parentKey) continue;
        
        const tile = finiteGrid.lookupTile.get(tileKey);
        const parentTile = finiteGrid.lookupTile.get(parentKey);
        
        if (!tile || !parentTile) continue;
        
        // Calculate centers of tiles
        const tileCenter = finiteGrid.vertexToScreen({ q: tile.q, r: tile.r });
        const parentCenter = finiteGrid.vertexToScreen({ q: parentTile.q, r: parentTile.r });
        
        const tileCenterX = tileCenter.x + CELL_SIZE / 2;
        const tileCenterY = tileCenter.y + CELL_SIZE / 2;
        const parentCenterX = parentCenter.x + CELL_SIZE / 2;
        const parentCenterY = parentCenter.y + CELL_SIZE / 2;
        
        // Calculate arrow direction and length
        const dx = parentCenterX - tileCenterX;
        const dy = parentCenterY - tileCenterY;
        const distance = Math.sqrt(dx * dx + dy * dy);
        
        if (distance === 0) continue;
        
        // Normalize direction
        const dirX = dx / distance;
        const dirY = dy / distance;
        
        // Arrow parameters
        const arrowLength = Math.min(CELL_SIZE * 0.3, distance * 0.4);
        const arrowHeadSize = 6;
        
        // Calculate arrow start and end points (offset from tile centers)
        const offset = CELL_SIZE * 0.15;
        const startX = tileCenterX + dirX * offset;
        const startY = tileCenterY + dirY * offset;
        const endX = parentCenterX - dirX * offset;
        const endY = parentCenterY - dirY * offset;
        
        // Draw arrow line
        ctx.beginPath();
        ctx.moveTo(startX, startY);
        ctx.lineTo(endX, endY);
        ctx.stroke();
        
        // Draw arrow head
        const headX = endX;
        const headY = endY;
        const headAngle = Math.atan2(dirY, dirX);
        
        ctx.beginPath();
        ctx.moveTo(headX, headY);
        ctx.lineTo(
            headX - arrowHeadSize * Math.cos(headAngle - Math.PI / 6),
            headY - arrowHeadSize * Math.sin(headAngle - Math.PI / 6)
        );
        ctx.moveTo(headX, headY);
        ctx.lineTo(
            headX - arrowHeadSize * Math.cos(headAngle + Math.PI / 6),
            headY - arrowHeadSize * Math.sin(headAngle + Math.PI / 6)
        );
        ctx.stroke();
    }
    
    ctx.restore();
}

function drawCosts(costMap, reachedTiles, startTileKey) {
    ctx.save();
    ctx.fillStyle = '#000';
    ctx.font = 'bold 12px Arial';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    
    for (const tileKey of reachedTiles) {
        if (tileKey === startTileKey) continue; // Skip start tile
        
        const cost = costMap.get(tileKey);
        if (cost === undefined) continue;
        
        const tile = finiteGrid.lookupTile.get(tileKey);
        if (!tile) continue;
        
        const topLeftCorner = finiteGrid.vertexToScreen({ q: tile.q, r: tile.r });
        const tileCenterX = topLeftCorner.x + CELL_SIZE / 2;
        const tileCenterY = topLeftCorner.y + CELL_SIZE / 2;
        
        // Draw cost number
        ctx.fillText(cost.toString(), tileCenterX, tileCenterY);
    }
    
    ctx.restore();
}

