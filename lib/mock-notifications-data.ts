export type NotificationType = "colis" | "paiement" | "groupage" | "systeme";

export interface Notification {
  id: string;
  type: NotificationType;
  title: string;
  description: string;
  time: string;
  read: boolean;
}

export const notifications: Notification[] = [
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
};
