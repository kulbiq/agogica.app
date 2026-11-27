/**
 * The script in <head> that runs before the page paints. It lives in a plain module: a constant
 * exported from a "use client" file reaches the server as a client reference, not as its text.
 */

/** localStorage key of the visitor's theme choice; none means the theme follows the OS. */
export const THEME_KEY = "ag-theme";

/** A stored theme choice applies before paint, so it never flashes the other theme (ThemeToggle). */
const THEME = `try{var t=localStorage.getItem("KEY");if(t==="light"||t==="dark")document.documentElement.dataset.theme=t}catch(e){}`.replace("KEY", THEME_KEY);

/** Reveal parts wait hidden until RevealObserver starts; if it never does (no script), they show after 4 s. */
const REVEAL = `document.documentElement.classList.add("reveal-ready");setTimeout(function(){if(!window.__agReveal)document.documentElement.classList.remove("reveal-ready")},4000);`;

export const HEAD_SCRIPT = THEME + REVEAL;
