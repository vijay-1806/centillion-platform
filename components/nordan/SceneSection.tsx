"use client";

import { useRef } from "react";
import Image from "next/image";
import { gsap, useGSAP } from "@/lib/gsap";
import { useReducedMotion } from "@/lib/reducedMotion";

export default function SceneSection({
  id,
  className,
  eyebrow,
  title,
  image,
  imageAlt,
  lines,
  body,
  ctaLabel,
  ctaHref,
  paperEditorial = false,
}: {
  id: string;
  className: "product-scene" | "backbone-scene";
  eyebrow: string;
  title: string;
  image: string;
  imageAlt: string;
  lines?: readonly string[];
  body?: string;
  ctaLabel?: string;
  ctaHref?: string;
  paperEditorial?: boolean;
}) {
  const rootRef = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();

  useGSAP(
    () => {
      if (reduce) return;
      const root = rootRef.current;
      if (!root) return;

      const media = root.querySelector<HTMLElement>(".scene-media-frame img");
      if (media) {
        gsap.fromTo(
          media,
          { scale: 1.04 },
          {
            scale: 1,
            ease: "none",
            scrollTrigger: {
              trigger: root.querySelector(".scene-media-frame"),
              start: "top bottom",
              end: "bottom top",
              scrub: true,
            },
          },
        );
      }

      const slideLeft = root.querySelectorAll(".slide-left");
      if (slideLeft.length) {
        gsap.from(slideLeft, {
          opacity: 0,
          x: -20,
          duration: 0.72,
          stagger: 0.08,
          ease: "power3.out",
          clearProps: "opacity,transform",
          scrollTrigger: {
            trigger: root.querySelector(".scene-editorial"),
            start: "top 84%",
            once: true,
          },
        });
      }

      const fadeItems = root.querySelectorAll(".fade-in");
      if (fadeItems.length) {
        gsap.from(fadeItems, {
          opacity: 0,
          y: 18,
          duration: 0.72,
          stagger: 0.08,
          ease: "power3.out",
          clearProps: "opacity,transform",
          scrollTrigger: {
            trigger: root.querySelector(".scene-editorial"),
            start: "top 84%",
            once: true,
          },
        });
      }
    },
    { scope: rootRef, dependencies: [reduce], revertOnUpdate: true },
  );

  return (
    <section ref={rootRef} className={className} id={id}>
      <div className="scene-media-frame">
        <Image
          fill
          sizes="100vw"
          src={image}
          alt={imageAlt}
          loading="lazy"
          decoding="async"
        />
      </div>

      <div
        className={`scene-editorial${paperEditorial ? " scene-editorial--paper" : ""}`}
      >
        <div className="container scene-grid">
          <div className="slide-left">
            <span className="eyebrow">{eyebrow}</span>
            <h2>{title}</h2>
          </div>

          <div>
            {lines && (
              <div className="scene-lines fade-in">
                {lines.map((line) => (
                  <p key={line}>{line}</p>
                ))}
              </div>
            )}
            {body && <p className="backbone-body fade-in">{body}</p>}
            {ctaLabel && ctaHref && (
              <a className="nordan-link fade-in" href={ctaHref}>
                <span>{ctaLabel}</span>
                <span className="arrow" aria-hidden="true">
                  →
                </span>
              </a>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
