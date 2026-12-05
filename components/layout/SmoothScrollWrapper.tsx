"use client";

import { useEffect, type ReactNode } from "react";
import Lenis from "lenis";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { setLenisInstance, smoothScrollToTarget } from "@/lib/lenis";
import { useReducedMotion } from "@/lib/reducedMotion";

export default function SmoothScrollWrapper({
  children,
}: {
  children: ReactNode;
}) {
  const reduce = useReducedMotion();

  useEffect(() => {
    const root = document.documentElement;
    if (reduce) {
      root.classList.remove("has-lenis");
      setLenisInstance(null);
      ScrollTrigger.refresh();
      return;
    }

    root.classList.add("has-lenis");

    const lenis = new Lenis({
      lerp: 0.09,
      smoothWheel: true,
      wheelMultiplier: 0.95,
      touchMultiplier: 1.05,
      autoRaf: false,
    });

    setLenisInstance(lenis);
    lenis.on("scroll", ScrollTrigger.update);

    const onTick = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(onTick);
    gsap.ticker.lagSmoothing(0);

    const headerHeight = () =>
      document.querySelector("header")?.getBoundingClientRect().height ?? 72;

    const handleAnchorClick = (e: MouseEvent) => {
      const anchor = (e.target as Element | null)?.closest<HTMLAnchorElement>(
        'a[href^="#"]',
      );
      if (!anchor) return;
      const hash = anchor.getAttribute("href");
      if (!hash || hash === "#") return;

      if (hash === "#top") {
        e.preventDefault();
        history.pushState(null, "", "#top");
        smoothScrollToTarget(0, 0);
        return;
      }

      const target = document.querySelector<HTMLElement>(hash);
      if (target) {
        e.preventDefault();
        history.pushState(null, "", hash);
        smoothScrollToTarget(target, -headerHeight());
      }
    };

    document.addEventListener("click", handleAnchorClick);
    ScrollTrigger.refresh();

    return () => {
      document.removeEventListener("click", handleAnchorClick);
      gsap.ticker.remove(onTick);
      lenis.off("scroll", ScrollTrigger.update);
      lenis.destroy();
      setLenisInstance(null);
      root.classList.remove("has-lenis");
      ScrollTrigger.refresh();
    };
  }, [reduce]);

  return <>{children}</>;
}
