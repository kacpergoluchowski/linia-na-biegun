import { Logo } from "@/components/Logo";
import { NightBackground } from "@/components/NightBackground";

// No footer during a call. On phones the video takes the whole screen,
// so the logo only shows on larger screens.
export default function CallLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="relative isolate flex min-h-dvh flex-col">
      <NightBackground animated={false} />
      <header className="hidden px-16 pt-6 lg:block">
        <Logo />
      </header>
      {children}
    </div>
  );
}
