// Site content lives in src/data/profile.json (public subset of the master resume).
// This file only resolves icon/image keys in that JSON to bundled assets.
import * as assets from "../assets";
import profile from "../data/profile.json";

const asset = (key) => {
  if (!(key in assets)) throw new Error(`profile.json references unknown asset "${key}"`);
  return assets[key];
};

export const navLinks = [
  { id: "about", title: "About" },
  { id: "work", title: "Work" },
  { id: "projects", title: "Projects" },
  { id: "contact", title: "Contact" },
];

const { tagline, about } = profile;
const services = profile.services.map((s) => ({ ...s, icon: asset(s.icon) }));
const technologies = profile.technologies.map((t) => ({ ...t, icon: asset(t.icon) }));
const experiences = profile.experiences.map((e) => ({ ...e, icon: asset(e.icon) }));
const projects = profile.projects.map((p) => ({ ...p, image: asset(p.image) }));
const recognition = profile.recognition;

export { tagline, about, services, technologies, experiences, projects, recognition };
