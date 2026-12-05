import { createI18n } from 'vue-i18n'

import enGB from '@/locales/en-GB'
import plPL from '@/locales/pl-PL'

export const i18n = createI18n({
  legacy: false,

  locale: 'pl-PL',
  fallbackLocale: 'en-GB',

  messages: {
    'en-GB': enGB,
    'pl-PL': plPL,
  },

  pluralRules: {
    'pl-PL': (choice: number) => {
      if (choice === 1) return 0
      if (choice % 10 >= 2 && choice % 10 <= 4 && (choice % 100 < 12 || choice % 100 > 14)) {
        return 1
      }
      return 2
    },
  },
})
