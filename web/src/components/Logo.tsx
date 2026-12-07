import Link from "next/link";
import { ViewTransition } from "react";

export function Logo() {
  return (
    <ViewTransition name="logo">
      <Link
        href="/"
        transitionTypes={["nav-back"]}
        className="inline-flex items-center gap-2 font-serif text-xl font-semibold lg:text-2xl"
      >
        <svg
          viewBox="0 0 24 24"
          aria-hidden="true"
          className="text-gold size-6 fill-current lg:size-7"
        >
          <path d="M12 2l2.9 6.3 6.9.8-5.1 4.7 1.4 6.8L12 17.2 5.9 20.6l1.4-6.8L2.2 9.1l6.9-.8z" />
        </svg>
        Linia na Biegun
      </Link>
    </ViewTransition>
  );
}
