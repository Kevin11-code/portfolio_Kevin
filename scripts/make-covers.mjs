// Generates project card covers (720x460, 2x the card size) into src/assets/projects/.
// Usage: node scripts/make-covers.mjs            (all projects in COVERS)
//        node scripts/make-covers.mjs kestra     (one project by key)
// Needs Google Chrome installed; uses puppeteer-core (dev dependency, no bundled browser).
import puppeteer from "puppeteer-core";
import { mkdirSync } from "node:fs";
import { fileURLToPath } from "node:url";

export const COVERS = {
  kestra:       { label: "Open source · merged PR #9", title: "Kestra × Alibaba Cloud", line: "MaxCompute & Log Service tasks and stateful triggers", tech: ["Java", "Kestra", "Gradle", "WireMock"] },
  reportcontest:{ label: "Freelance · used at FINAAC", title: "ReportContest", line: "Offline LAN contest platform with live proctoring", tech: ["Node.js", "SQLite", "WebSockets", "React"] },
  filepilot:    { label: "Hackathon winner", title: "FilePilot", line: "Secure cross-platform SFTP client, GUI + CLI", tech: ["Python", "Rust", "PyQt5", "Paramiko"] },
  chatai:       { label: "Personal project", title: "ChatAI", line: "Chat app powered by the Gemini API", tech: ["Next.js", "TypeScript", "Firebase", "Gemini"] },
  validize:     { label: "Personal project", title: "Validize", line: "Employee verification with OCR and face matching", tech: ["Next.js", "OCR", "MongoDB"] },
  decentsupply: { label: "Personal project", title: "DecentSupply", line: "Blockchain supply-chain traceability", tech: ["Ethereum", "Solidity", "React"] },
  expensetracker:{ label: "Personal project", title: "ExpenseTracker", line: "Budgets, categories and spending insights", tech: ["React", "Supabase", "TypeScript"] },
  khp:          { label: "Personal project", title: "KHP Inventory", line: "Stock tracking, categories and automated monitoring", tech: ["React", "Supabase", "TypeScript"] },
};

const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const html = ({ label, title, line, tech }) => `<!doctype html><html><head>
<link href="https://fonts.googleapis.com/css2?family=Poppins:wght@400;500;800&display=swap" rel="stylesheet">
<style>
  *{margin:0;box-sizing:border-box}
  body{width:720px;height:460px;font-family:Poppins,sans-serif;color:#fff;overflow:hidden;
    background:radial-gradient(circle at 88% 12%,rgba(145,94,255,.55),transparent 42%),
               radial-gradient(circle at 8% 100%,rgba(0,206,168,.25),transparent 45%),#100d25}
  .grid{position:absolute;inset:0;background-image:linear-gradient(rgba(255,255,255,.045) 1px,transparent 1px),
    linear-gradient(90deg,rgba(255,255,255,.045) 1px,transparent 1px);background-size:40px 40px}
  .wrap{position:relative;height:100%;padding:52px 56px;display:flex;flex-direction:column}
  .label{font-size:19px;font-weight:500;letter-spacing:.06em;text-transform:uppercase;color:#aaa6c3}
  h1{margin-top:auto;font-size:${title.length > 18 ? 54 : 64}px;font-weight:800;line-height:1.05}
  p{margin-top:14px;font-size:24px;color:#dfd9ff;max-width:600px}
  .chips{margin-top:30px;display:flex;gap:12px;flex-wrap:wrap}
  .chip{font-size:18px;font-weight:500;padding:7px 18px;border-radius:999px;border:1.5px solid rgba(145,94,255,.7);background:rgba(145,94,255,.14)}
  .bar{position:absolute;left:0;top:0;bottom:0;width:8px;background:linear-gradient(#915EFF,#00cea8)}
</style></head><body><div class="grid"></div><div class="bar"></div><div class="wrap">
<div class="label">${esc(label)}</div><h1>${esc(title)}</h1><p>${esc(line)}</p>
<div class="chips">${tech.map((t) => `<span class="chip">${esc(t)}</span>`).join("")}</div></div></body></html>`;

const outDir = fileURLToPath(new URL("../src/assets/projects/", import.meta.url));
mkdirSync(outDir, { recursive: true });
const keys = process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(COVERS);
const browser = await puppeteer.launch({
  executablePath: process.env.CHROME_PATH || "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  headless: "new",
});
const page = await browser.newPage();
await page.setViewport({ width: 720, height: 460 });
for (const key of keys) {
  if (!COVERS[key]) throw new Error(`unknown cover "${key}"; add it to COVERS first`);
  await page.setContent(html(COVERS[key]), { waitUntil: "load", timeout: 60000 });
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: `${outDir}${key}.jpg`, type: "jpeg", quality: 88 });
  console.log("wrote", `src/assets/projects/${key}.jpg`);
}
await browser.close();
