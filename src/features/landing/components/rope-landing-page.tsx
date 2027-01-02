'use client'

import { useEffect, useRef, useState, type ComponentProps } from 'react'
import dynamic from 'next/dynamic'
import Image from 'next/image'
import Link from 'next/link'
import { useAuth } from '@clerk/nextjs'
import { PLAN_CONFIGS, formatTokenBudget } from '@/convex/lib/plans'
import {
  SPEC_ROW_LABELS,
  mountRopeEngine,
  type RopeEngineController,
} from '../lib/rope-engine'
import type { RopeWaitlistPlan } from './rope-landing-dialogs'
import '../styles/rope-landing.css'

const LazyWaitlistDialog = dynamic(
  () =>
    Promise.all([
      import('@/providers/convex-client-provider'),
      import('./rope-landing-dialogs'),
    ]).then(([providerMod, dialogMod]) => {
      const Provider = providerMod.default
      const Dialog = dialogMod.RopeWaitlistDialog
      return function ConvexRopeWaitlistDialog(
        props: ComponentProps<typeof dialogMod.RopeWaitlistDialog>
      ) {
        return (
          <Provider>
            <Dialog {...props} />
          </Provider>
        )
      }
    }),
  { ssr: false }
)

const LazyFeedbackDialog = dynamic(
  () =>
    Promise.all([
      import('@/providers/convex-client-provider'),
      import('./rope-landing-dialogs'),
    ]).then(([providerMod, dialogMod]) => {
      const Provider = providerMod.default
      const Dialog = dialogMod.RopeFeedbackDialog
      return function ConvexRopeFeedbackDialog(
        props: ComponentProps<typeof dialogMod.RopeFeedbackDialog>
      ) {
        return (
          <Provider>
            <Dialog {...props} />
          </Provider>
        )
      }
    }),
  { ssr: false }
)

interface TechLogo {
  name: string
  src: string
  href?: string
}

const BUILT_WITH_LOGOS: readonly TechLogo[] = [
  { name: 'Next.js', src: '/logos/nextjs.svg' },
  { name: 'TypeScript', src: '/logos/typescript.svg' },
  { name: 'Tailwind CSS', src: '/logos/tailwindcss.svg' },
  { name: 'React Flow', src: '/logos/reactflow.svg' },
  { name: 'Convex', src: '/logos/convex.svg' },
  { name: 'Clerk', src: '/logos/clerk.svg' },
  { name: 'Liveblocks', src: '/logos/liveblocks.svg' },
  { name: 'Vercel', src: '/logos/vercel.svg' },
  { name: 'Flawik', src: '/logos/flawik.svg', href: 'https://flawik-ui.vercel.app' },
]

const STEPS = [
  { title: 'Multiplayer canvas', desc: 'Edit diagrams together in real time.' },
  { title: 'Templates', desc: 'Start from common system patterns.' },
  { title: 'AI Architect', desc: 'Describe a system and generate its architecture.' },
  { title: 'Specs', desc: 'Generate a Markdown spec or PDF from your diagram.' },
  { title: 'Share & recover', desc: 'Share a view-only link. Changes save automatically.' },
] as const

const PATTERN_LABELS = ['Event-driven', 'Three-tier', 'Data pipeline'] as const

export function RopeLandingPage() {
  const { isLoaded, isSignedIn } = useAuth()
  const studioHref = isLoaded && isSignedIn ? '/editor' : '/sign-up'

  const rootRef = useRef<HTMLDivElement>(null)
  const ropeCanvasRef = useRef<HTMLCanvasElement>(null)
  const labelsLayerRef = useRef<HTMLDivElement>(null)
  const heroElRef = useRef<HTMLDivElement>(null)
  const sceneSectionRef = useRef<HTMLElement>(null)
  const sceneStageRef = useRef<HTMLDivElement>(null)
  const lineElRef = useRef<HTMLDivElement>(null)
  const priceElRef = useRef<HTMLDivElement>(null)
  const footElRef = useRef<HTMLSpanElement>(null)
  const typedElRef = useRef<HTMLSpanElement>(null)
  const savedElRef = useRef<HTMLSpanElement>(null)
  const specRowsElRef = useRef<HTMLDivElement>(null)
  const menuBtnRef = useRef<HTMLButtonElement>(null)
  const engineRef = useRef<RopeEngineController | null>(null)

  const [menuOpen, setMenuOpen] = useState(false)
  const [activeStep, setActiveStep] = useState(0)
  const [activePattern, setActivePattern] = useState(0)
  const [specFormat, setSpecFormat] = useState<'markdown' | 'pdf'>('markdown')
  const [waitlistOpen, setWaitlistOpen] = useState(false)
  const [waitlistPlan, setWaitlistPlan] = useState<RopeWaitlistPlan>('pro')
  const [feedbackOpen, setFeedbackOpen] = useState(false)

  useEffect(() => {
    const root = rootRef.current
    const ropeCanvas = ropeCanvasRef.current
    const labelsLayer = labelsLayerRef.current
    const heroEl = heroElRef.current
    const sceneSection = sceneSectionRef.current
    const sceneStage = sceneStageRef.current
    const lineEl = lineElRef.current
    const priceEl = priceElRef.current
    const footEl = footElRef.current
    const typedEl = typedElRef.current
    const savedEl = savedElRef.current
    const specRowsEl = specRowsElRef.current

    if (
      !root ||
      !ropeCanvas ||
      !labelsLayer ||
      !heroEl ||
      !sceneSection ||
      !sceneStage ||
      !lineEl ||
      !priceEl ||
      !footEl ||
      !typedEl ||
      !savedEl ||
      !specRowsEl
    ) {
      return
    }

    root.setAttribute('data-rope-active', 'true')
    const controller = mountRopeEngine(
      {
        ropeCanvas,
        labelsLayer,
        heroEl,
        sceneSection,
        sceneStage,
        lineEl,
        priceEl,
        footEl,
        typedEl,
        savedEl,
        specRowsEl,
      },
      {
        onStepChange: setActiveStep,
        onPatternChange: setActivePattern,
      }
    )
    engineRef.current = controller

    return () => {
      root.removeAttribute('data-rope-active')
      controller.dispose()
      engineRef.current = null
    }
  }, [])

  useEffect(() => {
    if (!menuOpen) return
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMenuOpen(false)
        menuBtnRef.current?.focus()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [menuOpen])

  const openWaitlist = (plan: RopeWaitlistPlan) => {
    setWaitlistPlan(plan)
    setWaitlistOpen(true)
  }

  const handlePatternSelect = (index: number) => {
    setActivePattern(index)
    engineRef.current?.setPattern(index)
  }

  const handleFormatSelect = (format: 'markdown' | 'pdf') => {
    setSpecFormat(format)
    engineRef.current?.setFormat(format)
  }

  return (
    <div ref={rootRef} className="bight-rope-page">
      <a className="skip" href="#main">
        Skip to content
      </a>

      <svg width="0" height="0" className="defs" aria-hidden="true">
        <symbol id="mark" viewBox="4.8 2.8 14.7 18.9">
          <g fill="none" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path
              d="M7 12H13.5C16.26 12 18.5 13.79 18.5 16C18.5 18.21 16.26 19.5 13.5 19.5H7"
              stroke="var(--text-primary)"
            />
            <path
              d="M7 5H12.5C14.99 5 17 6.79 17 9C17 11.21 14.99 12 12.5 12H7"
              stroke="var(--accent-primary-text)"
            />
            <path d="M7 5V19.5" stroke="var(--accent-primary)" />
          </g>
          <circle cx="7" cy="5" r="2.2" fill="var(--accent-primary-text)" />
          <circle cx="7" cy="19.5" r="2.2" fill="var(--text-primary)" />
        </symbol>
      </svg>

      <header className="top">
        <a className="brand" href="#hero" aria-label="Bight, back to top">
          <svg aria-hidden="true">
            <use href="#mark" />
          </svg>
          <span>Bight</span>
        </a>
        <nav
          id="nav"
          aria-label="Main"
          className={menuOpen ? 'open' : undefined}
          onClick={() => setMenuOpen(false)}
        >
          <a href="#canvas">Canvas</a>
          <a href="#specs">Specs</a>
          <a href="#pricing">Pricing</a>
        </nav>
        <div className="top-end">
          <Link className="btn" href={studioHref}>
            Open studio
          </Link>
          <button
            ref={menuBtnRef}
            className="icon menu"
            id="menu"
            type="button"
            aria-expanded={menuOpen}
            aria-controls="nav"
            aria-label="Menu"
            onClick={() => setMenuOpen((prev) => !prev)}
          >
            <svg viewBox="0 0 16 16" aria-hidden="true">
              <path d="M2.5 5.5h11M2.5 10.5h11" />
            </svg>
          </button>
        </div>
      </header>

      <canvas ref={ropeCanvasRef} id="rope" className="rope-canvas" aria-hidden="true" />
      <div ref={labelsLayerRef} id="labels" className="rope-labels" aria-hidden="true" />

      <main id="main">
        <section id="hero" className="hero">
          <div className="hero-copy">
            <h1>The agentic way to design your systems.</h1>
          </div>
          <div ref={heroElRef} className="hero-stage" id="a-hero" />
        </section>

        <section ref={sceneSectionRef} id="overview" className="scene" aria-labelledby="scene-h">
          <span id="canvas" className="jump" />
          <span id="specs" className="jump jump-specs" />
          <div className="pin">
            <h2 id="scene-h">Design systems together.</h2>
            <ol className="steps" id="steps">
              {STEPS.map((step, i) => (
                <li key={step.title} className={activeStep === i ? 'on' : undefined}>
                  <h3>
                    <button
                      type="button"
                      aria-current={activeStep === i ? 'step' : undefined}
                      onClick={() => engineRef.current?.jumpToStep(i)}
                    >
                      {step.title}
                    </button>
                  </h3>
                  <div>
                    <p>{step.desc}</p>
                  </div>
                </li>
              ))}
            </ol>
            <div ref={sceneStageRef} className="stage" id="a-scene" data-step="0">
              <div className="ov ov-patterns" role="group" aria-label="Example patterns">
                {PATTERN_LABELS.map((label, i) => (
                  <button
                    key={label}
                    type="button"
                    aria-pressed={activePattern === i}
                    onClick={() => handlePatternSelect(i)}
                  >
                    {label}
                  </button>
                ))}
              </div>
              <p className="ov ov-prompt" aria-hidden="true">
                <span ref={typedElRef} id="typed" />
                <i />
              </p>
              <div className={specFormat === 'pdf' ? 'ov ov-spec pdf' : 'ov ov-spec'}>
                <p className="spec-title" aria-hidden="true">
                  <s># </s>Checkout
                </p>
                <div ref={specRowsElRef} className="spec-rows" id="spec-rows" aria-hidden="true">
                  {SPEC_ROW_LABELS.map((text) => (
                    <span key={text}>{text}</span>
                  ))}
                </div>
                <div className="spec-format" role="group" aria-label="Spec format">
                  <button
                    type="button"
                    aria-pressed={specFormat === 'markdown'}
                    onClick={() => handleFormatSelect('markdown')}
                  >
                    Markdown
                  </button>
                  <button
                    type="button"
                    aria-pressed={specFormat === 'pdf'}
                    onClick={() => handleFormatSelect('pdf')}
                  >
                    PDF
                  </button>
                </div>
              </div>
              <div className="ov ov-link" aria-hidden="true">
                <span>View-only</span>
                <span ref={savedElRef} id="saved">
                  Saved
                </span>
              </div>
            </div>
          </div>
        </section>

        <section className="built" aria-label="Built with">
          <div ref={lineElRef} className="line" id="a-line" />
          <div className="built-icons-wrap">
            <p className="built-caption">Built with</p>
            <ul className="built-icons">
              {BUILT_WITH_LOGOS.map((logo) => {
                const icon = (
                  <Image
                    src={logo.src}
                    alt={logo.name}
                    title={logo.name}
                    width={36}
                    height={36}
                    unoptimized
                    className="built-icon-img"
                  />
                )
                return (
                  <li key={logo.name} className="built-icon-item">
                    {logo.href ? (
                      <a
                        href={logo.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        title={logo.name}
                        aria-label={logo.name}
                        className="built-icon-link"
                      >
                        {icon}
                      </a>
                    ) : (
                      icon
                    )}
                  </li>
                )
              })}
            </ul>
          </div>
        </section>

        <section id="pricing" className="pricing" aria-labelledby="price-h">
          <div className="price-head">
            <h2 id="price-h">Free during public beta.</h2>
            <p>Start on Starter today. Join the waitlist for Pro and Team plans.</p>
          </div>
          <div ref={priceElRef} className="plans" id="a-price">
            <article
              className="plan"
              onPointerEnter={() => engineRef.current?.triggerPlanSpark(0)}
            >
              <div className="plan-rope" />
              <div className="panel">
                <h3>{PLAN_CONFIGS.starter.name}</h3>
                <p className="who">{PLAN_CONFIGS.starter.tagline}</p>
                <p className="price">
                  ${PLAN_CONFIGS.starter.priceUsdPerMonth}
                  <span>/month</span>
                </p>
                <Link className="btn big quiet" href={studioHref}>
                  Open studio
                </Link>
                <h4>Every day</h4>
                <dl>
                  <div>
                    <dt>AI designs</dt>
                    <dd>{PLAN_CONFIGS.starter.maxDesignRunsPerDay}</dd>
                  </div>
                  <div>
                    <dt>Specs</dt>
                    <dd>{PLAN_CONFIGS.starter.maxSpecRunsPerDay}</dd>
                  </div>
                  <div>
                    <dt>Tokens</dt>
                    <dd>{formatTokenBudget(PLAN_CONFIGS.starter.maxTokensPerDay)}</dd>
                  </div>
                </dl>
                <h4>Included</h4>
                <dl>
                  <div>
                    <dt>Active projects</dt>
                    <dd>{PLAN_CONFIGS.starter.maxProjects ?? 'Unlimited'}</dd>
                  </div>
                  <div>
                    <dt>Models</dt>
                    <dd>Fast only</dd>
                  </div>
                  <div>
                    <dt>Trash retention</dt>
                    <dd>{PLAN_CONFIGS.starter.trashRetentionDays} days</dd>
                  </div>
                </dl>
              </div>
            </article>

            <article
              className="plan best"
              onPointerEnter={() => engineRef.current?.triggerPlanSpark(1)}
            >
              <div className="plan-rope" />
              <div className="panel">
                <h3>
                  {PLAN_CONFIGS.pro.name} <small>Popular</small>
                </h3>
                <p className="who">{PLAN_CONFIGS.pro.tagline}</p>
                <p className="price">
                  ${PLAN_CONFIGS.pro.priceUsdPerMonth}
                  <span>/month</span>
                </p>
                <button
                  className="btn big"
                  type="button"
                  onClick={() => openWaitlist('pro')}
                >
                  Join Pro waitlist
                </button>
                <h4>Every day</h4>
                <dl>
                  <div>
                    <dt>AI designs</dt>
                    <dd>{PLAN_CONFIGS.pro.maxDesignRunsPerDay}</dd>
                  </div>
                  <div>
                    <dt>Specs</dt>
                    <dd>{PLAN_CONFIGS.pro.maxSpecRunsPerDay}</dd>
                  </div>
                  <div>
                    <dt>Tokens</dt>
                    <dd>{formatTokenBudget(PLAN_CONFIGS.pro.maxTokensPerDay)}</dd>
                  </div>
                </dl>
                <h4>Included</h4>
                <dl>
                  <div>
                    <dt>Active projects</dt>
                    <dd>{PLAN_CONFIGS.pro.maxProjects ?? 'Unlimited'}</dd>
                  </div>
                  <div>
                    <dt>Models</dt>
                    <dd>All</dd>
                  </div>
                  <div>
                    <dt>Trash retention</dt>
                    <dd>{PLAN_CONFIGS.pro.trashRetentionDays} days</dd>
                  </div>
                </dl>
              </div>
            </article>

            <article
              className="plan"
              onPointerEnter={() => engineRef.current?.triggerPlanSpark(2)}
            >
              <div className="plan-rope" />
              <div className="panel">
                <h3>{PLAN_CONFIGS.team.name}</h3>
                <p className="who">{PLAN_CONFIGS.team.tagline}</p>
                <p className="price">
                  ${PLAN_CONFIGS.team.priceUsdPerMonth}
                  <span>/month</span>
                </p>
                <button
                  className="btn big quiet"
                  type="button"
                  onClick={() => openWaitlist('team')}
                >
                  Join Team waitlist
                </button>
                <h4>Every day</h4>
                <dl>
                  <div>
                    <dt>AI designs</dt>
                    <dd>{PLAN_CONFIGS.team.maxDesignRunsPerDay}</dd>
                  </div>
                  <div>
                    <dt>Specs</dt>
                    <dd>{PLAN_CONFIGS.team.maxSpecRunsPerDay}</dd>
                  </div>
                  <div>
                    <dt>Tokens</dt>
                    <dd>{formatTokenBudget(PLAN_CONFIGS.team.maxTokensPerDay)}</dd>
                  </div>
                </dl>
                <h4>Included</h4>
                <dl>
                  <div>
                    <dt>Shared workspaces</dt>
                    <dd>{PLAN_CONFIGS.team.maxProjects ?? 'Unlimited'}</dd>
                  </div>
                  <div>
                    <dt>Models</dt>
                    <dd>All</dd>
                  </div>
                  <div>
                    <dt>Trash retention</dt>
                    <dd>{PLAN_CONFIGS.team.trashRetentionDays} days</dd>
                  </div>
                </dl>
              </div>
            </article>
          </div>
        </section>
      </main>

      <footer className="foot">
        <div className="word" role="img" aria-label="Bight">
          <span ref={footElRef} className="b" id="a-foot">
            <svg viewBox="4.8 4 14.7 16.5" aria-hidden="true">
              <use href="#mark" x="4.8" y="2.8" width="14.7" height="18.9" />
            </svg>
          </span>
          <span aria-hidden="true">ight</span>
        </div>
        <div className="foot-row">
          <span>Public beta</span>
          <nav aria-label="Footer">
            <button type="button" id="feedback" onClick={() => setFeedbackOpen(true)}>
              Send feedback
            </button>
            <Link href="/privacy">Privacy</Link>
            <Link href="/terms">Terms</Link>
          </nav>
        </div>
      </footer>

      {waitlistOpen && (
        <LazyWaitlistDialog
          open={waitlistOpen}
          onOpenChange={setWaitlistOpen}
          defaultPlan={waitlistPlan}
          source={`pricing_${waitlistPlan}`}
        />
      )}

      {feedbackOpen && (
        <LazyFeedbackDialog open={feedbackOpen} onOpenChange={setFeedbackOpen} />
      )}
    </div>
  )
}
