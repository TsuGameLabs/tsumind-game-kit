export default async (page) => {
  const di = async href => { await page.evaluate(h => { window.history.pushState({}, '', h); window.dispatchEvent(new PopStateEvent('popstate')) }, href); await page.waitForTimeout(700) }
  for (const h of ['/test', '/books', '/dashboard', '/leaderboard', '/test']) await di(h)
  await page.locator('body').click({ position: { x: 600, y: 400 } }).catch(() => {})
  await page.keyboard.type('xin chao cac ban hom nay troi dep qua ', { delay: 40 })
  await page.waitForTimeout(500)
  for (const btn of (await page.locator('button:visible').all()).slice(0, 12)) { try { await btn.click({ timeout: 800 }); await page.waitForTimeout(250) } catch {} }
  console.error('url cuối:', page.url())
}
