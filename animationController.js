import { drawGrid } from './renderer.js';
import { runBFSAndRecordHistory } from './pathfinding.js';

export class AnimationController {
    constructor(startTile) {
        this.history = [];
        this.currentStep = 0;
        this._startTile = startTile;
        this._goalTile = null;
        this.animationInterval = null;
        this.parentMap = new Map();
        this.costMap = new Map();
        this.path = [];
        this.totalCost = 0;
        this.nodesExplored = 0;
        this.showArrows = false;
        this.showCost = false;
        this.showGoal = false;
        this.algorithm = 'bfs';
        this.earlyExit = false;
        this._isPlaying = false;
    }
    
    get startTile() {
        return this._startTile;
    }
    
    setStartTile(newStartTile) {
        this._startTile = newStartTile;
    }
    
    get goalTile() {
        return this._goalTile;
    }
    
    setGoalTile(newGoalTile) {
        this._goalTile = newGoalTile;
    }
    
    setAlgorithm(algorithm) {
        this.algorithm = algorithm;
    }
    
    setEarlyExit(earlyExit) {
        this.earlyExit = earlyExit;
    }

    runBFS() {
        const result = runBFSAndRecordHistory(
            this._startTile, 
            this.currentStep, 
            this._goalTile, 
            this.algorithm, 
            this.earlyExit
        );
        this.history = result.history;
        this.currentStep = result.newStep;
        this.parentMap = result.parentMap;
        this.costMap = result.costMap;
        this.path = result.path;
        this.totalCost = result.totalCost;
        this.nodesExplored = result.nodesExplored;
        this.draw();
        this.updateDemoInfo();
    }

    getHistory() {
        return this.history;
    }

    getCurrentStep() {
        return this.currentStep;
    }

    setCurrentStep(step) {
        this.currentStep = step;
    }

    draw() {
        const goalTileKey = this.showGoal ? this._goalTile?.key : null;
        const parentMap = this.showArrows ? this.parentMap : null;
        const costMap = this.showCost ? this.costMap : null;
        drawGrid(this.history, this.currentStep, this._startTile.key, parentMap, goalTileKey, this.showCost, costMap);
    }
    
    setShowCost(show) {
        this.showCost = show;
        if (show) {
            this.showArrows = false; // Turn off arrows when cost is on
        }
        this.draw();
    }
    
    setShowArrows(show) {
        this.showArrows = show;
        if (show) {
            this.showCost = false; // Turn off cost when arrows are on
        }
        this.draw();
    }
    
    setShowGoal(show) {
        this.showGoal = show;
        this.draw();
    }
    
    get isPlaying() {
        return this._isPlaying;
    }
    
    set isPlaying(playing) {
        this._isPlaying = playing;
    }

    updateUIImpl() {
        const slider = document.getElementById('animation-slider');
        const stepLabel = document.getElementById('step-label');
        
        if (slider) slider.max = this.history.length > 0 ? this.history.length - 1 : 0;
        if (slider) slider.value = this.currentStep;
        if (stepLabel) stepLabel.textContent = `Step: ${this.currentStep}`;
        this.draw();
    }

    startAnimation() {
        this.stopAnimation();
        this.isPlaying = true;
        this.animationInterval = setInterval(() => {
            if (this.currentStep < this.history.length - 1) {
                this.currentStep++;
                this.updateUIImpl();
            } else {
                this.stopAnimation();
            }
        }, 75);
    }

    stopAnimation() {
        if (this.animationInterval) {
            clearInterval(this.animationInterval);
            this.animationInterval = null;
        }
        this.isPlaying = false;
    }

    stepForward() {
        this.stopAnimation();
        if (this.history.length > 0 && this.currentStep < this.history.length - 1) {
            this.currentStep++;
            this.updateUIImpl();
        }
    }

    stepBackward() {
        this.stopAnimation();
        if (this.currentStep > 0) {
            this.currentStep--;
            this.updateUIImpl();
        }
    }

    onSliderInput(value) {
        this.stopAnimation();
        this.currentStep = parseInt(value, 10);
        this.updateUIImpl();
    }
    
    updateDemoInfo() {
        // Update algorithm info
        const algorithmInfo = document.getElementById('algorithm-info');
        if (algorithmInfo) {
            const algorithmNames = {
                'bfs': 'Breadth-First Search',
                'dijkstra': "Dijkstra's Algorithm", 
                'greedy': 'Greedy Best-First Search',
                'astar': 'A* (A-Star) Search'
            };
            algorithmInfo.textContent = algorithmNames[this.algorithm] || this.algorithm;
        }
        
        // Update path info
        const pathInfo = document.getElementById('path-info');
        if (pathInfo) {
            if (this.path && this.path.length > 0) {
                pathInfo.textContent = `Path Length: ${this.path.length} tiles`;
            } else {
                pathInfo.textContent = 'No path found';
            }
        }
        
        // Update cost info
        const costInfo = document.getElementById('cost-info');
        if (costInfo) {
            if (this.totalCost > 0) {
                costInfo.textContent = `Total Cost: ${this.totalCost}`;
            } else {
                costInfo.textContent = 'Cost: N/A';
            }
        }
        
        // Update nodes explored info
        const nodesInfo = document.getElementById('nodes-info');
        if (nodesInfo) {
            nodesInfo.textContent = `Nodes Explored: ${this.nodesExplored}`;
        }
        
        // Update efficiency info
        const efficiencyInfo = document.getElementById('efficiency-info');
        if (efficiencyInfo) {
            if (this.path && this.path.length > 0) {
                const efficiency = ((this.path.length / this.nodesExplored) * 100).toFixed(1);
                efficiencyInfo.textContent = `Efficiency: ${efficiency}%`;
            } else {
                efficiencyInfo.textContent = 'Efficiency: N/A';
            }
        }
    }
}

