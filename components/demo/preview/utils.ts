const DEFAULT_DARK_GREY = '#333333'

export function isWhiteColor(color?: string): boolean {
    if (!color) return true
    const normalized = color.trim().toLowerCase().replace(/\s+/g, '')
    if (normalized === '#fff' || normalized === '#ffffff' || normalized === 'white') {
        return true
    }
    const match = normalized.match(/^rgba?\((\d+),(\d+),(\d+)(?:,([0-9.]+))?\)$/)
    if (!match) return false
    const r = Number(match[1])
    const g = Number(match[2])
    const b = Number(match[3])
    return r >= 250 && g >= 250 && b >= 250
}

export function resolveAccentButtonColors(uiColor?: string, textColor?: string) {
    if (!uiColor || isWhiteColor(uiColor)) {
        return {
            bgColor: DEFAULT_DARK_GREY,
            textClass: 'text-white',
            isLight: false,
        }
    }
    return {
        bgColor: uiColor,
        textClass: textColor ?? 'text-white',
        isLight: textColor === 'text-black',
    }
}
