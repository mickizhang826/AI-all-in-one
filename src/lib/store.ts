"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Document, OutputTemplate, Session, Source } from "./types";

interface AppState {
  currentSession: Session | null;
  documents: Document[];
  setCurrentSession: (session: Session | null) => void;
  updateSessionSources: (sources: Source[]) => void;
  updateSessionPrompt: (prompt: string) => void;
  updateSessionTemplate: (template: OutputTemplate) => void;
  updateSessionInstructions: (instructions: string) => void;
  addDocument: (document: Document) => void;
  updateDocument: (id: string, updates: Partial<Document>) => void;
  getDocument: (id: string) => Document | undefined;
  getRecentDocuments: (limit?: number) => Document[];
}

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      currentSession: null,
      documents: [],

      setCurrentSession: (session) => set({ currentSession: session }),

      updateSessionSources: (sources) =>
        set((state) => ({
          currentSession: state.currentSession
            ? { ...state.currentSession, sources }
            : null,
        })),

      updateSessionPrompt: (prompt) =>
        set((state) => ({
          currentSession: state.currentSession
            ? { ...state.currentSession, prompt }
            : null,
        })),

      updateSessionTemplate: (template) =>
        set((state) => ({
          currentSession: state.currentSession
            ? { ...state.currentSession, template }
            : null,
        })),

      updateSessionInstructions: (instructions) =>
        set((state) => ({
          currentSession: state.currentSession
            ? { ...state.currentSession, additionalInstructions: instructions }
            : null,
        })),

      addDocument: (document) =>
        set((state) => ({
          documents: [document, ...state.documents].slice(0, 50),
        })),

      updateDocument: (id, updates) =>
        set((state) => ({
          documents: state.documents.map((doc) =>
            doc.id === id ? { ...doc, ...updates, updatedAt: new Date().toISOString() } : doc
          ),
        })),

      getDocument: (id) => get().documents.find((doc) => doc.id === id),

      getRecentDocuments: (limit = 6) => get().documents.slice(0, limit),
    }),
    { name: "synthe-storage", skipHydration: true }
  )
);
