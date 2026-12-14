import { test, expect } from '@playwright/test';

test('deleting challenges requires confirmation and persists through reload and dashboard navigation', async ({ page }) => {
  await page.goto('/#/add-challenge');
  await page.getByLabel('Challenge Name *').fill('Draft to remove');
  await page.getByRole('button', { name: 'Save Draft', exact: true }).click();
  const draft = page.getByRole('row').filter({ hasText: 'Draft to remove' });
  await draft.getByRole('button', { name: 'Edit Draft to remove', exact: true }).click();
  await page.getByRole('button', { name: 'Delete Challenge', exact: true }).click();
  const dialog = page.getByRole('dialog', { name: 'Delete challenge', exact: true });
  await expect(dialog).toContainText('Draft to remove');
  await dialog.getByRole('button', { name: 'Cancel', exact: true }).click();
  await expect(page.getByLabel('Challenge Name *')).toHaveValue('Draft to remove');
  await page.getByRole('button', { name: 'Delete Challenge', exact: true }).click();
  await page.keyboard.press('Escape');
  await expect(dialog).toHaveCount(0);
  await expect(page.getByLabel('Challenge Name *')).toHaveValue('Draft to remove');
  for (const name of ['Draft to remove', 'Spring Into Motion 2026', '10K Daily Habit Quest', 'New Year Step Marathon']) {
    await page.goto('/#/challenges');
    await expect(page.getByRole('button', { name: 'Delete Challenge', exact: true })).toHaveCount(0);
    await page.getByRole('button', { name: `Edit ${name}`, exact: true }).click();
    await page.getByRole('button', { name: 'Delete Challenge', exact: true }).click();
    await expect(dialog).toContainText(name);
    await dialog.getByRole('button', { name: 'Delete Challenge', exact: true }).click();
    await expect(page).toHaveURL(/#\/challenges$/);
    await expect(page.getByRole('row').filter({ hasText: name })).toHaveCount(0);
    await page.reload();
    await expect(page.getByRole('row').filter({ hasText: name })).toHaveCount(0);
  }
  await expect(page.getByRole('button', { name: 'All challenges (0)', exact: true })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'No challenges to show' })).toBeVisible();
  await page.goto('/#/dashboard');
  await expect(page.getByRole('region', { name: 'Scheduled Challenges' })).toContainText('No scheduled challenges yet');
});

test('failed deletion keeps the challenge and allows retry', async ({ page }) => {
  await page.goto('/#/challenges');
  await page.getByRole('button', { name: 'Edit Spring Into Motion 2026', exact: true }).click();
  await page.getByLabel('Challenge Name *').fill('Unsaved changes');
  await page.getByRole('button', { name: 'Delete Challenge', exact: true }).click();
  await page.evaluate(() => {
    const original = Storage.prototype.setItem;
    Storage.prototype.setItem = function (key, value) {
      Storage.prototype.setItem = original;
      throw new Error(`Cannot save ${key}: ${value.length}`);
    };
  });
  const dialog = page.getByRole('dialog', { name: 'Delete challenge', exact: true });
  await dialog.getByRole('button', { name: 'Delete Challenge', exact: true }).click();
  await expect(dialog.getByRole('alert')).toContainText('Unable to delete');
  await expect(page.getByLabel('Challenge Name *')).toHaveValue('Unsaved changes');
  await dialog.getByRole('button', { name: 'Delete Challenge', exact: true }).click();
  await expect(page).toHaveURL(/#\/challenges$/);
  await expect(dialog).toHaveCount(0);
  await page.reload();
  await expect(page.getByRole('row').filter({ hasText: 'Spring Into Motion 2026' })).toHaveCount(0);
});

test('drafts persist, reopen with settings, publish, and update without duplicates', async ({ page }) => {
  await page.goto('/#/dashboard');
  await expect(page.getByRole('heading', { name: 'Scheduled Challenges' })).toBeVisible();
  await page.getByRole('region', { name: 'Scheduled Challenges' }).getByRole('link', { name: 'See all' }).click();
  await page.getByRole('button', { name: '+ New Challenge', exact: true }).click();
  await page.getByLabel('Challenge Name *').fill('Winter Wellness');
  await page.getByLabel('Description & Objectives').fill('Move every day');
  await page.getByLabel('Challenge Type').selectOption('HABIT');
  await page.getByRole('button', { name: 'Save Draft', exact: true }).click();
  await expect(page).toHaveURL(/#\/challenges$/);
  await page.reload();
  await page.getByRole('button', { name: 'Drafts', exact: false }).click();
  const card = page.getByRole('row').filter({ hasText: 'Winter Wellness' });
  await expect(card).toContainText('Draft');
  await card.getByRole('button', { name: 'Edit Winter Wellness', exact: true }).click();
  await page.reload();
  await expect(page.getByLabel('Description & Objectives')).toHaveValue('Move every day');
  await expect(page.getByLabel('Challenge Type')).toHaveValue('HABIT');
  await expect(page.getByLabel('Target Team Count')).toHaveCount(0);
  await page.getByLabel('Registration Deadline *').fill('2026-12-03');
  await page.getByLabel('Start Date *').fill('2026-12-02');
  await page.getByLabel('End Date *').fill('2026-12-30');
  await page.getByRole('button', { name: 'Publish Challenge', exact: true }).click();
  await expect(page.getByRole('alert')).toContainText('Registration must close');
  await page.getByLabel('Registration Deadline *').fill('2026-12-01');
  await page.getByRole('button', { name: 'Publish Challenge', exact: true }).click();
  await page.getByRole('button', { name: 'Continue', exact: true }).click();
  await expect(page.getByRole('row').filter({ hasText: 'Winter Wellness' })).toContainText('Published');
  await page.getByRole('button', { name: 'Edit Winter Wellness', exact: true }).click();
  await expect(page.getByRole('button', { name: 'Save Draft', exact: true })).toHaveCount(0);
  await page.getByLabel('Challenge Name *').fill('Winter Wellness Updated');
  await page.getByRole('button', { name: 'Save Changes', exact: true }).click();
  await page.reload();
  await expect(page.getByRole('row').filter({ hasText: 'Winter Wellness' })).toHaveCount(1);
  await expect(page.getByRole('row').filter({ hasText: 'Winter Wellness' })).toContainText('Winter Wellness Updated');
});

test('blank drafts can be saved and missing challenges cannot be overwritten', async ({ page }) => {
  await page.goto('/#/add-challenge');
  await page.getByRole('button', { name: 'Save Draft', exact: true }).click();
  await expect(page.getByRole('row').filter({ hasText: 'Untitled challenge' })).toBeVisible();
  await page.goto('/#/edit-challenge?id=missing');
  await expect(page.getByRole('alert')).toContainText('Challenge not found');
  await expect(page.getByRole('button', { name: 'Publish Challenge', exact: true })).toBeDisabled();
});

test('failed persistence leaves the form open with a retryable error', async ({ page }) => {
  await page.goto('/#/add-challenge');
  await page.getByLabel('Challenge Name *').fill('Keep my work');
  await page.evaluate(() => { Storage.prototype.setItem = () => { throw new Error('Storage full'); }; });
  await page.getByRole('button', { name: 'Save Draft', exact: true }).click();
  await expect(page.getByRole('alert')).toContainText('Unable to save');
  await expect(page.getByLabel('Challenge Name *')).toHaveValue('Keep my work');
  await expect(page.getByRole('button', { name: 'Save Draft', exact: true })).toBeEnabled();
});

for (const route of ['challenges', 'add-challenge']) {
  test(`${route} fits a mobile viewport`, async ({ page }, testInfo) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(`/#/${route}`);
    await expect(page.getByRole('heading', { name: route === 'challenges' ? 'Challenges' : 'Create New Challenge', exact: true })).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
    await page.screenshot({ path: testInfo.outputPath(`${route}-mobile.png`), fullPage: true });
  });
}


test('dashboard previews four recent published challenges and See all opens the full list', async ({ page }) => {
  await page.addInitScript(() => {
    const records = Array.from({ length: 6 }, (_, index) => ({
      id: `preview-${index}`, name: `Recent Challenge ${index + 1}`, status: 'PUBLISHED',
      description: '', challengeType: 'TEAM', scoringMethod: 'TOTAL_POINTS', teamCount: 4,
      registrationDeadline: '2026-12-01', startDate: '2026-12-02', endDate: '2026-12-30', stepsPointsRate: 1000,
    }));
    localStorage.setItem('movespring-challenges-v1', JSON.stringify([{ ...records[0], id: 'draft', name: 'Private draft', status: 'DRAFT' }, ...records]));
  });
  await page.goto('/#/dashboard');
  const preview = page.getByRole('region', { name: 'Scheduled Challenges' });
  await expect(preview.locator('.md-sched-row')).toHaveCount(4);
  await expect(preview).toContainText('Recent Challenge 1');
  await expect(preview).toContainText('Recent Challenge 4');
  await expect(preview).not.toContainText('Recent Challenge 5');
  await expect(preview).not.toContainText('Private draft');
  await preview.getByRole('link', { name: 'See all' }).click();
  await expect(page).toHaveURL(/#\/challenges$/);
  await expect(page.getByRole('table', { name: 'Challenges', exact: true }).locator('tbody tr')).toHaveCount(7);
  await expect(page.getByRole('row').filter({ hasText: 'Recent Challenge 6' })).toBeVisible();
});
