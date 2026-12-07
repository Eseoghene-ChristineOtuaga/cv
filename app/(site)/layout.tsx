import Scene from "@/components/scene/Scene";
import { SceneProvider } from "@/components/scene/SceneProvider";

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <SceneProvider>
      <Scene />
      {children}
    </SceneProvider>
  );
}
