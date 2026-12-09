import { expect, test } from '@playwright/test';

test.describe('Phase 0 smoke test', () => {
  test('renders mobile launcher and bottom tabs at 360px', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByRole('heading', { name: /Practise your next interview/i })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Start practice' })).toBeVisible();

    await page.getByRole('button', { name: /Help/i }).click();
    await expect(page.getByRole('heading', { name: /Help & guide/i })).toBeVisible();

    await page.getByRole('button', { name: /Progress/i }).click();
    await expect(page.getByRole('heading', { name: /Your progress/i })).toBeVisible();
  });

  test('worker health endpoint responds in mock mode', async ({ request }) => {
    const res = await request.get('http://127.0.0.1:8787/api/health');
    expect(res.ok()).toBeTruthy();
    const body = await res.json();
    expect(body.ok).toBe(true);
    expect(body.mode).toBe('mock');
  });
});
