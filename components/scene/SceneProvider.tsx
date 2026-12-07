"use client";

import { createContext, useCallback, useContext, useMemo, useRef, useState, type RefObject } from "react";
import { usePathname } from "next/navigation";
import { createIntroState, type WaterIntroState } from "./intro";

type SceneContextValue = {
  /** Water intro values, animated by the home hero and read by the canvas each frame. */
  introRef: RefObject<WaterIntroState>;
  /** 0–1 ripple (water) or −1–1 breeze (garden) energy that sways the navigation. */
  energyRef: RefObject<number>;
  /** Whether the next visit to the home page should play the intro. */
  homeIntroDueRef: RefObject<boolean>;
  waterReady: boolean;
  setWaterReady: (ready: boolean) => void;
  bloomKey: number;
  replayBloom: () => void;
};

const SceneContext = createContext<SceneContextValue | null>(null);

export function SceneProvider({ children }: { children: React.ReactNode }) {
  const landedOnHome = usePathname() === "/";
  const introRef = useRef(createIntroState(landedOnHome ? 22 : 90));
  const energyRef = useRef(0);
  const homeIntroDueRef = useRef(landedOnHome);
  const [waterReady, setWaterReady] = useState(false);
  const [bloomKey, setBloomKey] = useState(0);
  const replayBloom = useCallback(() => setBloomKey((key) => key + 1), []);

  const value = useMemo(
    () => ({ introRef, energyRef, homeIntroDueRef, waterReady, setWaterReady, bloomKey, replayBloom }),
    [waterReady, bloomKey, replayBloom],
  );

  return <SceneContext value={value}>{children}</SceneContext>;
}

export function useScene() {
  const scene = useContext(SceneContext);
  if (!scene) throw new Error("useScene must be used inside <SceneProvider>");
  return scene;
}
