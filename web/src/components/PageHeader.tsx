import Link from "next/link";
import { Logo } from "@/components/Logo";

type HeaderAction = {
  href: string;
  label: string;
  icon: React.ReactNode;
  // Where the action sits on mobile; on desktop it is always on the right.
  side: "left" | "right";
};

const sideClasses = { left: "left-4", right: "right-4" };

export function PageHeader({ action }: { action?: HeaderAction }) {
  return (
    <header className="relative flex items-center justify-center px-6 pt-6 lg:justify-between lg:px-16">
      <Logo />
      {action && (
        <Link
          href={action.href}
          transitionTypes={["nav-back"]}
          className={`absolute flex min-h-11 min-w-11 items-center justify-center gap-2 rounded-full text-cream/80 hover:text-cream lg:static lg:min-w-0 ${sideClasses[action.side]}`}
        >
          {action.icon}
          <span className="sr-only lg:not-sr-only">{action.label}</span>
        </Link>
      )}
    </header>
  );
}
