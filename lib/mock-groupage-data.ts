export interface Groupage {
  id: string;
  code: string;
  containerNumber: string;
  daysUntilArrival: number;
}

export const groupages: Groupage[] = [
  { id: "1", code: "GRP20220001", containerNumber: "MSCU 4821760", daysUntilArrival: 3 },
  { id: "2", code: "GRP20220002", containerNumber: "TCLU 9057412", daysUntilArrival: 7 },
  { id: "3", code: "GRP20220003", containerNumber: "CMAU 2214983", daysUntilArrival: 1 },
  { id: "4", code: "GRP20220004", containerNumber: "OOLU 6603271", daysUntilArrival: 12 },
  { id: "5", code: "GRP20220005", containerNumber: "MAEU 3390548", daysUntilArrival: 5 },
  { id: "6", code: "GRP20220006", containerNumber: "HLXU 7749102", daysUntilArrival: 9 },
  { id: "7", code: "GRP20220007", containerNumber: "COSU 1128365", daysUntilArrival: 2 },
  { id: "8", code: "GRP20220008", containerNumber: "EGHU 5567234", daysUntilArrival: 15 },
  { id: "9", code: "GRP20220009", containerNumber: "PONU 8814709", daysUntilArrival: 4 },
];
