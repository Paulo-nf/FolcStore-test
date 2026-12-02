import { test } from 'node:test';
import assert from 'node:assert/strict';
import { FILTROS_INICIAIS, parametrosCatalogo, reaisParaCentavos } from '../src/services/filtrosCatalogo.ts';

test('sem filtros não envia parâmetros', () => {
  assert.deepEqual(parametrosCatalogo(FILTROS_INICIAIS), { params: {}, erro: null });
});

test('texto vai sem espaços nas pontas e campos vazios ficam de fora', () => {
  const { params } = parametrosCatalogo({ ...FILTROS_INICIAIS, busca: '  vaso ', regiao: ' ', materiaPrima: 'Argila' });
  assert.deepEqual(params, { busca: 'vaso', materiaPrima: 'Argila' });
});

test('preço em reais vira centavos, com vírgula ou ponto', () => {
  assert.equal(reaisParaCentavos('50'), 5000);
  assert.equal(reaisParaCentavos('49,90'), 4990);
  assert.equal(reaisParaCentavos('R$ 0.5'), 50);
  assert.equal(reaisParaCentavos(''), undefined);
  for (const invalido of ['abc', '-5', '1,999', '1.000,00']) assert.ok(Number.isNaN(reaisParaCentavos(invalido)), invalido);
  const { params } = parametrosCatalogo({ ...FILTROS_INICIAIS, precoMin: '10', precoMax: '99,99' });
  assert.deepEqual(params, { precoMinCentavos: '1000', precoMaxCentavos: '9999' });
});

test('faixa de preço inválida não gera consulta', () => {
  assert.match(parametrosCatalogo({ ...FILTROS_INICIAIS, precoMin: '100', precoMax: '10' }).erro, /mínimo/);
  assert.match(parametrosCatalogo({ ...FILTROS_INICIAIS, precoMin: 'dez' }).erro, /apenas números/);
});

test('ordenação padrão e disponibilidade só são enviadas quando mudam', () => {
  assert.deepEqual(parametrosCatalogo({ ...FILTROS_INICIAIS, ordenar: 'preco_asc', apenasDisponiveis: true }).params,
    { ordenar: 'preco_asc', disponivel: 'true' });
});
