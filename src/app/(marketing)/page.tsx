import {
  BuiltWithMarquee,
  FeaturesBento,
  HeroSection,
  InViewReveal,
  LandingFooter,
  LandingNav,
  PricingSection,
} from '@/features/landing'

export default function Home() {
  return (
    <main className="relative min-h-screen w-full overflow-x-hidden bg-bg-base">
      <HeroSection />

      <FeaturesBento />

      <InViewReveal>
        <BuiltWithMarquee />
      </InViewReveal>

      <InViewReveal delay={0.05}>
        <PricingSection />
      </InViewReveal>

      <InViewReveal delay={0.05}>
        <LandingFooter />
      </InViewReveal>

      <LandingNav />
    </main>
  )
}
