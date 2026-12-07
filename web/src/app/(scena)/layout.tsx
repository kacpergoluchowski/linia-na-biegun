import { Scene } from "@/components/Scene";

// Being a layout, the scene stays mounted across navigations,
// so the background video keeps playing.
export default function SceneLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <Scene>{children}</Scene>;
}
