import { sectionHeading } from "../../../components/styles.ts";
import { link } from "../../../components/styles.ts";
import { features } from "../features.ts";
export function Features() {
  return (
    <>
      <section className="mt-10">
        <h2 className={sectionHeading + " mb-4"}>特集</h2>
        <div className="grid gap-4 md:grid-cols-3">
          {features.map((f) => (
            <a className="ui-card block hover:underline" key={f.id} href={"/features/#" + f.id}>
              <img src={f.art} alt="" loading="lazy" className="w-full h-32 object-contain mb-4" />
              <h3 className="text-lg font-semibold">{f.title}</h3>
              <p className="text-sm mt-2 leading-relaxed">{f.text}</p>
            </a>
          ))}
        </div>
        <a className={link + " mt-4 inline-block"} href="/features/">
          特集をまとめて見る →
        </a>
      </section>
    </>
  );
}
