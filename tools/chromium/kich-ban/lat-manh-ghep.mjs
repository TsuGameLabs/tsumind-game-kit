export default async (page) => {
  const box = await page.locator('#gameCanvas').boundingBox()
  for (let i = 0; i < 16; i++) { await page.mouse.click(box.x + box.width * (0.2 + 0.6 * ((i * 37) % 10) / 10), box.y + box.height * (0.3 + 0.4 * (i % 3) / 2)); await page.waitForTimeout(200) }
  await page.click('#btnSettings'); await page.waitForTimeout(300)
  if (!(await page.isVisible('#settings'))) throw new Error('settings không hiện')
  await page.click('#btnCloseSettings'); await page.waitForTimeout(200)
  if (await page.isVisible('#settings')) throw new Error('settings không ẩn')
  await page.click('#btnShowHighscores'); await page.waitForTimeout(500)
  if (!(await page.isVisible('#completeModal'))) throw new Error('bảng xếp hạng không hiện')
  await page.click('#hsBtnNumbers'); await page.click('#hsPlayerName'); await page.waitForTimeout(200)
  await page.click('#btnCloseModal'); await page.waitForTimeout(500)
  await page.evaluate(() => window.__latm.finalizeGame()); await page.waitForTimeout(800)
  console.error('btnNextLevel hiện:', await page.isVisible('#btnNextLevel'))
  await page.evaluate(() => window.__latm.untrapUI())
  await page.click('#btnRestart'); await page.waitForTimeout(500)
  console.error('restartConfirm hiện:', await page.isVisible('#restartConfirmModal'))
  await page.selectOption('#selTheme', 'numbers'); await page.waitForTimeout(1500)
}
