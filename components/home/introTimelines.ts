import gsap from "gsap";
import { createIntroState, type WaterIntroState } from "@/components/scene/intro";

export type IntroTargets = {
  title: HTMLElement;
  tagline: HTMLElement;
  header: HTMLElement;
  hint: HTMLElement;
};

/** How far an element must move to sit at the centre of the viewport. */
function offsetToCenter(el: HTMLElement) {
  const rect = el.getBoundingClientRect();
  return {
    x: window.innerWidth / 2 - (rect.left + rect.width / 2),
    y: window.innerHeight / 2 - (rect.top + rect.height / 2),
  };
}

function revealChrome(tl: gsap.core.Timeline, { header, hint }: IntroTargets, at: number) {
  return tl
    .fromTo(
      header,
      { opacity: 0, y: -12, scale: 0.93, filter: "blur(7px)" },
      { opacity: 1, y: 0, scale: 1, filter: "blur(0px)", duration: 0.85, clearProps: "transform,filter" },
      at,
    )
    .fromTo(hint, { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: 0.72, ease: "power2.out", clearProps: "transform" }, at + 0.3);
}

/**
 * A droplet falls into the water, the impact ripples outward while the camera tilts to look
 * straight down, and the name surfaces from the centre of the splash to its corner.
 */
export function playWaterIntro(targets: IntroTargets, intro: WaterIntroState) {
  const { title, tagline, header, hint } = targets;
  Object.assign(intro, createIntroState(22));
  const titleFrom = offsetToCenter(title);
  const taglineFrom = offsetToCenter(tagline);

  gsap.set(title, { opacity: 0, ...titleFrom, scale: 0.42, filter: "blur(20px)" });
  gsap.set(tagline, { opacity: 0, ...taglineFrom, scale: 0.5, filter: "blur(16px)" });
  gsap.set([header, hint], { opacity: 0 });

  const tl = gsap
    .timeline({ defaults: { ease: "power3.out" } })
    // Fall and impact
    .to(intro, { dropOpacity: 1, dropScale: 1, duration: 0.25, ease: "power2.out" }, 0.05)
    .to(intro, { dropY: 0.05, duration: 1.15, ease: "power2.in" }, 0.05)
    .to(intro, { dropOpacity: 0, dropScale: 0.8, duration: 0.08, ease: "power2.out" }, 1.19)
    .set(intro, { dropImpulse: 0.56 }, 1.2)
    .to(intro, { dropImpulse: 0, duration: 0.2, ease: "power2.out" }, 1.24)
    .fromTo(intro, { impactFlash: 0 }, { impactFlash: 1.35, duration: 0.14, ease: "power2.out" }, 1.2)
    .to(intro, { impactFlash: 0, duration: 0.65, ease: "power2.out" }, 1.34)
    .to(intro, { dispersionRadius: 16, duration: 2.15, ease: "power2.out" }, 1.22)
    .fromTo(intro, { dispersionIntensity: 1.3 }, { dispersionIntensity: 0, duration: 2, ease: "power2.out" }, 1.24)
    .to(intro, { cameraPitchDeg: 90, duration: 1.9, ease: "power2.inOut" }, 1.42)
    // Name and tagline surface from the splash
    .to(title, { opacity: 1, duration: 0.45, ease: "power2.out" }, 1.55)
    .to(title, { x: 0, y: 0, scale: 1, filter: "blur(0px)", duration: 1.7, ease: "power3.inOut", clearProps: "transform,filter" }, 1.55)
    .to(tagline, { opacity: 1, duration: 0.45, ease: "power2.out" }, 1.8)
    .to(tagline, { x: 0, y: 0, scale: 1, filter: "blur(0px)", duration: 1.65, ease: "power3.inOut", clearProps: "transform,filter" }, 1.8);

  return revealChrome(tl, targets, 3.05);
}

/** The text drifts in like leaves settling while the tree grows behind it. */
export function playGardenIntro(targets: IntroTargets) {
  const { title, tagline } = targets;
  const tl = gsap
    .timeline({ defaults: { ease: "power3.out" } })
    .fromTo(
      tagline,
      { opacity: 0, x: -14, y: 12, filter: "blur(8px)" },
      { opacity: 1, x: 0, y: 0, filter: "blur(0px)", duration: 1, clearProps: "transform,filter" },
      0.45,
    )
    .fromTo(
      title,
      { opacity: 0, x: 18, y: 14, scale: 0.94, filter: "blur(10px)" },
      { opacity: 1, x: 0, y: 0, scale: 1, filter: "blur(0px)", duration: 1.1, clearProps: "transform,filter" },
      0.68,
    );

  gsap.set([targets.header, targets.hint], { opacity: 0 });
  return revealChrome(tl, targets, 0.98);
}
