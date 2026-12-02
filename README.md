<div align="center">

# 🏺 FolcStore — Marketplace de Artesanato

**Plataforma de comércio eletrônico para valorização e comercialização da produção artesanal regional**

[![Next.js](https://img.shields.io/badge/Next.js-16.3-black?style=for-the-badge&logo=next.js&logoColor=white)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19.2-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)](https://react.dev/)
[![Chakra UI](https://img.shields.io/badge/Chakra_UI-v3-319795?style=for-the-badge&logo=chakraui&logoColor=white)](https://chakra-ui.com/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.0-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)

</div>

---

## 📖 Descrição

O **FolcStore** é um marketplace desenvolvido para conectar mestres e cooperativas de artesanato diretamente a compradores em escala nacional. No comércio tradicional de artesanato, pequenos produtores enfrentam barreiras severas de visibilidade, dispersão de catálogo e perda de margem de lucro para intermediários.

A aplicação soluciona esses problemas ao estruturar:
* **Vitrine Cultural Especializada:** descoberta de produtos por categoria, técnica tradicional, matéria-prima, região de produção e faixa de preço.
* **Canal Direto do Artesão:** gestão de catálogo com suporte a obras únicas (estoque único) e produção em lote (com prazo de fabricação), além do fluxo de envio com código de rastreio.
* **Experiência de Compra Integrada:** carrinho persistente, múltiplos endereços de entrega, pagamento simulado (Pix e Cartão de Crédito) e avaliações pós-entrega que formam a reputação do artesão.

Este repositório é o **frontend**. A API fica no repositório
[`folcstore-backend`](https://github.com/pedrofalcaos/folcstore-backend) (Express + Prisma).

---

## 👥 Integrantes

* **Enzo Amorim** — Full Stack Developer
* **Heitor Jalfim** — Full Stack Developer & Techleader
* **Luiz Xavier** — Full Stack Developer & UI/UX
* **Manoel Henrique** — Full Stack Developer & Arquiteto de banco de dados
* **Paulo Nery da Fonseca** — Full Stack Developer
* **Rodrigo Souza** — Full Stack Developer & DevOps
* **Thomaz Barros** — Administrador de banco de dados

---

## 🛠️ Tecnologias

* **Framework:** Next.js 16 (App Router com Turbopack) e React 19
* **Linguagem:** TypeScript
* **Componentes:** Chakra UI v3, Emotion e React Icons
* **Estado:** Zustand (`persist` no LocalStorage para sessão e carrinho, sincronizado com o carrinho do backend)
* **HTTP:** Axios, com o JWT da sessão em cada requisição
* **Backend:** API Express + Prisma (SQLite local, PostgreSQL no deploy) e serviço Python de recomendações
* **Testes:** `node:test` (unitários) e Playwright (ponta a ponta)

---

## 💻 Como Executar Localmente

### Pré-requisitos
* **Node.js** 22.12 ou superior
* O backend clonado na **pasta irmã** `../folcstore-backend` (os testes E2E dependem disso)

```text
pasta-do-projeto/
  folcstore-backend/
  folcstore-frontend/
```

### 1. Backend
Siga o README do backend: `npm ci`, criar o `.env`, `npm run db:generate`,
`npm run db:migrate`, `npm run db:seed` e `npm run dev`. A API fica em
http://localhost:3003/api. Para as recomendações, rode também `npm run recommender`
no backend (porta 3004); sem ele, a área do cliente usa sugestões locais.

### 2. Frontend
```bash
npm ci
cp .env.example .env.local   # PowerShell: Copy-Item .env.example .env.local
npm run dev
```

Abra http://localhost:3000. Entre com as contas do seed do backend
(`comprador@example.com`, `artesao@example.com`, `admin@example.com`, senha
`SEED_PASSWORD` do `.env` do backend) ou crie uma conta em `/customer/register`.

O pagamento é apenas simulado; nenhum dado de cartão real é necessário.

### Massa do Plano de Testes
Para usar as contas e os 180 produtos do `base-db.json` (`comprador@gmail.com`,
`artesao1@folcstore.com.br`, `admin@gmail.com`...), rode no backend
`npm run db:importar-base -- --reset`. As senhas são a `SEED_PASSWORD` do backend,
não `senha`, porque o backend exige no mínimo 8 caracteres.

## 🔧 Variáveis de Ambiente

| Variável | Para que serve | Padrão |
| --- | --- | --- |
| `NEXT_PUBLIC_BACKEND_URL` | URL da API Express, terminada em `/api` | `http://localhost:3003/api` |

Por começar com `NEXT_PUBLIC_`, o valor entra no build: no deploy, defina a variável
antes de gerar o build.

## 🧪 Testes

| Comando | O que roda |
| --- | --- |
| `npm run test:unit` | Testes unitários (`tests/*.test.mjs`): validação do cadastro, filtros do catálogo e recomendações locais |
| `npm run test:e2e` | Playwright: cadastro, compra, catálogo com filtros e recomendações. Sobe sozinho o backend da pasta irmã com um banco temporário (porta 3103) e o Next na porta 3100 |
| `npm run test:plano` | Plano de Testes E2 (TC01–TC17) com a massa do `base-db.json`, nas portas 3200/3203 |
| `npm run build` | Build de produção, que também checa os tipos |
| `npx eslint .` | Lint |

Os testes Playwright usam o Google Chrome instalado (`channel: 'chrome'`). O
`test:plano` precisa do script `tests/iniciar-plano.mjs` do backend, que ainda não
está no `main` do backend. O TC10 fica marcado como `fixme`: o checkout não tem
campos de cartão.

## ✨ Funcionalidades

### 🛍️ Comprador
- [x] **Vitrine:** busca por nome ou descrição; filtros por categoria, região, matéria-prima, faixa de preço e estoque; ordenação por data, preço ou nome. Todos os filtros são aplicados pelo backend.
- [x] **Detalhes da peça:** galeria, técnica, região e estoque restante considerando o carrinho.
- [x] **Carrinho:** persistido no navegador e no backend, com controle de quantidade.
- [x] **Checkout:** múltiplos endereços, pagamento simulado (Cartão de Crédito ou Pix), pedido idempotente.
- [x] **Meus pedidos:** situação de entrega por item, código de rastreio, confirmação de recebimento e avaliação (nota 0 a 10, comentário de até 2000 caracteres).
- [x] **Recomendações:** "Recomendados para Você", vindos do serviço Python pelo backend, com sugestões locais se o serviço falhar.

### 🏺 Artesão
- [x] **Cadastro e perfil público:** região de produção, biografia e nota média das avaliações.
- [x] **Vendas:** pedidos recebidos com dados de entrega e declaração de postagem com código de rastreio (`AB123456789BR`).
- [x] **Produtos:** formulários de Peça Única (estoque 0 ou 1) e Produção em Lote (estoque e prazo de fabricação), com categorias cadastradas no backend.

### 📊 Administrador
- [x] **Painel:** faturamento, transações, peças vendidas e entregas pendentes, calculados sobre os últimos 100 pedidos.
- [x] **Proteção de rotas:** cada área exige login com o perfil certo.

## 🗂️ Estrutura

```text
src/
  app/                  páginas (App Router), agrupadas por perfil
    customer/           área do comprador
    artesao/            área do artesão e perfil público (/artesao/[slug])
    admin/              painel administrativo
    product/[slug]/     detalhe do produto
    components/         componentes compartilhados
  services/             chamadas à API (backendApi.ts configura o Axios e o JWT)
  store/                Zustand: sessão e carrinho
  types/                tipos compartilhados
tests/                  testes unitários (*.test.mjs) e E2E (*.spec.ts, plano/)
```

A API usa rotas em português (`/produtos`), preços em centavos e listas paginadas
(`{ dados, pagina, limite, total, totalPaginas }`). Os services convertem para os
tipos da interface (preço em reais). O contrato completo está no Swagger do backend
(`/api-docs`).

O `json-server` (`npm run produzirDB`, `npm run api`, `npm run dev:full`) e o
`base-db.json` foram a API simulada da primeira avaliação. Hoje o `base-db.json`
serve só como massa do Plano de Testes.

## 🌐 Deploy

A versão publicada em https://folcstore-web.onrender.com ainda é a da primeira
avaliação, que usa o `json-server` (https://folcstore-api.onrender.com). Para
publicar a versão atual:

1. Publique o backend (Render + PostgreSQL), conforme `docs/deploy-pi4-205.md` do backend.
2. Confira `https://<backend>/api/health`.
3. No serviço do frontend, defina `NEXT_PUBLIC_BACKEND_URL=https://<backend>/api`
   e gere um novo build (`npm ci && npm run build`, execução com `npm start`).
4. Cadastre `FRONTEND_URL` no backend com a URL pública do frontend (CORS).

## 🎥 Vídeo Demonstrativo

Fluxos de compra, cadastro de produtos e gestão de entregas (primeira avaliação):
https://youtu.be/_nkHeusjHcM

## 📄 Documentação

- [Requisitos](docs/requirements.md), [produto](docs/product.md) e [design](docs/design.md) do módulo de recomendação
- [Declaração de uso de IA](docs/uso-de-ia.md)
