import test from 'node:test';
import assert from 'node:assert/strict';
import { imagemDoProduto, IMAGEM_PADRAO } from '../src/services/imagemProduto.ts';

test('usa a primeira imagem da galeria do backend', () => {
  assert.equal(imagemDoProduto({ galeriaImagens: ['https://a/1.jpg', 'https://a/2.jpg'], imagem: 'https://velha.jpg' }), 'https://a/1.jpg');
});

test('cai nos campos do json-server quando a galeria está vazia', () => {
  assert.equal(imagemDoProduto({ galeriaImagens: [], linkImagens: ['https://link.jpg'] }), 'https://link.jpg');
  assert.equal(imagemDoProduto({ galeriaImagens: [''], imagem: 'https://imagem.jpg' }), 'https://imagem.jpg');
});

test('sem nenhuma imagem usa o placeholder de public/', () => {
  assert.equal(imagemDoProduto({}), IMAGEM_PADRAO);
  assert.equal(IMAGEM_PADRAO, '/placeholder-product.svg');
});
