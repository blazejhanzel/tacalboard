export type AccentColor =
  'blue' | 'teal' | 'green' | 'yellow' | 'orange' | 'red' | 'pink' | 'purple' | 'slate'

export function getAccentClass(color: AccentColor): string {
  return '--adw-accent-' + color
}
