import { createContext, useContext } from "react";
import type { Filing } from "../domain/types";

export interface EvidenceValue { byKey: Map<string, Filing>; filings: Filing[]; open: (id: string) => void }
export const EvidenceContext = createContext<EvidenceValue>({ byKey: new Map(), filings: [], open: () => {} });
export const useEvidence = () => useContext(EvidenceContext);
