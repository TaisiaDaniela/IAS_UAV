/**
 * vis-network configuration.
 * Exported as a plain object to keep main.js clean.
 */

const container = document.getElementById("network");

const options = {
  edges: {
    arrows: "to",
    font: { align: "top" },
  },
  physics: { enabled: true },
};

export default { container, options };
