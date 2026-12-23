import { getTranslations } from 'next-intl/server';
import { Link } from '@/core/i18n/navigation';
import { OpickMark } from '@/features/landing';

export default async function NotFound() {
  const t = await getTranslations('NotFound');

  return (
    <main className="grid flex-1 place-items-center bg-plum-950 px-6 py-24 text-center text-lilac">
      <div className="flex flex-col items-center">
        <OpickMark className="w-20 text-gold" />
        <h1 className="mt-8 font-display text-6xl font-normal uppercase">{t('title')}</h1>
        <p className="mt-4 text-lilac/70">{t('description')}</p>
        <Link
          href="/"
          className="mt-8 inline-flex h-12 items-center rounded-full bg-gold px-6 font-semibold text-ink transition-colors hover:bg-gold-300"
        >
          {t('home')}
        </Link>
      </div>
    </main>
  );
}
