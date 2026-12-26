import { sectionHeading } from "../../../components/styles.ts";
import { link } from "../../../components/styles.ts";
import { features } from "../features.ts";
export function Features() {
  return (
    <>
      <section className="mt-10">
        <h2 className={sectionHeading + " mb-4"}>特集</h2>
        <div className="editorial-list grid">
          {features.map((f) => (
            <a
              className="editorial-row feature-row"
              key={f.id}
              href={"/features/#" + f.id}
              aria-label={f.title}
            >
              <img src={f.art} alt="" loading="lazy" className="feature-art" />
              <div>
                <h3 className="item-title">{f.title}</h3>
                <p className="text-sm mt-2 editorial-copy">{f.text}</p>
              </div>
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
