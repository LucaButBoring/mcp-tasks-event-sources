// Dev-only: render scripts/og.html to public/og.png (1200x630 social preview).
import { chromium } from "playwright"

const browser = await chromium.launch()
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } })
await page.goto(new URL("./og.html", import.meta.url).href)
await page.screenshot({ path: new URL("../public/og.png", import.meta.url).pathname })
await browser.close()
