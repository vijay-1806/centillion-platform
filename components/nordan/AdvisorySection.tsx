"use client";

import { useRef } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { useReducedMotion } from "@/lib/reducedMotion";
import { c } from "@/lib/content";

export default function AdvisorySection() {
  const rootRef = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();

  useGSAP(
    () => {
      if (reduce) return;
      const root = rootRef.current;
      if (!root) return;

      gsap.from(root.querySelectorAll(".fade-in"), {
        opacity: 0,
        y: 18,
        duration: 0.72,
        stagger: 0.07,
        ease: "power3.out",
        clearProps: "opacity,transform",
        scrollTrigger: {
          trigger: root,
          start: "top 84%",
          once: true,
        },
      });
    },
    { scope: rootRef, dependencies: [reduce], revertOnUpdate: true },
  );

  return (
    <section ref={rootRef} className="advisory-section section-pad" id="advisory">
      <div className="container">
        <div className="advisory-top">
          <h2 className="fade-in">{c.advisory.title}</h2>
          <p className="advisory-sub fade-in">{c.advisory.subheadline}</p>
          <p className="advisory-body fade-in">{c.advisory.body}</p>
        </div>

        <div className="qual-grid">
          {c.advisory.qualifications.map((item) => (
            <div className="qual-col fade-in" key={item.label}>
              <h3>{item.label}</h3>
              <p>
                {item.body}
                {"emphasis" in item && item.emphasis ? (
                  <>
                    {" "}
                    <strong>{item.emphasis}</strong>
                  </>
                ) : null}
              </p>
            </div>
          ))}
        </div>

        <div className="advisory-runs-head fade-in">
          <h3>{c.advisory.timingTitle}</h3>
          <p className="advisory-timing-note">{c.advisory.timingNote}</p>
        </div>

        <div className="advisory-rows">
          {c.advisory.steps.map((step) => (
            <article className="advisory-row fade-in" key={step.num}>
              <span className="advisory-row-num">{step.num}</span>
              <h3>{step.title}</h3>
              <p>{step.body}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
