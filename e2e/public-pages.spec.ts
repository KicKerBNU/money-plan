import { expect, test } from '@playwright/test'
import { loginAsE2eUser } from './auth'

const publicPages = [
  { path: '/', testId: 'home-page', canonical: 'https://moneyplann.com/' },
  { path: '/login', testId: 'login-page', canonical: 'https://moneyplann.com/login' },
  { path: '/faq', heading: 'Support & FAQ', canonical: 'https://moneyplann.com/faq' },
  { path: '/privacy', heading: 'Privacy Policy', canonical: 'https://moneyplann.com/privacy' },
] as const

test.describe('Public pages', () => {
  for (const pageCase of publicPages) {
    test(`${pageCase.path} still renders and names its own canonical`, async ({ page }) => {
      await page.goto(pageCase.path)

      if ('testId' in pageCase) {
        await expect(page.getByTestId(pageCase.testId)).toBeVisible()
      } else {
        await expect(page.getByRole('heading', { level: 1, name: pageCase.heading })).toBeVisible()
      }
      await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', pageCase.canonical)
    })
  }

  test('moving from the homepage to login keeps the form and updates the canonical', async ({ page }) => {
    await page.goto('/')
    await expect(page.getByTestId('home-page')).toBeVisible()

    await page.getByTestId('home-cta-login').click()

    await expect(page).toHaveURL(/\/login\/?$/)
    await expect(page.getByTestId('login-email')).toBeVisible()
    await expect(page.getByTestId('login-submit')).toBeVisible()
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', 'https://moneyplann.com/login')
  })

  test('a signed-in app screen stays on the homepage canonical', async ({ page }) => {
    await loginAsE2eUser(page)

    await expect(page.getByTestId('expenses-page')).toBeVisible()
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', 'https://moneyplann.com/')

    await page.goto('/app/accounts')
    await expect(page.getByTestId('accounts-page')).toBeVisible()
    await expect(page.getByTestId('finance-nav')).toBeVisible()
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', 'https://moneyplann.com/')
  })
})
