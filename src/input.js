// // export const adjacencyMatrix = [
// //   [0, 4, 0, 0, 0, 0, 0, 8, 0],
// //   [4, 0, 8, 0, 0, 0, 0, 11, 0],
// //   [0, 8, 0, 7, 0, 4, 0, 0, 2],
// //   [0, 0, 7, 0, 9, 14, 0, 0, 0],
// //   [0, 0, 0, 9, 0, 10, 0, 0, 0],
// //   [0, 0, 4, 14, 10, 0, 2, 0, 0],
// //   [0, 0, 0, 0, 0, 2, 0, 1, 6],
// //   [8, 11, 0, 0, 0, 0, 1, 0, 7],
// //   [0, 0, 2, 0, 0, 0, 6, 7, 0],
// // ];

// // // version 2 - removed [1,2]
// // // export const adjacencyMatrix = [
// // //   [0, 4, 0, 0, 0, 0, 0, 8, 0],
// // //   [4, 0, 0, 0, 0, 0, 0, 11, 0],
// // //   [0, 0, 0, 7, 0, 4, 0, 0, 2],
// // //   [0, 0, 7, 0, 9, 14, 0, 0, 0],
// // //   [0, 0, 0, 9, 0, 10, 0, 0, 0],
// // //   [0, 0, 4, 14, 10, 0, 2, 0, 0],
// // //   [0, 0, 0, 0, 0, 2, 0, 1, 6],
// // //   [8, 11, 0, 0, 0, 0, 1, 0, 7],
// // //   [0, 0, 2, 0, 0, 0, 6, 7, 0],
// // // ];



// /**
//  * Demo configuration for a dual-graph system:
//  *  - ROAD graph: used for ISU routing (road constraints, traffic)
//  *  - AIR  graph: used for UAV routing (wind, no-fly, smoke)
//  *
//  * Convention:
//  *  - adjacencyMatrix[u][v] === 0 means "no edge"
//  *  - weights are minutes (for demo), non-negative
//  */

// export const CENTRAL_NODE_ID = 0;

// /**
//  * ROAD graph (ISU) - cost in minutes.
//  * You can interpret these weights as "expected driving time".
//  */
// export const roadAdjacencyMatrix = [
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

// /**
//  * AIR graph (UAV) - cost in minutes.
//  * In a real system, this could reflect wind penalty, no-fly detours,
//  * altitude changes, smoke density, etc.
//  */
// export const airAdjacencyMatrix = [
//   [0, 2, 0, 0, 0, 0, 0, 5, 0],
//   [2, 0, 4, 0, 0, 0, 0, 6, 0],
//   [0, 4, 0, 4, 0, 2, 0, 0, 2],
//   [0, 0, 4, 0, 6, 8, 0, 0, 0],
//   [0, 0, 0, 6, 0, 6, 0, 0, 0],
//   [0, 0, 2, 8, 6, 0, 2, 0, 0],
//   [0, 0, 0, 0, 0, 2, 0, 1, 3],
//   [5, 6, 0, 0, 0, 0, 1, 0, 4],
//   [0, 0, 2, 0, 0, 0, 3, 4, 0],
// ];

// /**
//  * UAV positions in the graph (demo).
//  * nodeId = current UAV location.
//  */
// export const UAVS = [
//   { id: "UAV-1", nodeId: 1 },
//   { id: "UAV-2", nodeId: 6 },
//   { id: "UAV-3", nodeId: 8 },
// ];

// /**
//  * ISU units (demo). We start one unit from the central node.
//  * You can add more units later and pick closest via road graph as well.
//  */
// export const ISU_UNITS = [{ id: "ISU-1", nodeId: CENTRAL_NODE_ID }];


/**
 * Dual-graph monitoring demo:
 *  - ROAD graph: ISU routing (ground)
 *  - AIR  graph: UAV coordination / neighbor confirmation (air / link)
 */

export const CENTRAL_NODE_ID = 0;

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
 * UAV at each node (monitoring).
 * nodeId = zone id where UAV is deployed.
 */
export const UAVS = [
  { id: "UAV-0", nodeId: 0 }, // optional (can keep or remove)
  { id: "UAV-1", nodeId: 1 },
  { id: "UAV-2", nodeId: 2 },
  { id: "UAV-3", nodeId: 3 },
  { id: "UAV-4", nodeId: 4 },
  { id: "UAV-5", nodeId: 5 },
  { id: "UAV-6", nodeId: 6 },
  { id: "UAV-7", nodeId: 7 },
  { id: "UAV-8", nodeId: 8 },
];

export const ISU_UNITS = [{ id: "ISU-1", nodeId: CENTRAL_NODE_ID }];

/** Event types (generic monitoring) */
export const EVENT_TYPES = [
  "smoke",
  "explosion_sound",
  "movement_detected",
  "heat_anomaly",
  "structural_damage",
];

/** Thresholds for validation logic */
export const CONFIRM_IMMEDIATE_THRESHOLD = 0.85; // high confidence => confirmed directly
export const CONFIRM_TWO_STEP_MIN = 0.55;         // medium confidence => needs neighbor
export const BATTERY_MIN_FOR_MISSION = 20;        // health-aware selection
