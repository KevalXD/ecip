import type { Artifact, BusinessObject } from "@/lib/types";

export interface GraphHubNode {
  kind: "hub";
  id: string;
  x: number;
  y: number;
  businessObject: BusinessObject;
}

export interface GraphSpokeNode {
  kind: "spoke";
  id: string;
  x: number;
  y: number;
  artifact: Artifact;
}

export interface GraphEdge {
  fromId: string;
  toId: string;
}

export interface KnowledgeGraphLayout {
  hubs: GraphHubNode[];
  spokes: GraphSpokeNode[];
  edges: GraphEdge[];
  viewBox: string;
}

const VIEW_SIZE = 1000;
const CENTER = VIEW_SIZE / 2;
const HUB_ORBIT_MIN = 200;
const HUB_ORBIT_MAX = 400;
const SPOKE_OFFSET = 150;
const SINGLE_HUB_SPOKE_RADIUS = 260;
const MAX_ARC_SPREAD_DEG = 110;
const MAX_ARC_STEP_DEG = 16;

function toXY(cx: number, cy: number, radius: number, angleDeg: number) {
  const rad = (angleDeg * Math.PI) / 180;
  return { x: cx + radius * Math.cos(rad), y: cy + radius * Math.sin(rad) };
}

/**
 * Builds a real hub-and-spoke layout: one hub per Business Object, one
 * spoke per linked Artifact (`businessObject.artifacts`, already included
 * by `GET /business-objects`). This visualizes actual data linkage today
 * — not the semantic entity/relationship graph API.md §19 describes,
 * which needs entity extraction that doesn't exist on the backend yet.
 */
export function buildKnowledgeGraphLayout(businessObjects: BusinessObject[]): KnowledgeGraphLayout {
  const hubs: GraphHubNode[] = [];
  const spokes: GraphSpokeNode[] = [];
  const edges: GraphEdge[] = [];

  const n = businessObjects.length;
  if (n === 0) {
    return { hubs, spokes, edges, viewBox: `0 0 ${VIEW_SIZE} ${VIEW_SIZE}` };
  }

  if (n === 1) {
    const bo = businessObjects[0];
    hubs.push({ kind: "hub", id: bo.id, x: CENTER, y: CENTER, businessObject: bo });

    const artifacts = bo.artifacts ?? [];
    const m = artifacts.length;
    artifacts.forEach((artifact, j) => {
      const angle = (360 / Math.max(m, 1)) * j - 90;
      const { x, y } = toXY(CENTER, CENTER, SINGLE_HUB_SPOKE_RADIUS, angle);
      const spokeId = `artifact-${artifact.id}`;
      spokes.push({ kind: "spoke", id: spokeId, x, y, artifact });
      edges.push({ fromId: bo.id, toId: spokeId });
    });

    return { hubs, spokes, edges, viewBox: `0 0 ${VIEW_SIZE} ${VIEW_SIZE}` };
  }

  const hubOrbit = Math.min(HUB_ORBIT_MAX, Math.max(HUB_ORBIT_MIN, n * 22));

  businessObjects.forEach((bo, i) => {
    const hubAngle = (360 / n) * i - 90;
    const { x, y } = toXY(CENTER, CENTER, hubOrbit, hubAngle);
    hubs.push({ kind: "hub", id: bo.id, x, y, businessObject: bo });

    const artifacts = bo.artifacts ?? [];
    const m = artifacts.length;
    if (m === 0) return;

    const arcStep = Math.min(MAX_ARC_STEP_DEG, MAX_ARC_SPREAD_DEG / m);
    const spread = arcStep * (m - 1);
    const startAngle = hubAngle - spread / 2;

    artifacts.forEach((artifact, j) => {
      const angle = startAngle + arcStep * j;
      const { x: sx, y: sy } = toXY(x, y, SPOKE_OFFSET, angle);
      const spokeId = `artifact-${artifact.id}`;
      spokes.push({ kind: "spoke", id: spokeId, x: sx, y: sy, artifact });
      edges.push({ fromId: bo.id, toId: spokeId });
    });
  });

  return { hubs, spokes, edges, viewBox: `0 0 ${VIEW_SIZE} ${VIEW_SIZE}` };
}
