// 용가 레시피 페이지에서 지점을 하나씩 선택하고, 페이지가 받아오는 소스바 배치 응답을 저장한다
// node crawl.mjs <outDir> <recipeUuid...>
import { chromium } from 'playwright-core'
import { mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

const [out, ...recipes] = process.argv.slice(2)
mkdirSync(out, { recursive: true })
const exe = `${process.env.LOCALAPPDATA}/ms-playwright/chromium-1255/chrome-win64/chrome.exe`
const browser = await chromium.launch({ executablePath: exe, headless: true })
const page = await browser.newPage({ locale: 'ko-KR' })

for (const rid of recipes) {
  await page.goto(`https://sauce.yonggakorea.com/recipes/${rid}`, { waitUntil: 'networkidle' })
  const select = page.locator('select').first()
  const branches = await select.locator('option').evaluateAll((os) => os.map((o) => o.value).filter(Boolean))
  for (const b of branches) {
    const resP = page.waitForResponse((r) => r.request().method() === 'POST' && !!r.request().headers()['next-action'], { timeout: 20000 })
    await select.selectOption(b)
    try {
      const res = await resP
      writeFileSync(join(out, `${rid}__${b}.txt`), await res.body())
      console.log(rid.slice(0, 8), b, 'ok')
    } catch (e) {
      console.log(rid.slice(0, 8), b, 'FAIL', e.message)
    }
    await page.waitForTimeout(1200)
  }
}
await browser.close()
