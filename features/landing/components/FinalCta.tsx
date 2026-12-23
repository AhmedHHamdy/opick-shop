import { getTranslations } from 'next-intl/server';
import { INSTAGRAM_URL, SECTIONS } from '../constants/contact';
import { InstagramIcon } from './InstagramIcon';
import { OpickMark } from './Logo';
import { PasteLink } from './PasteLink';
import { MaskedLines, Reveal } from './Reveal';

export async function FinalCta() {
  const t = await getTranslations('Final');

  return (
    <section
      id={SECTIONS.order}
      className="relative isolate scroll-mt-4 overflow-hidden bg-gold px-5 py-28 text-ink sm:px-8 sm:py-40"
      aria-labelledby="order-title"
    >
      <div className="pointer-events-none absolute inset-0 -z-10 bg-polka opacity-[0.16]" aria-hidden />
      <OpickMark className="pointer-events-none absolute -end-24 -bottom-24 -z-10 w-[28rem] animate-float text-plum/10 sm:w-[36rem]" />

      <div className="mx-auto flex max-w-4xl flex-col items-center text-center">
        <h2
          id="order-title"
          className="font-display text-[clamp(3.6rem,11vw,9.5rem)] leading-[0.9] font-normal uppercase"
        >
          <MaskedLines
            lines={[
              { text: t('title1'), className: 'text-plum' },
              { text: t('title2'), className: 'text-ink' },
            ]}
          />
        </h2>
        <Reveal delay={0.15}>
          <p className="mt-6 text-lg text-ink/70">{t('lead')}</p>
        </Reveal>
        <Reveal delay={0.25} className="mt-10 flex w-full justify-center">
          <PasteLink tone="light" className="text-start" />
        </Reveal>
        <Reveal delay={0.35}>
          <a
            href={INSTAGRAM_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-10 inline-flex items-center gap-2 text-sm font-semibold text-plum underline-offset-4 hover:underline"
          >
            <InstagramIcon className="size-4" aria-hidden />
            {t('instagram')}
          </a>
        </Reveal>
      </div>
    </section>
  );
}
