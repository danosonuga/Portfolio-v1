import { CHRISTMAS } from "./christmas/config";

export const THEME_KEY = "portfolio-theme";

/**
 * Runs before paint (inlined into <head> by the root layout) so the page never
 * flashes the wrong theme. Uses the saved choice, else dark while the Christmas
 * theme is on, else the system setting.
 */
export const themeInitScript = `(function(){try{var t=localStorage.getItem("${THEME_KEY}");if(t!=="light"&&t!=="dark"){t=${CHRISTMAS ? `"dark"` : `window.matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light"`}}document.documentElement.dataset.theme=t}catch(e){}})();`;
