# my-site

Site pessoal publicado em https://wendelldourado.dev. Next.js 15 (App Router) + React 19 + Tailwind v4, JavaScript puro (sem TypeScript), deploy na Vercel a partir da `main`.

## Comandos

- `npm run dev`: servidor local
- `npm run build`: build de produção (rode antes de abrir PR; não há testes automatizados)
- `npm run lint`: ESLint (`next/core-web-vitals` + `prettier`)
- `npm run format`: Prettier em tudo

Node pela `.nvmrc` (v22).

## Estrutura

- `app/layout.js`: fonte Inter via `next/font/google`, metadata e o script que põe a classe `js` no `<html>` antes do primeiro paint.
- `app/page.js` só renderiza `components/Site.js`, que é client component e guarda o idioma (`en` padrão, `pt`).
- `lib/content.js`: todo o texto do site (bilíngue), skills e jornada. Mudança de conteúdo é aqui, nunca hardcoded no componente; mantenha `pt` e `en` sempre em paridade.
- `components/`: um componente por seção (`Hero`, `Skills`, `Journey`, `Contact`...). `Reveal` faz a animação de entrada e depende da classe `js`, então sem JS o conteúdo aparece normal.
- `app/bar`, `components/bar`, `lib/bar`: cardápio de drinks (`/bar` público, `/bar/admin` com senha). Os dados vêm de uma planilha Google via Apps Script (`apps-script/bar/`, com o README de publicação); sem `BAR_SCRIPT_URL`, o dev usa uma cópia em memória. Paleta própria nos tokens `bar-*`.
- `public/caged/`: página estática escondida (`/caged`), servida pelo rewrite em `next.config.mjs`, com CSS próprio. Não usa React nem Tailwind.
- `.ai-docs/services/`: o que cada página faz e as regras dela, em linguagem de produto. Mudou um comportamento visível, atualize o doc da página no mesmo PR.

## Convenções

- Componentes como arrow function com `export default`; imports com alias `@/`.
- Estilo só com classes Tailwind usando os tokens de `app/globals.css` (`bg-surface`, `text-fg`, `text-fg-muted`, `text-accent`, `border-line`...). Cor nova vira token no `@theme`, não hex solto.
- Medidas em `rem`: o `html` tem escala fluida acima de 1280px, e `px` quebra a proporção.
- Prettier: aspas simples, ponto e vírgula, `trailingComma: es5`, 2 espaços.
- Commits em inglês no formato `tipo: descrição` (`feat`, `fix`, `content`).
