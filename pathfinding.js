import { Tile } from './grid.js';
import { finiteGrid } from './config.js';
import { PriorityQueue } from './PriorityQueue.js';

// Heuristic function (Manhattan distance) - THIS IS CORRECT
function heuristic(a, b) {
    return Math.abs(a.q - b.q) + Math.abs(a.r - b.r);
}

// Reconstruct path from parent map - THIS IS CORRECT
function reconstructPath(parentMap, startTile, goalTile) {
    const path = [];
    let current = goalTile;
    
    while (current && current.key !== startTile.key) {
        path.unshift(current);
        const parentKey = parentMap.get(current.key);
        if (parentKey) {
            current = finiteGrid.lookupTile.get(parentKey);
        } else {
            break;
        }
    }
    
    if (current && current.key === startTile.key) {
        path.unshift(startTile);
    }
    
    return path;
}

// Main pathfinding router - THIS IS A GOOD PATTERN
export function runBFSAndRecordHistory(startTile, currentStep, goalTile = null, algorithm = 'bfs', earlyExit = false) {
    const previousStep = currentStep;
    
    let result;
    
    // Guard clause for algorithms that need a goal
    if ((algorithm === 'greedy' || algorithm === 'astar') && !goalTile) {
        return { 
            history: [new Set([startTile.key])], 
            newStep: 0, 
            parentMap: new Map(), 
            costMap: new Map(),
            path: [],
            totalCost: 0,
            nodesExplored: 1
        };
    }
    
    switch (algorithm) {
        case 'dijkstra':
            result = runDijkstra(startTile, goalTile, earlyExit);
            break;
        case 'greedy':
            result = runGreedy(startTile, goalTile, earlyExit);
            break;
        case 'astar':
            result = runAStar(startTile, goalTile, earlyExit);
            break;
        default: // 'bfs'
            result = runBFS(startTile, goalTile, earlyExit);
            break;
    }
    
    let newStep = Math.min(previousStep, result.history.length > 0 ? result.history.length - 1 : 0);
    
    return { 
        history: result.history, 
        newStep, 
        parentMap: result.parentMap, 
        costMap: result.costSoFar, // Standardize to costSoFar
        path: result.path,
        totalCost: result.totalCost,
        nodesExplored: result.nodesExplored
    };
}


// --- FIXED ALGORITHMS ---

function runBFS(startTile, goalTile, earlyExit) {
    const frontier = [startTile];
    const reached = new Set([startTile.key]);
    const parentMap = new Map();
    const history = [new Set(reached)];

    if (startTile.isWall) return { history: [], parentMap: new Map(), path: [], costSoFar: new Map(), totalCost: 0, nodesExplored: 0 };

    while (frontier.length > 0) {
        const currentFrontierSize = frontier.length;
        let newTilesAdded = false;

        for (let i = 0; i < currentFrontierSize; i++) {
            const current = frontier.shift();

            if (earlyExit && goalTile && current.key === goalTile.key) {
                // Final history snapshot before exiting
                if (newTilesAdded) history.push(new Set(reached));
                const path = reconstructPath(parentMap, startTile, goalTile);
                return { history, parentMap, path, costSoFar: null, totalCost: path.length - 1, nodesExplored: reached.size };
            }

            for (const next of finiteGrid.neighbors(current)) {
                if (next && !next.isWall && !reached.has(next.key)) {
                    reached.add(next.key);
                    parentMap.set(next.key, current.key);
                    frontier.push(next);
                    newTilesAdded = true;
                }
            }
        }
        if (newTilesAdded) history.push(new Set(reached));
        else break;
    }

    const path = goalTile ? reconstructPath(parentMap, startTile, goalTile) : [];
    const totalCost = path.length > 0 ? path.length - 1 : 0; // For BFS, cost is just the number of steps
    return { history, parentMap, path, costSoFar: null, totalCost, nodesExplored: reached.size };
}


function runDijkstra(startTile, goalTile, earlyExit) {
    const frontier = new PriorityQueue();
    frontier.enqueue(startTile, 0);
    
    const parentMap = new Map();
    const costSoFar = new Map(); // G-cost
    costSoFar.set(startTile.key, 0);

    // FIX: Use a 'reached' set for visualization, just like in BFS
    const reached = new Set([startTile.key]);
    const history = [new Set(reached)];

    if (startTile.isWall) return { history: [], parentMap: new Map(), path: [], costSoFar, totalCost: 0, nodesExplored: 0 };

    while (!frontier.isEmpty()) {
        const current = frontier.dequeue();

        if (earlyExit && goalTile && current.key === goalTile.key) {
            break;
        }

        for (const next of finiteGrid.neighbors(current)) {
            if (next && !next.isWall) {
                const newCost = costSoFar.get(current.key) + (next.cost || 1);
                if (!costSoFar.has(next.key) || newCost < costSoFar.get(next.key)) {
                    costSoFar.set(next.key, newCost);
                    frontier.enqueue(next, newCost);
                    parentMap.set(next.key, current.key);
                    
                    // Add to the reached set for visualization
                    reached.add(next.key);
                }
            }
        }
        // Take a snapshot of all tiles we have found a path to so far
        history.push(new Set(costSoFar.keys()));
    }

    const path = goalTile ? reconstructPath(parentMap, startTile, goalTile) : [];
    return { history, parentMap, costSoFar, path, totalCost: goalTile ? (costSoFar.get(goalTile.key) || 0) : 0, nodesExplored: reached.size };
}


function runGreedy(startTile, goalTile, earlyExit) {
    const frontier = new PriorityQueue();
    frontier.enqueue(startTile, 0);
    
    const parentMap = new Map();
    const reached = new Set([startTile.key]); // FIX: Use 'reached' for history
    const history = [new Set(reached)];

    if (startTile.isWall) return { history: [], parentMap: new Map(), path: [], costSoFar: null, totalCost: 0, nodesExplored: 0 };

    while (!frontier.isEmpty()) {
        const current = frontier.dequeue();

        if (current.key === goalTile.key) { // Greedy always stops at the goal
            break;
        }

        let newTilesAdded = false;
        for (const next of finiteGrid.neighbors(current)) {
            if (next && !next.isWall && !reached.has(next.key)) {
                const priority = heuristic(next, goalTile);
                frontier.enqueue(next, priority);
                reached.add(next.key);
                parentMap.set(next.key, current.key);
                newTilesAdded = true;
            }
        }
        if (newTilesAdded) history.push(new Set(reached));
    }

    const path = reconstructPath(parentMap, startTile, goalTile);
    return { history, parentMap, path, costSoFar: null, totalCost: path.length > 0 ? path.length - 1 : 0, nodesExplored: reached.size };
}


function runAStar(startTile, goalTile, earlyExit) {
    const frontier = new PriorityQueue();
    frontier.enqueue(startTile, 0);
    
    const parentMap = new Map();
    const costSoFar = new Map(); // G-cost
    costSoFar.set(startTile.key, 0);
    
    // FIX: Use a 'reached' set for visualization
    const reached = new Set([startTile.key]);
    const history = [new Set(reached)];

    if (startTile.isWall) return { history: [], parentMap: new Map(), path: [], costSoFar, totalCost: 0, nodesExplored: 0 };

    while (!frontier.isEmpty()) {
        const current = frontier.dequeue();

        if (earlyExit && current.key === goalTile.key) {
            break;
        }

        for (const next of finiteGrid.neighbors(current)) {
            if (next && !next.isWall) {
                const newCost = costSoFar.get(current.key) + (next.cost || 1);
                if (!costSoFar.has(next.key) || newCost < costSoFar.get(next.key)) {
                    costSoFar.set(next.key, newCost);
                    const priority = newCost + heuristic(next, goalTile); // F = G + H
                    frontier.enqueue(next, priority);
                    parentMap.set(next.key, current.key);
                    reached.add(next.key);
                }
            }
        }
        history.push(new Set(costSoFar.keys()));
    }
    
    const path = reconstructPath(parentMap, startTile, goalTile);
    return { history, parentMap, costSoFar, path, totalCost: goalTile ? (costSoFar.get(goalTile.key) || 0) : 0, nodesExplored: reached.size };
}


// Initialize tiles with default cost
finiteGrid.tiles.forEach(tile => {
    tile.isWall = false;
    tile.cost = 1;
});