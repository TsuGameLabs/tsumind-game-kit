export default async (page) => {
  const an = async () => { for (const id of ['#btn-autosave-close']) if (await page.isVisible(id)) await page.click(id) }
  await an()
  const tiles = page.locator('.tile:not(.empty)'); const n = await tiles.count(); if (n < 10) throw new Error('ít ô: ' + n)
  await page.$eval('#btn-hint', e => e.click()); await page.waitForTimeout(400)
  for (let i = 0; i < 14; i++) { await tiles.nth((i * 7) % n).click({ force: true }); await page.waitForTimeout(150) }
  await page.$eval('#btn-shuffle', e => e.click()); await page.waitForTimeout(400)
  await page.$eval('#btn-save-game', e => e.click()); await page.waitForTimeout(300)
  await page.fill('#save-game-name', 'Phiên thử'); await page.$eval('#btn-save-game-confirm', e => e.click()); await page.waitForTimeout(400)
  await an()
  await page.$eval('#btn-saved-records', e => e.click()); await page.waitForTimeout(500)
  const st = await page.evaluate(() => [...document.querySelectorAll('#saved-games-list .saved-row *')].slice(0, 6).map(e => { const c = getComputedStyle(e); return [e.tagName, c.display, c.justifyContent, c.fontSize, c.color, c.textAlign, c.minWidth].join(',') }))
  console.error(st.join('\n'))
  await page.locator('#saved-games-list .saved-row').first().click()
  await page.keyboard.press('Escape')
  await page.click('#btn-settings', { force: true }); await page.waitForTimeout(300); await page.click('#btn-settings-close', { force: true })
  await page.click('#btn-leaderboard', { force: true }); await page.waitForTimeout(300); await page.click('#btn-leaderboard-close', { force: true })
  await page.click('#btn-new-game', { force: true }); await page.waitForTimeout(300)
  console.error('restart-confirm hiện:', await page.isVisible('#restart-confirm'))
}
