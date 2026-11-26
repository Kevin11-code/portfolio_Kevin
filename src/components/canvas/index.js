// 3D scenes are lazy-loaded so three.js stays out of the first download;
// the text sections render immediately and each canvas appears once its chunk arrives.
import { createElement, lazy, Suspense } from "react";

const lazyCanvas = (load) => {
  const Scene = lazy(load);
  return (props) => createElement(Suspense, { fallback: null }, createElement(Scene, props));
};

const EarthCanvas = lazyCanvas(() => import("./Earth"));
const ComputersCanvas = lazyCanvas(() => import("./Computers"));
const StarsCanvas = lazyCanvas(() => import("./Stars"));

export { EarthCanvas, ComputersCanvas, StarsCanvas };
