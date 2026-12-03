import React, { Suspense, lazy, useLayoutEffect, useRef } from 'react';
import { ArrowDown, ArrowUpRight, Layers } from 'lucide-react';
import { layers as stackLayers, siteData } from '../data/siteData';
import { gsap } from '../scrollMotion';
import { CentillionWrapped } from './CentillionWrapped';
import { DeepScroll, type DeepScrollLayer } from './DeepScroll';
import { RollText } from './RollText';
import { ScrambleText } from './ScrambleText';
import './hero.css';

const HeroScene3D = lazy(() => import('./HeroScene3D'));

interface HeroSectionProps {
  selectOffering: (id: string) => void;
}

const DIVE_LAYERS: DeepScrollLayer[] = [
  {
    id: 'data',
    label: 'Data',
    content: (
      <div className="ds-grid items-center">
        <div className="ds-col-7">
          <span className="ds-sticker mb-4">LAYER 01 // DATA FOUNDATION</span>
          <h2 className="ds-type-h2 mb-3">
            Unify fragmented <em className="kw-paren">(sources)</em> at ingest.
          </h2>
          <p className="ds-type-lead max-w-xl m-0">
            SAP S/4HANA CDC streams, clinical EDC logs, and ISO-20022 core banking feeds reconciled
            into immutable Delta &amp; Foundry datasets.
          </p>
        </div>
        <div className="ds-col-5 flex flex-wrap gap-2.5 sm:justify-end">
          <span className="ds-sticker">SAP_SLT_CDC</span>
          <span className="ds-sticker ds-sticker--inverted">EDC_TRIAL_LOGS</span>
          <span className="ds-sticker">ISO20022_STREAM</span>
          <span className="ds-sticker">DELTA_LAKEHOUSE</span>
        </div>
      </div>
    ),
  },
  {
    id: 'cloud',
    label: 'Cloud',
    content: (
      <div className="ds-grid items-center">
        <div className="ds-col-7">
          <span className="ds-sticker mb-4">LAYER 02 // CLOUD &amp; GOVERNANCE</span>
          <h2 className="ds-type-h2 mb-3">
            Federated <em className="kw-paren">(mesh)</em> with zero-trust policy.
          </h2>
          <p className="ds-type-lead max-w-xl m-0">
            Multi-cloud Kubernetes orchestration, Unity Catalog permissions, Terraform IaC, and
            automated FinOps guardrails across AWS, Azure, and GCP.
          </p>
        </div>
        <div className="ds-col-5 flex flex-wrap gap-2.5 sm:justify-end">
          <span className="ds-sticker ds-sticker--inverted">UNITY_CATALOG</span>
          <span className="ds-sticker">MULTI_CLOUD_K8S</span>
          <span className="ds-sticker">ZERO_TRUST_RBAC</span>
          <span className="ds-sticker">TERRAFORM_CI_CD</span>
        </div>
      </div>
    ),
  },
  {
    id: 'ai',
    label: 'AI',
    content: (
      <div className="ds-grid items-center">
        <div className="ds-col-7">
          <span className="ds-sticker mb-4">LAYER 03 // ONTOLOGY &amp; AIP</span>
          <h2 className="ds-type-h2 mb-3">
            Permissioned <em className="kw-paren">(actions)</em> in production.
          </h2>
          <p className="ds-type-lead max-w-xl m-0">
            Bind governed RAG, knowledge graphs, and custom ML models directly to operator workflows
            with auditable human-in-the-loop approvals.
          </p>
        </div>
        <div className="ds-col-5 flex flex-wrap gap-2.5 sm:justify-end">
          <span className="ds-sticker">PALANTIR_AIP</span>
          <span className="ds-sticker ds-sticker--inverted">ONTOLOGY_SDK</span>
          <span className="ds-sticker">GOVERNED_RAG</span>
          <span className="ds-sticker">AUDITED_ACTIONS</span>
        </div>
      </div>
    ),
  },
];

export const HeroSection: React.FC<HeroSectionProps> = ({ selectOffering }) => {
  const { profile, contact } = siteData;
  const heroRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const hero = heroRef.current;
    const stage = stageRef.current;
    if (!hero) return;

    const media = gsap.matchMedia();
    media.add('(prefers-reduced-motion: no-preference)', () => {
      const floaters = Array.from(hero.querySelectorAll<HTMLElement>('[data-hero-parallax]'));
      const movers = floaters.map((el) => {
        const depth = Number(el.dataset.heroParallax ?? '1');
        return {
          el,
          depth,
          qx: gsap.quickTo(el, 'x', { duration: 0.55, ease: 'power3.out' }),
          qy: gsap.quickTo(el, 'y', { duration: 0.55, ease: 'power3.out' }),
        };
      });

      const onPointerMove = (e: MouseEvent) => {
        const nx = e.clientX / window.innerWidth - 0.5;
        const ny = e.clientY / window.innerHeight - 0.5;
        for (const item of movers) {
          item.qx(nx * 24 * item.depth);
          item.qy(ny * 18 * item.depth);
        }
      };

      const scrollTweens = movers.map(({ el, depth }) =>
        gsap.to(el, {
          yPercent: -28 * depth,
          ease: 'none',
          scrollTrigger: {
            trigger: hero,
            start: 'top top',
            end: 'center top',
            scrub: true,
          },
        }),
      );

      if (stage) {
        scrollTweens.push(
          gsap.to(stage, {
            scale: 1.08,
            ease: 'none',
            scrollTrigger: {
              trigger: hero,
              start: 'top top',
              end: 'center top',
              scrub: true,
            },
          }),
        );
      }

      window.addEventListener('mousemove', onPointerMove, { passive: true });
      return () => {
        window.removeEventListener('mousemove', onPointerMove);
        scrollTweens.forEach((t) => {
          t.scrollTrigger?.kill();
          t.kill();
        });
      };
    });

    return () => media.revert();
  }, []);

  const collapsedStack = (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-2 mb-5">
        <span className="ds-sticker ds-sticker--inverted">
          <Layers className="h-3.5 w-3.5" aria-hidden="true" />
          <span>UNIFIED PRODUCTION STACK</span>
        </span>
        <span className="ds-type-micro">DATA + CLOUD + AI COLLAPSED</span>
      </div>

      <h3 className="ds-type-h3 mb-5">
        Five architectural layers operating as <em className="kw-paren">(one)</em> system
      </h3>

      <ol className="grid grid-cols-1 sm:grid-cols-5 gap-2.5 list-none p-0 m-0">
        {stackLayers.map((layer, idx) => (
          <li
            key={layer}
            className={`p-3.5 rounded-[var(--ds-radius-sm)] border ${
              idx === stackLayers.length - 1
                ? 'bg-[var(--ds-ink)] text-[var(--ds-ink-inverted)] border-[var(--ds-ink)]'
                : 'bg-[var(--ds-surface)] text-[var(--ds-ink)] border-[var(--ds-border-mid)]'
            }`}
          >
            <span className="ds-type-micro block mb-1 text-inherit">0{idx + 1}</span>
            <strong className="text-xs font-medium leading-snug block">{layer}</strong>
          </li>
        ))}
      </ol>
    </div>
  );

  return (
    <section id="ontology" ref={heroRef} className="ds-hero" aria-labelledby="hero-heading">
      <div className="ds-container">
        <div className="ds-hero-top">
          <span className="ds-type-micro">
            <ScrambleText text="01 / 07 — ARCHITECTURE OVERVIEW" />
          </span>
          <span className="ds-sticker" data-hero-parallax="-0.6">
            <span className="ds-status-dot" aria-hidden="true" />
            <span>Booking engagements Q1&apos;27</span>
          </span>
        </div>

        <div className="ds-grid ds-hero-grid">
          <div className="ds-col-7 ds-hero-copy">
            <h1
              id="hero-heading"
              data-hero-headline
              className="ds-hero-headline"
              aria-label={profile.headline}
            >
              From ambition to <em className="kw-paren">(production)</em>{' '}
              <span className="kw-marker">execution.</span>
            </h1>

            <p className="ds-type-lead ds-hero-lead">
              Mission-critical Data, Cloud &amp; AI architectures across Palantir Foundry/AIP,
              Databricks, Pharma, BFSI, and SAP.
            </p>

            <div className="ds-hero-actions">
              <a
                href="#systems"
                className="ds-btn-primary"
                data-magnetic
                data-cursor="OPEN"
              >
                <RollText text="Explore Offerings" />
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </a>

              <CentillionWrapped selectOffering={selectOffering} className="ds-btn-secondary" />

              <a
                href="#contact"
                className="ds-btn-ghost"
                data-magnetic
                data-cursor="OPEN"
              >
                <RollText text={contact.heading} />
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            </div>
          </div>

          <div ref={stageRef} className="ds-col-5 ds-hero-stage" data-cursor="DIVE">
            <span className="ds-sticker ds-hero-sticker-top" data-hero-parallax="1.35">
              PALANTIR FOUNDRY &amp; AIP
            </span>

            <Suspense
              fallback={
                <div className="ds-hero-canvas-wrap grid place-items-center" aria-hidden="true">
                  <span className="ds-type-micro">Initializing 3D topology…</span>
                </div>
              }
            >
              <HeroScene3D />
            </Suspense>

            <span
              className="ds-sticker ds-sticker--inverted ds-hero-sticker-bottom"
              data-hero-parallax="-1.2"
            >
              DATABRICKS · PHARMA · BFSI · SAP
            </span>
          </div>
        </div>

        <div className="ds-hero-bottom">
          <a href="#hero-dive" data-ds className="ds-scroll-cue" data-magnetic data-cursor="DIVE">
            <span className="ds-scroll-cue-dot" aria-hidden="true">
              <ArrowDown className="h-3.5 w-3.5" />
            </span>
            <RollText text="Scroll to dive in" />
          </a>

          <span className="ds-type-micro">{profile.roleTag}</span>
        </div>

        {/* <DeepScroll> 3-Layer Data -> Cloud -> AI Camera Dive + Collapsed Stack Ending */}
        <div id="hero-dive" className="mt-14">
          <DeepScroll
            layers={DIVE_LAYERS}
            closingContent={collapsedStack}
            scrollDistanceVh={210}
            ariaLabel="Scroll to dive through Data, Cloud, and AI layers"
          />
        </div>
      </div>
    </section>
  );
};
