/**
 * Ativa o locale pt-BR do Zod globalmente.
 *
 * Sem isso, qualquer schema que esqueça de passar uma mensagem custom cai
 * no `en` padrão ("Required", "Invalid email", "String must contain..."),
 * o que vaza inglês para a UI. Importe este módulo uma única vez no boot
 * do client (em `src/app/providers.tsx`) para que TODOS os schemas Zod
 * usados em toda a aplicação herdem mensagens em português.
 *
 * Mensagens passadas inline (`z.string().min(1, "Informe seu nome")`)
 * continuam tendo prioridade — o locale só preenche o que faltar.
 */
import { z } from "zod";

z.config(z.locales.pt());

export {};
