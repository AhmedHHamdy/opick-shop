import {
  Faq,
  FinalCta,
  Footer,
  Hero,
  HowItWorks,
  Intro,
  Marquee,
  Navbar,
  OrderProvider,
  Packaging,
  Statement,
  Stores,
  Why,
} from '@/features/landing';

// Landing page. Static: prerendered per locale at build time.
export default function Home() {
  return (
    <OrderProvider>
      <Intro />
      <Navbar />
      <main className="flex-1">
        <Hero />
        <Marquee />
        <Statement />
        <HowItWorks />
        <Stores />
        <Packaging />
        <Why />
        <Faq />
        <FinalCta />
      </main>
      <Footer />
    </OrderProvider>
  );
}
