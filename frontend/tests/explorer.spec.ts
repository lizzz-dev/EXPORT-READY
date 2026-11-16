import { test, expect, type Page } from '@playwright/test';
import { en, roman, urdu } from '../src/i18n/messages';

const sourceEndpoint = '/api/v1/sources?limit=20&offset=0';
const heading = (page: Page) => page.locator('h1');

test('real API records, sections, citations and source-to-ontology traversal', async ({ page, request }) => {
  const sources = await request.get(sourceEndpoint);
  expect(sources.ok()).toBeTruthy();
  const body = await sources.json();
  expect(body.mode).toBe('SYNTHETIC_ONLY'); expect(body.data.length).toBeGreaterThan(0);
  const source = body.data[0];
  const raw = await (await request.get(`/api/v1/sources/${source.id}/sections`)).json();
  await page.goto('/library');
  await expect(heading(page)).toHaveText(en.library);
  await expect(page.getByText(en.demoTitle, { exact: true })).toBeVisible();
  await page.getByRole('link', { name: source.title, exact: true }).click();
  await expect(heading(page)).toHaveText(en.sourceDetails);
  await expect(page.getByRole('heading', { name: source.title })).toBeVisible();
  await expect(page.locator('blockquote')).toHaveText(raw.data[0].section_text);
  await page.getByText(en.checksum, { exact: true }).click();
  await expect(page.locator('.fingerprint')).toHaveText(raw.data[0].text_sha256);
  await expect(page.locator('.source-reference')).toContainText(source.original_url);
  await expect(page.locator('.source-reference a')).toHaveCount(0); // example.invalid is not an official link.
  await expect(page.locator('.connection')).toHaveCount(1);
  await page.getByRole('link', { name: en.connections, exact: true }).click();
  await expect(page.locator('.connection-path')).toContainText('SYNTHETIC');
  await page.getByRole('link', { name: en.concepts, exact: true }).click();
  await expect(page.locator('.concept-record')).toHaveCount(3);
});

test('client filters are explicit, resettable and never sent as unsupported API parameters', async ({ page }) => {
  const urls: string[] = [];
  page.on('request', req => { if (req.url().includes('/api/')) urls.push(req.url()); });
  await page.goto('/sources');
  await expect(page.locator('tbody tr')).toHaveCount(1);
  await page.getByLabel(en.search, { exact: true }).fill('no-such-demo-source');
  await expect(page.getByRole('heading', { name: en.noMatches })).toBeVisible();
  await page.getByRole('button', { name: en.clear }).click();
  await expect(page.locator('tbody tr')).toHaveCount(1);
  await page.getByLabel(en.reviewFilter).selectOption('rejected');
  await expect(page.getByRole('heading', { name: en.noMatches })).toBeVisible();
  expect(urls.every(url => !url.includes('no-such') && !url.includes('review='))).toBeTruthy();
  await page.getByRole('link', { name: en.concepts, exact: true }).click();
  await expect(page.locator('.concept-record')).toHaveCount(3);
  await page.getByLabel(en.typeFilter).selectOption('evidence_kind');
  await expect(page.locator('.concept-record')).toHaveCount(1);
});

for (const [locale, dictionary, direction] of [
  ['en', en, 'ltr'], ['ur-Latn-PK', roman, 'ltr'], ['ur-PK', urdu, 'rtl'],
] as const) {
  test(`${locale}: translated screens, safety notices, preference persistence and original citations`, async ({ page }) => {
    await page.goto('/sources');
    await page.locator('#language').selectOption(locale);
    await expect(page.locator('html')).toHaveAttribute('lang', locale);
    await expect(page.locator('html')).toHaveAttribute('dir', direction);
    await expect(heading(page)).toHaveText(dictionary.sources);
    await expect(page.getByText(dictionary.demoNotice, { exact: true })).toBeVisible();
    const title = page.locator('tbody tr:first-child td:first-child a');
    const original = await title.textContent();
    const href = await title.getAttribute('href');
    expect(original).toContain('SYNTHETIC');
    await title.click();
    await expect(heading(page)).toHaveText(dictionary.sourceDetails);
    await expect(page.locator('.source-summary h2')).toHaveText(original ?? '');
    await expect(page.locator('blockquote')).toContainText('SYNTHETIC test passage');
    await expect(page.locator('blockquote')).toHaveAttribute('dir', 'ltr');
    const fingerprint = page.locator('.fingerprint');
    await page.getByText(dictionary.checksum, { exact: true }).click();
    const digest = await fingerprint.textContent();
    await page.reload();
    await expect(page.locator('html')).toHaveAttribute('dir', direction);
    await expect(heading(page)).toHaveText(dictionary.sourceDetails);
    await page.getByText(dictionary.checksum, { exact: true }).click();
    await expect(fingerprint).toHaveText(digest ?? '');
    expect(page.url()).toContain(href ?? '/sources/');
    await page.getByRole('link', { name: dictionary.concepts, exact: true }).click();
    await expect(heading(page)).toHaveText(dictionary.concepts);
    await expect(page.locator('.concept-record')).toHaveCount(3);
    await page.getByRole('link', { name: dictionary.connections, exact: true }).click();
    await expect(heading(page)).toHaveText(dictionary.connections);
    await expect(page.locator('.connection')).toHaveCount(1);
    await page.getByRole('link', { name: dictionary.library, exact: true }).click();
    await expect(heading(page)).toHaveText(dictionary.library);
  });
}

test('loading state and an empty successful response', async ({ page }) => {
  let release: () => void = () => {};
  const wait = new Promise<void>(resolve => { release = resolve; });
  await page.route('**/api/v1/sources?*', async route => {
    await wait;
    await route.fulfill({ json: { mode: 'SYNTHETIC_ONLY', data: [] } });
  });
  await page.goto('/sources');
  await expect(page.getByRole('status')).toHaveText(en.loading);
  release();
  await expect(page.getByRole('heading', { name: en.emptyTitle })).toBeVisible();
  await expect(page.getByRole('button', { name: en.next, exact: true })).toBeDisabled();
});

test('safe failure rendering, retry, and no backend error leakage', async ({ page }) => {
  let broken = true;
  await page.route('**/api/v1/sources?*', async route => {
    if (broken) await route.fulfill({ status: 503, body: 'SECRET_SQL_ERROR <script>bad()</script>' });
    else await route.continue();
  });
  await page.goto('/sources');
  await expect(page.getByRole('alert')).toContainText(en.errorTitle);
  await expect(page.locator('body')).not.toContainText('SECRET_SQL_ERROR');
  broken = false;
  await page.getByRole('button', { name: en.retry }).click();
  await expect(page.locator('tbody tr')).toHaveCount(1);
});

test('reject unmarked/real content and invalid response contracts', async ({ page }) => {
  await page.route('**/api/v1/sources?*', route => route.fulfill({ json: { mode: 'VERIFIED', data: [] } }));
  await page.goto('/sources');
  await expect(page.getByRole('alert')).toContainText(en.invalidTitle);
  await page.unrouteAll();
  await page.route('**/api/v1/sources?*', async route => {
    const response = await route.fetch(); const body = await response.json();
    body.data[0].is_synthetic = false;
    await route.fulfill({ json: body });
  });
  await page.reload();
  await expect(page.getByRole('alert')).toContainText(en.invalidTitle);
});

test('server text is escaped and unsafe reference schemes are refused', async ({ page }) => {
  await page.route('**/api/v1/sources?*', async route => {
    const response = await route.fetch(); const body = await response.json();
    body.data[0].title = '<img src=x onerror="window.INJECTED=true">';
    await route.fulfill({ json: body });
  });
  await page.goto('/sources');
  await expect(page.locator('tbody')).toContainText('<img src=x');
  await expect(page.locator('tbody img')).toHaveCount(0);
  expect(await page.evaluate(() => 'INJECTED' in window)).toBeFalsy();
  await page.unrouteAll();
  await page.route('**/api/v1/sources?*', async route => {
    const response = await route.fetch(); const body = await response.json();
    body.data[0].original_url = 'javascript:alert(1)'; await route.fulfill({ json: body });
  });
  await page.reload(); await expect(page.getByRole('alert')).toContainText(en.invalidTitle);
});

test('keyboard navigation, deep-link refresh and unknown routes', async ({ page }) => {
  await page.goto('/library');
  await page.keyboard.press('Tab');
  await expect(page.getByRole('link', { name: en.skip })).toBeFocused();
  await page.keyboard.press('Enter'); await expect(page.locator('main')).toBeFocused();
  await page.getByRole('link', { name: en.sources, exact: true }).click();
  await expect(heading(page)).toBeFocused();
  await expect(page.getByRole('link', { name: en.sources, exact: true })).toHaveAttribute('aria-current', 'page');
  await page.locator('tbody a').click(); await page.reload();
  await expect(heading(page)).toHaveText(en.sourceDetails);
  await page.goto('/not-a-module'); await expect(heading(page)).toHaveText(en.notFound);
});

test('desktop and tablet RTL layouts preserve reading order and stay within viewport', async ({ page }, testInfo) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto('/library'); await expect(page.locator('tbody tr')).toHaveCount(1);
  await page.screenshot({ path: testInfo.outputPath('library-en.png'), fullPage: true });
  await page.getByRole('link', { name: en.concepts, exact: true }).click();
  await expect(page.locator('.concept-record')).toHaveCount(3);
  await page.screenshot({ path: testInfo.outputPath('concepts-en.png'), fullPage: true });
  await page.getByRole('link', { name: en.connections, exact: true }).click();
  await expect(page.locator('.connection')).toHaveCount(1);
  await page.screenshot({ path: testInfo.outputPath('connections-en.png'), fullPage: true });
  await page.getByRole('link', { name: en.library, exact: true }).click();
  await page.locator('#language').selectOption('ur-Latn-PK');
  await expect(heading(page)).toHaveText(roman.library);
  await page.screenshot({ path: testInfo.outputPath('library-roman.png'), fullPage: true });
  await page.locator('#language').selectOption('ur-PK');
  await expect(heading(page)).toHaveText(urdu.library);
  const sidebar = await page.locator('.sidebar').boundingBox();
  const main = await page.locator('main').boundingBox();
  expect(sidebar!.x).toBeGreaterThan(main!.x);
  await page.screenshot({ path: testInfo.outputPath('library-ur.png'), fullPage: true });
  await page.setViewportSize({ width: 768, height: 1024 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBeTruthy();
  await page.getByRole('link', { name: urdu.sources, exact: true }).click();
  await page.locator('tbody a').click(); await expect(page.locator('blockquote')).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBeTruthy();
  await page.screenshot({ path: testInfo.outputPath('source-tablet-ur.png'), fullPage: true });
});

test('requests stay local and the development proxy preserves backend denials', async ({ page, request }) => {
  const external: string[] = [];
  page.on('request', req => { if (!req.url().startsWith('http://127.0.0.1:5173/')) external.push(req.url()); });
  await page.goto('/library'); await expect(page.locator('tbody tr')).toHaveCount(1);
  expect(external).toEqual([]);
  expect((await request.get('/health')).status()).toBe(200);
  expect((await request.get('/api/v1/sources?factoryId=other')).status()).toBe(400);
  expect((await request.post('/api/v1/sources')).status()).toBe(405);
  expect((await request.get('/api/v1/evidence')).status()).toBe(404);
  expect((await request.get('/api/v1/sources', { headers: { Origin: 'https://evil.example' } })).status()).toBe(403);
  expect((await request.get('/api/v1/sources', { headers: { Host: 'rebind.example:5173' } })).status()).toBe(403);
  const secret = await request.get('/@fs/D:/fyp/Export-Ready/.env');
  expect([403, 404]).toContain(secret.status());
  expect(await secret.text()).not.toContain('KB_OWNER_PASSWORD=');
});

test('translation catalogs cover identical nonempty keys and invalid preferences fall back safely', async ({ page }) => {
  expect(Object.keys(roman).sort()).toEqual(Object.keys(en).sort());
  expect(Object.keys(urdu).sort()).toEqual(Object.keys(en).sort());
  expect([...Object.values(roman), ...Object.values(urdu)].every(value => value.trim().length > 0)).toBeTruthy();
  await page.addInitScript(() => localStorage.setItem('exportready.locale', 'unsupported'));
  await page.goto('/library'); await expect(page.locator('html')).toHaveAttribute('lang', 'en');
});
