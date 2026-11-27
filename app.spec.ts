import { test, expect } from '@playwright/test'

for (const width of [320, 360, 390, 412, 430]) {
  test(`navigasjon og innhold på ${width} px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 })
    await page.goto('./')
    await expect(page.getByRole('heading', { name: 'Titanøya' })).toBeVisible()
    const nav = page.getByRole('navigation', { name: 'Hovedmeny' })
    for (const tab of ['Lobby', 'Quests', 'Locker', 'Battle Pass', 'Stats']) {
      await nav.getByRole('button', { name: tab, exact: true }).click()
      await expect
        .poll(() => page.evaluate(() => document.documentElement.scrollWidth))
        .toBeLessThanOrEqual(width)
      await expect(
        nav.getByRole('button', { name: tab, exact: true }),
      ).toBeInViewport()
    }
  })
}

test('karaktervalg, pause, gjenopptakelse og sikker avslutning', async ({
  page,
}) => {
  await page.goto('./')
  await page.getByRole('button', { name: 'PLAY', exact: true }).click()
  await page.getByRole('button', { name: 'Neste', exact: true }).click()
  await page.getByRole('button', { name: 'Arctic Ranger' }).click()
  await page.getByRole('button', { name: 'Neste', exact: true }).click()
  await page.getByLabel('Rolig modus').check()
  await page.getByRole('button', { name: 'Neste', exact: true }).click()
  await page.getByRole('button', { name: 'Start introduksjonen' }).click()
  await page.getByRole('button', { name: 'Jeg er klar' }).click()
  await page.getByRole('button', { name: 'Pause', exact: true }).click()
  await expect(
    page.getByRole('button', { name: 'Fortsett', exact: true }),
  ).toBeVisible()
  await page.reload()
  await page.getByRole('button', { name: 'Fortsett', exact: true }).click()
  await page.getByRole('button', { name: 'Hopp over', exact: true }).click()
  await expect(page.getByRole('heading', { name: 'Power Wings' })).toBeVisible()
  await page.getByRole('button', { name: 'Avslutt økt' }).click()
  await expect(page.getByRole('heading', { name: 'Titanøya' })).toBeVisible()
  await expect(page.locator('.player')).toContainText('Arctic Ranger')
})

test('foreldremodus med PIN, manualgodkjenning og eksport', async ({
  page,
}) => {
  await page.goto('./')
  await page.getByRole('button', { name: 'Foreldremodus' }).click()
  await page.getByLabel('PIN', { exact: true }).fill('4567')
  await page.getByRole('button', { name: 'Opprett PIN' }).click()
  const approval = page.getByLabel('Jeg har gått gjennom teknikken', {
    exact: false,
  })
  await expect(approval).toBeDisabled()
  await page.getByLabel('Manual 4 kg', { exact: true }).click()
  await expect(approval).toBeEnabled()
  await approval.click()
  await expect(approval).toBeChecked()
  await page.getByRole('button', { name: 'Tøm historikk' }).click()
  await page.getByRole('button', { name: 'Avbryt' }).click()
  const download = page.waitForEvent('download')
  await page.getByRole('button', { name: 'Eksporter JSON' }).click()
  expect((await download).suggestedFilename()).toBe('powerquest-backup.json')
  await page.getByRole('button', { name: 'Lås foreldremodus' }).click()
  await page.getByLabel('PIN', { exact: true }).fill('0000')
  await page.getByRole('button', { name: 'Åpne', exact: true }).click()
  await expect(page.getByText('Feil PIN.')).toBeVisible()
  await page.getByLabel('PIN', { exact: true }).fill('4567')
  await page.getByRole('button', { name: 'Åpne', exact: true }).click()
  await expect(approval).toBeChecked()
})

test('offline på repository-bane med lagret progresjon', async ({
  page,
  context,
}) => {
  await page.goto('./')
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready
  })
  await expect
    .poll(() =>
      page.evaluate(() => Boolean(navigator.serviceWorker.controller)),
    )
    .toBe(true)
  await page.getByRole('button', { name: 'Hopp over introduksjonen' }).click()
  await page.getByRole('button', { name: 'Quests', exact: true }).click()
  await page
    .getByRole('button', { name: 'Registrer aktivitet', exact: true })
    .click()
  await expect(
    page.getByRole('button', { name: 'Aktivitet registrert' }),
  ).toBeDisabled()
  await context.setOffline(true)
  await page.reload()
  await page.getByRole('button', { name: 'Stats', exact: true }).click()
  await expect(page.getByText('+100 XP')).toBeVisible()
  await page.getByRole('button', { name: 'Battle Pass', exact: true }).click()
  await page.getByRole('button', { name: 'CLAIM', exact: true }).first().click()
  await expect(page.getByRole('button', { name: '✓ Hentet' })).toBeVisible()
})

test('JSON-import krever bekreftelse før data overskrives', async ({
  page,
}) => {
  await page.goto('./')
  await page.getByRole('button', { name: 'Foreldremodus' }).click()
  await page.getByLabel('PIN', { exact: true }).fill('3456')
  await page.getByRole('button', { name: 'Opprett PIN' }).click()
  const download = page.waitForEvent('download')
  await page.getByRole('button', { name: 'Eksporter JSON' }).click()
  const original = await (await download).path()
  const { readFile } = await import('node:fs/promises')
  const data = JSON.parse(await readFile(original, 'utf8'))
  data.game.xp = 300
  const file = {
    name: 'backup.json',
    mimeType: 'application/json',
    buffer: Buffer.from(JSON.stringify(data)),
  }
  await page.locator('input[type=file]').setInputFiles(file)
  await page.getByRole('button', { name: 'Avbryt', exact: true }).click()
  await page.locator('input[type=file]').setInputFiles(file)
  await page.getByRole('button', { name: 'Bekreft', exact: true }).click()
  await page.getByRole('button', { name: 'Stats', exact: true }).click()
  await expect(page.getByText('300', { exact: true })).toBeVisible()
})
