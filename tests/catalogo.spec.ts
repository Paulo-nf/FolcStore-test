import { test, expect, type Page } from '@playwright/test';

// Produto do seed E2E: "Vaso do fluxo local", R$ 12,50, Olinda, categoria Cerâmica, 5 em estoque.
const PRODUTO = 'Vaso do fluxo local';

async function esperarConsulta(page: Page, acao: () => Promise<unknown>) {
  const resposta = page.waitForResponse(r => r.url().includes('/api/produtos?') && r.request().method() === 'GET');
  await acao();
  return new URL((await resposta).url()).searchParams;
}

test('filtros da vitrine são enviados ao backend e aplicados por ele', async ({ page }) => {
  await page.goto('/');
  const card = page.getByText(PRODUTO);
  await expect(card).toBeVisible();

  let params = await esperarConsulta(page, () => page.getByLabel('Buscar produtos').fill('VASO'));
  expect(params.get('busca')).toBe('VASO');
  await expect(card).toBeVisible();

  params = await esperarConsulta(page, () => page.getByLabel('Região').fill('recife'));
  expect(params.get('regiao')).toBe('recife');
  await expect(page.getByText('Nenhum produto encontrado.')).toBeVisible();

  params = await esperarConsulta(page, () => page.getByLabel('Região').fill('olinda'));
  await expect(card).toBeVisible();

  params = await esperarConsulta(page, () => page.getByLabel('Preço máximo (R$)').fill('12,49'));
  expect(params.get('precoMaxCentavos')).toBe('1249');
  await expect(page.getByText('Nenhum produto encontrado.')).toBeVisible();

  params = await esperarConsulta(page, () => page.getByLabel('Preço máximo (R$)').fill('12,50'));
  expect(params.get('precoMaxCentavos')).toBe('1250');
  await expect(card).toBeVisible();

  params = await esperarConsulta(page, () => page.getByLabel('Ordenar por').selectOption('preco_asc'));
  expect(params.get('ordenar')).toBe('preco_asc');

  params = await esperarConsulta(page, () => page.getByText('Só com estoque').click());
  expect(params.get('disponivel')).toBe('true');
  await expect(card).toBeVisible();

  params = await esperarConsulta(page, () => page.getByRole('button', { name: 'Cerâmica' }).click());
  expect(params.get('categoriaId')).toMatch(/^[0-9a-f-]{36}$/);
  await expect(card).toBeVisible();

  params = await esperarConsulta(page, () => page.getByRole('button', { name: 'Limpar filtros' }).click());
  expect([...params.keys()].sort()).toEqual(['limite', 'pagina']);
});

test('faixa de preço inválida avisa e não consulta o backend', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByText(PRODUTO)).toBeVisible();
  let consultas = 0;
  page.on('request', r => { if (r.url().includes('/api/produtos?')) consultas++; });
  await page.getByLabel('Preço mínimo (R$)').fill('100');
  await page.getByLabel('Preço máximo (R$)').fill('10');
  await expect(page.getByRole('alert').filter({ hasText: 'O preço mínimo não pode ser maior que o máximo.' })).toBeVisible();
  await page.waitForTimeout(600);
  expect(consultas).toBe(0);
});
