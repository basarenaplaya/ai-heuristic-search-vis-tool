// A simple Priority Queue implementation
export class PriorityQueue {
    constructor() {
        this.elements = [];
    }

    // Add an element with a given priority
    enqueue(element, priority) {
        this.elements.push({ element, priority });
        // Keep the queue sorted by priority
        this.elements.sort((a, b) => a.priority - b.priority);
    }

    // Remove and return the element with the highest priority (lowest number)
    dequeue() {
        if (this.isEmpty()) {
            return null;
        }
        return this.elements.shift().element;
    }

    // Check if the queue is empty
    isEmpty() {
        return this.elements.length === 0;
    }
}