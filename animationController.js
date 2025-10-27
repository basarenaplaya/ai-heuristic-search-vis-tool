import { drawGrid } from './renderer.js';
import { runBFSAndRecordHistory } from './pathfinding.js';

export class AnimationController {
    constructor(startTile) {
        this.history = [];
        this.currentStep = 0;
        this._startTile = startTile;
        this.animationInterval = null;
        this.parentMap = new Map();
        this.showArrows = false;
    }
    
    get startTile() {
        return this._startTile;
    }
    
    setStartTile(newStartTile) {
        this._startTile = newStartTile;
    }

    runBFS() {
        const result = runBFSAndRecordHistory(this._startTile, this.currentStep);
        this.history = result.history;
        this.currentStep = result.newStep;
        this.parentMap = result.parentMap;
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
        drawGrid(this.history, this.currentStep, this._startTile.key, this.showArrows ? this.parentMap : null);
    }
    
    setShowArrows(show) {
        this.showArrows = show;
        this.draw();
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

