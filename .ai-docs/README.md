# `.ai-docs/`

Docs em linguagem de produto sobre cada página do site: o que ela faz, para quem, que regras carrega e o que ainda não faz. Servem para quem vai mexer no site sem ler o código antes e para agentes que precisam entender o comportamento antes de mudar algo.

O "como mexer no código" fica no [`CLAUDE.md`](../CLAUDE.md) da raiz. Aqui não se repete estrutura de pastas nem comando.

## Páginas

| Página       | Doc                                              | Pública?                  |
| ------------ | ------------------------------------------------ | ------------------------- |
| `/` (home)   | [`services/home.md`](services/home.md)           | sim, indexada             |
| `/bar`       | [`services/bar.md`](services/bar.md)             | sim, fora do Google       |
| `/bar/admin` | [`services/bar-admin.md`](services/bar-admin.md) | só com senha              |
| `/caged`     | [`services/caged.md`](services/caged.md)         | escondida, fora do Google |

## Regras

- Um arquivo por página, com as mesmas seções em todos.
- Mudou algo que quem usa a página percebe? Atualize o doc no mesmo PR e acrescente uma linha no histórico dele.
- Respondeu uma dúvida sobre a página que não estava aqui? Ela vira item em "Cenários comuns".
