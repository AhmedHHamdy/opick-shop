'use client'

import { useLocale } from "next-intl"
import { useTransition } from "react"
import { usePathname, useRouter } from "../i18n/navigation"
import { routing } from "../i18n/routing"

type Locale = (typeof routing.locales)[number]

export function useLocaleSwitcher() {
  const locale = useLocale()
  const router = useRouter()
  const pathname = usePathname()
  const [isPending, startTransition] = useTransition()

  function switchLocale(nextLocale: Locale) {
    if (nextLocale === locale) return

    startTransition(() => {
      router.replace(
        `${pathname}${window.location.search}${window.location.hash}`,
        { locale: nextLocale, scroll: false }
      )
    })
  }

  return { locale, locales: routing.locales, switchLocale, isPending }
}
