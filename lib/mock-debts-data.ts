import { allClients, Client } from "@/lib/mock-clients-data";
import { daysAgo, daysSince } from "@/lib/format";

/**
 * A debt becomes "en souffrance" once it is this many days past its due date.
 * Mirrors the existing "urgent" threshold of debtSeverity(); to be aligned with
 * the back-office rule when the API is connected.
 */
export const DEBT_OVERDUE_AFTER_DAYS = 15;

export interface Debt {
  id: string;
  reference: string;
  clientId: string;
  commercialId: string;
  amount: number;
  dueDate: string;
}

export const debts: Debt[] = [
  { id: "d1", reference: "VTE-2041", clientId: "1", commercialId: "CID-004821", amount: 120000, dueDate: daysAgo(12) },
  { id: "d2", reference: "VTE-2017", clientId: "1", commercialId: "CID-004821", amount: 65000, dueDate: daysAgo(DEBT_OVERDUE_AFTER_DAYS) },
  { id: "d3", reference: "VTE-2052", clientId: "2", commercialId: "CID-004821", amount: 92500, dueDate: daysAgo(5) },
  { id: "d4", reference: "VTE-1988", clientId: "3", commercialId: "CID-004821", amount: 340000, dueDate: daysAgo(21) },
  { id: "d5", reference: "VTE-2066", clientId: "4", commercialId: "CID-004821", amount: 54000, dueDate: daysAgo(2) },
  { id: "d6", reference: "VTE-2020", clientId: "5", commercialId: "CID-004821", amount: 128000, dueDate: daysAgo(DEBT_OVERDUE_AFTER_DAYS) },
  { id: "d7", reference: "VTE-2003", clientId: "6", commercialId: "CID-004821", amount: 276000, dueDate: daysAgo(17) },
  { id: "d8", reference: "VTE-2071", clientId: "6", commercialId: "CID-004821", amount: 31000, dueDate: daysAgo(1) },
  // Belongs to another sales agent: must never be shown to CID-004821.
  { id: "d9", reference: "VTE-2009", clientId: "9", commercialId: "CID-007310", amount: 88000, dueDate: daysAgo(15) },
];

export function daysLate(debt: Debt, now: Date = new Date()) {
  return Math.max(0, daysSince(debt.dueDate, now));
}

export function isOverdue(debt: Debt, now: Date = new Date()) {
  return daysLate(debt, now) >= DEBT_OVERDUE_AFTER_DAYS;
}

/** Debt that crosses the overdue threshold today (ICMA-19). */
export function becameOverdueToday(debt: Debt, now: Date = new Date()) {
  return daysLate(debt, now) === DEBT_OVERDUE_AFTER_DAYS;
}

export function debtsOf(commercialId: string) {
  return debts.filter((debt) => debt.commercialId === commercialId);
}

export interface ClientDebts {
  client: Client;
  debts: Debt[];
  total: number;
  overdueTotal: number;
  maxDaysLate: number;
}

export function groupDebtsByClient(list: Debt[]): ClientDebts[] {
  const groups = new Map<string, ClientDebts>();
  for (const debt of list) {
    const client = allClients.find((item) => item.id === debt.clientId);
    if (!client) continue;
    const group = groups.get(client.id) ?? { client, debts: [], total: 0, overdueTotal: 0, maxDaysLate: 0 };
    group.debts.push(debt);
    group.total += debt.amount;
    if (isOverdue(debt)) group.overdueTotal += debt.amount;
    group.maxDaysLate = Math.max(group.maxDaysLate, daysLate(debt));
    groups.set(client.id, group);
  }
  return [...groups.values()].sort((a, b) => b.maxDaysLate - a.maxDaysLate);
}
