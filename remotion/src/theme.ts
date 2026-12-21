import { Easing } from "remotion";

// One compact, warm palette for the entire composition.
export const theme = {
  colors: {
    wall: "#F4E8D1",
    wallShade: "#E9D5B6",
    floor: "#BD8960",
    floorLight: "#D5A576",
    ink: "#34271F",
    fur: "#D98245",
    furLight: "#F3B56F",
    furDark: "#8F4E32",
    gecko: "#5D9C70",
    geckoLight: "#A6D184",
    accent: "#E56D52",
    cream: "#FFF9EF",
  },
  fonts: {
    display: "Arial, Helvetica, sans-serif",
    body: "Arial, Helvetica, sans-serif",
  },
  ease: {
    out: Easing.bezier(0.16, 1, 0.3, 1),
    inOut: Easing.bezier(0.83, 0, 0.17, 1),
    in: Easing.bezier(0.7, 0, 0.84, 0),
  },
  spring: {
    playful: { damping: 13, stiffness: 125, mass: 0.8 },
    smooth: { damping: 20, stiffness: 90, mass: 1 },
  },
} as const;
