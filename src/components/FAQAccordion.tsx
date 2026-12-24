import { useState } from "react";

const faqs = [
  {
    q: "What are you looking for?",
    a: "Internships and collaborations where I can work on something real, not just a resume line — ideally somewhere I'm actually building or maintaining a system, not just fixing tickets.",
  },
  {
    q: "What do you actually build?",
    a: "Full-stack systems with real logic underneath — permission layers, ML inference, review automation — rather than another CRUD app with a nice UI on top.",
  },
  {
    q: "How do you work?",
    a: "One confirmed piece at a time. I'd rather have two or three projects I can explain in real depth than a long list of things I half-finished.",
  },
  {
    q: "Are you open to freelance or team projects?",
    a: "Yes — reach out via GitHub or the contact section below and tell me what you're building.",
  },
];

export default function FAQAccordion() {
  const [open, setOpen] = useState<number>(0);

  return (
    <div className="py-4">
      <p className="font-mono text-xs text-signal uppercase tracking-wider mb-6">
        Before you reach out
      </p>
      <div className="border-t border-line">
        {faqs.map((item, i) => {
          const isOpen = open === i;
          return (
            <div key={item.q} className="border-b border-line">
              <button
                type="button"
                onClick={() => setOpen(isOpen ? -1 : i)}
                className="w-full flex items-center justify-between gap-4 py-5 text-left group cursor-pointer"
                aria-expanded={isOpen}
              >
                <span
                  className={`font-display text-lg sm:text-xl transition-colors ${
                    isOpen ? "text-signal" : "text-paper group-hover:text-signal"
                  }`}
                >
                  {item.q}
                </span>
                <span
                  aria-hidden="true"
                  className={`text-paper-dim text-xl leading-none shrink-0 transition-transform duration-200 ${
                    isOpen ? "rotate-45 text-signal" : ""
                  }`}
                >
                  +
                </span>
              </button>
              <div className="accordion-panel" data-open={isOpen}>
                <div>
                  <p className="text-paper-dim leading-relaxed pb-5 max-w-xl text-sm sm:text-base">
                    {item.a}
                  </p>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
