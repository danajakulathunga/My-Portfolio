// Master seasonal switch for the entire Christmas feature.
// Change "on" to "off" (or run `npm run christmas:off` / `npm run christmas:on`)
// to enable or disable all Christmas effects across the portfolio.
export const CHRISTMAS_FEATURE = "on";

export const IS_CHRISTMAS_SEASON_ENABLED =
  String(CHRISTMAS_FEATURE).trim().toLowerCase() === "on";
