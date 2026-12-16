/**
 * Single configuration for Victor's birthday experience.
 *
 * Gift cards:
 * - Use the original image files. Do not redesign them and do not add codes.
 * - `value` is shown only when you type the real amount printed on the card.
 * - Leave `value` as "" when the amount is unknown. The page will not invent one.
 * - Add another object to show another card.
 */
export type GiftCardConfig = {
  id: string
  image: string
  value: string
}

export type EggId = 'purple' | 'blue' | 'gold'

export type Stage = 'loading' | 'intro' | 'mission' | 'hunt' | 'reward' | 'opening' | 'reveal'

export const birthday = {
  name: 'Victor',
  age: 12,
  familyPhoto: '/gift/family.jpg',
  familyCaption: 'from your sister & a kinda big dude',
  giftCards: [
    {
      id: 'fortnite-gift-1',
      image: '/gift/fortnite-cards.png',
      value: '',
    },
  ] satisfies GiftCardConfig[],
}

export const eggToasts = [
  '„NO, BRAVO! AI GĂSIT UN OU! Mai îs două, matematicianule.”',
  '„DOO OO! Bă, da\' bun mai ești! Mai ai unu\' și gata.”',
  '„TREI OO!!! GATA, ȘEFULE! AI SALVAT DIN OUALEA DINOZAURULUI!”',
]

export const eggLayout: {
  id: EggId
  color: string
  label: string
  position: [number, number, number]
}[] = [
  { id: 'purple', color: '#9333EA', label: 'Oul violet', position: [-2.7, 0.13, -1.65] },
  { id: 'blue', color: '#00C2FF', label: 'Oul albastru', position: [2.35, 0.12, -2.4] },
  { id: 'gold', color: '#FFC83D', label: 'Oul auriu', position: [1.15, 0.1, -4.15] },
]
