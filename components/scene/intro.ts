// Shared between the water canvas (reads every frame) and the home hero (animates with GSAP).
export type WaterIntroState = {
  cameraPitchDeg: number;
  dropY: number;
  dropOpacity: number;
  dropScale: number;
  impactFlash: number;
  dropImpulse: number;
  dispersionRadius: number;
  dispersionIntensity: number;
};

/** 22° is the low intro angle; 90° looks straight down at the water. */
export const createIntroState = (cameraPitchDeg: number): WaterIntroState => ({
  cameraPitchDeg,
  dropY: 3.6,
  dropOpacity: 0,
  dropScale: 0.78,
  impactFlash: 0,
  dropImpulse: 0,
  dispersionRadius: 0,
  dispersionIntensity: 0,
});

export function settleIntro(state: WaterIntroState) {
  Object.assign(state, createIntroState(90));
}
