export const themeKey = 'cube-image-studio-theme'

export function initialTheme(storage: Pick<Storage, 'getItem'>, systemDark: boolean): 'light' | 'dark' {
  try {
    const saved = storage.getItem(themeKey)
    if (saved === 'light' || saved === 'dark') return saved
  } catch { /* Use the system theme when browser storage is unavailable. */ }
  return systemDark ? 'dark' : 'light'
}
