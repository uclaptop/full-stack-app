import { expect, test } from '@playwright/test';

const username = process.env.E2E_ADMIN_USERNAME || 'admin';
const password = process.env.E2E_ADMIN_PASSWORD || 'UC@admin2024';

test('admin can upload a local image and publish its price to the storefront', async ({ page }) => {
  await page.goto('/uclaptop');
  await page.getByPlaceholder('admin').fill(username);
  await page.getByPlaceholder('••••••••').fill(password);
  await page.getByRole('button', { name: /secure access/i }).click();
  await expect(page).toHaveURL(/\/uclaptop\/dashboard$/);

  await page.getByRole('button', { name: /create product/i }).click();
  const productName = `Playwright Product ${Date.now()}`;
  const price = '1234';
  await page.getByTestId('product-name-input').fill(productName);
  await page.getByTestId('product-specs-input').fill('Test specification');
  await page.getByTestId('product-price-input').fill(price);
  await page.getByTestId('product-mrp-input').fill('2500');
  await page.getByRole('button', { name: /local device/i }).first().click();

  const png = Buffer.from(
    'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=',
    'base64',
  );
  await page.getByTestId('image-upload-input').first().setInputFiles({
    name: 'product.png',
    mimeType: 'image/png',
    buffer: png,
  });
  await expect(page.getByTestId('image-uploader').first().getByAltText('Preview')).toBeVisible();

  await page.getByTestId('save-product-button').click();
  await expect(page.getByText(productName)).toBeVisible();

  await page.goto('/products');
  await expect(page.getByText(productName).first()).toBeVisible();
  await expect(page.getByText(/Rs\.\s*1,234\.00/).first()).toBeVisible();
});
