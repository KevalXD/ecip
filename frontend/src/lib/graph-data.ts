/**
 * Mock data for the landing page's Intelligence Graph visualization.
 *
 * Shape intentionally mirrors the eventual backend contract
 * (BusinessObject -> Relationship -> Artifact -> Insight, per
 * Database.md) so <IntelligenceGraph /> can be pointed at a real
 * fetch later without changing its rendering logic — only this
 * module needs to be replaced by a data-fetching hook.
 */

export type GraphNode = {
  id: string;
  label: string;
  sublabel: string;
};

export type GraphLayer = {
  key: "businessObjects" | "relationships" | "artifacts" | "insights";
  title: string;
  description: string;
  nodes: GraphNode[];
};

export type GraphEdge = {
  from: string;
  to: string;
};

export const graphLayers: GraphLayer[] = [
  {
    key: "businessObjects",
    title: "Business Objects",
    description: "The entities work happens around",
    nodes: [
      { id: "bo-1", label: "Enterprise SSO Migration", sublabel: "Project" },
      { id: "bo-2", label: "Acme Renewal", sublabel: "Client" },
    ],
  },
  {
    key: "relationships",
    title: "Relationships",
    description: "How entities and evidence connect",
    nodes: [
      { id: "rel-1", label: "Owned by", sublabel: "Platform Eng." },
      { id: "rel-2", label: "Blocks", sublabel: "Q3 rollout" },
      { id: "rel-3", label: "Approved by", sublabel: "Security" },
    ],
  },
  {
    key: "artifacts",
    title: "Artifacts",
    description: "Original evidence, unmodified",
    nodes: [
      { id: "art-1", label: "Design review thread", sublabel: "Email · Jun 12" },
      { id: "art-2", label: "SEC-4471", sublabel: "Ticket · Jun 14" },
      { id: "art-3", label: "Vendor contract v3", sublabel: "Document · Jun 20" },
    ],
  },
  {
    key: "insights",
    title: "Insights",
    description: "Evidence-backed conclusions",
    nodes: [
      { id: "ins-1", label: "Rollout blocked on approval", sublabel: "92% confidence" },
      { id: "ins-2", label: "Conflicting vendor terms", sublabel: "Needs review" },
    ],
  },
];

export const graphEdges: GraphEdge[] = [
  { from: "bo-1", to: "rel-1" },
  { from: "bo-1", to: "rel-2" },
  { from: "bo-2", to: "rel-3" },
  { from: "rel-1", to: "art-1" },
  { from: "rel-2", to: "art-2" },
  { from: "rel-3", to: "art-3" },
  { from: "art-1", to: "ins-1" },
  { from: "art-2", to: "ins-1" },
  { from: "art-3", to: "ins-2" },
];

/** Edges belonging to a single traced path, highlighted on load to demonstrate evidence traceability. */
export const tracedPath = ["bo-1", "rel-2", "art-2", "ins-1"];
