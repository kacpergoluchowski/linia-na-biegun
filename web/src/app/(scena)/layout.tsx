import { NightBackground } from "@/components/NightBackground";
import { SiteFooter } from "@/components/SiteFooter";

// Shared by every screen set in the night village. Being a layout, it stays
// mounted across navigations, so the background video keeps playing.
export default function SceneLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="relative isolate flex min-h-dvh flex-col">
      <NightBackground />
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 opacity-0 [view-transition-name:snow-gust]"
      />
      {children}
      <SiteFooter />
    </div>
  );
}
