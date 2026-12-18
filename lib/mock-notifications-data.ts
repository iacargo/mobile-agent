export type NotificationType =
  | "colis"
  | "paiement"
  | "groupage"
  | "systeme"
  | "vente"
  | "panier"
  | "port"
  | "dechargement";

export interface Notification {
  id: string;
  type: NotificationType;
  title: string;
  description: string;
  time: string;
  read: boolean;
  /** Screen opened when the notification is tapped. */
  href?: "/suivi-conteneurs" | "/groupage" | "/mes-ventes" | "/mes-creances" | "/dechargement";
}

export const notifications: Notification[] = [
  {
    id: "port-1",
    type: "port",
    title: "Nouvelle arrivée au port",
    description: "GRP20220010 est arrivé au port de Lomé aujourd'hui. Consultez le suivi de conteneurs.",
    time: "Aujourd'hui, 07:00",
    read: false,
    href: "/suivi-conteneurs",
  },
  {
    id: "vente-1",
    type: "vente",
    title: "Vente validée par la caisse",
    description: "Boutique Diallo · 125 000 F a été enregistrée à votre nom.",
    time: "Il y a 25 min",
    read: false,
    href: "/mes-ventes",
  },
  {
    id: "1",
    type: "colis",
    title: "Colis livré",
    description: "#COL-4798 a été livré à Moussa Traoré.",
    time: "Il y a 10 min",
    read: false,
  },
  {
    id: "2",
    type: "paiement",
    title: "Paiement reçu",
    description: "Boutique Diallo a réglé 125 000 F.",
    time: "Il y a 1 h",
    read: false,
  },
  {
    id: "3",
    type: "groupage",
    title: "Conteneur à l'arrêt",
    description: "GRP20220002 est bloqué à l'étape Ville 1.",
    time: "Il y a 3 h",
    read: false,
  },
  {
    id: "4",
    type: "colis",
    title: "Colis en retard",
    description: "#COL-4756 accuse un retard de 2 jours.",
    time: "Hier, 18:40",
    read: true,
  },
  {
    id: "5",
    type: "systeme",
    title: "Mise à jour disponible",
    description: "Une nouvelle version de l'application est disponible.",
    time: "Hier, 09:00",
    read: true,
  },
  {
    id: "groupages-hebdo",
    type: "groupage",
    title: "Nouveaux groupages publiés",
    description: "2 groupages chargés la semaine dernière sont maintenant visibles.",
    time: "Lundi, 08:00",
    read: true,
    href: "/groupage",
  },
  {
    id: "6",
    type: "paiement",
    title: "Créance à relancer",
    description: "Fatoumata Sow a 21 jours de retard sur 340 000 F.",
    time: "Il y a 2 jours",
    read: true,
  },
];

export const notificationTypeIcons: Record<NotificationType, string> = {
  colis: "package-variant-closed",
  paiement: "cash-multiple",
  groupage: "truck-cargo-container",
  systeme: "cog-outline",
  vente: "cash-check",
  panier: "basket-outline",
  port: "ferry",
  dechargement: "dolly",
};
