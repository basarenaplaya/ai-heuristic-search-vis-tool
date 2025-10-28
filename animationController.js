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
        this.showArrows = false;
        this.algorithm = 'bfs';
        this.earlyExit = false;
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
}

