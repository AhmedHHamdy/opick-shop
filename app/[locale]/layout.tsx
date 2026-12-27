import '../../styles/globals.css';
import { DirectionProvider } from '@base-ui/react';
import type { Metadata, Viewport } from 'next';
import { Alexandria, Anton, Poppins } from 'next/font/google';
import { NextIntlClientProvider } from 'next-intl';
import { getLocale, getTranslations } from 'next-intl/server';
import { env } from '@/core/config/env';
import { routing } from '@/core/i18n/routing';
import { SessionProvider } from '@/core/providers/SessionProvider';
import { SmoothScroll } from '@/features/landing';

// Display: Anton (the condensed type on the Opick posters)
const anton = Anton({ variable: '--font-anton', weight: '400', subsets: ['latin'] });

// Body: Poppins (close to the "pick" wordmark)
const poppins = Poppins({
  variable: '--font-poppins',
  weight: ['400', '500', '600', '700'],
  subsets: ['latin', 'latin-ext'],
});

// Arabic: Alexandria covers both body and display weights
const alexandria = Alexandria({ variable: '--font-alexandria', subsets: ['arabic', 'latin'] });

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('Metadata');
  const locale = await getLocale();

  return {
    metadataBase: new URL(env.NEXT_PUBLIC_SITE_URL),
    title: t('title'),
    description: t('description'),
    alternates: {
      canonical: locale === routing.defaultLocale ? '/' : `/${locale}`,
      languages: { en: '/', ar: '/ar' },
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
      className={`${anton.variable} ${poppins.variable} ${alexandria.variable} h-full antialiased`}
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
