import { NightBackground } from "@/components/NightBackground";
import { SiteFooter } from "@/components/SiteFooter";

// The night village: background, snow gust layer and footer around a page.
export function Scene({ children }: { children: React.ReactNode }) {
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
