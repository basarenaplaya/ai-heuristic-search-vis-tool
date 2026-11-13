# Heuristic Search Visualizer

An interactive, browser-based pathfinding visualizer for comparing uninformed and heuristic search algorithms on the same grid.

Draw a maze, move the start and goal markers, choose a search strategy, and then watch the frontier expand one recorded step at a time. The visualizer also reports the resulting path length, cost, number of explored nodes, and a simple exploration-efficiency percentage.

## What it demonstrates

- **Breadth-First Search (BFS)** — explores the grid by distance layers and finds a shortest path when every move has the same cost.
- **Dijkstra's algorithm** — expands the lowest accumulated path cost first. The grid currently gives every tile a cost of `1`, so its result is comparable to BFS.
- **Greedy Best-First Search** — prioritizes the tile with the smallest Manhattan distance to the goal. It can explore fewer nodes, but it does not guarantee a shortest path.
- **A\* search** — combines the path cost so far (`g`) with the Manhattan-distance heuristic (`h`) to prioritize `g + h`. With the current uniform-cost, four-direction grid, it finds an optimal path while usually exploring less than BFS or Dijkstra.

The visualizer uses four-direction movement only (up, left, down, and right). Diagonal movement is not included.

## Features

- Interactive 40×20 grid rendered on a 1000×500 HTML canvas
- Paint and erase walls directly on the canvas
- Drag the GPS-style start marker to a new open tile
- Drag the goal marker to a new open tile
- Recalculate the search automatically after editing the grid or changing options
- Play, pause, step forward, step backward, or scrub through the recorded search
- Toggle early exit to stop goal-directed searches when the goal is reached
- Toggle the goal marker, parent-direction arrows, and accumulated cost labels
- Compare path length, total cost, explored nodes, and efficiency
- No framework, build step, or external runtime dependency

## Running locally

This project uses native JavaScript modules, so open it through a local HTTP server rather than directly with `file://`.

### Option 1: Python

```bash
python -m http.server 8000
```

### Option 2: Node.js

```bash
npx serve .
```

Then open [http://localhost:8000](http://localhost:8000) (or the URL printed by the server) and load `index.html`.

## How to use it

1. **Create obstacles:** keep **Draw Walls** selected, then click and drag across the grid. Drag across existing walls to erase them.
2. **Move endpoints:** drag the start or goal icon to an empty tile. Endpoints cannot be placed on walls or on top of each other.
3. **Choose an algorithm:** select BFS, Dijkstra, Greedy Best-First, or A\* from the algorithm menu.
4. **Inspect the search:** press **Play Animation**, or use **Step Back**, **Step Forward**, and the slider to inspect each recorded expansion.
5. **Inspect decisions:** enable **Show Path Arrows** to see parent relationships, or **Show Cost** to display the accumulated `g` cost for explored tiles. These two views are mutually exclusive.
6. **Reset the maze:** use **Reset Walls** to remove all walls while keeping the current endpoint positions.

## Understanding the controls

| Control | Effect |
| --- | --- |
| Play Animation / Pause Animation | Advances through the recorded search at a steady interval |
| Step Back / Step Forward | Moves one recorded search step without playing |
| Animation slider | Jumps to any recorded step |
| Early Exit | For BFS, Dijkstra, and A\*, stops when the goal is dequeued/reached; disabling it lets those searches continue through the reachable grid. Greedy Best-First always stops when it reaches the goal. |
| Show Goal | Shows or hides the goal icon |
| Show Path Arrows | Shows the parent direction used to reach each explored tile |
| Show Cost | Shows each explored tile's accumulated path cost |

## Project structure

```text
.
├── index.html                 # Page layout, controls, and styles
├── app.js                     # Application wiring and UI event handlers
├── config.js                  # Canvas and 40×20 grid configuration
├── grid.js                    # Grid coordinates, neighbors, and finite-grid helpers
├── pathfinding.js             # BFS, Dijkstra, Greedy, and A* implementations
├── PriorityQueue.js            # Priority queue used by weighted/heuristic searches
├── animationController.js     # Search history, playback, metrics, and display state
├── renderer.js                 # Canvas rendering, arrows, and cost labels
├── mouseHandler.js             # Wall painting and endpoint dragging
└── icons/
    ├── start.png              # Start marker
    └── goal.png               # Goal marker
```

## Architecture

The application separates search logic from rendering and interaction:

- `pathfinding.js` runs the algorithms without depending on DOM events.
- `AnimationController` stores the search history and coordinates replay, metrics, and display options.
- `MouseHandler` converts canvas gestures into wall and endpoint edits.
- `renderer.js` draws the current history snapshot and optional diagnostic overlays.
- `app.js` connects the controller, renderer, mouse input, and HTML controls.

Each algorithm records the set of tiles known at each step. The animation controls replay those snapshots, making it possible to compare not only the final route but also how each strategy explores the grid.

## Technical notes

- The Manhattan heuristic is admissible for the current four-direction, unit-cost grid.
- All tiles are initialized with cost `1`. The cost overlay exposes the accumulated path cost used by Dijkstra and A\*; there is currently no UI for assigning different terrain costs.
- The project is intentionally dependency-free and uses ES modules loaded directly by the browser.
- The grid and canvas dimensions are configured in `config.js`.

## License

No license is currently specified for this repository.
