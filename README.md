# QaShop Web — Frontend para Prática de QA

Frontend de e-commerce (**QaShop**) construído como **projeto de portfólio para prática de QA**, com layout inspirado em marketplaces de varejo. Consome a API REST [`api-QaShop-ecommerce`](https://github.com/HenriquePatti/api-QaShop-ecommerce). Documentado para **testes manuais**; automação E2E (Playwright/Cypress) **a implementar**.

> **Pré-requisito obrigatório:** o back-end **[`api-QaShop-ecommerce`](https://github.com/HenriquePatti/api-QaShop-ecommerce)** precisa estar clonado, configurado e **em execução** antes deste front. Sem a API, o site abre mas não carrega catálogo, carrinho nem login.

**Compatível com Windows 10/11, macOS e Linux.**

**Autor:** [Henrique Patti](https://www.linkedin.com/in/henrique-patti/)

**Repositório GitHub:** [github.com/HenriquePatti/web-QaShop-ecommerce](https://github.com/HenriquePatti/web-QaShop-ecommerce) · API: [api-QaShop-ecommerce](https://github.com/HenriquePatti/api-QaShop-ecommerce)

> **Aviso:** projeto educacional independente — **não** é afiliado a qualquer marca de varejo.

![Home do QaShop Web — header, banner, departamentos e ofertas](docs/assets/home.png)

---

## Quick start (~5 min)

1. **Node.js 20 LTS ou superior** ([nodejs.org](https://nodejs.org)) — testado em 20–24
2. **Pastas irmãs:** `api-QaShop-ecommerce/` e `web-QaShop-ecommerce/` no mesmo diretório pai
3. **Terminal 1 — API** (obrigatório, faça primeiro):

```bash
cd api-QaShop-ecommerce
npm install
cp .env.example .env
npm run prisma:generate
npm run prisma:migrate
npm run db:seed
npm run dev
```

4. **Teste da API:** http://localhost:3000/health → `"status":"ok"`
5. **Terminal 2 — Front** (deixe o Terminal 1 aberto):

```bash
cd web-QaShop-ecommerce
npm install
cp .env.example .env.local
npm run dev:3001
```

6. **Teste do site:** http://localhost:3001 — produtos devem aparecer (não só retângulos cinzas)

Detalhes da API: [README da API](https://github.com/HenriquePatti/api-QaShop-ecommerce/blob/main/README.md).

---

## Antes de começar

| Item | Obrigatório? | Observação |
|------|:------------:|------------|
| Node.js 20+ | Sim | `node --version` · `npm --version` |
| Repositório **`api-QaShop-ecommerce`** rodando | **Sim** | `http://localhost:3000` — este projeto **não funciona sozinho** |
| Pastas irmãs | Sim (recomendado) | Clone local: `../api-QaShop-ecommerce` · GitHub: [api-QaShop-ecommerce](https://github.com/HenriquePatti/api-QaShop-ecommerce) |
| Windows + erro `bcrypt` na API | — | [Build Tools C++](https://visualstudio.microsoft.com/visual-cpp-build-tools/) — ver [README da API](https://github.com/HenriquePatti/api-QaShop-ecommerce/blob/main/README.md) |

| SO | Recomendação |
|----|----------------|
| **macOS / Linux** | Comandos `cp` abaixo |
| **Windows** | PowerShell ou Git Bash; use `npm run dev:3001` (porta fixa no script, sem `set PORT=`) |

### Dois terminais

```
Terminal 1 → api-QaShop-ecommerce → npm run dev      → :3000  (manter aberto)
Terminal 2 → web-QaShop-ecommerce       → npm run dev:3001 → :3001
```

---

## Objetivos

- Oferecer interface web para testes manuais
- Documentar comportamentos do front com regras rastreáveis (`AUTH-01`, `CHECK-05`…)
- Instrumentar a UI com `data-testid` para seletores estáveis (base para E2E futuro)
- Complementar a API — o front **não substitui** o Swagger para operações de admin

---

## Tecnologias

| Categoria | Tecnologia |
|-----------|------------|
| Framework | Next.js 16 (App Router, React 19, Turbopack) |
| Linguagem | TypeScript |
| Estilo | Tailwind CSS 4 + `class-variance-authority` / `tailwind-merge` |
| UI | Radix UI primitives (padrão shadcn/ui) |
| Estado | zustand (auth, badge do carrinho — `persist` no localStorage) |
| Dados | @tanstack/react-query v5 |
| Formulários | react-hook-form 7.71.1 + zod + @hookform/resolvers |
| Ícones / feedback | lucide-react, sonner (toasts) |
| API | Cliente HTTP em `src/lib/api.ts` → `NEXT_PUBLIC_API_URL` |

---

## Funcionalidades (testáveis)

- Home com banner (carrossel 5s), painéis **Compre por departamento**, **Ofertas do dia**, carrosséis **Mais vendidos** (eletrônicos) e **Recomendados** (casa & cozinha) e grade **Produtos** (livros + vestuário, paginada)
- Catálogo `/products` com busca, filtros (categoria, preço, **em estoque**), ordenação, vista **grade/lista** e paginação (8 itens/página)
- Detalhe do produto (galeria, buy box, avaliações quando elegível)
- Carrinho, cupom e fluxo de checkout (endereço + pagamento + revisão na **mesma página**)
- Login, cadastro (validação Zod no client) e Quick Login em desenvolvimento
- Conta: pedidos, detalhe com timeline, pagar/cancelar conforme status
- Sessão JWT no localStorage; erros da API exibidos em toasts
- Mocks visuais: frete, CEP, pagamento (sem gateway real)
- Páginas informativas: `/sobre`, `/ajuda`, `/termos`, `/privacidade`, `/pagamentos`
- Admin (CRUD produtos/categorias/cupons, transições `SHIPPED`/`DELIVERED`) — **somente via API/Swagger**

Detalhamento: [`docs/regras-de-negocio.md`](docs/regras-de-negocio.md)

---

## Estrutura do projeto

```
web-QaShop-ecommerce/
├── .env.example
├── package.json
├── LICENSE
├── src/
│   ├── app/                    # rotas (App Router) + páginas estáticas (/sobre, /ajuda…)
│   ├── components/             # layout, produto, carrinho, home, UI
│   ├── hooks/                  # React Query + mutations
│   ├── lib/                    # api, env, format, mocks, page-layout, product-layout
│   ├── stores/                 # auth, cart badge, cart sheet
│   └── types/                  # tipos alinhados ao contrato da API
├── docs/
│   ├── assets/
│   │   └── home.png            # screenshot da home (README)
│   └── regras-de-negocio.md
```

---

## Como executar localmente

> **Ordem:** API no ar (Terminal 1) → front abaixo (Terminal 2).

### 1. Instalar dependências (front)

```bash
npm install
```

### 2. Criar `.env.local` a partir de `.env.example`

| Sistema | Comando |
|---------|---------|
| macOS / Linux / Git Bash | `cp .env.example .env.local` |
| Windows (CMD) | `copy .env.example .env.local` |
| Windows (PowerShell) | `Copy-Item .env.example .env.local` |

| Variável | Descrição |
|----------|-----------|
| `NEXT_PUBLIC_API_URL` | URL da API (padrão `http://localhost:3000`) |

### 3. Desenvolvimento

Confirme **antes** que a API responde em http://localhost:3000/health.

```bash
npm run dev:3001
```

- Site: **http://localhost:3001**
- API (já em execução): **http://localhost:3000**
- Swagger: http://localhost:3000/api/docs

> Use **`npm run dev:3001`** (funciona em Windows, macOS e Linux). Evite `PORT=3001` no CMD do Windows.

### 4. Produção local *(opcional)*

```bash
npm run build
npm run start:3001
```

### Scripts úteis

| Comando | Uso |
|---------|-----|
| `npm run lint` | ESLint |
| `npm run build` | Build de produção |
| `npm run start:3001` | Servidor de produção na porta 3001 |

> **`react-hook-form` fixado em 7.71.1** — versões 7.75+ quebram `npm run build` neste projeto.

### Validação local (pastas irmãs)

Com API e Web em dev (`npm run dev` / `npm run dev:3001`), a partir do **diretório pai** dos dois repositórios:

```bash
bash scripts/validate-qashop.sh
```

Exemplo: `Portifolio/scripts/validate-qashop.sh` com `api-QaShop-ecommerce/` e `web-QaShop-ecommerce/` como pastas irmãs.

---

## Deu certo?

**API OK se** (Terminal 1):

- http://localhost:3000/health → `"status":"ok"`
- Swagger abre em http://localhost:3000/api/docs

**Front OK se** (Terminal 2):

- http://localhost:3001 mostra produtos na home (não só skeletons cinzas)
- Login funciona — Quick Login **alice**/**bob** ou `alice@test.com` / `Alice@123`

**Sintoma mais comum:** página cinza sem dados → API desligada ou `NEXT_PUBLIC_API_URL` incorreto no `.env.local`.

**Resetar dados de QA:** na pasta da API, `npm run db:reset`.

---

## Credenciais do seed (via API)

| Papel | E-mail | Senha | No front |
|-------|--------|-------|----------|
| Cliente | `alice@test.com` | `Alice@123` | Sim (+ Quick Login) |
| Cliente | `bob@test.com` | `Bob@123` | Sim (+ Quick Login) |
| Admin | `admin@test.com` | `Admin@123` | Não — [Swagger](http://localhost:3000/api/docs) |

**Cupons:** `WELCOME10`, `BLACKFRIDAY` (mín. R$ 200), `EXPIRED`  
**Seed (API):** 25 produtos (24 ativos) — ver [README da API](https://github.com/HenriquePatti/api-QaShop-ecommerce/blob/main/README.md)  
**QA negativo:** sem estoque `o-programador-pragmatico` · inativo `moletom-vintage-descontinuado`

Lista completa: [README da API](https://github.com/HenriquePatti/api-QaShop-ecommerce/blob/main/README.md).

---

## Layout e mobile

- **Tokens compartilhados:** `src/lib/page-layout.ts` (container, grid+sidebar, sticky) e `src/lib/product-layout.ts` (grade de produtos, cards, carrosséis).
- **Header:** sticky; offset CSS `--site-header-offset` (7rem desktop / 13rem mobile) para sidebars e drawers.
- **Mobile:** busca + CEP na 2ª linha; conta e carrinho em ícones; drawer **☰ Todos** na sub-nav (`sub-nav-todos`).
- **Drawers:** departamentos (`nav`, 220px) e pós add-to-cart (`cart`, 280px) abrem **abaixo do header**, sem cobrir a barra superior.
- **Carrinho:** grid conteúdo + sidebar `h-fit`; checkout usa layout próprio com `CheckoutHeader` responsivo.

Detalhes: [`docs/regras-de-negocio.md`](docs/regras-de-negocio.md) (seções 8 — `LAYOUT-*` e 10).

---

## Páginas (visão geral)

| Rota | Descrição |
|------|-----------|
| `/` | Home (banner, departamentos, ofertas, carrosséis, grade paginada) |
| `/products` | Listagem com filtros, vista grade/lista e paginação |
| `/products/[slug]` | Detalhe, buy box, comprados juntos, avaliações |
| `/cart` | Carrinho e cupom |
| `/cart/added` | Confirmação pós “Adicionar ao carrinho” |
| `/checkout` | Checkout em **página única** (3 blocos); header simplificado responsivo; sidebar sticky |
| `/login`, `/register` | Autenticação |
| `/account` | Área do cliente |
| `/account/orders` | Lista de pedidos |
| `/account/orders/[id]` | Detalhe, timeline, pagar/cancelar |
| `/sobre` | Quem somos (página estática) |
| `/ajuda` | Central de ajuda / FAQ |
| `/termos` | Termos de uso |
| `/privacidade` | Política de privacidade |
| `/pagamentos` | Métodos de pagamento (visual) |

---

## `data-testid` (QA)

Exemplos: `site-header`, `sub-nav-todos`, `categories-drawer-panel`, `department-widgets`, `dept-tile-eletronicos`, `product-card`, `add-to-cart-button`, `cart-sheet`, `cart-order-summary`, `checkout-step-1`, `finalize-order-button`, `quick-login-alice`.

Catálogo completo: [`docs/regras-de-negocio.md`](docs/regras-de-negocio.md) (seção 10).

---

## Back-end (API) — obrigatório

| Recurso | Link |
|---------|------|
| README da API | [api-QaShop-ecommerce/README.md](https://github.com/HenriquePatti/api-QaShop-ecommerce/blob/main/README.md) |
| Regras da API | [docs/01-regras-de-negocio/regras-de-negocio.md](https://github.com/HenriquePatti/api-QaShop-ecommerce/blob/main/docs/01-regras-de-negocio/regras-de-negocio.md) |
| Swagger UI | http://localhost:3000/api/docs |

---

## Documentação de QA

| Documento | Uso |
|-----------|-----|
| [docs/regras-de-negocio.md](docs/regras-de-negocio.md) | Comportamento do front — oráculo para testes manuais e E2E |
| [Regras da API](https://github.com/HenriquePatti/api-QaShop-ecommerce/blob/main/docs/01-regras-de-negocio/regras-de-negocio.md) | Regras do back-end (contrato REST) |

Trilha sugerida no front: regras documentadas → execução manual → pasta `e2e/` (Playwright/Cypress, **a implementar**).

---

## Problemas comuns

| Sintoma | Solução |
|---------|---------|
| Site com skeletons cinzas, nada carrega | Suba a API no Terminal 1 (`npm run dev` em `api-QaShop-ecommerce`) |
| `node` / `npm` não reconhecido | Instale Node.js LTS |
| Erro `bcrypt` ao instalar a **API** (Windows) | Build Tools — ver [README da API](https://github.com/HenriquePatti/api-QaShop-ecommerce/blob/main/README.md) |
| Porta 3001 em uso | Feche o processo ou use `npx next dev --port 3002 --hostname 0.0.0.0` |
| `cp` não existe (Windows CMD) | `copy` ou `Copy-Item` |
| API não encontrada | Confira `NEXT_PUBLIC_API_URL` no `.env.local` |
| Erro após mudança na API | Alinhe `src/types/api.ts` ao Swagger |

---

## Compatibilidade multiplataforma

Validado seguindo este README em **macOS**, **Linux** e **Windows**.

| Etapa | macOS / Linux | Windows |
|-------|---------------|---------|
| Copiar env do front | `cp .env.example .env.local` | `copy` ou `Copy-Item` |
| Subir API (Terminal 1) | `npm run dev` em `api-QaShop-ecommerce` | Igual |
| Subir front (Terminal 2) | `npm run dev:3001` | Igual — porta definida no `package.json` |
| Produção local | `npm run build` → `npm run start:3001` | Igual (`--hostname 0.0.0.0` no script) |
| Acesso na rede local | `http://<IP>:3001` (dev) | Igual; ajuste `NEXT_PUBLIC_API_URL` se acessar de outro aparelho |

**Checklist rápido:** API `health` OK · home com produtos (não só skeletons) · login alice · `npm run build` sem erro.

**Obs.:** imagens de produto vêm do Unsplash (seed da API). Acesso na rede local pode exigir `NEXT_PUBLIC_API_URL` com o IP da máquina (ver `.env.example`).

---

## Licença

MIT — Copyright (c) [Henrique Patti](https://www.linkedin.com/in/henrique-patti/)
