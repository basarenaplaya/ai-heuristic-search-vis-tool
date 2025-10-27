import { Tile } from './grid.js';
import { finiteGrid } from './config.js';

export function runBFSAndRecordHistory(startTile, currentStep) {
    // Store the current step to preserve it
    const previousStep = currentStep;
    
    const history = [];
    const parentMap = new Map(); // Track parent relationships for arrows
    
    // Don't reset currentStep here - preserve the user's position
    let frontier = [startTile];
    let reached = new Set([startTile.key]);
    history.push(new Set(reached));

    if (startTile.isWall) {
        // If start is blocked, keep current step at 0
        return { history, newStep: 0, parentMap };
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
    let newStep;
    if (history.length > 0) {
        newStep = Math.min(previousStep, history.length - 1);
    } else {
        newStep = 0;
    }
    
    return { history, newStep, parentMap };
}

// Initialize all tiles with isWall = false
finiteGrid.tiles.forEach(tile => {
    tile.isWall = false;
});

