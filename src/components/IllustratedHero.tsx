import type { ReactNode } from "react";
import { heading, button } from "./styles.ts";
export function IllustratedHero({
  label,
  title,
  description,
  action,
  caption,
}: {
  label?: string;
  title: ReactNode;
  description: ReactNode;
  action: string;
  caption?: string;
}) {
  return (
    <section className="illustrated-hero grid gap-3 md:grid-cols-2 md:gap-12 items-center pb-5 md:pb-7 border-b border-line">
      <div>
        {label && <p className="editorial-kicker">{label}</p>}
        <h1 className={heading + " hero-title mt-3"}>{title}</h1>
        <p className="mt-4 editorial-copy">{description}</p>
        <div className="mt-5 flex justify-center md:justify-start">
          <a href="#find" className={button}>
            {action} ↓
          </a>
        </div>
      </div>
      <div className="text-center">
        <img
          className="mx-auto w-full max-w-xs md:max-w-md object-contain max-h-44 md:max-h-60"
          src="/assets/hero.svg"
          alt=""
        />
        {caption && <p className="text-xs mt-2 opacity-75">{caption}</p>}
      </div>
    </section>
  );
}
