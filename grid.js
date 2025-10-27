/*
 * Grid utilities for rectangular/square grids
 * Based on code from https://www.redblobgames.com/grids/parts/
 */

export class GridCoordinate {
    constructor(q, r, s = '') {
        this.q = q;
        this.r = r;
        this.s = s;
    }
    get label() {
        let { q, r, s } = this;
        return `${q},${r}${s ? ',' : ''}${s}`;
    }
    get key() {
        return `${this.type}:${this.label}`;
    }
    toString() {
        return this.label;
    }
}

export class Tile extends GridCoordinate {
    type = 'Tile'
}

export class Edge extends GridCoordinate {
    type = 'Edge'
}

export class Vertex extends GridCoordinate {
    type = 'Vertex'
}

export class ScreenCoordinate {
    constructor(x, y) {
        this.x = x;
        this.y = y;
    }
    toString() {
        return `${this.x},${this.y}`;
    }
}

export class SquareGrid {
    constructor(scale) {
        this.scale = scale;
    }
    
    vertexToScreen(vertex) {
        return new ScreenCoordinate(vertex.q * this.scale, vertex.r * this.scale);
    }
    
    neighbors(tile) {
        const { q, r } = tile;
        return [
            new Tile(q, r - 1),
            new Tile(q - 1, r),
            new Tile(q, r + 1),
            new Tile(q + 1, r),
        ];
    }
    
    borders(tile) {
        const { q, r } = tile;
        return [
            new Edge(q, r, 'N'),
            new Edge(q, r, 'W'),
            new Edge(q, r + 1, 'N'),
            new Edge(q + 1, r, 'W'),
        ];
    }
    
    corners(tile) {
        const { q, r } = tile;
        return [
            new Vertex(q, r),
            new Vertex(q, r + 1),
            new Vertex(q + 1, r + 1),
            new Vertex(q + 1, r),
        ];
    }
    
    joins(edge) {
        const { q, r, s } = edge;
        switch (s) {
            case 'N':
                return [new Tile(q, r - 1), new Tile(q, r)];
            case 'W':
                return [new Tile(q, r), new Tile(q - 1, r)];
        }
        return [];
    }
    
    continues(edge) {
        const { q, r, s } = edge;
        switch (s) {
            case 'N':
                return [new Edge(q - 1, r, 'N'), new Edge(q + 1, r, 'N')];
            case 'W':
                return [new Edge(q, r - 1, 'W'), new Edge(q, r + 1, 'W')];
        }
        return [];
    }
    
    endpoints(edge) {
        const { q, r, s } = edge;
        switch (s) {
            case 'N':
                return [new Vertex(q + 1, r), new Vertex(q, r)];
            case 'W':
                return [new Vertex(q, r), new Vertex(q, r + 1)];
        }
        return [];
    }
    
    touches(vertex) {
        const { q, r } = vertex;
        return [
            new Tile(q, r),
            new Tile(q, r - 1),
            new Tile(q - 1, r - 1),
            new Tile(q - 1, r),
        ];
    }
    
    protrudes(vertex) {
        const { q, r } = vertex;
        return [
            new Edge(q, r, 'W'),
            new Edge(q, r, 'N'),
            new Edge(q, r - 1, 'W'),
            new Edge(q - 1, r, 'N'),
        ];
    }
    
    adjacent(vertex) {
        const { q, r } = vertex;
        return [
            new Vertex(q, r + 1),
            new Vertex(q + 1, r),
            new Vertex(q, r - 1),
            new Vertex(q - 1, r),
        ];
    }
}

export class FiniteGrid {
    constructor(grid, shape) {
        this.grid = grid;
        this.tiles = shape;
        this.edges = [];
        this.vertices = [];
        this.lookupTile = new Map();
        this.lookupEdge = new Map();
        this.lookupVertex = new Map();

        for (let tile of this.tiles) {
            this.lookupTile.set(tile.key, tile);

            for (let edge of this.grid.borders(tile)) {
                if (!this.lookupEdge.has(edge.key)) {
                    this.lookupEdge.set(edge.key, edge);
                    this.edges.push(edge);
                }
            }

            for (let vertex of this.grid.corners(tile)) {
                if (!this.lookupVertex.has(vertex.key)) {
                    this.lookupVertex.set(vertex.key, vertex);
                    this.vertices.push(vertex);
                }
            }
        }
    }

    vertexToScreen(vertex) {
        return this.grid.vertexToScreen(vertex);
    }
    
    neighbors(tile) {
        return FiniteGrid.filterBy(this.grid.neighbors(tile), this.lookupTile);
    }
    
    joins(edge) {
        return FiniteGrid.filterBy(this.grid.joins(edge), this.lookupTile);
    }
    
    touches(vertex) {
        return FiniteGrid.filterBy(this.grid.touches(vertex), this.lookupTile);
    }
    
    borders(tile) {
        return FiniteGrid.filterBy(this.grid.borders(tile), this.lookupEdge);
    }
    
    continues(edge) {
        return FiniteGrid.filterBy(this.grid.continues(edge), this.lookupEdge);
    }
    
    protrudes(vertex) {
        return FiniteGrid.filterBy(this.grid.protrudes(vertex), this.lookupEdge);
    }
    
    corners(tile) {
        return FiniteGrid.filterBy(this.grid.corners(tile), this.lookupVertex);
    }
    
    endpoints(edge) {
        return FiniteGrid.filterBy(this.grid.endpoints(edge), this.lookupVertex);
    }
    
    adjacent(vertex) {
        return FiniteGrid.filterBy(this.grid.adjacent(vertex), this.lookupVertex);
    }
    
    static rectangularShape(minQ, minR, maxQ, maxR) {
        let tiles = [];
        for (let q = minQ; q <= maxQ; q++) {
            for (let r = minR; r <= maxR; r++) {
                tiles.push(new Tile(q, r));
            }
        }
        return tiles;
    }
    
    static filterBy(array, lookupMap) {
        return array.filter(element => lookupMap.has(element.key));
    }
}
