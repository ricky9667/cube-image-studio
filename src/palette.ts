export const neutral = '#717071'
export const outlineColor = '#1D110E'

export const palette = [
  ['White', '#FFFFFF'], ['Yellow', '#FFD500'], ['Red', '#E53935'],
  ['Orange', '#FF8A00'], ['Dark green', '#2EAD4B'], ['Light green', '#A8DF65'],
  ['Dark blue', '#2454D6'], ['Light blue', '#00D5E8'], ['Purple', '#8E44C8'],
  ['Pink', '#FF85B4'], ['Beige', '#F2D5A3'], ['Gray', '#B3B7BF'],
] as const

export type ColorName = typeof palette[number][0]
export const lightColors: readonly ColorName[] = ['White', 'Yellow', 'Light green', 'Beige', 'Gray', 'Pink', 'Light blue']
export const colorOf = (name: string) => palette.find(([n]) => n === name)?.[1] ?? neutral
