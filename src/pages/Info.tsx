import ProcessSection from "../components/ProcessSection";
import FAQAccordion from "../components/FAQAccordion";

const toolGroups = [
  { label: "Languages", items: ["JavaScript / TypeScript", "Python"] },
  { label: "Backend", items: ["Node.js", "Express", "FastAPI"] },
  { label: "Databases", items: ["MongoDB", "MySQL"] },
  { label: "Auth & Systems", items: ["JWT", "RBAC", "bcrypt"] },
  { label: "ML", items: ["XGBoost"] },
  { label: "Frontend", items: ["React (Vite)", "Vue"] },
  { label: "Tooling", items: ["GitHub Actions", "Git"] },
];

export default function Info() {
  return (
    <div className="px-5 sm:px-10 pt-28 sm:pt-40 pb-20 max-w-3xl mx-auto">
      <p className="font-mono text-xs text-signal uppercase tracking-wider mb-6">
        Info
      </p>

      <div className="flex flex-col gap-5 text-base sm:text-lg text-paper leading-relaxed mb-16">
        <p>
          I&apos;m a B.Tech Computer Science student at Nirma University who&apos;s
          more interested in the parts of a system nobody sees until they break —
          a permission layer that quietly denies the wrong request, an inference
          pipeline that scores something in real time instead of on a schedule, a
          bot that reviews a pull request before a human gets to it.
        </p>
        <p>
          Most of what I build starts as an attempt to prove I actually
          understand a system well enough to build it correctly — not just make
          it look finished. That&apos;s meant spending more time on the layers
          underneath the UI: schema design, access control, real-time inference,
          and the glue code that holds a workflow together end to end.
        </p>
        <p>
          I&apos;m currently focused on two or three projects I can explain in
          real depth, rather than a long list of half-finished ones.
        </p>
      </div>

      <section aria-labelledby="tools-heading">
        <h2
          id="tools-heading"
          className="font-mono text-xs text-paper-dim uppercase tracking-wider mb-6"
        >
          Tools
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-x-8 gap-y-8">
          {toolGroups.map((g) => (
            <div key={g.label}>
              <p className="font-mono text-[10px] text-signal uppercase tracking-wider mb-2">
                {g.label}
              </p>
              <ul className="flex flex-col gap-1">
                {g.items.map((item) => (
                  <li key={item} className="text-paper text-sm">
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      <div className="mt-20 pt-16 border-t border-line">
        <ProcessSection />
      </div>

      <div className="mt-20 pt-16 border-t border-line">
        <FAQAccordion />
      </div>
    </div>
  );
}
