# A* Pathfinding Visualization

A BFS pathfinding visualization with interactive obstacle drawing.

## Project Structure

```
A-star/
├── index.html              # Main HTML file
├── app.js                  # Application entry point - wires everything together
├── grid.js                 # Grid utilities (SquareGrid, FiniteGrid, etc.)
├── config.js               # Configuration (grid size, canvas setup)
├── pathfinding.js          # BFS algorithm and history recording
├── renderer.js             # Drawing logic for the grid
├── animationController.js  # Animation state management and playback
└── mouseHandler.js         # Mouse interaction for drawing obstacles
```

## Architecture

### Modular Design

- **config.js**: Centralizes configuration and grid initialization
- **pathfinding.js**: Pure BFS algorithm - no UI dependencies
- **renderer.js**: Rendering logic - just draws, doesn't manage state
- **animationController.js**: Manages animation history and playback
- **mouseHandler.js**: Handles mouse events for interactive obstacle editing
- **app.js**: Entry point that wires all pieces together

### Key Features

- **Preserve slider position**: When drawing obstacles, the slider stays at the current step
- **Dynamic updates**: Obstacle changes immediately trigger new BFS calculation
- **Smooth animation**: Play/pause animation with step controls

