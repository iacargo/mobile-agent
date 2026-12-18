/** Sea port where a container is landed before the road leg (ICMA-42). */
export interface Port {
  id: string;
  name: string;
  country: string;
}

/** Destination warehouse where containers are unloaded. Each agent is assigned to one (ICMA-42). */
export interface UnloadingSite {
  id: string;
  name: string;
  country: string;
}

export const ports: Port[] = [
  { id: "lome", name: "Lomé", country: "Togo" },
  { id: "tema", name: "Tema", country: "Ghana" },
  { id: "abidjan", name: "Abidjan", country: "Côte d'Ivoire" },
  { id: "cotonou", name: "Cotonou", country: "Bénin" },
];

export const unloadingSites: UnloadingSite[] = [
  { id: "ouagadougou", name: "Ouagadougou", country: "Burkina Faso" },
  { id: "bobo", name: "Bobo-Dioulasso", country: "Burkina Faso" },
  { id: "bamako", name: "Bamako", country: "Mali" },
  { id: "niamey", name: "Niamey", country: "Niger" },
];

export const DEFAULT_SITE_ID = "ouagadougou";

const unknownPort: Port = { id: "?", name: "Port inconnu", country: "" };
const unknownSite: UnloadingSite = { id: "?", name: "Site inconnu", country: "" };

export function findPort(id: string | undefined): Port {
  return ports.find((port) => port.id === id) ?? unknownPort;
}

export function findSite(id: string | undefined): UnloadingSite {
  return unloadingSites.find((site) => site.id === id) ?? unknownSite;
}
