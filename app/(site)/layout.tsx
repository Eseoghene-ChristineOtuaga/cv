import Scene from "@/components/scene/Scene";
import { SceneProvider } from "@/components/scene/SceneProvider";

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <SceneProvider>
      <a
        href="#main"
        className="sr-only z-50 rounded-full bg-page px-4 py-2 text-sm text-fg focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
      >
        Skip to content
      </a>
      <Scene />
      {children}
    </SceneProvider>
  );
}
