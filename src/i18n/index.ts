import { getLang } from './types'
import type { UiMap, UiStrings } from './uiSchema'
import { he } from './locales/he'
import { ar } from './locales/ar'
import { ru } from './locales/ru'
import { en } from './locales/en'
import { fr } from './locales/fr'

export * from './types'
export * from './uiSchema'
export * from './faqData'

const UI: UiMap = { he, ar, ru, en, fr }

export function t(): UiStrings {
  return UI[getLang()]
}
