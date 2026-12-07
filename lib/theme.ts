// Shared by the server layout (inline script) and the client theme hook.

export type Theme = "dark" | "light";

export const THEME_KEY = "theme";

export const themeColors: Record<Theme, string> = { dark: "#030508", light: "#f6f3eb" };

// Runs before first paint: applies the saved theme and hides the home hero until its intro starts.
export const themeScript = `(function(){var d=document.documentElement;try{var t=localStorage.getItem("${THEME_KEY}");if(t==="light"||t==="dark")d.dataset.theme=t}catch(e){}var m=document.querySelector('meta[name="theme-color"]');if(m)m.content=d.dataset.theme==="light"?"${themeColors.light}":"${themeColors.dark}";if(location.pathname==="/"&&!matchMedia("(prefers-reduced-motion: reduce)").matches)d.dataset.intro="pending"})()`;
