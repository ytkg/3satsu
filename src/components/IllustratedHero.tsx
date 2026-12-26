import type { ReactNode } from "react";
import { heading, button } from "./styles.ts";
export function IllustratedHero({
  label,
  title,
  description,
  action,
  caption,
}: {
  label: string;
  title: ReactNode;
  description: ReactNode;
  action: string;
  caption?: string;
}) {
  return (
    <section className="grid gap-8 md:grid-cols-2 items-center pb-8 border-b border-line">
      <div>
        <p className="text-xs font-semibold tracking-widest text-accent">{label}</p>
        <h1 className={heading + " mt-4 leading-relaxed"}>{title}</h1>
        <p className="mt-5 leading-relaxed">{description}</p>
        <a href="#find" className={button + " mt-5"}>
          {action} ↓
        </a>
      </div>
      <div className="text-center">
        <img
          className="mx-auto w-full max-w-md object-contain max-h-72"
          src="/assets/hero.svg"
          alt=""
        />
        {caption && <p className="text-xs mt-2 opacity-75">{caption}</p>}
      </div>
    </section>
  );
}
