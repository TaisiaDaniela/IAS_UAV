// import "./style.css";
// import { Network } from "vis-network/standalone";
// import Handsontable from "handsontable";
// import "handsontable/styles/handsontable.css";
// import "handsontable/styles/ht-theme-main.css";

// import dijkstra, { paths, pathsToShow } from "./dijkstra.js";
// import { adjacencyMatrix } from "./input.js";
// import mapParams from "./graph-map.js";

// /**
//  * Builds an array of nodes for the network.
//  */
// function buildNodes() {
//   return adjacencyMatrix.map((_, index) => ({
//     id: index,
//     label: `Node ${index}`,
//   }));
// }

// /**
//  * Builds an array of edges (default: black, non-duplicate).
//  */
// function buildEdges() {
//   const edges = [];
//   const edgeSet = new Set(); // Prevents duplicate edges

//   for (let i = 0; i < adjacencyMatrix.length; i++) {
//     for (let j = i + 1; j < adjacencyMatrix[i].length; j++) {
//       if (adjacencyMatrix[i][j] > 0) {
//         let edgeKey = `${Math.min(i, j)}-${Math.max(i, j)}`; // Normalize direction

//         if (!edgeSet.has(edgeKey)) {
//           edges.push({
//             from: i,
//             to: j,
//             label: `${adjacencyMatrix[i][j]} mins`,
//             arrows: "",
//             color: "black", // Default edge color
//             width: 2, // Default thickness
//           });
//           edgeSet.add(edgeKey);
//         }
//       }
//     }
//   }

//   return edges;
// }

// /**
//  * Highlights the selected shortest path by modifying the edges.
//  * @param {number} selected - The selected node index.
//  * @param {Array} edges - The existing edges array.
//  */
// function highlightPath(selected, edges) {
//   const decoupledPaths = paths[selected - 1][0]
//     .split("->")
//     .splice(1)
//     .map((el) => Number(el));

//   if (decoupledPaths.length > 0) {
//     let previousNode = 0; // Start from node 0
//     for (let i = 0; i < decoupledPaths.length; i++) {
//       let nextNode = decoupledPaths[i];

//       // Find existing edge and update it
//       let edgeIndex = edges.findIndex(
//         (edge) =>
//           (edge.from === previousNode && edge.to === nextNode) ||
//           (edge.from === nextNode && edge.to === previousNode)
//       );

//       if (edgeIndex !== -1) {
//         // Edge exists, modify color and width
//         edges[edgeIndex].color = "red";
//         edges[edgeIndex].width = 4;
//       } else {
//         // Edge does not exist, add a new one
//         edges.push({
//           from: previousNode,
//           to: nextNode,
//           label: `${adjacencyMatrix[previousNode][nextNode]} mins`,
//           arrows: "",
//           color: "red",
//           width: 4,
//         });
//       }

//       previousNode = nextNode;
//     }
//   }
// }

// /**
//  * Updates the network visualization when a new selection is made.
//  * @param {number} selected - The selected node index.
//  */
// function updateNetwork(selected) {
//   const { container, options } = mapParams;

//   const nodes = buildNodes();
//   const edges = buildEdges();
//   highlightPath(selected, edges);

//   new Network(container, { nodes, edges }, options);
// }

// const matrixRef = document.getElementById("matrix");

// new Handsontable(matrixRef, {
//   data: adjacencyMatrix,
//   readOnly: true,
//   licenseKey: "non-commercial-and-evaluation",
// });

// // Meeting point node (0)
// dijkstra(adjacencyMatrix, 0);

// // document.getElementById("removeBtn").addEventListener("click", function () {
// //   const nodeA = parseInt(document.getElementById("input1").value);
// //   const nodeB = parseInt(document.getElementById("input2").value);

// //   adjacencyMatrix[nodeA][nodeB] = adjacencyMatrix[nodeB][nodeA] = 0;
// //   dijkstra(adjacencyMatrix, 0);
// //   onChangeCallback();
// // });

// const information = document.getElementById("information");

// // Event listener for radio button changes
// document.querySelectorAll('input[name="drone"]').forEach((radio) => {
//   radio.addEventListener("change", () => onChangeCallback());
// });

// function onChangeCallback() {
//   const selected = document.querySelector('input[name="drone"]:checked').value;
//   updateNetwork(selected);

//   const { to, totalCost, path } = pathsToShow[selected - 1];
//   information.innerHTML = `To get from <strong>Node 0</strong> to <strong>Node ${to}</strong>, the minimum cost is ${totalCost} mins.\n
//   This is the most time-efficient route\n ${path}`;
// }


// import "./style.css";
// import { Network } from "vis-network/standalone";
// import { DataSet } from "vis-data";
// import Handsontable from "handsontable";
// import "handsontable/styles/handsontable.css";
// import "handsontable/styles/ht-theme-main.css";

// import mapParams from "./graph-map.js";
// import { createBlackboard } from "./blackboard.js";
// import {
//   airAdjacencyMatrix,
//   roadAdjacencyMatrix,
//   UAVS,
//   ISU_UNITS,
//   CENTRAL_NODE_ID,
// } from "./input.js";

// /**
//  * --- State (UI) ---
//  * activeGraphType controls what graph is rendered & what matrix is shown.
//  * For the demo we default to ROAD because it's intuitive for ISU first.
//  */
// let activeGraphType = "road";

// /**
//  * Blackboard store (domain logic)
//  */
// const bb = createBlackboard({
//   airAdj: airAdjacencyMatrix,
//   roadAdj: roadAdjacencyMatrix,
//   uavs: UAVS,
//   isuUnits: ISU_UNITS,
//   centralNodeId: CENTRAL_NODE_ID,
// });

// /**
//  * Returns the currently active adjacency matrix for rendering.
//  *
//  * @returns {number[][]}
//  */
// function getActiveAdjacencyMatrix() {
//   return activeGraphType === "road" ? roadAdjacencyMatrix : airAdjacencyMatrix;
// }

// /**
//  * Builds the nodes list for vis-network.
//  * Keeps node styling centralized (easy to customize later).
//  *
//  * @param {number[][]} adj
//  */
// function buildNodes(adj) {
//   return adj.map((_, id) => {
//     const isCentral = id === CENTRAL_NODE_ID;
//     const isIncident = bb.state.incident?.nodeId === id;
//     const isSelectedUav = bb.state.routes.selectedUav?.nodeId === id;

//     // Minimal styling for clarity (no fancy colors to avoid clutter)
//     const labelParts = [`Node ${id}`];
//     if (isCentral) labelParts.push("(Central)");
//     if (isIncident) labelParts.push("(Incident)");
//     if (isSelectedUav) labelParts.push("(UAV)");

//     // Node styling (vis-network supports this structure)
//     // Priority (most important last): incident > selected UAV > central
//     let nodeStyle = {
//       borderWidth: 2, font: { color: "#111827", size: 14 },
//   };
//     if (isCentral) {
//       nodeStyle = { ...nodeStyle, color: { background: "#1e3a8a", border: "#1e3a8a" }, font: { ...nodeStyle.font, color: "#ffffff" } };
//     }
//     if (isSelectedUav) {
//       nodeStyle = { ...nodeStyle, color: { background: "#16a34a", border: "#16a34a" }, font: { ...nodeStyle.font, color: "#ffffff" } };
//     }
//     if (isIncident) {
//       nodeStyle = { ...nodeStyle, color: { background: "#f59e0b", border: "#f59e0b" }, font: { ...nodeStyle.font, color: "#111827" } };
//     }


//     return { id, label: labelParts.join(" "), ...nodeStyle};
//   });
// }

// /**
//  * Builds the edges list for vis-network from an adjacency matrix.
//  * Assumes undirected graph and avoids duplicates (i<j).
//  *
//  * @param {number[][]} adj
//  */
// function buildEdges(adj) {
//   const edges = [];

//   for (let i = 0; i < adj.length; i++) {
//     for (let j = i + 1; j < adj[i].length; j++) {
//       const w = adj[i][j];
//       if (w > 0) {
//         edges.push({
//           from: i,
//           to: j,
//           label: `${w} mins`,
//           arrows: "",
//           color: "black",
//           width: 2,
//         });
//       }
//     }
//   }

//   return edges;
// }

// /**
//  * Highlights a path (list of node ids) by mutating edges styles in-place.
//  *
//  * @param {number[]} path
//  * @param {Array<{from:number,to:number,color:string,width:number,label:string,arrows:string}>} edges
//  */
// function highlightPath(path, edges) {
//   if (!Array.isArray(path) || path.length < 2) return;

//   for (let i = 0; i < path.length - 1; i++) {
//     const a = path[i];
//     const b = path[i + 1];

//     const edge = edges.find(
//       (e) => (e.from === a && e.to === b) || (e.from === b && e.to === a)
//     );

//     if (edge) {
//       edge.color = "red";
//       edge.width = 4;
//     }
//   }
// }

// /**
//  * Renders the network graph based on activeGraphType.
//  * - ROAD graph shows ISU route
//  * - AIR graph shows UAV route
//  */
// function renderNetwork() {
//   try {
//     const { container, options } = mapParams;

//     if (!container) {
//       console.error("[renderNetwork] #network container not found");
//       return;
//     }

//   const adj = getActiveAdjacencyMatrix();
//   const nodesArray  = buildNodes(adj);
//   const edgesArray  = buildEdges(adj);

//   const routeToShow =
//     activeGraphType === "road" ? bb.state.routes.isu : bb.state.routes.uav;

//     //Highlight BEFORE turning arrays into DataSet
//     if (routeToShow?.path) {
//       highlightPath(routeToShow.path, edgesArray);
//     }

//     //DataSet after highlight - stable updates + correct styling
//     const nodes = new DataSet(nodesArray);
//     const edges = new DataSet(edgesArray);

//     new Network(container, { nodes, edges }, options);
//   } catch (err) {
//     console.error("[renderNetwork] crashed:", err);
//   }
// }


// /**
//  * Renders the information panel (ETA + incident meta).
//  */
// function renderInfo() {
//   const infoEl = document.getElementById("information");
//   const inc = bb.state.incident;

//   if (!inc) {
//     infoEl.textContent = "Select an incident node, set severity/confidence, then publish.";
//     return;
//   }

//   const uav = bb.state.routes.uav;
//   const isu = bb.state.routes.isu;
//   const selectedUav = bb.state.routes.selectedUav;

//   const confidencePct = Math.round(inc.confidence * 100);

//   const uavLine = selectedUav
//     ? `Selected UAV: ${selectedUav.id} (Node ${selectedUav.nodeId}) | ETA UAV: ${
//         Number.isFinite(uav?.totalCost) ? `${uav.totalCost} mins` : "N/A"
//       }`
//     : "Selected UAV: N/A | ETA UAV: N/A";

//   const isuLine = `ETA ISU: ${
//     Number.isFinite(isu?.totalCost) ? `${isu.totalCost} mins` : "N/A"
//   }`;

//   infoEl.textContent =
//     `Incident at Node ${inc.nodeId} | severity=${inc.severity} | confidence=${confidencePct}%\n` +
//     `${uavLine}\n` +
//     `${isuLine}`;
// }

// /**
//  * Handsontable (matrix view)
//  */
// const matrixRef = document.getElementById("matrix");
// const hot = new Handsontable(matrixRef, {
//   data: getActiveAdjacencyMatrix(),
//   readOnly: true,
//   height: 240,
//   licenseKey: "non-commercial-and-evaluation",
// });

// /**
//  * Updates the matrix data to match the active graph.
//  */
// function renderMatrix() {
//   hot.loadData(getActiveAdjacencyMatrix());
// }

// /**
//  * Reads the incident node from radio selection.
//  * @returns {number|null}
//  */
// function getSelectedIncidentNodeId() {
//   const selected = document.querySelector('input[name="incidentNode"]:checked');
//   if (!selected) return null;
//   return Number(selected.value);
// }

// /**
//  * UI event handlers
//  */
// function bindUiEvents() {
//   // Graph type toggle
//   const graphTypeSelect = document.getElementById("graphType");
//   graphTypeSelect.addEventListener("change", (e) => {
//     activeGraphType = e.target.value; // "road" | "air"
//     renderMatrix();
//     renderNetwork();
//     renderInfo();
//   });

//   // Publish incident
//   const publishBtn = document.getElementById("publishIncidentBtn");
//   publishBtn.addEventListener("click", () => {
//     const nodeId = getSelectedIncidentNodeId();
//     if (nodeId === null) return;

//     const severity = Number(document.getElementById("severity").value);
//     const confidence = Number(document.getElementById("confidence").value);

//     bb.publishIncident({ nodeId, severity, confidence });

//     renderNetwork();
//     renderInfo();
//   });

//   // Demo: update road costs (traffic / blocked roads)
//   document.getElementById("roadCongestionBtn").addEventListener("click", () => {
//     const a = 0;
//     const b = 7;
//     const current = roadAdjacencyMatrix[a][b];
//     if (current === 0) return;

//     bb.updateEdgeWeight("road", a, b, current + 5);

//     renderMatrix();
//     renderNetwork();
//     renderInfo();
//   });

//   // Demo: update air costs (wind / no-fly / smoke)
//   document.getElementById("airRestrictionBtn").addEventListener("click", () => {
//     const a = 0;
//     const b = 7;
//     const current = airAdjacencyMatrix[a][b];
//     if (current === 0) return;

//     bb.updateEdgeWeight("air", a, b, current + 5);

//     renderMatrix();
//     renderNetwork();
//     renderInfo();
//   });
// }

// /**
//  * Initial render
//  */
// bindUiEvents();
// renderMatrix();
// renderNetwork();
// renderInfo();








import "./style.css";
import { Network } from "vis-network/standalone";
import { DataSet } from "vis-data";
import Handsontable from "handsontable";
import "handsontable/styles/handsontable.css";
import "handsontable/styles/ht-theme-main.css";

import mapParams from "./graph-map.js";
import { createBlackboard } from "./blackboard.js";
import {
  airAdjacencyMatrix,
  roadAdjacencyMatrix,
  UAVS,
  ISU_UNITS,
  CENTRAL_NODE_ID,
  EVENT_TYPES,
} from "./input.js";

let activeGraphType = "road";

const bb = createBlackboard({
  airAdj: airAdjacencyMatrix,
  roadAdj: roadAdjacencyMatrix,
  uavs: UAVS,
  isuUnits: ISU_UNITS,
  centralNodeId: CENTRAL_NODE_ID,
});

function getActiveAdjacencyMatrix() {
  return activeGraphType === "road" ? roadAdjacencyMatrix : airAdjacencyMatrix;
}

/**
 * Risk -> node background shading (white -> light red).
 * We avoid “fancy gradients”; use simple alpha.
 */
function riskToColor(risk0to100) {
  const a = Math.max(0, Math.min(0.55, risk0to100 / 180)); // 0..~0.55
  return `rgba(239, 68, 68, ${a})`;
}

function buildNodes(adj) {
  return adj.map((_, id) => {
    const isCentral = id === CENTRAL_NODE_ID;

    const alertNodeId = bb.state.activeAlert?.nodeId;
    const isAlertNode = alertNodeId === id;

    const confirmingUavNodeId = bb.state.routes.confirmUav?.nodeId;
    const isConfirmingUav = confirmingUavNodeId === id;

    const risk = bb.state.risk?.[id] ?? 0;

    const labelParts = [`Node ${id}`];
    if (isCentral) labelParts.push("(Central)");
    if (isAlertNode) labelParts.push("(Alert)");
    if (isConfirmingUav) labelParts.push("(Confirm)");

    // base style
    let nodeStyle = {
      borderWidth: 2,
      color: {
        background: riskToColor(risk),
        border: "#94a3b8",
      },
      font: { color: "#0f172a", size: 13, face: "Inter" },
    };

    // stronger overrides
    if (isCentral) {
      nodeStyle = {
        ...nodeStyle,
        color: { background: "#1e3a8a", border: "#1e3a8a" },
        font: { ...nodeStyle.font, color: "#ffffff", size: 13 },
      };
    }
    if (isConfirmingUav) {
      nodeStyle = {
        ...nodeStyle,
        color: { background: "#16a34a", border: "#16a34a" },
        font: { ...nodeStyle.font, color: "#ffffff", size: 13 },
      };
    }
    if (isAlertNode) {
      nodeStyle = {
        ...nodeStyle,
        color: { background: "#f59e0b", border: "#f59e0b" },
        font: { ...nodeStyle.font, color: "#111827", size: 13 },
      };
    }

    return { id, label: labelParts.join(" "), ...nodeStyle };
  });
}

function buildEdges(adj) {
  const edges = [];
  for (let i = 0; i < adj.length; i++) {
    for (let j = i + 1; j < adj[i].length; j++) {
      const w = adj[i][j];
      if (w > 0) {
        edges.push({
          from: i,
          to: j,
          label: `${w} mins`,
          arrows: "",
          color: "black",
          width: 2,
        });
      }
    }
  }
  return edges;
}

function highlightPath(path, edges, color = "red", width = 4) {
  if (!Array.isArray(path) || path.length < 2) return;
  for (let i = 0; i < path.length - 1; i++) {
    const a = path[i];
    const b = path[i + 1];
    const edge = edges.find(
      (e) => (e.from === a && e.to === b) || (e.from === b && e.to === a)
    );
    if (edge) {
      edge.color = color;
      edge.width = width;
    }
  }
}

function renderNetwork() {
  try {
    const { container, options } = mapParams;
    if (!container) return;

    const adj = getActiveAdjacencyMatrix();
    const nodesArray = buildNodes(adj);
    const edgesArray = buildEdges(adj);

    // What path do we show?
    // - road view: ISU path to confirmed alert
    // - air view: confirmation path (neighbor UAV -> alert node), if exists
    const routeToShow =
      activeGraphType === "road" ? bb.state.routes.isu : bb.state.routes.confirmPath;

    if (routeToShow?.path) {
      highlightPath(routeToShow.path, edgesArray, "red", 4);
    }

    const nodes = new DataSet(nodesArray);
    const edges = new DataSet(edgesArray);

    new Network(container, { nodes, edges }, options);
  } catch (err) {
    console.error("[renderNetwork] crashed:", err);
  }
}

function renderInfo() {
  const infoEl = document.getElementById("information");

  if (!bb.state.activeAlert) {
    infoEl.textContent =
      "No confirmed alert yet.\nPublish an observation from a selected node.";
    return;
  }

  const a = bb.state.activeAlert;
  const isu = bb.state.routes.isu;
  const confirmer = bb.state.routes.confirmUav;

  const ts = new Date(a.ts).toLocaleTimeString();
  const confPct = Math.round(a.confidence * 100);

  const confirmerLine = a.confirmerUavId
    ? `Confirmed by: ${a.confirmerUavId}${confirmer ? ` (Node ${confirmer.nodeId})` : ""}`
    : `Confirmed by: ${a.reporterUavId} (local)`;

  const etaIsu = Number.isFinite(isu?.totalCost) ? `${isu.totalCost} mins` : "N/A";
  const pathIsu = isu?.pathString ? `ISU path: ${isu.pathString}` : "";

  infoEl.textContent =
    `ALERT @ Node ${a.nodeId} (${a.type}) | severity=${a.severity} | confidence=${confPct}% | ${ts}\n` +
    `${confirmerLine}\n` +
    `ETA ISU: ${etaIsu}\n` +
    `${pathIsu}`;
}

function renderTimeline() {
  const root = document.getElementById("timeline");
  const events = bb.state.events.slice(0, 10);

  root.innerHTML = events
    .map((e) => {
      const time = new Date(e.ts).toLocaleTimeString();
      const badgeClass = e.status;
      const confPct = Math.round(e.confidence * 100);
      const who = e.confirmerUavId ? `${e.reporterUavId} + ${e.confirmerUavId}` : e.reporterUavId;

      return `
        <div class="timeline-item">
          <div class="row1">
            <div>${time} • Node ${e.nodeId} • ${e.type}</div>
            <span class="badge ${badgeClass}">${e.status.toUpperCase()}</span>
          </div>
          <div>sev=${e.severity}, conf=${confPct}% • by ${who}</div>
          <div style="color:#64748b;font-weight:700;">${e.reason || ""}</div>
        </div>
      `;
    })
    .join("");
}

function renderCoverageGaps() {
  const el = document.getElementById("coverageGaps");
  const gaps = bb.state.coverageGaps || [];
  if (!gaps.length) {
    el.textContent = "Coverage: OK (all UAVs healthy).";
    return;
  }
  el.textContent = `Coverage gaps (offline/low battery): ${gaps.join(", ")}`;
}

/**
 * Handsontable
 */
const matrixRef = document.getElementById("matrix");
const hot = new Handsontable(matrixRef, {
  data: getActiveAdjacencyMatrix(),
  readOnly: true,
  height: 240,
  licenseKey: "non-commercial-and-evaluation",
});

function renderMatrix() {
  hot.loadData(getActiveAdjacencyMatrix());
}

function getSelectedNodeId() {
  const selected = document.querySelector('input[name="incidentNode"]:checked');
  if (!selected) return null;
  return Number(selected.value);
}

function bindUiEvents() {
  // fill event types
  const eventTypeSelect = document.getElementById("eventType");
  eventTypeSelect.innerHTML = EVENT_TYPES.map((t) => `<option value="${t}">${t}</option>`).join("");

  // Graph toggle
  document.getElementById("graphType").addEventListener("change", (e) => {
    activeGraphType = e.target.value;
    renderMatrix();
    renderNetwork();
    renderInfo();
    renderTimeline();
    renderCoverageGaps();
  });

  // Publish observation (from local UAV at selected node)
  document.getElementById("publishIncidentBtn").addEventListener("click", () => {
    const nodeId = getSelectedNodeId();
    if (nodeId === null) return;

    const severity = Number(document.getElementById("severity").value);
    const confidence = Number(document.getElementById("confidence").value);
    const type = document.getElementById("eventType").value;

    bb.publishObservation({ nodeId, type, severity, confidence });

    renderNetwork();
    renderInfo();
    renderTimeline();
    renderCoverageGaps();
  });

  // Dynamic cost updates
  document.getElementById("roadCongestionBtn").addEventListener("click", () => {
    const a = 0;
    const b = 7;
    const cur = roadAdjacencyMatrix[a][b];
    if (cur === 0) return;
    bb.updateEdgeWeight("road", a, b, cur + 5);
    renderMatrix();
    renderNetwork();
    renderInfo();
  });

  document.getElementById("airRestrictionBtn").addEventListener("click", () => {
    const a = 0;
    const b = 7;
    const cur = airAdjacencyMatrix[a][b];
    if (cur === 0) return;
    bb.updateEdgeWeight("air", a, b, cur + 5);
    renderMatrix();
    renderNetwork();
    renderInfo();
  });

  // Health controls
  document.getElementById("applyBatteryBtn").addEventListener("click", () => {
    const node = Number(document.getElementById("uavNode").value);
    const uav = bb.getUavAtNode(node);
    if (!uav) return;

    const battery = Number(document.getElementById("battery").value);
    bb.setUavHealth(uav.id, { battery });

    renderNetwork();
    renderInfo();
    renderTimeline();
    renderCoverageGaps();
  });

  document.getElementById("toggleOnlineBtn").addEventListener("click", () => {
    const node = Number(document.getElementById("uavNode").value);
    const uav = bb.getUavAtNode(node);
    if (!uav) return;

    const st = bb.getUavStatus(uav.id);
    const next = !(st?.online ?? true);
    bb.setUavHealth(uav.id, { online: next });

    renderNetwork();
    renderInfo();
    renderTimeline();
    renderCoverageGaps();
  });
}

/**
 * Initial render
 */
bindUiEvents();
renderMatrix();
renderNetwork();
renderInfo();
renderTimeline();
renderCoverageGaps();
