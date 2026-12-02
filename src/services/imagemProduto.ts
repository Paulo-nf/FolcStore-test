/** Imagem exibida quando o produto não tem nenhuma (arquivo em public/). */
export const IMAGEM_PADRAO = '/placeholder-product.svg';

interface ComImagens {
  galeriaImagens?: string[];
  /** Campos do json-server antigo, mantidos para itens salvos antes da migração. */
  linkImagens?: string[];
  imagem?: string;
}

/** Primeira imagem do produto: a galeria do backend, depois os campos antigos, por fim o placeholder. */
export function imagemDoProduto(produto: ComImagens): string {
  return produto.galeriaImagens?.find(Boolean) || produto.linkImagens?.find(Boolean) || produto.imagem || IMAGEM_PADRAO;
}
