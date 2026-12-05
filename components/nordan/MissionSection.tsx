"use client";

import { useRef } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { useReducedMotion } from "@/lib/reducedMotion";
import { c } from "@/lib/content";

export default function MissionSection() {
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
    <section ref={rootRef} className="mission section-pad" id="mission">
      <div className="container">
        <h2 className="fade-in">{c.missionTitle}</h2>
        <p className="mission-body fade-in">{c.missionBody}</p>
        <a className="nordan-link fade-in" href="#offerings">
          <span>{c.missionCta}</span>
          <span className="arrow" aria-hidden="true">
            →
          </span>
        </a>
      </div>
    </section>
  );
}
