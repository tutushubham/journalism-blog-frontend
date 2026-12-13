import SplitText from './motion/SplitText.jsx';
import Reveal from './motion/Reveal.jsx';

// Big editorial title for inner pages: a numbered label, a huge title and a short intro.
export default function PageHeader({ eyebrow, index, title, children }) {
  return (
    <header className="mb-16 pt-10 sm:mb-24 sm:pt-16">
      {eyebrow && (
        <Reveal as="p" y={12} className="label mb-6">
          {index && <span className="text-signal">({index}) </span>}
          {eyebrow}
        </Reveal>
      )}
      <SplitText
        as="h1"
        text={title}
        by="char"
        className="block font-display text-[clamp(3rem,13vw,11rem)] leading-[0.88] font-extrabold tracking-[-0.045em]"
      />
      {children && (
        <Reveal delay={0.35} className="mt-8 max-w-xl text-lg text-muted sm:text-xl">
          {children}
        </Reveal>
      )}
    </header>
  );
}
