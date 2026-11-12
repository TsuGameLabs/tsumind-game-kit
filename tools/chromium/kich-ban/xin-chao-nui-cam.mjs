export default async (page) => {
  await page.click('#splashPlay'); await page.waitForTimeout(800)
  const cells = page.locator('#grid .cell')
  const n = await cells.count(); if (n < 9) throw new Error('lưới chỉ có ' + n + ' ô')
  for (let i = 0; i < 12; i++) { await cells.nth(i % n).click({ force: true }); await page.waitForTimeout(250) }
  for (const [mo, dong] of [['#helpBtn', '#closeHelp'], ['#settingsBtn', '#cancelSettings']]) {
    await page.click(mo, { force: true }); await page.waitForTimeout(400); await page.click(dong, { force: true }); await page.waitForTimeout(300)
  }
  await page.click('#undoBtn', { force: true }); await page.click('#leaderboardBtn', { force: true }); await page.waitForTimeout(400)
  await page.keyboard.press('Escape')
  const red = await page.$eval('.text-nhan-manh', e => getComputedStyle(e).color)
  if (red !== 'rgb(255, 0, 0)') throw new Error('lớp text-nhan-manh không áp: ' + red)
  console.error('ô:', n)
}
