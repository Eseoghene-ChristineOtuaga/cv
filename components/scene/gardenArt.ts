// Static artwork for the light-mode botanical tree, in a 1000×1000 SVG space.

type Stroke = { d: string; color: string; width: number };

export const ROOTS: Stroke[] = [
  { d: "M492 745 C478 800, 425 835, 340 858 C265 878, 195 882, 115 908", color: "rgba(64, 52, 40, 0.42)", width: 5.5 },
  { d: "M365 850 C315 888, 250 918, 172 938", color: "rgba(64, 52, 40, 0.28)", width: 2.8 },
  { d: "M498 748 C488 815, 465 865, 422 925", color: "rgba(64, 52, 40, 0.36)", width: 4 },
  { d: "M508 746 C530 808, 590 848, 685 876 C755 896, 818 906, 880 932", color: "rgba(64, 52, 40, 0.4)", width: 5 },
  { d: "M615 852 C668 892, 725 918, 795 942", color: "rgba(64, 52, 40, 0.26)", width: 2.5 },
  { d: "M502 748 C516 825, 536 878, 578 935", color: "rgba(64, 52, 40, 0.32)", width: 3.2 },
];

export const TRUNK: Stroke[] = [
  { d: "M494 755 C486 670, 514 585, 502 490 C494 430, 488 380, 496 335", color: "rgba(42, 54, 42, 0.72)", width: 12 },
  { d: "M508 754 C500 668, 526 584, 512 492 C505 436, 498 386, 504 342", color: "rgba(74, 92, 72, 0.45)", width: 4.5 },
];

export const BRANCHES: Stroke[] = [
  { d: "M498 440 C445 385, 365 340, 260 302 C192 278, 132 252, 78 214", color: "rgba(42, 56, 43, 0.62)", width: 6.5 },
  { d: "M342 332 C282 282, 224 228, 152 162", color: "rgba(42, 56, 43, 0.48)", width: 3.6 },
  { d: "M250 298 C205 316, 154 322, 102 315", color: "rgba(42, 56, 43, 0.34)", width: 2.4 },
  { d: "M498 345 C490 278, 468 212, 435 142", color: "rgba(42, 56, 43, 0.52)", width: 4.4 },
  { d: "M478 240 C510 198, 545 158, 588 118", color: "rgba(42, 56, 43, 0.38)", width: 2.8 },
  { d: "M506 425 C568 362, 650 302, 754 248 C816 216, 868 188, 916 154", color: "rgba(42, 56, 43, 0.62)", width: 6 },
  { d: "M645 308 C690 245, 735 190, 772 132", color: "rgba(42, 56, 43, 0.44)", width: 3.4 },
  { d: "M722 265 C782 268, 845 276, 905 292", color: "rgba(42, 56, 43, 0.36)", width: 2.5 },
];

const LEAF_FILLS = ["rgba(84, 126, 86, 0.24)", "rgba(114, 152, 104, 0.2)", "rgba(163, 138, 78, 0.18)"];

export const LEAVES = [
  { x: 175, y: 175, rot: -35, s: 1.05 },
  { x: 235, y: 222, rot: -18, s: 0.9 },
  { x: 122, y: 255, rot: -52, s: 0.85 },
  { x: 315, y: 265, rot: 14, s: 0.95 },
  { x: 432, y: 138, rot: -10, s: 1.1 },
  { x: 486, y: 185, rot: 22, s: 0.88 },
  { x: 582, y: 128, rot: 28, s: 1.0 },
  { x: 662, y: 205, rot: 18, s: 0.95 },
  { x: 768, y: 138, rot: 36, s: 1.05 },
  { x: 838, y: 202, rot: 48, s: 0.92 },
  { x: 888, y: 282, rot: 64, s: 0.85 },
  { x: 615, y: 295, rot: -24, s: 0.82 },
].map((leaf, i) => ({ ...leaf, fill: LEAF_FILLS[i % LEAF_FILLS.length] }));

/** Points on the branch curves where the dove can land. facing: 1 = left, −1 = right. */
export const PERCHES: { x: number; y: number; facing: 1 | -1 }[] = [
  { x: 529, y: 178, facing: 1 },
  { x: 399, y: 365, facing: -1 },
  { x: 252, y: 253, facing: -1 },
  { x: 614, y: 333, facing: 1 },
  { x: 712, y: 218, facing: 1 },
];
