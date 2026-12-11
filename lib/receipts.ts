"use client";

import { useMemo, useSyncExternalStore } from "react";
import { receiptCandidates } from "@/lib/aurora-data";
import { isPaymentMethod, type PaymentMethod, type Receipts } from "@/lib/clinic";

const keyPrefix = "aurora:receipt:v1:";
const changeEvent = "aurora:receipts-change";
const eligible = new Set(receiptCandidates.map((row) => row.id));

function getSnapshot() {
  const receipts: Receipts = {};
  try {
    for (const id of eligible) {
      const value = localStorage.getItem(keyPrefix + id);
      if (value && isPaymentMethod(value)) receipts[id] = value;
    }
  } catch {
    return "{}";
  }
  return JSON.stringify(receipts);
}

function subscribe(notify: () => void) {
  window.addEventListener("storage", notify);
  window.addEventListener(changeEvent, notify);
  return () => {
    window.removeEventListener("storage", notify);
    window.removeEventListener(changeEvent, notify);
  };
}

export function useReceipts() {
  const snapshot = useSyncExternalStore(subscribe, getSnapshot, () => "{}");
  return useMemo(() => JSON.parse(snapshot) as Receipts, [snapshot]);
}

export function recordReceipt(id: string, method: PaymentMethod) {
  if (!eligible.has(id) || !isPaymentMethod(method)) return "invalid";
  try {
    const key = keyPrefix + id;
    const previous = localStorage.getItem(key);
    if (previous && isPaymentMethod(previous)) return "duplicate";
    localStorage.setItem(key, method);
    window.dispatchEvent(new Event(changeEvent));
    return "saved";
  } catch {
    return "storage-error";
  }
}
