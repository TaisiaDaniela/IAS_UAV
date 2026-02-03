// /**
//  * Blackboard store:
//  *  - holds incident state
//  *  - owns both graphs (air/road)
//  *  - selects closest UAV (air graph)
//  *  - computes UAV + ISU routes (Dijkstra)
//  *
//  * This is deliberately framework-agnostic.
//  */

// import { dijkstra } from "./dijkstra.js";

// /**
//  * @typedef {{id: string, nodeId: number}} Unit
//  * @typedef {{nodeId: number, severity: number, confidence: number, ts: number}} Incident
//  */

// /**
//  * Creates a simple in-memory blackboard store.
//  *
//  * @param {object} params
//  * @param {number[][]} params.airAdj - adjacency matrix for air routing
//  * @param {number[][]} params.roadAdj - adjacency matrix for road routing
//  * @param {Unit[]} params.uavs - UAV list
//  * @param {Unit[]} params.isuUnits - ISU unit list
//  * @param {number} params.centralNodeId - central station (Node 0)
//  */
// export function createBlackboard({ airAdj, roadAdj, uavs, isuUnits, centralNodeId }) {
//   const state = {
//     graphs: { airAdj, roadAdj },
//     assets: { uavs, isuUnits, centralNodeId },

//     /** @type {Incident|null} */
//     incident: null,

//     routes: {
//       selectedUav: null,
//       uav: null, // { totalCost, path, pathString }
//       isu: null, // { totalCost, path, pathString }
//     },
//   };

//   /**
//    * Publishes a new incident to the blackboard and triggers recomputation.
//    *
//    * @param {{nodeId: number, severity: number, confidence: number}} payload
//    */
//   function publishIncident({ nodeId, severity, confidence }) {
//     state.incident = {
//       nodeId,
//       severity,
//       confidence,
//       ts: Date.now(),
//     };

//     recompute();
//   }

//   /**
//    * Updates an edge weight for a given graph type and triggers recomputation.
//    * In this demo the graph is undirected, so we update both [a][b] and [b][a].
//    *
//    * @param {"air"|"road"} graphType
//    * @param {number} a
//    * @param {number} b
//    * @param {number} newCost
//    */
//   function updateEdgeWeight(graphType, a, b, newCost) {
//     const adj = graphType === "air" ? state.graphs.airAdj : state.graphs.roadAdj;

//     // Basic safety: ignore invalid indices
//     if (!adj[a] || typeof adj[a][b] !== "number") return;
//     if (!adj[b] || typeof adj[b][a] !== "number") return;

//     adj[a][b] = newCost;
//     adj[b][a] = newCost;

//     if (state.incident) recompute();
//   }

//   /**
//    * Selects the closest UAV to the incident using AIR graph shortest path cost.
//    *
//    * @param {number} incidentNodeId
//    * @returns {{uav: Unit, route: {totalCost:number, path:number[], pathString:string}} | null}
//    */
//   function selectClosestUav(incidentNodeId) {
//     let best = null;

//     for (const uav of state.assets.uavs) {
//       const route = dijkstra(state.graphs.airAdj, uav.nodeId, incidentNodeId);

//       // If unreachable, skip
//       if (!Number.isFinite(route.totalCost)) continue;

//       if (!best || route.totalCost < best.route.totalCost) {
//         best = { uav, route };
//       }
//     }

//     return best;
//   }

//   /**
//    * Recomputes:
//    *  - closest UAV (AIR)
//    *  - UAV route (AIR)
//    *  - ISU route (ROAD)
//    */
//   function recompute() {
//     if (!state.incident) return;

//     const { nodeId: incidentNodeId } = state.incident;

//     // UAV selection + route on air graph
//     const bestUav = selectClosestUav(incidentNodeId);
//     state.routes.selectedUav = bestUav ? bestUav.uav : null;
//     state.routes.uav = bestUav ? bestUav.route : null;

//     // ISU route on road graph (from central station in demo)
//     const isuStart = state.assets.centralNodeId;
//     state.routes.isu = dijkstra(state.graphs.roadAdj, isuStart, incidentNodeId);
//   }

//   return {
//     state,
//     publishIncident,
//     updateEdgeWeight,
//     recompute,
//   };
// }



/**
 * Blackboard store (monitoring-oriented):
 *  - UAVs act as distributed sensors (one per node)
 *  - event publication (observation) -> validation -> confirmed alert
 *  - two-step confirmation via neighbor UAV (air graph adjacency)
 *  - health-aware assignment (battery/online)
 *  - risk score per node (heatmap)
 *  - ISU route (road graph) only for confirmed alerts
 */

import { dijkstra } from "./dijkstra.js";
import {
  CONFIRM_IMMEDIATE_THRESHOLD,
  CONFIRM_TWO_STEP_MIN,
  BATTERY_MIN_FOR_MISSION,
} from "./input.js";

/**
 * @typedef {{id: string, nodeId: number}} Unit
 * @typedef {"pending"|"confirmed"|"ignored"} AlertStatus
 * @typedef {{
 *   id: string,
 *   ts: number,
 *   type: string,
 *   nodeId: number,
 *   severity: number,
 *   confidence: number,
 *   reporterUavId: string,
 *   status: AlertStatus,
 *   confirmerUavId?: string,
 *   reason?: string
 * }} Alert
 *
 * @typedef {{online: boolean, battery: number, lastSeen: number}} UavStatus
 */

function clamp(x, a, b) {
  return Math.max(a, Math.min(b, x));
}

function makeId(prefix = "EV") {
  return `${prefix}-${Math.random().toString(16).slice(2)}-${Date.now()}`;
}

/**
 * Pick a neighbor node (direct edge) that has a valid UAV for confirmation.
 * We use AIR adjacency as "neighbor graph".
 */
function pickConfirmingNeighbor({ airAdj, uavsByNode, uavStatusById, incidentNodeId }) {
  const neighbors = [];
  const row = airAdj[incidentNodeId] || [];

  for (let n = 0; n < row.length; n++) {
    const w = row[n];
    if (w <= 0) continue; // not a neighbor

    const uav = uavsByNode.get(n);
    if (!uav) continue;

    const st = uavStatusById.get(uav.id);
    if (!st) continue;

    const ok = st.online && st.battery >= BATTERY_MIN_FOR_MISSION;
    if (!ok) continue;

    neighbors.push({ nodeId: n, cost: w, uav });
  }

  // Choose the "closest neighbor" (lowest air edge cost)
  neighbors.sort((a, b) => a.cost - b.cost);
  return neighbors.length ? neighbors[0].uav : null;
}

/**
 * Blackboard factory
 */
export function createBlackboard({ airAdj, roadAdj, uavs, isuUnits, centralNodeId }) {
  const uavsByNode = new Map(uavs.map((u) => [u.nodeId, u]));

  /** @type {Map<string, UavStatus>} */
  const uavStatusById = new Map();
  for (const u of uavs) {
    uavStatusById.set(u.id, { online: true, battery: 100, lastSeen: Date.now() });
  }

  // Risk score per node (0..100)
  const risk = new Array(roadAdj.length).fill(0);

  const state = {
    graphs: { airAdj, roadAdj },
    assets: { uavs, isuUnits, centralNodeId },

    // monitoring data
    /** @type {Alert[]} */
    events: [],

    /** @type {Alert|null} */
    activeAlert: null, // last confirmed alert

    // computed routes
    routes: {
      isu: null,         // route from central -> alert node (road)
      confirmUav: null,  // UAV chosen for confirmation (neighbor)
      confirmPath: null, // route (air) from confirmer -> alert node (optional)
    },

    // views/derived
    risk, // array
    coverageGaps: [], // list of nodeIds without healthy UAV
  };

  function recomputeCoverageGaps() {
    const gaps = [];
    for (const u of state.assets.uavs) {
      // We only care about nodes 1..N-1 typically, but we include all for clarity.
      const st = uavStatusById.get(u.id);
      const healthy = st && st.online && st.battery >= BATTERY_MIN_FOR_MISSION;
      if (!healthy) gaps.push(u.nodeId);
    }
    state.coverageGaps = gaps;
  }

  function recomputeRisk() {
    // simple: base risk = sum of confirmed alerts per node (weighted)
    state.risk.fill(0);
    for (const ev of state.events) {
      if (ev.status !== "confirmed") continue;
      const add = clamp(ev.severity * (ev.confidence * 20), 0, 100); // severity 1..5 -> up to 100
      state.risk[ev.nodeId] = clamp(state.risk[ev.nodeId] + add, 0, 100);
    }
  }

  function recomputeISURoute() {
    if (!state.activeAlert) {
      state.routes.isu = null;
      return;
    }
    const start = state.assets.centralNodeId;
    state.routes.isu = dijkstra(state.graphs.roadAdj, start, state.activeAlert.nodeId);
  }

  function recomputeAll() {
    recomputeCoverageGaps();
    recomputeRisk();
    recomputeISURoute();
  }

  /**
   * Change UAV health (for demo UI)
   */
  function setUavHealth(uavId, patch) {
    const st = uavStatusById.get(uavId);
    if (!st) return;
    if (typeof patch.online === "boolean") st.online = patch.online;
    if (typeof patch.battery === "number") st.battery = clamp(patch.battery, 0, 100);
    st.lastSeen = Date.now();
    recomputeAll();
  }

  /**
   * Main entry: publish an observation from the UAV stationed at nodeId.
   * This replaces "publishIncident" from your old version.
   *
   * @param {{nodeId:number, type:string, severity:number, confidence:number}} payload
   */
  function publishObservation({ nodeId, type, severity, confidence }) {
    const reporter = uavsByNode.get(nodeId);
    const ts = Date.now();

    // If there is no UAV deployed there -> ignore (shouldn't happen if you have UAV per node)
    if (!reporter) {
      const ev = {
        id: makeId("EV"),
        ts,
        type,
        nodeId,
        severity,
        confidence,
        reporterUavId: "N/A",
        status: "ignored",
        reason: "no_uav_at_node",
      };
      state.events.unshift(ev);
      state.events = state.events.slice(0, 50);
      recomputeAll();
      return;
    }

    // Update reporter lastSeen
    const st = uavStatusById.get(reporter.id);
    if (st) st.lastSeen = ts;

    /** @type {Alert} */
    const ev = {
      id: makeId("EV"),
      ts,
      type,
      nodeId,
      severity: clamp(severity, 1, 5),
      confidence: clamp(confidence, 0, 1),
      reporterUavId: reporter.id,
      status: "pending",
    };

    // Rule 1: High confidence => confirmed immediately
    if (ev.confidence >= CONFIRM_IMMEDIATE_THRESHOLD) {
      ev.status = "confirmed";
      ev.reason = "high_confidence";
      state.activeAlert = ev;
      state.routes.confirmUav = reporter; // local UAV "handled"
      state.routes.confirmPath = null;
    } else if (ev.confidence >= CONFIRM_TWO_STEP_MIN) {
      // Rule 2: Medium confidence => require neighbor confirmation
      const confirmer = pickConfirmingNeighbor({
        airAdj: state.graphs.airAdj,
        uavsByNode,
        uavStatusById,
        incidentNodeId: nodeId,
      });

      if (!confirmer) {
        // no healthy neighbor => stays pending, shows coverage gap effect
        ev.status = "pending";
        ev.reason = "needs_confirmation_but_no_healthy_neighbor";
        state.routes.confirmUav = null;
        state.routes.confirmPath = null;
      } else {
        // auto-confirm in demo (simulate neighbor check)
        ev.confirmerUavId = confirmer.id;

        // optional: show air path for confirmation (confirmer -> incident node)
        const confirmPath = dijkstra(state.graphs.airAdj, confirmer.nodeId, nodeId);
        state.routes.confirmUav = confirmer;
        state.routes.confirmPath = confirmPath;

        // Demo confirmation: we "confirm" if neighbor exists and is healthy
        ev.status = "confirmed";
        ev.reason = "two_step_confirmed";
        state.activeAlert = ev;
      }
    } else {
      // Rule 3: Low confidence => ignored (noise)
      ev.status = "ignored";
      ev.reason = "low_confidence";
      state.routes.confirmUav = null;
      state.routes.confirmPath = null;
    }

    // push into timeline
    state.events.unshift(ev);
    state.events = state.events.slice(0, 50);

    recomputeAll();
  }

  /**
   * Keep your existing updateEdgeWeight (works for congestion / restrictions)
   */
  function updateEdgeWeight(graphType, a, b, newCost) {
    const adj = graphType === "air" ? state.graphs.airAdj : state.graphs.roadAdj;
    if (!adj[a] || typeof adj[a][b] !== "number") return;
    if (!adj[b] || typeof adj[b][a] !== "number") return;

    adj[a][b] = newCost;
    adj[b][a] = newCost;

    // recompute only if we have an active confirmed alert
    recomputeAll();
  }

  return {
    state,
    publishObservation,
    updateEdgeWeight,
    setUavHealth,

    // helpful getters for UI
    getUavStatus: (uavId) => uavStatusById.get(uavId),
    getUavAtNode: (nodeId) => uavsByNode.get(nodeId) || null,
  };
}
