export const GATES = [
  { id: "earth", number: "01", name: "Earth", subtitle: "The Foundation", element: "MINERAL · ROOT", tone: 174, color: "#c99b65", description: "Enter the mineral world: ancient strata, crystalline foundations and the geometry of form." },
  { id: "water", number: "02", name: "Water", subtitle: "The Current", element: "FLUID · FLOW", tone: 285, color: "#6bbbd2", description: "Move through a liquid cathedral where reflection, rhythm and flowing forms meet." },
  { id: "fire", number: "03", name: "Fire", subtitle: "The Becoming", element: "SOLAR · TRANSFORM", tone: 396, color: "#e78b55", description: "A chamber of radiant energy, transformation and the geometry of rising light." },
  { id: "air", number: "04", name: "Air", subtitle: "The Breath", element: "VAPOUR · MOTION", tone: 417, color: "#b2c8d8", description: "Explore weightless structures suspended in a quiet field of moving stars." },
  { id: "ether", number: "05", name: "Ether", subtitle: "The Field", element: "SPACE · CONNECTION", tone: 528, color: "#a18bdf", description: "A vast connective field: orbit, resonance and the spaces between forms." },
  { id: "crystal", number: "06", name: "Crystal", subtitle: "The Alignment", element: "LATTICE · CLARITY", tone: 639, color: "#70d5c4", description: "Discover crystalline lattices, precise symmetry and the architecture of light." },
  { id: "one", number: "07", name: "THE ONE", subtitle: "The Culmination", element: "UNITY · SOURCE", tone: 852, color: "#e6c778", description: "The final convergence: all forms, elements and patterns gathered into one luminous whole." },
];

export const FREQUENCIES = GATES.map(({ id, name, tone, color }) => ({ id, name, hz: tone, color }));
