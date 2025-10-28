import { Tile } from './grid.js';
import { finiteGrid } from './config.js';

export function runBFSAndRecordHistory(startTile, currentStep, goalTile = null, algorithm = 'bfs', earlyExit = false) {
    // Store the current step to preserve it
    const previousStep = currentStep;
    
    const history = [];
    const parentMap = new Map(); // Track parent relationships for arrows
    const costMap = new Map(); // Track cost for each tile
    
    // Don't reset currentStep here - preserve the user's position
    let frontier = [startTile];
    let reached = new Set([startTile.key]);
    history.push(new Set(reached));
    
    // Set initial cost
    costMap.set(startTile.key, 0);
    
    if (startTile.isWall) {
        // If start is blocked, keep current step at 0
        return { history, newStep: 0, parentMap, costMap };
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
                    parentMap.set(next.key, current.key); // Store parent relationship
                    
                    // Calculate cost (random value capped at 9)
                    const currentCost = costMap.get(current.key) || 0;
                    const randomCost = Math.floor(Math.random() * 9) + 1; // Random between 1-9
                    costMap.set(next.key, currentCost + randomCost);
                    
                    newTilesAdded = true;
                    
                    // Early exit if goal reached
                    if (earlyExit && goalTile && next.key === goalTile.key) {
                        history.push(new Set(reached));
                        const newStep = Math.min(previousStep, history.length - 1);
                        return { history, newStep, parentMap, costMap };
                    }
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
    let newStep;
    if (history.length > 0) {
        newStep = Math.min(previousStep, history.length - 1);
    } else {
        newStep = 0;
    }
    
    return { history, newStep, parentMap, costMap };
}

// Initialize all tiles with isWall = false
finiteGrid.tiles.forEach(tile => {
    tile.isWall = false;
});

