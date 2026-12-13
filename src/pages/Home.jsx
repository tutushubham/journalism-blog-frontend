import Hero from '../components/home/Hero.jsx';
import Bento from '../components/home/Bento.jsx';
import Work from '../components/home/Work.jsx';
import Index from '../components/home/Index.jsx';
import Marquee from '../components/motion/Marquee.jsx';
import Reveal from '../components/motion/Reveal.jsx';
import ScrollWords from '../components/motion/ScrollWords.jsx';
import { useDocumentTitle } from '../lib/useDocumentTitle.js';

const band = ['Android', 'Kotlin', 'Jetpack Compose', 'Gradle', 'Running', 'Treks', 'Guitar', 'Food'];

export default function Home() {
  useDocumentTitle();
  return (
    <div className="space-y-32 sm:space-y-44">
      <Hero />

      <div className="-mx-5 -rotate-2 bg-signal py-4 text-[#0e0e0c] sm:-mx-8 sm:py-5">
        <Marquee className="font-display text-4xl font-extrabold tracking-tight uppercase sm:text-6xl">
          {band.map((w) => (
            <span key={w} className="flex items-center">
              <span className="px-5">{w}</span>
              <span aria-hidden="true" className="font-serif text-3xl font-normal">✺</span>
            </span>
          ))}
        </Marquee>
      </div>

      <section aria-label="About in short" className="mx-auto max-w-6xl">
        <Reveal>
          <p className="label mb-8">
            <span className="text-signal">(00)</span> In short
          </p>
        </Reveal>
        <ScrollWords
          className="font-display text-[clamp(1.9rem,4.8vw,4.4rem)] leading-[1.05] font-semibold tracking-[-0.03em]"
          highlight={['MakeMyTrip', 'Himalayan', 'guitar']}
          text="I'm an Android engineer at MakeMyTrip, mostly in Kotlin and Jetpack Compose. When I'm not shipping, you'll find me out on long runs, on Himalayan trails, or with a guitar in my hands."
        />
      </section>

      <section aria-labelledby="now-heading">
        <Reveal>
          <p id="now-heading" className="label mb-8">
            <span className="text-signal">(01)</span> Right now
          </p>
        </Reveal>
        <Bento />
      </section>

      <Work />
      <Index />
    </div>
  );
}
