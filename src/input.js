// export const adjacencyMatrix = [
//   [0, 4, 0, 0, 0, 0, 0, 8, 0],
//   [4, 0, 8, 0, 0, 0, 0, 11, 0],
//   [0, 8, 0, 7, 0, 4, 0, 0, 2],
//   [0, 0, 7, 0, 9, 14, 0, 0, 0],
//   [0, 0, 0, 9, 0, 10, 0, 0, 0],
//   [0, 0, 4, 14, 10, 0, 2, 0, 0],
//   [0, 0, 0, 0, 0, 2, 0, 1, 6],
//   [8, 11, 0, 0, 0, 0, 1, 0, 7],
//   [0, 0, 2, 0, 0, 0, 6, 7, 0],
// ];

// // version 2 - removed [1,2]
// // export const adjacencyMatrix = [
// //   [0, 4, 0, 0, 0, 0, 0, 8, 0],
// //   [4, 0, 0, 0, 0, 0, 0, 11, 0],
// //   [0, 0, 0, 7, 0, 4, 0, 0, 2],
// //   [0, 0, 7, 0, 9, 14, 0, 0, 0],
// //   [0, 0, 0, 9, 0, 10, 0, 0, 0],
// //   [0, 0, 4, 14, 10, 0, 2, 0, 0],
// //   [0, 0, 0, 0, 0, 2, 0, 1, 6],
// //   [8, 11, 0, 0, 0, 0, 1, 0, 7],
// //   [0, 0, 2, 0, 0, 0, 6, 7, 0],
// // ];



/**
 * Demo configuration for a dual-graph system:
 *  - ROAD graph: used for ISU routing (road constraints, traffic)
 *  - AIR  graph: used for UAV routing (wind, no-fly, smoke)
 *
 * Convention:
 *  - adjacencyMatrix[u][v] === 0 means "no edge"
 *  - weights are minutes (for demo), non-negative
 */

export const CENTRAL_NODE_ID = 0;

/**
 * ROAD graph (ISU) - cost in minutes.
 * You can interpret these weights as "expected driving time".
 */
export const roadAdjacencyMatrix = [
  [0, 4, 0, 0, 0, 0, 0, 8, 0],
  [4, 0, 8, 0, 0, 0, 0, 11, 0],
  [0, 8, 0, 7, 0, 4, 0, 0, 2],
  [0, 0, 7, 0, 9, 14, 0, 0, 0],
  [0, 0, 0, 9, 0, 10, 0, 0, 0],
  [0, 0, 4, 14, 10, 0, 2, 0, 0],
  [0, 0, 0, 0, 0, 2, 0, 1, 6],
  [8, 11, 0, 0, 0, 0, 1, 0, 7],
  [0, 0, 2, 0, 0, 0, 6, 7, 0],
];

/**
 * AIR graph (UAV) - cost in minutes.
 * In a real system, this could reflect wind penalty, no-fly detours,
 * altitude changes, smoke density, etc.
 */
export const airAdjacencyMatrix = [
  [0, 2, 0, 0, 0, 0, 0, 5, 0],
  [2, 0, 4, 0, 0, 0, 0, 6, 0],
  [0, 4, 0, 4, 0, 2, 0, 0, 2],
  [0, 0, 4, 0, 6, 8, 0, 0, 0],
  [0, 0, 0, 6, 0, 6, 0, 0, 0],
  [0, 0, 2, 8, 6, 0, 2, 0, 0],
  [0, 0, 0, 0, 0, 2, 0, 1, 3],
  [5, 6, 0, 0, 0, 0, 1, 0, 4],
  [0, 0, 2, 0, 0, 0, 3, 4, 0],
];

/**
 * UAV positions in the graph (demo).
 * nodeId = current UAV location.
 */
export const UAVS = [
  { id: "UAV-1", nodeId: 1 },
  { id: "UAV-2", nodeId: 6 },
  { id: "UAV-3", nodeId: 8 },
];

/**
 * ISU units (demo). We start one unit from the central node.
 * You can add more units later and pick closest via road graph as well.
 */
export const ISU_UNITS = [{ id: "ISU-1", nodeId: CENTRAL_NODE_ID }];
