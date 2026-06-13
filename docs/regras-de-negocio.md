# QaShop Web — Regras de Negócio e Comportamento (Frontend)

Este documento descreve **todas as regras de negócio e comportamentos efetivamente implementados no frontend** do QaShop (loja virtual estilo Amazon). Ele serve de **oráculo para testes manuais** e, no futuro, para automação E2E (Playwright/Cypress).

O QaShop Web é apenas o **frontend**: ele **consome a API REST `api-QaShop-ecommerce`** (por padrão em `http://localhost:3000`, configurável via `NEXT_PUBLIC_API_URL`). O frontend roda em outra porta (`http://localhost:3001` via `npm run dev:3001`). Portanto as "regras de negócio" do front são de dois tipos:

- **Tipo 1 — lógica do próprio front**: validação de formulário, renderização condicional, gating de fluxo, mocks visuais. É o foco deste documento.
- **Tipo 2 — regras da API que o front apenas surfaceia**: o front exibe a mensagem de erro vinda da API (estoque, cupom, e-mail duplicado etc.). Estas estão descritas apenas onde o front tem comportamento próprio em cima da resposta.

> **Convenção de IDs:** prefixos como `AUTH-01` neste arquivo referem-se ao **comportamento do front**. As regras homônimas da **API** (contrato REST) estão em [`api-QaShop-ecommerce/docs/01-regras-de-negocio/regras-de-negocio.md`](https://github.com/HenriquePatti/api-QaShop-ecommerce/blob/main/docs/01-regras-de-negocio/regras-de-negocio.md) — numeração independente.

> **Princípio para o QA:** o documento se baseia **no código real**. Quando o código diverge do `README.md`, o **código vence** e isso está sinalizado abaixo.

**Autor:** [Henrique Patti](https://www.linkedin.com/in/henrique-patti/)

---

## Índice

1. [Autenticação (cliente)](#1-autenticação-cliente)
2. [Catálogo e busca](#2-catálogo-e-busca)
3. [Carrinho](#3-carrinho)
4. [Cupom](#4-cupom)
5. [Checkout e pedido](#5-checkout-e-pedido)
6. [Avaliações](#6-avaliações)
7. [Dados simulados (mocks)](#7-dados-simulados-mocks-crítico-para-o-qa)
8. [Comportamentos técnicos relevantes para teste](#8-comportamentos-técnicos-relevantes-para-teste)
9. [Diferença entre papéis no front](#9-diferença-entre-papéis-no-front)
10. [Catálogo de `data-testid`](#10-catálogo-de-data-testid)

---

## 1. Autenticação (cliente)

Telas envolvidas: `/login` (`login-form.tsx`), `/register` (`register/page.tsx`). Hooks: `use-auth.ts`. Store: `auth-store.ts`. Componente de boot: `auth-hydrator.tsx`.

### Cadastro (`/register`)

| ID | Regra |
| --- | --- |
| AUTH-01 | O formulário de cadastro tem 4 campos: **Nome**, **E-mail**, **Senha**, **Confirmar senha**. Validação client-side via Zod + react-hook-form, executada **antes** de chamar a API. |
| AUTH-02 | **Nome**: obrigatório (`min(1)`). Mensagem: `Informe seu nome`. |
| AUTH-03 | **E-mail**: precisa ser e-mail válido (`z.string().email()`). Mensagem: `Informe um e-mail válido`. |
| AUTH-04 | **Senha — comprimento**: mínimo de 8 caracteres. Mensagem: `Mínimo de 8 caracteres`. |
| AUTH-05 | **Senha — maiúscula**: precisa conter pelo menos 1 letra maiúscula (`/[A-Z]/`). Mensagem: `Inclua pelo menos 1 letra maiúscula`. |
| AUTH-06 | **Senha — número**: precisa conter pelo menos 1 dígito (`/[0-9]/`). Mensagem: `Inclua pelo menos 1 número`. |
| AUTH-07 | **Confirmar senha**: obrigatório (`min(1)`, mensagem `Confirme a senha`) e precisa ser **igual** ao campo Senha. Se diferente, o erro `As senhas não coincidem` aparece **no campo `confirm`**. |
| AUTH-08 | Há um texto auxiliar fixo abaixo do campo de senha: `Mínimo 8 caracteres, 1 maiúscula e 1 número.` (não é mensagem de erro, é dica permanente). |
| AUTH-09 | As regras de força de senha (AUTH-04 a AUTH-06) **não verificam minúscula nem caractere especial** — apenas comprimento, 1 maiúscula e 1 dígito. Ex.: `SENHA123` é aceita pelo front. |
| AUTH-10 | Cadastro bem-sucedido: a API retorna `{ token, user }`; o front grava a sessão (ver AUTH-15) e exibe toast de sucesso `Conta criada com sucesso!`. Em seguida **redireciona para `/`** (home). |
| AUTH-11 | Erro vindo da API (ex.: e-mail já registrado) é exibido como **toast de erro** com a `message` da API (ex.: `Email already registered`). O front não traduz essa mensagem. Se não for `ApiError`, mostra fallback `Falha ao criar conta`. |

### Login (`/login`)

| ID | Regra |
| --- | --- |
| AUTH-12 | O formulário de login tem 2 campos: **E-mail** e **Senha**. Validação Zod client-side. |
| AUTH-13 | **E-mail**: precisa ser e-mail válido. Mensagem: `Informe um e-mail válido`. **Senha**: obrigatória (`min(1)`, mensagem `Informe sua senha`) — **não há validação de força no login**, só presença. |
| AUTH-14 | Login bem-sucedido: toast `Bem-vindo(a), {nome}!`. Depois o front redireciona para o valor do query param `redirect` (ex.: `/login?redirect=/cart`) ou, na ausência dele, para `/`. |
| AUTH-15 | **Onde o token é guardado:** o `auth-store` (Zustand com middleware `persist`) grava em **`localStorage`** sob a chave **`qashop-auth`**. O `partialize` persiste apenas `{ token, user }`. O `api.ts` lê o token desse mesmo `localStorage` para montar o header `Authorization: Bearer <token>`. |
| AUTH-16 | Erro de login (credencial inválida) é exibido como **toast de erro** com a `message` da API (ex.: `Invalid credentials`). Fallback: `Falha ao fazer login`. |

### Sessão expirada / token inválido

| ID | Regra |
| --- | --- |
| AUTH-17 | Após a hidratação do `localStorage`, o componente `AuthHydrator` (montado no root layout) chama `GET /auth/me`. Se o token ainda é válido, atualiza o `user` no store. |
| AUTH-18 | Se `GET /auth/me` responder **401**, o `AuthHydrator` executa `logout()` (limpa `token` e `user`) e exibe toast `Sessão expirada. Faça login novamente.`. Erros que **não sejam 401** (ex.: rede/500) **não** derrubam a sessão. |
| AUTH-19 | Logout (via `useLogout`): limpa a sessão, mostra toast `Sessão encerrada` e redireciona para `/`. |
| AUTH-20 | Páginas protegidas (`/account`, `/account/orders`, `/account/orders/[id]`) verificam, **após hidratar**, se há `user`/`token`. Se não houver, fazem `router.replace('/login?redirect=<rota>')`. As páginas `/cart` e `/checkout` não redirecionam — exibem um card "Faça login" (ver CART-01 / CHECK-02). |

### Renderização condicional por estado de autenticação

| ID | Regra |
| --- | --- |
| AUTH-21 | **Header (`header.tsx`)** — deslogado: o menu de conta mostra `Olá, faça seu login` e itens `Faça login` (`menu-login`) e `Cadastre-se` (`menu-register`). Logado: mostra `Olá, {primeiroNome}` e itens `Sua conta` (`menu-account`), `Seus pedidos` (`menu-orders`) e `Sair` (`menu-logout`). |
| AUTH-22 | **`LoginBanner`** (faixa amarela no topo da home): só aparece quando o usuário está **deslogado** e **após a hidratação**. Some completamente se houver token. |
| AUTH-23 | O badge do carrinho no header só mostra a contagem real após a hidratação; antes disso renderiza `0` (ver HYDR-02). |

### Quick Login

| ID | Regra |
| --- | --- |
| AUTH-24 | O componente `QuickLogin` aparece apenas na tela `/login`, abaixo do formulário. |
| AUTH-25 | **Só renderiza fora de produção:** `if (process.env.NODE_ENV === 'production') return null;`. Em ambiente de desenvolvimento aparece a seção `quick-login`. |
| AUTH-26 | Expõe **apenas 2 usuários CUSTOMER**, hard-coded no componente: **alice** (`alice@test.com` / `Alice@123`) e **bob** (`bob@test.com` / `Bob@123`). O usuário **admin não é exposto** no Quick Login nem em nenhum outro lugar do front. |
| AUTH-27 | Ao clicar num botão de Quick Login, o front faz o login e respeita o mesmo `redirect` da URL (ou `/`). |

---

## 2. Catálogo e busca

Telas: `/products` (`products-list-view.tsx`), `/products/[slug]` (`product-detail.tsx`), home (`page.tsx`). Hooks: `use-products.ts`, `use-categories.ts`.

### Filtros e sincronização com a URL

| ID | Regra |
| --- | --- |
| CAT-01 | A listagem `/products` é controlada **inteiramente pela query string da URL**. Parâmetros lidos: `search`, `category`, `minPrice`, `maxPrice`, `inStock`, `view`, `sort`, `page`. Toda mudança de filtro faz `router.push('/products?...')`. |
| CAT-02 | **Filtro de categoria:** sidebar com "Todas as categorias" (`filter-category-all`) + um botão por categoria (`filter-category-{slug}`). Selecionar uma categoria seta `category={slug}` na URL; "Todas" remove o parâmetro. |
| CAT-03 | **Filtro de preço:** formulário `filter-price-form` com campos `minPrice`/`maxPrice` (inputs `type=number`). Só aplica ao **submeter o formulário** (botão "Aplicar"). Valores vazios removem o parâmetro da URL. |
| CAT-04 | **Ordenação (`sort-select`):** 6 opções — `-createdAt` (Destaques, **padrão**), `price` (Preço: menor para maior), `-price` (Preço: maior para menor), `createdAt` (Mais antigos), `name` (Nome A→Z), `-name` (Nome Z→A). Valor de `sort` inválido na URL cai no padrão `-createdAt`. |
| CAT-04b | **Filtro em estoque (`filter-in-stock`):** checkbox "Apenas em estoque" envia `inStock=true` para a API (`stock > 0`). Desmarcado remove o parâmetro. |
| CAT-04c | **Vista grade/lista (`view-grid` / `view-list`):** alterna entre `ProductGrid` e `ProductListRow`. Padrão: grade. `view=list` na URL ativa a lista. |
| CAT-05 | **Busca:** feita pelo formulário do header (`search-form`). Monta `?search=<termo trimado>` e, se uma categoria estiver selecionada no dropdown do header, também `&category=<slug>`. Navega para `/products`. |
| CAT-06 | Quando há `search` na URL, a página exibe o texto `results-for`: `Resultados para "<termo>"` e, quando os dados chegam, ` · {total} resultado(s)`. |
| CAT-07 | Ao mudar **qualquer filtro que não seja `page`**, a paginação é resetada: o parâmetro `page` é **removido** da URL (`if (!('page' in updates)) next.delete('page')`). |
| CAT-08 | Atalho de teclado: **Alt+S** foca o campo de busca do header. |

### Produtos inativos

| ID | Regra |
| --- | --- |
| CAT-09 | O hook `useProducts` injeta **`active=true` por padrão**: `const effectiveActive = params.active === undefined ? true : params.active`. Ou seja, **listagens públicas escondem produtos inativos** (o produto-seed "Moletom Vintage (descontinuado)" não aparece em `/products`, carrosséis, cross-sell etc.). |
| CAT-10 | Para incluir inativos seria preciso passar `active: false` explicitamente — **nenhuma tela do front faz isso**. Não existe modo "admin" no front que liste inativos. |
| CAT-11 | Um produto inativo ainda é **acessível diretamente pela PDP** `/products/[slug]` — o endpoint `GET /products/:slug` não filtra por `active`. O front mostra a PDP normalmente; o gating de inatividade aparece só ao tentar adicionar ao carrinho (regra da API surfaceada — ver CART-08). |
| CAT-12 | **Produto sem estoque (`stock <= 0`):** o `ProductCard` mostra o texto vermelho `Sem estoque` no lugar de "Frete GRÁTIS". Ele continua aparecendo na listagem (estoque não filtra a grade). Na PDP / buy-box ver CART-05/CART-06. |

### Paginação

| ID | Regra |
| --- | --- |
| CAT-13 | Listagens paginadas de produto usam **`PRODUCT_PAGE_SIZE` = 8** (`/products` e grade **Produtos** na home). Cross-sell no carrinho usa **`CROSS_SELL_PAGE_SIZE` = 4**. A barra de paginação (`pagination`) só é renderizada quando `totalPages > 1`. |
| CAT-14 | A paginação tem botão `pagination-prev` (desabilitado na página 1), um botão numérico por página (`pagination-page-{n}`) e `pagination-next` (desabilitado na última página). A página atual fica destacada em escuro. |
| CAT-15 | A paginação de `/account/orders` é **diferente**: usa estado local React (`useState`), `pageSize` 10, e mostra apenas "Anterior / Página X de Y / Próxima" — **não** sincroniza com a URL e **não** tem botões numéricos nem `data-testid`. |
| CAT-16 | A paginação de avaliações (`ReviewList`) usa estado local, `pageSize` 5, botões `reviews-prev` / `reviews-next`. |

### Home

| ID | Regra |
| --- | --- |
| CAT-17 | A home (`home-page`) exibe: `LoginBanner` (condicional, AUTH-22), `HeroBanner` (3 slides, altura fixa, troca a cada **5s**), **`DepartmentWidgets`** (dois painéis lado a lado com categorias), **`DealsSection`** (`id="ofertas"`, ofertas visuais), carrossel **"Mais vendidos"** (`carousel-bestsellers`, categoria `eletronicos`, `sort=-price`), carrossel **"Recomendados para você"** (`carousel-recommended`, categoria `casa-e-cozinha`, `sort=-createdAt`) e seção **"Produtos"** (`home-product-catalog`, livros + vestuário, paginada no client). |
| CAT-18 | Atenção QA: os carrosséis da home **não repetem** os mesmos itens entre si nem com a grade **Produtos** — cada bloco usa categorias distintas (`src/lib/home-catalog.ts`). "Mais vendidos" e "Recomendados" **não refletem vendas reais** nem personalização; são listagens estáticas por categoria/ordenação. |

---

## 3. Carrinho

Telas: `/cart` (`cart/page.tsx`), `/cart/added` (`cart-added-client.tsx`), slide panel `CartSheet`. Hooks: `use-cart.ts`. Stores: `cart-badge-store.ts`, `cart-sheet-store.ts`.

### Acesso e gating

| ID | Regra |
| --- | --- |
| CART-01 | O carrinho é **server-side por usuário** (`GET /cart` com token). A query `useCart` só roda quando há token (`enabled: !!token`). |
| CART-02 | `/cart` deslogado: **não redireciona** — mostra um card `cart-login-required` com botão "Faça login" apontando para `/login?redirect=/cart`. |
| CART-03 | Antes da hidratação do auth-store, `/cart` mostra um skeleton (evita flash do card de login). |

### Adicionar ao carrinho

| ID | Regra |
| --- | --- |
| CART-04 | O botão "Adicionar ao carrinho" da **buy-box** (PDP): se o usuário **não tem token**, exibe toast `Faça login para adicionar ao carrinho` e redireciona para `/login?redirect=/products/{slug}` — **não chama a API**. |
| CART-05 | Botões "Adicionar ao carrinho" e "Comprar agora" ficam **desabilitados** quando o produto está sem estoque (`stock <= 0`) ou enquanto a mutation está pendente. |
| CART-06 | **Seletor de quantidade da buy-box (`qty-select`):** lista de 1 até `min(max(stock,1), 10)` — ou seja, no máximo 10 opções, limitado pelo estoque. Fica desabilitado quando sem estoque. |
| CART-07 | **Comportamento visual ao adicionar (fora de `/cart`):** após sucesso, abre o slide panel `CartSheet` (destacando o item) **e** redireciona para `/cart/added?productId={id}`. Dentro de `/cart` (cross-sell), o `BuyBox` não abre o painel. |
| CART-08 | A mutation `useAddToCart` é **silenciosa** na buy-box (`silent:true` — sem toast de sucesso). Nos `CrossSellCard` ela **não** é silenciosa (`silent:false`) e mostra toast `Adicionado ao carrinho`. Erros sempre viram toast com a `message` da API (fallback `Não foi possível adicionar ao carrinho`). |
| CART-09 | **Estoque insuficiente / produto inativo** ao adicionar: o front **não valida antecipadamente** — envia `POST /cart/items` e exibe como toast a mensagem de erro da API (ex.: `Only N unit(s) available`, `Product is inactive`). |
| CART-10 | **Cross-sell** (`/cart` e `/cart/added`): seção `PaginatedCrossSellSection` — **somente carrossel horizontal**. Até 12 produtos (`GET /products/:slug/related` ou lista da home). **`/cart`:** `data-testid="cart-cross-sell"`. **`/cart/added`:** `cross-sell-related` e `cross-sell-best`. Trilho: sufixo `-strip`; setas `-prev`/`-next`. |
| CART-11 | "Comprar agora" (buy-now): adiciona o item e vai direto para `/checkout` (sem passar por `/cart/added`). Deslogado: toast `Faça login para continuar` + redireciona para login. |
| CART-12 | O `CrossSellCard` ("Frequentemente comprados em conjunto"): botão "Adicionar" desabilitado quando `stock <= 0`; deslogado, redireciona para login sem chamar a API. |

### Slide panel `CartSheet`

| ID | Regra |
| --- | --- |
| CART-13 | O `CartSheet` é montado uma única vez no `LayoutShell`. Abre via `cart-sheet-store`. **Fecha automaticamente após 4000 ms** (`AUTO_CLOSE_MS`); também pode ser fechado manualmente. |
| CART-14 | Dentro do painel é possível alterar quantidade (+/−) e remover itens. O item recém-adicionado fica com fundo destacado. |

### Validação de estoque / inativo na própria UI do carrinho

| ID | Regra |
| --- | --- |
| CART-15 | Em `/cart`, o `CartItemRow` calcula `inactive = !item.product.active` e `overStock = item.quantity > item.product.stock`. Se **inativo**, mostra texto vermelho `Este produto não está mais disponível.`. Se **acima do estoque**, mostra `Apenas N unidade(s) em estoque.`. Caso contrário, com estoque, mostra verde `Em estoque`. |
| CART-16 | Esses textos são **apenas informativos** — o `/cart` **não bloqueia** o botão "Fechar pedido" por causa de item inativo/overstock. O bloqueio efetivo acontece na API ao criar o pedido. |
| CART-17 | Os controles de quantidade do `CartItemRow` não impedem decremento para 0; `quantity` 0 é enviado à API (que decide remover/rejeitar). Decremento abaixo de 0 é bloqueado no front (`if (qty < 0) return`). |

### Cálculo de subtotal e badge

| ID | Regra |
| --- | --- |
| CART-18 | **O subtotal exibido vem da API** (`cart.subtotal`). O front **não soma** itens localmente — apenas renderiza `cart.subtotal` e `cart.itemCount`. O `lineTotal` por item também vem da API. |
| CART-19 | Na sidebar de `/cart`, o **Total** = `coupon ? coupon.finalValue : subtotal`. Sem cupom aplicado, Total = subtotal. |
| CART-20 | O badge do carrinho (`cart-badge`) é mantido pelo `cart-badge-store`. O `useCart` sincroniza o badge com `cart.itemCount` sempre que a query muda; quando o token some, o badge volta a `0`. |
| CART-21 | O botão "Fechar pedido" (`checkout-button`) fica **desabilitado quando o carrinho está vazio**; ao clicar, navega para `/checkout`. |

---

## 4. Cupom

Componente: `coupon-input.tsx`. Hook: `useValidateCoupon` (`POST /coupons/validate`). Persistência: `sessionStorage`.

| ID | Regra |
| --- | --- |
| COUP-01 | O cupom é aplicado em `/cart` pelo componente `CouponInput` (`coupon-form`). O código digitado é **trimado e convertido para MAIÚSCULAS** antes de validar (e o input já força uppercase enquanto se digita). |
| COUP-02 | Ao submeter, o front chama `POST /coupons/validate` com `{ code, orderValue: subtotalAtual }`. Se a API retorna `valid:false`, o front mostra **toast de erro** com `result.reason` (fallback `Cupom inválido`). Se `valid:true`, aplica o desconto, mostra toast `Cupom {CODE} aplicado!` e troca a UI para o estado "cupom aplicado" (`coupon-applied`, com botão `coupon-remove`). |
| COUP-03 | **Persistência:** quando um cupom é aplicado em `/cart`, o front grava no **`sessionStorage`** sob a chave **`qashop-coupon`** **apenas `{ "code": "<CÓDIGO>" }`** — o `discount` e o `finalValue` **NÃO são persistidos**. Remover o cupom apaga a chave. |
| COUP-04 | **Por que só o `code`:** o desconto é sempre **recalculado em `/checkout`** contra o subtotal atual, evitando descompasso se o usuário mudar a quantidade entre o carrinho e o checkout. |
| COUP-05 | **Revalidação no checkout:** ao entrar em `/checkout`, um `useEffect` lê o `code` do `sessionStorage` e chama `POST /coupons/validate` com `{ code, orderValue: subtotalAtual }`. Se `valid:true`, aplica `discount`/`finalValue` recalculados. |
| COUP-06 | **Se o cupom ficou inválido** na revalidação do checkout (ex.: usuário removeu itens e o subtotal caiu abaixo do `minOrderValue`): o front **descarta o cupom silenciosamente** — `setCoupon(null)`, remove a chave do `sessionStorage` e mostra toast informativo `O cupom {CODE} não é mais aplicável e foi removido.`. O checkout **continua sem desconto** (não bloqueia). |
| COUP-07 | Se a revalidação **falhar por rede/erro**, o front **não aplica desconto** (`setCoupon(null)`) mas **não derruba** o checkout. |
| COUP-08 | A revalidação é deduplicada por um "fingerprint" `code@subtotal` — não dispara nova chamada para o mesmo par (code, subtotal). Roda novamente quando o subtotal muda no checkout. |
| COUP-09 | Cupons do seed (referência da API, **não são lógica do front**): `WELCOME10` (10%), `BLACKFRIDAY` (R$50 fixo, exige pedido ≥ R$200), `EXPIRED` (expirado). O front apenas exibe o que a API responde. |
| COUP-10 | Ao finalizar o pedido com sucesso no checkout, a chave `qashop-coupon` do `sessionStorage` é removida.

---

## 5. Checkout e pedido

Telas: `/checkout` (`checkout/page.tsx`, layout próprio `checkout/layout.tsx`), `/account/orders` (lista), `/account/orders/[id]` (`order-detail.tsx`). Hooks: `use-orders.ts`.

### Layout e gating do checkout

| ID | Regra |
| --- | --- |
| CHECK-01 | O `/checkout` usa **layout próprio** com `CheckoutHeader` simplificado (sem o header/footer globais — escondidos pelo `LayoutShell` quando o pathname começa com `/checkout`). |
| CHECK-02 | `/checkout` deslogado (após hidratar): mostra card "Faça login para finalizar a compra" com link `/login?redirect=/checkout`. **Não** redireciona automaticamente. |
| CHECK-03 | `/checkout` com **carrinho vazio**: mostra card "Seu carrinho está vazio" com botão para `/products`. |
| CHECK-04 | Antes da hidratação ou enquanto o carrinho carrega, mostra skeleton. |

### Estrutura do checkout (não é um wizard de navegação real)

| ID | Regra |
| --- | --- |
| CHECK-05 | O `README.md` descreve um "wizard de 3 passos". **No código não há navegação entre passos**: o `/checkout` é **uma única página** com 3 cards empilhados — `checkout-step-1` (Endereço), `payment-step` (Pagamento), `review-step` (Itens/Revisão) — todos visíveis ao mesmo tempo. **O código vence:** trate como página única, não como wizard sequencial. |
| CHECK-06 | **Card 1 — Endereço:** por padrão exibe um **endereço mock pré-preenchido** (ver MOCK-09). O botão "Alterar" abre o formulário `address-form`; salvar ("Usar este endereço", `address-continue`) guarda o endereço editado **em estado React** (não persiste). |
| CHECK-07 | **Validação do formulário de endereço (Zod):** `fullName` obrigatório; `zip` mínimo 8 / máximo 9 caracteres (`CEP precisa ter 8 dígitos`); `street`, `number`, `neighborhood`, `city` obrigatórios; `complement` opcional; `state` exatamente 2 caracteres (mensagem `UF`). **Não há integração com ViaCEP** — o CEP não é consultado nem autopreenchido. |
| CHECK-08 | **Card 2 — Pagamento:** 3 opções **mock** — `payment-credit` (Cartão de crédito), `payment-pix` (PIX), `payment-boleto` (Boleto). Padrão: `credit`. Cada opção exibe o rótulo "Mock". Selecionar uma fecha o editor. Nenhuma forma de pagamento processa nada real. |
| CHECK-09 | **Card 3 — Revisão:** lista os itens do carrinho com controles +/− de quantidade (chamam `PATCH /cart/items/:id`). Mostra estimativa de entrega mock (ver MOCK-08). |

### Finalização do pedido

| ID | Regra |
| --- | --- |
| CHECK-10 | O botão `finalize-order-button` fica desabilitado enquanto `createOrder`/`payOrder` estão pendentes ou se não há endereço. Seu texto varia: `Confirmar pedido com cartão 1067` (credit) ou `Confirmar pedido ({forma})`; durante o processamento, `Processando...`. |
| CHECK-11 | **Finalizar = criar pedido + pagar:** o front executa `POST /orders` (com `shippingAddress` montado em string e `couponCode` se houver) e, em seguida, `POST /orders/:id/pay`. |
| CHECK-12 | Se a **criação do pedido falhar**, mostra toast de erro com a `message` da API (fallback `Falha ao finalizar pedido`) e **permanece no checkout**. |
| CHECK-13 | Se a **criação tiver sucesso mas o pagamento mock falhar**, o front mostra toast de aviso `Pedido criado, mas o pagamento mock falhou. Você pode pagar pela tela do pedido.` — mesmo assim o fluxo segue: remove o cupom do `sessionStorage` e redireciona para `/account/orders/{id}` (o pedido ficará em status `PENDING`). |
| CHECK-14 | Sucesso completo: toast `Pedido criado e pago!` e **redireciona para `/account/orders/{id}`**. |
| CHECK-15 | O `shippingAddress` é enviado como **uma única string formatada** (`"{nome} — {rua}, {número} ({complemento}) - {bairro}, {cidade}/{UF} - CEP {cep}"`), não como objeto estruturado. |

### Detalhe do pedido — ações condicionais por status

| ID | Regra |
| --- | --- |
| CHECK-16 | Na tela `/account/orders/[id]`, os botões de ação são renderizados conforme o **status** do pedido: `const canPay = status === 'PENDING'`; `const canCancel = status === 'PENDING' || status === 'PAID'`. |
| CHECK-17 | **Botão "Pagar pedido" (`pay-order-button`)** aparece **somente quando o status é `PENDING`**. |
| CHECK-18 | **Botão "Cancelar pedido" (`cancel-order-button`)** aparece **quando o status é `PENDING` ou `PAID`**. Para `SHIPPED`, `DELIVERED` e `CANCELED` **nenhuma ação** é exibida. |
| CHECK-19 | "Pagar pedido" chama `POST /orders/:id/pay`; "Cancelar pedido" chama `POST /orders/:id/cancel`. Cancelamento bem-sucedido mostra toast `Pedido cancelado`. Erros viram toast com a `message` da API. |
| CHECK-20 | Pagar/cancelar **não** redireciona — atualiza o pedido no cache (`setQueryData`) e a tela re-renderiza com o novo status. |
| CHECK-21 | A lista `/account/orders` mostra cada pedido com data, total, badge de status e os 3 primeiros itens (`+N item(ns)` se houver mais). O número exibido é `#{últimos 8 caracteres do id}`. |
| CHECK-22 | Pedido não encontrado / erro: a tela de detalhe mostra `Pedido não encontrado.` com botão de voltar. Lista vazia: card `orders-empty` com `Você ainda não tem pedidos.`. |

### Timeline de status

| ID | Regra |
| --- | --- |
| CHECK-23 | O `OrderStatusTimeline` tem 4 passos lineares: `PENDING` (Pendente) → `PAID` (Pago) → `SHIPPED` (Enviado) → `DELIVERED` (Entregue). Os passos até o status atual (inclusive) ficam marcados como "alcançados" (verde com check); o atual recebe um anel destacado. |
| CHECK-24 | Para status **`CANCELED`** a timeline **não é exibida** — em vez dela aparece um box vermelho `Pedido cancelado`. `CANCELED` tem índice `-1` (nenhum passo da timeline marcado). |
| CHECK-25 | O `OrderStatusBadge` mapeia status para rótulo PT-BR e cor: Pendente (secondary), Pago (info), Enviado (purple), Entregue (success), Cancelado (destructive). O badge carrega `data-status` com o valor cru do status. |
| CHECK-26 | O front **não tem ação** para mover pedido a `SHIPPED`/`DELIVERED` — isso é feito pelo admin via Swagger (ver seção 9). |

---

## 6. Avaliações

Componentes: `review-list.tsx`, `review-form-dialog.tsx`. Na PDP `product-detail.tsx`.

| ID | Regra |
| --- | --- |
| REV-01 | A **elegibilidade para avaliar** é verificada no front assim: na PDP, o `useOrders` é chamado com `{ productId: product.id, status: 'DELIVERED', page:1, pageSize:1 }`. Se existir **pelo menos 1 pedido `DELIVERED` do usuário contendo este produto**, `eligibleOrderId` recebe o id desse pedido. |
| REV-02 | O botão **"Avaliar este produto" (`open-review-dialog`)** só é renderizado quando **há token E há `eligibleOrderId`**. Ou seja: usuário logado **e** com um pedido entregue daquele produto. Visitante ou usuário sem pedido entregue **não vê** o botão. |
| REV-03 | O dialog de avaliação (`review-form`) tem: seletor de nota de 1 a 5 estrelas (`rating-star-{1..5}`, padrão 5) e um comentário **opcional** (`review-comment`). |
| REV-04 | Enviar avaliação faz `POST /products/{productId}/reviews` com `{ rating, comment: comment.trim() || null, orderId }`. Comentário vazio é enviado como `null`. |
| REV-05 | Sucesso: toast `Avaliação enviada com sucesso!`, invalida as queries de reviews e de produto, fecha o dialog. Erro: toast com a `message` da API (ex.: já avaliou, pedido inválido) — fallback `Falha ao enviar avaliação`. |
| REV-06 | A nota/quantidade exibidas na PDP (`avgRating`, `reviewsCount`) **vêm da API** — não são mockadas. Sem avaliações, a UI mostra `Seja o primeiro a avaliar` (PDP) ou `Sem avaliações ainda` (cards). A lista vazia mostra `reviews-empty` com `Ainda não há avaliações para este produto.`. |
| REV-07 | A lista de avaliações é paginada (5 por página, `reviews-prev`/`reviews-next`). |

---

## 7. Dados simulados (mocks) — CRÍTICO para o QA

Esta seção lista tudo que é **mock/simulado** no front e **não reflete dados reais da API**. O QA **não deve** escrever asserts que tratem esses valores como verdadeiros (preço de venda real, número real de compras, prazo real de entrega etc.).

Os mocks visuais determinísticos derivam de uma **função hash simples do `slug`** (`hashCode` em `src/lib/mocks.ts` — soma dos charCodes). Por serem determinísticos, **o mesmo slug sempre gera os mesmos números** entre reloads — bom para estabilidade de testes, mas os valores **não têm significado de negócio**.

| ID | Mock | Onde aparece | Como é gerado |
| --- | --- | --- | --- |
| MOCK-01 | **Selo de oferta / desconto** (`hasDeal`) | `PriceTag` (PDP, buy-box, cards), badge "Menor preço em 365 dias" na buy-box | `mockHasDeal(slug)` = `hashCode(slug) % 2 === 0` (~50% dos produtos). **Determinístico por slug.** |
| MOCK-02 | **Preço "De:" riscado** | `PriceTag` quando `hasDeal` | `mockOriginalPrice(price)` = `price * 1.4` arredondado. Sempre 40% acima do preço atual. **Não é preço histórico real.** |
| MOCK-03 | **Percentual de desconto "-30%"** | `PriceTag` quando `hasDeal` | `mockDiscountPercent()` retorna **sempre 30**. Estático. |
| MOCK-04 | **Badge "Menor preço em 365 dias"** (`lowest-price-badge`) | Buy-box, quando `hasDeal` | Texto fixo; janela de 365 dias é estática (`mockLowestPriceWindowDays()` = 365). |
| MOCK-05 | **Social proof "Mais de X compras no mês passado"** | PDP (abaixo do título), `CrossSellCard` | `mockSocialProof(slug)` — bucket determinístico por hash do slug entre "Mais de 50" e "Mais de 5 mil". **Número inventado.** |
| MOCK-06 | **Parcelamento "Em até 10x R$ X sem juros"** | PDP e buy-box | `product.price / 10`. Não há cálculo real de juros nem integração de pagamento. No checkout aparece "1x de {total}". |
| MOCK-07 | **Selo "1 característica sustentável"** | PDP (abaixo do título) | Texto **estático, igual em todos os produtos**. |
| MOCK-08 | **Estimativa de entrega** (`dateLabel` + `timeWindow`) | Buy-box ("GRÁTIS amanhã, ..."), checkout card 3 ("Chega ... Caso você compre dentro de Xh Ymin") | `estimateDelivery(slug)` em `src/lib/delivery.ts`. A data é o **próximo dia útil** (pula sábado/domingo) — varia com o dia atual. A **janela "Xh Ymin"** é determinística por hash do slug (1h–5h). Sem integração com Correios. |
| MOCK-09 | **Endereço pré-preenchido no checkout** | `/checkout` card 1 | Objeto fixo: `Av. Paulista, 1000, Apto 101 - Bela Vista, São Paulo/SP - CEP 01000-000` (o `fullName` vem do `user.name`). **Não vem da API**, não há cadastro de endereços. |
| MOCK-10 | **Métodos de pagamento** (credit/pix/boleto) | `/checkout` card 2 | Estáticos; rótulo "Mock" exibido em cada um. Cartão exibido como "Cartão Visa terminado em 1067" (fixo). |
| MOCK-11 | **"Frete GRÁTIS" / "R$ 0,00"** | Cards de produto, `/cart`, `/checkout` ("Frete: R$ 0,00") | Texto estático — o front **sempre** trata frete como grátis/zero. Não há cálculo de frete. |
| MOCK-12 | **Banner "primeiro pedido com frete grátis"** | `CartSheet`, `/cart/added` | Visível para visitante sempre; para usuário logado, escondido se `stats.isFirstPurchase === false` (`GET /users/me/stats`). A *parte do frete grátis* é decorativa. |
| MOCK-13 | **Strip de localização "São Paulo" / "Atualizar CEP"** | Header global (`DeliveryLocation`) | Clique exibe toast `Atualização de CEP disponível em versão futura.` — **não persiste CEP**. Desktop: `header-location`; mobile compacto: `header-location-compact`. |
| MOCK-14 | **Seletor de idioma "🇧🇷 PT"** | Header global | Botão **não funcional**, decorativo. |
| MOCK-15 | **Sub-nav: "Mais vendidos", "Ofertas do dia", "Atendimento ao Cliente"** | `SubNav` | São **links reais** (`/products?sort=-createdAt`, `/#ofertas`, `/ajuda`). Categorias e "Todos" também navegam. |
| MOCK-16 | **Footer (4 colunas de links)** | `Footer` | Links navegam para páginas estáticas (`/sobre`, `/privacidade`, `/termos`, `/ajuda`, `/pagamentos`) e rotas da conta. Ícones de pagamento são visuais (`payment-icons`). |
| MOCK-17 | **HeroBanner (3 slides)** | Home | Slides estáticos em camadas com **altura fixa** (sem “pulo” de layout); troca automática a cada **5s**. CTAs apontam para rotas reais (`/products`, `/register`). |
| MOCK-18 | **Badge "Oferta" no `CartSheet`** | Mini-lista do slide panel | Badge vermelho "Oferta" fixo em **todos** os itens. |
| MOCK-19 | **Tabela de meta-info da buy-box** ("Enviado por / Vendido por QaShop", "Devolução em 30 dias", "Transação segura") | Buy-box | Textos **estáticos**. |
| MOCK-20 | **Imagem placeholder de produto/categoria** | Qualquer lugar com imagem | Quando o produto/categoria **não tem `imageUrl`**, `productImage()` gera URL determinística do `picsum.photos` baseada no `slug` (`https://picsum.photos/seed/{slug}/{size}/{size}`). Quando há `imageUrl` (seed usa Unsplash), essa URL é a fonte autoritativa. |
| MOCK-21 | **Checkbox "Este pedido é um presente / para presente"** | Buy-box, `/cart/added` | Checkbox **sem efeito** — não é enviado à API. |

> **Resumo para o QA:** avgRating, reviewsCount, preço do produto, estoque, subtotal, itens, status de pedido e descontos de cupom **são reais (vêm da API)**. Tudo na tabela acima é **mock** e não deve ser validado como dado de negócio.

---

## 8. Comportamentos técnicos relevantes para teste

### Hidratação

| ID | Regra |
| --- | --- |
| HYDR-01 | O `auth-store` (Zustand `persist`) só tem o token disponível **após reidratar o `localStorage`** no cliente. O flag `hydrated` (no store) vira `true` no `onRehydrateStorage`. Várias páginas usam `if (!hydrated) return <Skeleton/>` para evitar flash de conteúdo errado (ex.: mostrar "faça login" para quem está logado). |
| HYDR-02 | Existe também o hook `useHydrated` (`use-hydrated.ts`, baseado em `useSyncExternalStore`): retorna `false` no servidor/primeira render e `true` depois. É usado para evitar **mismatch de hidratação** em componentes que dependem do cache do React Query (header, `SubNav`, `DepartmentWidgets`, `DealsSection`, `ProductCarousel`). Por isso esses componentes mostram **skeleton até hidratar**, mesmo que os dados já estejam em cache. |
| HYDR-03 | Consequência para o QA: ao abrir uma página direto pela URL, espere o conteúdo "real" aparecer (use waits por `data-testid` de conteúdo, não por timeout fixo). O badge do carrinho mostra `0` até hidratar. |

### Server Components vs Client Components

| ID | Regra |
| --- | --- |
| TECH-01 | **Quase toda a aplicação roda como Client Component** (`"use client"`). Os hooks de dados (React Query) e os stores Zustand exigem cliente. |
| TECH-02 | As poucas exceções server-side são finas: `app/layout.tsx`, `checkout/layout.tsx`, `app/page.tsx` (home — apenas compõe componentes client), `products/[slug]/page.tsx` e `account/orders/[id]/page.tsx` (apenas resolvem `params` async e delegam ao componente client). `ProductGrid`, `ProductGallery`, `RatingStars`, `OrderStatusBadge`, `OrderStatusTimeline`, `Footer` não têm `"use client"` mas são renderizados dentro da árvore client. |
| TECH-03 | `app/loading.tsx`, `app/error.tsx`, `app/not-found.tsx` são as telas padrão do App Router (skeleton de loading, "Algo deu errado" com botão "Tentar novamente", "Página não encontrada"). |
| TECH-04 | `/products` e `/login` e `/cart/added` envolvem o conteúdo em `<Suspense>` porque usam `useSearchParams`. |

### Camada de API e cache

| ID | Regra |
| --- | --- |
| TECH-05 | Toda chamada passa por `apiRequest` (`src/lib/api.ts`). Erros não-OK viram `ApiError` com `status`, `code`, `message`. O front lê o formato `{ error: { code, message, details } }` da API. |
| TECH-06 | O React Query usa `staleTime` padrão de 30s, `retry: 1` em queries, `retry: 0` em mutations, `refetchOnWindowFocus: false`. Categorias e alguns produtos têm `staleTime` de 5 min. |
| TECH-07 | Toasts (biblioteca `sonner`) aparecem **no canto superior direito**, com `richColors`, `closeButton` e duração de **4000 ms**. |

### Layout responsivo, sticky e drawers

| ID | Regra |
| --- | --- |
| LAYOUT-01 | Variável CSS `--site-header-offset` (`globals.css`): **7rem** (≥1024px), **13rem** (<1024px) — altura aproximada do header + sub-nav (mobile inclui CEP e busca na 2ª linha). |
| LAYOUT-02 | `SITE_STICKY_TOP_CLASS` e `PAGE_SIDEBAR_CLASS` (`page-layout.ts`): sidebars de `/cart` e `/cart/added` usam `sticky` abaixo do header, `h-fit` e `self-start` — **não esticam** na altura do grid. |
| LAYOUT-03 | Drawer de departamentos (`CategoriesDrawer`): `SheetContent side="nav"`, **220px**, abaixo do header, overlay `bg-black/30`, painel `categories-drawer-panel`. |
| LAYOUT-04 | `CartSheet` (`components/cart/cart-sheet.tsx`): `side="cart"`, **280px**, mesma lógica de offset; auto-close 4s (CART-13). |
| LAYOUT-05 | Triggers do drawer: **mobile** (`<md`) só `sub-nav-todos`; **desktop** (`md+`) `header-categories-drawer-trigger` **e** `sub-nav-todos` (dois botões, mesmo drawer). |
| LAYOUT-06 | Cards de produto (`product-layout.ts`): `PRODUCT_CARD_BODY_CLASS` = `w-full`; imagens de listagem com fundo `bg-[#f7f8f8]`. |
| LAYOUT-07 | `/checkout`: layout próprio (`max-w-6xl`, sidebar 360px, `sticky top-6`); **não** usa `PAGE_SIDEBAR_CLASS` nem `--site-header-offset`. `CheckoutHeader` responsivo, **sem** `data-testid`. |
| LAYOUT-08 | Buy-box (PDP): `sticky` com `SITE_STICKY_TOP_CLASS`. `body` e `<main>` com `overflow-x: hidden` / `min-w-0` para evitar scroll horizontal. |

---

## 9. Diferença entre papéis no front

| ID | Regra |
| --- | --- |
| ROLE-01 | **O frontend NÃO tem telas de administração.** Não existe rota, menu ou componente de admin (criar/editar produtos, categorias, cupons, ou mover pedidos para `SHIPPED`/`DELIVERED`). |
| ROLE-02 | O front é uma **loja voltada ao cliente (CUSTOMER)**. O tipo `Role` (`"CUSTOMER" | "ADMIN"`) existe nos tipos e o `role` do usuário é apenas **exibido** em `/account` ("Papel: ..."), sem qualquer gating de UI baseado nele. |
| ROLE-03 | O usuário **admin existe na API** mas **não está exposto no front** (não está no Quick Login — ver AUTH-26). Operações administrativas são feitas **via Swagger** em `http://localhost:3000/api/docs` autenticado como admin. |
| ROLE-04 | Implicação para o QA: cenários que exigem um pedido em `SHIPPED`/`DELIVERED` (ex.: testar a elegibilidade de avaliação — REV-01/REV-02) dependem de uma ação administrativa **fora do front** (Swagger/seed). O front sozinho só leva o pedido até `PAID`. |

---

## 10. Catálogo de `data-testid`

Seletores estáveis instrumentados no código, agrupados por área. Atributos extras úteis estão indicados.

### Layout / Header / Footer

| `data-testid` | Onde | Observação |
| --- | --- | --- |
| `site-header` | Header global | |
| `site-footer` | Footer global | |
| `back-to-top` | Botão "Voltar ao topo" no footer | |
| `logo-link` | Logo no header | |
| `header-location` | Strip "Atualizar CEP" (desktop) | Toast mock ao clicar |
| `header-location-compact` | Strip de entrega compacta (mobile) | |
| `account-menu-trigger` | Botão do menu de conta | |
| `header-orders-link` | Link "Devoluções e Pedidos" | |
| `cart-link` | Link do carrinho | |
| `cart-badge` | Badge numérico do carrinho | |
| `search-form` | Formulário de busca | |
| `search-input` | Campo de busca | |
| `search-submit` | Botão de buscar | |
| `search-category` | `<select>` de categoria da busca | |
| `search-category-label` | Label acessível da categoria | `sr-only` |
| `sub-nav` | Barra de sub-navegação | |
| `sub-nav-todos` | Botão **☰ Todos** na sub-nav — abre drawer (todas as larguras) | Em `md+` há também `header-categories-drawer-trigger` |
| `header-categories-drawer-trigger` | Botão **☰ Todos** no header (**somente desktop `md+`**) | |
| `categories-drawer-panel` | Painel lateral do drawer de departamentos | |
| `drawer-category-{slug}` | Link de categoria dentro do drawer | |
| `sub-nav-category-{slug}` | Link de categoria na sub-nav | um por categoria |
| `menu-login` / `menu-register` | Itens do menu (deslogado) | |
| `menu-account` / `menu-orders` / `menu-logout` | Itens do menu (logado) | |

### Home

| `data-testid` | Onde |
| --- | --- |
| `home-page` | Container da home |
| `login-banner` | Faixa amarela (deslogado) |
| `hero-banner` | Carrossel hero |
| `hero-cta` | Botão CTA do slide ativo |
| `department-widgets` | Seção "Compre por departamento" / "Explore mais categorias" |
| `dept-tile-{slug}` | Tile de categoria nos widgets |
| `deals-section` | Seção "Ofertas do dia" |
| `carousel-bestsellers` | Carrossel "Mais vendidos" |
| `carousel-recommended` | Carrossel "Recomendados" |
| `home-product-catalog` | Grade paginada "Produtos" na home |
| `home-catalog-pagination` | Paginação da grade "Produtos" na home |
| `product-carousel` | Fallback de carrossel sem `testId` |

### Listagem `/products`

| `data-testid` | Onde |
| --- | --- |
| `filters-sidebar` | Sidebar de filtros |
| `filter-category-all` | Botão "Todas as categorias" |
| `filter-category-{slug}` | Botão de categoria |
| `filter-price-form` | Formulário de faixa de preço |
| `filter-min-price` / `filter-max-price` | Inputs de preço |
| `filter-price-apply` | Botão "Aplicar" |
| `filter-in-stock` | Checkbox "Apenas em estoque" |
| `sort-select` | Select de ordenação |
| `view-grid` / `view-list` | Alternância grade / lista |
| `results-for` | Texto "Resultados para ..." |
| `results-range` | Faixa "1–8 de N produtos" |
| `product-list-row` | Linha na vista lista |
| `product-grid` | Grade de produtos |
| `product-grid-loading` | Grade em estado de loading |
| `product-grid-empty` | Mensagem de grade vazia |
| `pagination` | Container da paginação |
| `pagination-prev` / `pagination-next` | Botões anterior/próxima |
| `pagination-page-{n}` | Botão numérico de página |

### Produto / PDP

| `data-testid` | Onde |
| --- | --- |
| `product-card` | Card de produto | (tem `data-slug`) |
| `product-detail` | Container da PDP |
| `product-title` | Título do produto |
| `category-line` | Sub-nav fina da PDP |
| `category-line-item` | Item da category-line |
| `product-gallery` | Galeria de imagem |
| `price-tag` | Bloco de preço estilo Amazon |
| `price` | Componente de preço simples |
| `lowest-price-badge` | Badge "Menor preço em 365 dias" (mock) |
| `buy-box` | Caixa de compra |
| `stock-status` | Texto de estoque |
| `qty-select` | Select de quantidade na buy-box |
| `add-to-cart-button` | Botão "Adicionar ao carrinho" |
| `buy-now-button` | Botão "Comprar agora" |
| `rating-stars` | Estrelas de avaliação |
| `cross-sell-card` | Card de cross-sell |

### Avaliações

| `data-testid` | Onde |
| --- | --- |
| `review-list` | Lista de avaliações |
| `review-item` | Avaliação individual |
| `reviews-empty` | Mensagem "sem avaliações" |
| `reviews-loading` | Skeleton de avaliações |
| `reviews-prev` / `reviews-next` | Paginação de avaliações |
| `open-review-dialog` | Botão "Avaliar este produto" |
| `review-form` | Formulário do dialog |
| `review-comment` | Textarea de comentário |
| `rating-star-{1..5}` | Estrelas clicáveis |
| `submit-review` | Botão "Enviar avaliação" |

### Carrinho

| `data-testid` | Onde |
| --- | --- |
| `cart-page` | Página do carrinho |
| `cart-order-summary` | Sidebar "Seu pedido está qualificado..." em `/cart` |
| `cart-login-required` | Card "Faça login" |
| `cart-empty` | Estado vazio |
| `cart-items` | Lista de itens |
| `cart-item` | Item do carrinho | (tem `data-product-id`) |
| `cart-total` | Total da sidebar |
| `qty-decrement` / `qty-increment` | Botões de quantidade |
| `qty-value` | Quantidade exibida |
| `remove-item` | Botão "Excluir" |
| `save-for-later` | Botão "Salvar para mais tarde" (toast mock) |
| `extended-warranty-banner` | Banner de garantia estendida no carrinho |
| `coupon-form` | Formulário de cupom |
| `coupon-input` | Campo do código |
| `coupon-apply` | Botão "Aplicar" |
| `coupon-applied` | Estado "cupom aplicado" |
| `coupon-remove` | Botão "Remover" cupom |
| `checkout-button` | Botão "Fechar pedido" |
| `cart-added-page` | Página `/cart/added` |
| `cross-sell-related` / `cross-sell-best` / `cart-cross-sell` | Seções de cross-sell (carrossel; sufixo `-strip` no trilho) |
| `cross-sell-card` | Card dentro do carrossel de cross-sell |
| `cart-sheet` | Slide panel pós add-to-cart |

### Checkout

| `data-testid` | Onde |
| --- | --- |
| `checkout-page` | Página do checkout |
| `checkout-step-1` | Card endereço |
| `payment-step` | Card pagamento |
| `review-step` | Card revisão |
| `address-form` | Formulário de endereço |
| `address-fullName`, `address-zip`, `address-street`, `address-number`, `address-complement`, `address-neighborhood`, `address-city`, `address-state` | Campos do endereço |
| `address-continue` | Botão "Usar este endereço" |
| `payment-credit` / `payment-pix` / `payment-boleto` | Opções de pagamento (mock) |
| `review-items` | Lista de itens da revisão |
| `finalize-order-button` | Botão de finalizar pedido |

### Login / Cadastro

| `data-testid` | Onde |
| --- | --- |
| `login-page` | Página de login |
| `login-form` | Formulário de login |
| `login-email` / `login-password` | Campos |
| `login-submit` | Botão "Entrar" |
| `goto-register` | Botão "Crie sua conta" |
| `quick-login` | Seção de login rápido (só DEV) |
| `quick-login-alice` / `quick-login-bob` | Botões de login rápido |
| `register-page` | Página de cadastro |
| `register-form` | Formulário |
| `register-name`, `register-email`, `register-password`, `register-confirm` | Campos |
| `register-submit` | Botão "Criar minha conta" |

### Conta / Pedidos

| `data-testid` | Onde |
| --- | --- |
| `account-page` | Página da conta |
| `account-logout` | Botão "Sair da conta" |
| `orders-page` | Lista de pedidos |
| `orders-list` | Container da lista |
| `orders-empty` | Estado "sem pedidos" |
| `order-row` | Pedido na lista | (tem `data-order-id`) |
| `order-details-link` | Link "Ver detalhes" |
| `order-detail` | Detalhe do pedido | (tem `data-order-id`) |
| `order-item` | Item do pedido |
| `shipping-address` | Endereço de entrega |
| `order-status-badge` | Badge de status | (tem `data-status`) |
| `order-timeline` | Timeline de status |
| `timeline-step-{STATUS}` | Passo da timeline | (tem `data-active`, `data-reached`) |
| `pay-order-button` | Botão "Pagar pedido" (só `PENDING`) |
| `cancel-order-button` | Botão "Cancelar pedido" (`PENDING`/`PAID`) |

> **Nota QA:** o catálogo acima reflete o **código atual**. Itens obsoletos removidos: `category-card`, `categories-drawer-trigger`. O `README.md` lista exemplos; a fonte completa é esta seção. **`cross-sell-grid` foi removido** — cross-sell é só carrossel. Componente do painel pós add-to-cart: `src/components/cart/cart-sheet.tsx`.

---

_Documento gerado a partir da análise do código-fonte de `web-QaShop-ecommerce` (Next.js 16 / React 19). Em qualquer divergência com o `README.md`, vale o código._

**Autor:** [Henrique Patti](https://www.linkedin.com/in/henrique-patti/)
