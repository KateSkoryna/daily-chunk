export async function waitForSectionDone(page, badge) {
  const continueButton = page
    .getByRole('button', { name: 'Continue', exact: true })
    .locator('visible=true');
  await continueButton.waitFor();
  await page.waitForTimeout(500);
  await continueButton.click();
  await page.waitForURL('**/lesson/done', { timeout: 15000 });
  await page.getByText(badge, { exact: true }).waitFor();
}

export async function goToNextSection(page, path) {
  await page.getByRole('button', { name: 'Next section →' }).click();
  await page.waitForURL(`**${path}`);
}

export async function finishFlashcardsUpToDone(page) {
  await page.getByRole('button', { name: 'Next card' }).click();
  await page.getByText('Card 2 of 3').waitFor();
  await page.getByRole('button', { name: 'Next card' }).click();
  await page.getByText('Card 3 of 3').waitFor();
  await waitForSectionDone(page, 'Sheriff badge: 1 of 7');
}

export async function finishFlashcards(page) {
  await finishFlashcardsUpToDone(page);
  await goToNextSection(page, '/lesson/crossword');
}
