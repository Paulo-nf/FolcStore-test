// Converte os filtros da vitrine nos parâmetros do GET /produtos do backend.
// Sem aliases de caminho: os testes unitários importam este arquivo direto pelo Node.

export type OrdemCatalogo = 'recentes' | 'preco_asc' | 'preco_desc' | 'titulo';

export interface FiltrosCatalogo {
  busca: string;
  categoriaId: string;
  regiao: string;
  materiaPrima: string;
  /** Em reais, como digitado: aceita "12", "12,50" ou "12.50". */
  precoMin: string;
  precoMax: string;
  ordenar: OrdemCatalogo;
  apenasDisponiveis: boolean;
}

export const FILTROS_INICIAIS: FiltrosCatalogo = {
  busca: '', categoriaId: '', regiao: '', materiaPrima: '', precoMin: '', precoMax: '',
  ordenar: 'recentes', apenasDisponiveis: false,
};

/** Reais digitados -> centavos. undefined se vazio, NaN se inválido. */
export function reaisParaCentavos(valor: string): number | undefined {
  const texto = valor.trim().replace(/^R\$\s*/i, '');
  if (!texto) return undefined;
  if (!/^\d{1,9}([.,]\d{1,2})?$/.test(texto)) return NaN;
  return Math.round(Number(texto.replace(',', '.')) * 100);
}

export function parametrosCatalogo(filtros: FiltrosCatalogo): { params: Record<string, string>; erro: string | null } {
  const params: Record<string, string> = {};
  for (const campo of ['busca', 'categoriaId', 'regiao', 'materiaPrima'] as const) {
    const valor = filtros[campo].trim();
    if (valor) params[campo] = valor;
  }
  const minimo = reaisParaCentavos(filtros.precoMin);
  const maximo = reaisParaCentavos(filtros.precoMax);
  if (Number.isNaN(minimo) || Number.isNaN(maximo)) {
    return { params, erro: 'Preço: use apenas números, como 50 ou 49,90.' };
  }
  if (minimo !== undefined && maximo !== undefined && minimo > maximo) {
    return { params, erro: 'O preço mínimo não pode ser maior que o máximo.' };
  }
  if (minimo !== undefined) params.precoMinCentavos = String(minimo);
  if (maximo !== undefined) params.precoMaxCentavos = String(maximo);
  if (filtros.ordenar !== 'recentes') params.ordenar = filtros.ordenar;
  if (filtros.apenasDisponiveis) params.disponivel = 'true';
  return { params, erro: null };
}
