// // Number of nodes in the graph
// let numberOfNodes = 9;
// export let pathsToShow = [];

// export const paths = [];
// /**
//  * A utility function to find the node with the minimum distance
//  * value from the set of nodes not yet included in the shortest
//  * path tree.
//  *
//  * @param {number[]} distances - The current shortest distances to each node.
//  * @param {boolean[]} visited - Boolean array indicating if a node is already processed.
//  * @return {number} The index of the node with the smallest known distance.
//  */
// function getMinDistanceIndex(distances, visited) {
//   let minimum = Number.MAX_VALUE;
//   let minIndex = -1;

//   for (let node = 0; node < numberOfNodes; node++) {
//     if (!visited[node] && distances[node] <= minimum) {
//       minimum = distances[node];
//       minIndex = node;
//     }
//   }
//   return minIndex;
// }

// /**
//  * Builds the path string from the source to a given node using the parent array.
//  *
//  * @param {number[]} parents - Array where parents[n] gives the node from which we arrived at 'n'.
//  * @param {number} node - The target node for which we want the path.
//  * @returns {string} The path from the source to the target node.
//  */
// function buildPathString(parents, node) {
//   // Base case: If 'node' is the source or parents[node] == -1, return this node as a string
//   if (parents[node] === -1) {
//     return node.toString();
//   }

//   return buildPathString(parents, parents[node]) + "->" + node.toString();
// }

// /**
//  * Implements Dijkstra's single-source shortest path algorithm for a graph
//  * represented using an adjacency matrix.
//  *
//  * @param {number[][]} adjacencyMatrix - The graph as an adjacency matrix, where
//  *   adjacencyMatrix[u][v] is the cost of the edge from u to v (0 if no edge).
//  * @param {number} sourceNode - The index of the starting (source) node.
//  */
// function dijkstra(adjacencyMatrix, sourceNode) {
//   // distances[n] will hold the shortest distance from sourceNode to n
//   let distances = new Array(numberOfNodes).fill(Number.MAX_VALUE);

//   // visited[n] will be true if node n is included in the shortest
//   // path tree or if its shortest distance is finalized
//   let visited = new Array(numberOfNodes).fill(false);

//   // parents[n] will store the previous node in the best path to n
//   let parents = new Array(numberOfNodes).fill(-1);

//   // Distance from the source to itself is 0
//   distances[sourceNode] = 0;

//   // Find the shortest path for all nodes
//   for (let i = 0; i < numberOfNodes - 1; i++) {
//     // Pick the node with the smallest distance among those not yet processed
//     let closestNode = getMinDistanceIndex(distances, visited);

//     // Mark the chosen node as processed
//     visited[closestNode] = true;

//     // Update the distances to the adjacent nodes
//     for (let adjacentNode = 0; adjacentNode < numberOfNodes; adjacentNode++) {
//       if (
//         !visited[adjacentNode] &&
//         adjacencyMatrix[closestNode][adjacentNode] !== 0 && // There is an edge
//         distances[closestNode] !== Number.MAX_VALUE &&
//         distances[closestNode] + adjacencyMatrix[closestNode][adjacentNode] <
//           distances[adjacentNode]
//       ) {
//         distances[adjacentNode] =
//           distances[closestNode] + adjacencyMatrix[closestNode][adjacentNode];
//         parents[adjacentNode] = closestNode;
//       }
//     }
//   }

//   // Print the shortest distances and the paths from the source to each node
//   for (let node = 0; node < numberOfNodes; node++) {
//     if (node !== sourceNode) {
//       let pathString = buildPathString(parents, node);
//       paths.push([pathString]);
//       pathsToShow.push({
//         to: node,
//         totalCost: distances[node],
//         path: pathString,
//       });
//     }
//   }
// }

// export default dijkstra;





/**
 * Dijkstra shortest paths for graphs represented as an adjacency matrix.
 *
 * Assumptions:
 *  - adjacencyMatrix[u][v] is a non-negative number
 *  - 0 means "no edge" (except diagonal can be 0)
 *
 * This module is side-effect free: no global arrays, no hidden state.
 * It returns explicit results you can use for UI rendering.
 */

/**
 * Finds the index of the unvisited node with the smallest known distance.
 *
 * @param {number[]} distances - distances[v] = current best-known distance to v
 * @param {boolean[]} visited - visited[v] = whether v is finalized
 * @returns {number} index of the closest unvisited node, or -1 if none is reachable
 */
function pickClosestUnvisited(distances, visited) {
  let minDist = Number.POSITIVE_INFINITY;
  let minIndex = -1;

  for (let i = 0; i < distances.length; i++) {
    if (!visited[i] && distances[i] < minDist) {
      minDist = distances[i];
      minIndex = i;
    }
  }

  return minIndex;
}

/**
 * Reconstructs the path from a source to a target using a parent-pointer array.
 *
 * @param {number[]} parents - parents[v] is the node preceding v on the shortest path
 * @param {number} target - target node index
 * @returns {number[]} list of node ids from source -> target, empty if unreachable
 */
function reconstructPath(parents, target) {
  const path = [];
  let cur = target;

  // Walk backwards from target until we reach the source sentinel (-1).
  while (cur !== -1) {
    path.push(cur);
    cur = parents[cur];
  }

  path.reverse();
  return path;
}

/**
 * Validates that adjacencyMatrix is a square matrix with numeric entries.
 *
 * @param {number[][]} adjacencyMatrix
 * @throws {Error} if invalid
 */
function validateAdjacencyMatrix(adjacencyMatrix) {
  if (!Array.isArray(adjacencyMatrix) || adjacencyMatrix.length === 0) {
    throw new Error("adjacencyMatrix must be a non-empty 2D array");
  }

  const n = adjacencyMatrix.length;

  for (let i = 0; i < n; i++) {
    const row = adjacencyMatrix[i];
    if (!Array.isArray(row) || row.length !== n) {
      throw new Error("adjacencyMatrix must be square (NxN)");
    }

    for (let j = 0; j < n; j++) {
      const w = row[j];
      if (typeof w !== "number" || Number.isNaN(w) || w < 0) {
        throw new Error(
          `Invalid weight at [${i}][${j}]. Expected non-negative number.`
        );
      }
    }
  }
}

/**
 * Computes shortest paths from a source node to all nodes using Dijkstra.
 *
 * Returns:
 *  - distances[v] = shortest distance from source to v (Infinity if unreachable)
 *  - parents[v]   = previous node on the shortest path (or -1 if none)
 *  - getPathTo(v) = convenience method returning node list source -> v
 *
 * @param {number[][]} adjacencyMatrix - NxN matrix of weights (0 = no edge)
 * @param {number} sourceNode - index of the start node
 * @returns {{ distances: number[], parents: number[], getPathTo: (target:number) => number[] }}
 */
export function dijkstraAll(adjacencyMatrix, sourceNode) {
  validateAdjacencyMatrix(adjacencyMatrix);

  const n = adjacencyMatrix.length;

  if (!Number.isInteger(sourceNode) || sourceNode < 0 || sourceNode >= n) {
    throw new Error(`sourceNode must be an integer in range [0, ${n - 1}]`);
  }

  // distances[v] is current best-known cost to reach v from sourceNode
  const distances = new Array(n).fill(Number.POSITIVE_INFINITY);

  // visited[v] becomes true once we have finalized the shortest distance to v
  const visited = new Array(n).fill(false);

  // parents[v] stores the predecessor node on the shortest path to v
  const parents = new Array(n).fill(-1);

  distances[sourceNode] = 0;

  // We perform up to n selections; we can break early if remaining nodes are unreachable.
  for (let step = 0; step < n; step++) {
    const u = pickClosestUnvisited(distances, visited);

    // If no reachable unvisited node remains, we are done.
    if (u === -1 || distances[u] === Number.POSITIVE_INFINITY) break;

    visited[u] = true;

    // Relax edges from u to its neighbors v
    for (let v = 0; v < n; v++) {
      const weight = adjacencyMatrix[u][v];

      // In this model, weight === 0 means "no edge"
      if (visited[v] || weight === 0) continue;

      const candidate = distances[u] + weight;
      if (candidate < distances[v]) {
        distances[v] = candidate;
        parents[v] = u;
      }
    }
  }

  return {
    distances,
    parents,
    getPathTo: (target) => {
      if (!Number.isInteger(target) || target < 0 || target >= n) {
        throw new Error(`target must be an integer in range [0, ${n - 1}]`);
      }
      if (distances[target] === Number.POSITIVE_INFINITY) return [];
      return reconstructPath(parents, target);
    },
  };
}

/**
 * Convenience wrapper: shortest path from sourceNode to targetNode.
 *
 * Returns:
 *  - totalCost: number (Infinity if unreachable)
 *  - path: number[] (empty if unreachable)
 *  - pathString: string (e.g. "0->7->8"), useful for UI text
 *
 * @param {number[][]} adjacencyMatrix
 * @param {number} sourceNode
 * @param {number} targetNode
 * @returns {{ totalCost: number, path: number[], pathString: string }}
 */
export function dijkstra(adjacencyMatrix, sourceNode, targetNode) {
  const { distances, getPathTo } = dijkstraAll(adjacencyMatrix, sourceNode);

  const path = getPathTo(targetNode);
  const totalCost = distances[targetNode];
  const pathString = path.length ? path.join("->") : "";

  return { totalCost, path, pathString };
}
