import { test, expect } from '@playwright/test';

test('report chart supports hover, keyboard exploration, and challenge switching', async ({ page }) => {
  await page.goto('/#/reports');
  const chart = page.getByRole('region', { name: 'Challenge A progress chart', exact: true });
  await expect(chart.getByRole('heading', { name: 'Insights' })).toBeVisible();
  await chart.getByRole('button', { name: 'Period 2: 117 points', exact: true }).hover();
  await expect(chart.getByRole('tooltip')).toContainText('117 pts');
  const first = chart.getByRole('button', { name: 'Period 1: 14 points', exact: true });
  await first.focus();
  await expect(chart.getByRole('tooltip')).toContainText('14 pts');
  await first.press('ArrowRight');
  await expect(chart.getByRole('button', { name: 'Period 2: 117 points', exact: true })).toBeFocused();
  await expect(chart.getByRole('tooltip')).toContainText('117 pts');
  await page.keyboard.press('Escape');
  await expect(chart.getByRole('tooltip')).toHaveCount(0);
  const before = await chart.locator('polyline').getAttribute('points');
  await page.getByRole('button', { name: 'Challenge A', exact: true }).click();
  await page.getByRole('option', { name: 'Spring Into Motion', exact: true }).click();
  const next = page.getByRole('region', { name: 'Spring Into Motion progress chart', exact: true });
  await expect(next.locator('polyline')).not.toHaveAttribute('points', before!);
  await next.getByRole('button', { name: 'Period 8: 315 points', exact: true }).focus();
  await expect(next.getByRole('tooltip')).toContainText('315 pts');
});

test('report chart fits mobile and supports tapping values', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/#/reports');
  const chart = page.getByRole('region', { name: 'Challenge A progress chart', exact: true });
  await chart.getByRole('button', { name: 'Period 4: 203 points', exact: true }).click();
  await expect(chart.getByRole('tooltip')).toContainText('203 pts');
  const box = await chart.boundingBox();
  expect(box!.x + box!.width).toBeLessThanOrEqual(390);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  await page.screenshot({ path: test.info().outputPath('reports-mobile.png'), fullPage: true });
});
