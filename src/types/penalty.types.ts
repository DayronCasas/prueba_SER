// Contrato de castigos (GET /api/auth/penalty) y su estado en la app.

export interface PenaltyState {
  level: number;
  levelLabel: string;
  reason: string | null;
  blockEndDate: string | null;
  blockActive: boolean;
  accessAllowed: boolean;
  accumulatedWarnings: number;
}

export interface PenaltyApiResponse {
  penaltyLevel: number;
  levelLabel: string;
  accumulatedWarnings: number;
  temporaryBlockEndDate: string | null;
  permanentlySuspended: boolean;
  lastPenaltyReason: string | null;
  blockActive: boolean;
  accessAllowed: boolean;
}

export type PenaltyBlockKind = "temporary" | "permanent";

export type AccountBlockKind = PenaltyBlockKind | "inactive-account" | "access-revoked";

export interface AccountBlockInfo {
  kind: AccountBlockKind;
  title: string;
  message: string;
  reason: string | null;
  endDate: string | null;
}

export interface PenaltyAuthErrorInfo extends AccountBlockInfo {
  kind: PenaltyBlockKind;
}
