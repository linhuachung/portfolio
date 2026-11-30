// The saved colour theme travels in a cookie so the server renders it on the first paint.
export const THEME_COOKIE = 'theme';
export const isThemeName = value => value === 'light' || value === 'dark';
