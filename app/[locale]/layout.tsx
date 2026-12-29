import '../../styles/globals.css';
import { DirectionProvider } from '@base-ui/react';
import type { Metadata, Viewport } from 'next';
import { Anton, Cairo, Poppins } from 'next/font/google';
import { NextIntlClientProvider } from 'next-intl';
import { getLocale, getTranslations } from 'next-intl/server';
import { env } from '@/core/config/env';
import { routing } from '@/core/i18n/routing';
import { SessionProvider } from '@/core/providers/SessionProvider';
import { SmoothScroll } from '@/features/landing';

// Display: Anton (the condensed type on the Opick posters)
const anton = Anton({ variable: '--font-anton', weight: '400', subsets: ['latin'] });

// Body: Poppins (close to the "pick" wordmark). No automatic fallback: on Windows it is Arial, which
// has Arabic letters, so Arabic text would stop there and never reach Cairo.
const poppins = Poppins({
  variable: '--font-poppins',
  weight: ['400', '500', '600', '700'],
  subsets: ['latin'],
  adjustFontFallback: false,
});

// Arabic: Cairo. Its black weight has the blocky poster feel of Anton; the lighter weights set body text
const cairo = Cairo({ variable: '--font-cairo', subsets: ['arabic', 'latin'] });

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('Metadata');
  const locale = await getLocale();

  return {
    metadataBase: new URL(env.NEXT_PUBLIC_SITE_URL),
    title: t('title'),
    description: t('description'),
    alternates: {
      canonical: locale === routing.defaultLocale ? '/' : `/${locale}`,
      languages: { ar: '/', en: '/en', 'x-default': '/' },
    },
    openGraph: {
      type: 'website',
      siteName: 'Opick',
      title: t('title'),
      description: t('description'),
      locale: locale === 'ar' ? 'ar_SD' : 'en_US',
      images: [{ url: '/images/packaging.jpg', width: 1271, height: 880, alt: 'Opick shopping bags' }],
    },
    twitter: { card: 'summary_large_image', title: t('title'), description: t('description') },
  };
}

export const viewport: Viewport = {
  themeColor: '#371B62',
};

export function generateStaticParams() {
  return routing.locales.map(locale => ({ locale }));
}

export default async function RootLayout({ children }: LayoutProps<'/[locale]'>) {
  const locale = await getLocale();
  const dir = locale === 'ar' ? 'rtl' : 'ltr';

  return (
    <html
      lang={locale}
      dir={dir}
      data-scroll-behavior="smooth"
      className={`${anton.variable} ${poppins.variable} ${cairo.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col font-sans">
        <SessionProvider>
          <NextIntlClientProvider>
            <DirectionProvider direction={dir}>
              <SmoothScroll>{children}</SmoothScroll>
            </DirectionProvider>
          </NextIntlClientProvider>
        </SessionProvider>
      </body>
    </html>
  );
}
