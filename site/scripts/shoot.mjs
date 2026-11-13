// Dev-only: capture screenshots for visual review.
// Usage: node scripts/shoot.mjs <outDir> [selector...]
// With selectors, scrolls each into view and captures one shot per selector;
// otherwise captures the full page in viewport-height steps.
import { chromium } from "playwright"

const [out = "/tmp/shots", ...selectors] = process.argv.slice(2)
const url = process.env.URL ?? "http://localhost:5173/"
const browser = await chromium.launch()
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } })
const errors = []
page.on("pageerror", (e) => errors.push(e.message))
page.on("console", (m) => m.type() === "error" && errors.push(m.text()))
await page.goto(url, { waitUntil: "networkidle" })

let i = 0
const shot = async () => {
  await page.waitForTimeout(1600)
  await page.screenshot({ path: `${out}/${String(i++).padStart(2, "0")}.png` })
}

if (selectors.length) {
  for (const sel of selectors) {
    await page.locator(sel).first().scrollIntoViewIfNeeded()
    await page.evaluate(() => window.scrollBy(0, -window.innerHeight / 4))
    await shot()
  }
} else {
  const total = await page.evaluate(() => document.documentElement.scrollHeight)
  for (let y = 0; y < total; y += 800) {
    await page.evaluate((y) => window.scrollTo(0, y), y)
    await shot()
  }
}
console.log(JSON.stringify({ shots: i, errors }))
await browser.close()
