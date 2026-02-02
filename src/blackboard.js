/**
 * Blackboard store:
 *  - holds incident state
 *  - owns both graphs (air/road)
 *  - selects closest UAV (air graph)
 *  - computes UAV + ISU routes (Dijkstra)
 *
 * This is deliberately framework-agnostic.
 */

import { dijkstra } from "./dijkstra.js";

/**
 * @typedef {{id: string, nodeId: number}} Unit
 * @typedef {{nodeId: number, severity: number, confidence: number, ts: number}} Incident
 */

/**
 * Creates a simple in-memory blackboard store.
 *
 * @param {object} params
 * @param {number[][]} params.airAdj - adjacency matrix for air routing
 * @param {number[][]} params.roadAdj - adjacency matrix for road routing
 * @param {Unit[]} params.uavs - UAV list
 * @param {Unit[]} params.isuUnits - ISU unit list
 * @param {number} params.centralNodeId - central station (Node 0)
 */
export function createBlackboard({ airAdj, roadAdj, uavs, isuUnits, centralNodeId }) {
  const state = {
    graphs: { airAdj, roadAdj },
    assets: { uavs, isuUnits, centralNodeId },

    /** @type {Incident|null} */
    incident: null,

    routes: {
      selectedUav: null,
      uav: null, // { totalCost, path, pathString }
      isu: null, // { totalCost, path, pathString }
    },
  };

  /**
   * Publishes a new incident to the blackboard and triggers recomputation.
   *
   * @param {{nodeId: number, severity: number, confidence: number}} payload
   */
  function publishIncident({ nodeId, severity, confidence }) {
    state.incident = {
      nodeId,
      severity,
      confidence,
      ts: Date.now(),
    };

    recompute();
  }

  /**
   * Updates an edge weight for a given graph type and triggers recomputation.
   * In this demo the graph is undirected, so we update both [a][b] and [b][a].
   *
   * @param {"air"|"road"} graphType
   * @param {number} a
   * @param {number} b
   * @param {number} newCost
   */
  function updateEdgeWeight(graphType, a, b, newCost) {
    const adj = graphType === "air" ? state.graphs.airAdj : state.graphs.roadAdj;

    // Basic safety: ignore invalid indices
    if (!adj[a] || typeof adj[a][b] !== "number") return;
    if (!adj[b] || typeof adj[b][a] !== "number") return;

    adj[a][b] = newCost;
    adj[b][a] = newCost;

    if (state.incident) recompute();
  }

  /**
   * Selects the closest UAV to the incident using AIR graph shortest path cost.
   *
   * @param {number} incidentNodeId
   * @returns {{uav: Unit, route: {totalCost:number, path:number[], pathString:string}} | null}
   */
  function selectClosestUav(incidentNodeId) {
    let best = null;

    for (const uav of state.assets.uavs) {
      const route = dijkstra(state.graphs.airAdj, uav.nodeId, incidentNodeId);

      // If unreachable, skip
      if (!Number.isFinite(route.totalCost)) continue;

      if (!best || route.totalCost < best.route.totalCost) {
        best = { uav, route };
      }
    }

    return best;
  }

  /**
   * Recomputes:
   *  - closest UAV (AIR)
   *  - UAV route (AIR)
   *  - ISU route (ROAD)
   */
  function recompute() {
    if (!state.incident) return;

    const { nodeId: incidentNodeId } = state.incident;

    // UAV selection + route on air graph
    const bestUav = selectClosestUav(incidentNodeId);
    state.routes.selectedUav = bestUav ? bestUav.uav : null;
    state.routes.uav = bestUav ? bestUav.route : null;

    // ISU route on road graph (from central station in demo)
    const isuStart = state.assets.centralNodeId;
    state.routes.isu = dijkstra(state.graphs.roadAdj, isuStart, incidentNodeId);
  }

  return {
    state,
    publishIncident,
    updateEdgeWeight,
    recompute,
  };
}
