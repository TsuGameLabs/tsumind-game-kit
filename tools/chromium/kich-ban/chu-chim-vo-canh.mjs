export default async (page) => {
  const c = page.locator('canvas').first(); const b = await c.boundingBox()
  for (let r = 0; r < 3; r++) {
    for (let i = 0; i < 25; i++) { await page.mouse.click(b.x + b.width / 2, b.y + b.height / 2); await page.keyboard.press('Space'); await page.waitForTimeout(180) }
    await page.waitForTimeout(2500)
  }
  for (const btn of await page.locator('button:visible').all()) { try { await btn.click({ timeout: 1000 }); await page.waitForTimeout(300) } catch {} }
}
