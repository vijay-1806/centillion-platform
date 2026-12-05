"use client";

import { useRef } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { useReducedMotion } from "@/lib/reducedMotion";
import { c } from "@/lib/content";

export default function OfferingsSection() {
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
        stagger: 0.08,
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
    <section
      ref={rootRef}
      className="platform-intro section-pad"
      id="offerings"
    >
      <div className="container">
        <div className="platform-head">
          <h2 className="fade-in">{c.offeringsTitle}</h2>
          <p className="platform-lead fade-in">{c.offeringsLead}</p>
        </div>

        <div className="offerings-grid">
          {c.offerings.map((item) => (
            <article className="offering-cell fade-in" key={item.num}>
              <span className="offering-num">{item.num}</span>
              <h3>{item.title}</h3>
              <p>{item.body}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
