"use client";

import dynamic from "next/dynamic";
import { useTheme } from "@/lib/use-theme";
import { useScene } from "./SceneProvider";

// Browser-only (WebGL, canvas, pointer tracking), so they skip server rendering.
const WaterCanvas = dynamic(() => import("./WaterCanvas"), { ssr: false });
const GardenScene = dynamic(() => import("./GardenScene"), { ssr: false });

export default function Scene() {
  const theme = useTheme();
  const { introRef, energyRef, setWaterReady, bloomKey } = useScene();

  return (
    <div aria-hidden="true" className="scene-fallback fixed inset-0 z-0 overflow-hidden select-none">
      {theme === "light" ? (
        <GardenScene energyRef={energyRef} bloomKey={bloomKey} />
      ) : (
        <WaterCanvas introRef={introRef} energyRef={energyRef} onReadyChange={setWaterReady} />
      )}
    </div>
  );
}
