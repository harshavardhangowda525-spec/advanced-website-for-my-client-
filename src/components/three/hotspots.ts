/** Plain data (no three.js import) so sections can use it without pulling WebGL into the first load. */
export type ToothLayer = "enamel" | "dentin" | "pulp" | "canals";

export type Hotspot = {
  id: ToothLayer;
  n: string;
  label: string;
  at: [number, number, number];
  cam: [number, number, number, number, number, number];
};

export const hotspots: Hotspot[] = [
  { id: "enamel", n: "1", label: "Enamel", at: [0.7, 1.55, 0.6], cam: [2.6, 3.2, 4.2, 0, 1.2, 0] },
  { id: "dentin", n: "2", label: "Dentin", at: [1.05, 0.9, 0.3], cam: [4.6, 1.6, 2.2, 0, 0.8, 0] },
  { id: "pulp", n: "3", label: "Pulp", at: [0, 0.8, 0.5], cam: [0.4, 1.4, 4.4, 0, 0.7, 0] },
  { id: "canals", n: "4", label: "Root canals", at: [-0.6, -1.1, 0.35], cam: [-3.2, -0.6, 3.6, 0, -0.8, 0] },
];
