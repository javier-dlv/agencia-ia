"use client";

import { useSyncExternalStore } from "react";
import type { Booking } from "@/lib/azahar";

// Las reservas de prueba viven solo en el navegador del visitante.
const KEY = "azahar-turnos";
const EMPTY: Booking[] = [];
let raw: string | null = null;
let cache: Booking[] = EMPTY;
const listeners = new Set<() => void>();

function read(): Booking[] {
  let next: string | null = null;
  try {
    next = localStorage.getItem(KEY);
  } catch {
    return cache; // navegación privada estricta: queda en memoria
  }
  if (next !== raw) {
    raw = next;
    try {
      cache = next ? (JSON.parse(next) as Booking[]) : EMPTY;
    } catch {
      cache = EMPTY;
    }
  }
  return cache;
}

function subscribe(fn: () => void) {
  listeners.add(fn);
  window.addEventListener("storage", fn);
  return () => {
    listeners.delete(fn);
    window.removeEventListener("storage", fn);
  };
}

export function saveBookings(list: Booking[]) {
  cache = list;
  try {
    raw = JSON.stringify(list);
    localStorage.setItem(KEY, raw);
  } catch {
    raw = null;
  }
  listeners.forEach((f) => f());
}

export const useBookings = () => useSyncExternalStore(subscribe, read, () => EMPTY);
