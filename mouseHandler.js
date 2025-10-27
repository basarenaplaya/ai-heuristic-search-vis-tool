import { Tile } from './grid.js';
import { finiteGrid, canvas, CELL_SIZE } from './config.js';

export class MouseHandler {
    constructor(animationController) {
        this.animationController = animationController;
        this.isMouseDown = false;
        this.drawMode = null;
        this.isDraggingStart = false;
    }

    getTileFromMouseEvent(e) {
        const rect = canvas.getBoundingClientRect();
        const mouseX = e.clientX - rect.left;
        const mouseY = e.clientY - rect.top;
        const q = Math.floor(mouseX / CELL_SIZE);
        const r = Math.floor(mouseY / CELL_SIZE);
        return finiteGrid.lookupTile.get(new Tile(q, r).key);
    }

    handleMouseInteraction(e) {
        const tile = this.getTileFromMouseEvent(e);
        if (!tile) return;

        const startTileKey = this.animationController._startTile.key;
        
        // If we're dragging the start position
        if (this.isDraggingStart) {
            if (tile.key !== startTileKey && !tile.isWall) {
                // Move start position to new tile
                this.animationController.setStartTile(tile);
                
                // Stop any running animation
                this.animationController.stopAnimation();
                
                // Re-run BFS to get new history
                this.animationController.runBFS();
                
                // Update the UI
                this.animationController.updateUIImpl();
            }
            return;
        }

        // Determine the tile's new wall state based on the drag mode
        let newWallState;
        if (this.drawMode === 'drawing') {
            newWallState = true;
        } else if (this.drawMode === 'erasing') {
            newWallState = false;
        } else {
            return;
        }
        
        // Only proceed if we are actually changing something
        if (tile.key !== startTileKey && tile.isWall !== newWallState) {
            tile.isWall = newWallState;
            
            // Stop any running animation
            this.animationController.stopAnimation();
            
            // Re-run BFS to get new history
            this.animationController.runBFS();
            
            // Update the UI
            this.animationController.updateUIImpl();
        }
    }

    setupEventListeners() {
        canvas.addEventListener('mousedown', (e) => {
            this.isMouseDown = true;
            const tile = this.getTileFromMouseEvent(e);
            if (tile) {
                const startTileKey = this.animationController._startTile.key;
                
                // Check if clicking on start tile
                if (tile.key === startTileKey) {
                    this.isDraggingStart = true;
                    this.drawMode = null;
                    canvas.style.cursor = 'grabbing';
                } else {
                    // Normal wall drawing/erasing
                    this.isDraggingStart = false;
                    this.drawMode = !tile.isWall ? 'drawing' : 'erasing';
                    this.handleMouseInteraction(e);
                }
            }
        });
        
        canvas.addEventListener('mousemove', (e) => {
            if (this.isMouseDown) { 
                this.handleMouseInteraction(e); 
            } else {
                // Update cursor on hover
                const tile = this.getTileFromMouseEvent(e);
                if (tile && tile.key === this.animationController._startTile.key) {
                    canvas.style.cursor = 'grab';
                } else {
                    canvas.style.cursor = 'default';
                }
            }
        });
        
        window.addEventListener('mouseup', () => {
            this.isMouseDown = false;
            this.drawMode = null;
            this.isDraggingStart = false;
            canvas.style.cursor = 'default';
        });
    }
}

