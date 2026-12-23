# Admin do cardápio · `/bar/admin`

> **Técnico:** seção sobre o bar no [`CLAUDE.md`](../../CLAUDE.md) e [`apps-script/bar/README.md`](../../apps-script/bar/README.md) · **Código:** `app/bar/admin/page.js`, `components/bar/Admin.js`, `app/api/bar/`, `lib/bar/session.js`, `lib/bar/store.js`
> **Cardápio público:** [`bar.md`](bar.md)

## Em uma frase

Área com senha onde o anfitrião marca o que tem no estoque e cadastra, edita ou apaga drinks do cardápio.

## O que essa página faz

Tem duas abas. **Estoque** lista todos os ingredientes agrupados por categoria; um toque marca se tem ou não, e a página mostra quais drinks ativos ficam bloqueados pelo que falta. Também dá para corrigir a categoria de cada ingrediente. **Drinks** é uma tabela ordenável com todos os drinks, inclusive os ocultos, de onde se abre a receita completa (medidas, guarnição, modo de preparo, foto de referência), se navega entre receitas e se cadastra, edita ou exclui um drink.

## Quando ela roda (gatilhos)

| Gatilho               | O que acontece                                                |
| --------------------- | ------------------------------------------------------------- |
| Abrir sem sessão      | Mostra a tela de senha                                        |
| Senha certa           | Cria uma sessão de 30 dias naquele navegador                  |
| Tocar num ingrediente | Muda na tela na hora e grava na planilha em seguida           |
| Salvar um drink       | Grava na planilha e atualiza o cardápio público imediatamente |
| Excluir um drink      | Pede um segundo clique para confirmar, depois apaga           |

## O que entra e o que produz

Entra a mesma planilha do cardápio, lida sempre sem cache. Sai a planilha atualizada (abas `drinks`, `ingredientes` e `estoque`) e o cardápio público renovado na hora.

## Decisões embutidas

- **Uma senha só, sem usuários.** Vem da variável `BAR_ADMIN_PASSWORD`; trocar a senha derruba todas as sessões abertas.
- **Sessão de 30 dias** em cookie que o navegador não deixa script ler.
- **Estoque responde antes da planilha.** O toque muda a tela na hora; se vários toques estão em andamento, a tela só aceita a resposta da planilha quando o último volta, para não piscar de volta.
- **Ingrediente novo ganha categoria sozinho**, deduzida pelo nome, na primeira vez que é marcado.
- **Validação ao salvar:** nome e pelo menos um ingrediente são obrigatórios; a foto precisa ser um link `http(s)`; destilado fora da lista vira "Outro".
- **Excluir é para sempre.** Para tirar do cardápio sem perder a receita, desmarque "ativo".

## Cenários comuns

- **"Diz 'Senha incorreta' e a senha está certa."** Confira o valor de `BAR_ADMIN_PASSWORD` na Vercel; se ele não estiver configurado, a tela avisa que a senha não está configurada.
- **"Fui jogado para a tela de senha no meio da edição."** A sessão expirou ou a senha foi trocada. Entre de novo; o que não foi salvo se perde.
- **"Salvou, mas avisou que a planilha não gravou a imagem."** O Apps Script publicado é anterior à coluna de imagem. Publique uma versão nova dele (Implantar > Gerenciar implantações > Nova versão).
- **"Não foi possível falar com a planilha."** O Apps Script não respondeu. Tente de novo; se persistir, confira `BAR_SCRIPT_URL` e `BAR_SCRIPT_SECRET`.
- **"Editei na planilha e o admin já mostra, mas o cardápio não."** O admin lê sem cache e o cardápio guarda até 30 s quando a mudança é feita na planilha.

## Limitações

- Sem histórico de alterações nem desfazer, além do histórico de versões da própria planilha no Google.
- Dois admins mexendo ao mesmo tempo: quem salva por último vence.
- Sem controle de quantidade em estoque, só "tem" ou "não tem".

## Como se conecta

```
/bar/admin ──► /api/bar/session (login e logout)
           └─► /api/bar/admin (ler sem cache, salvar, excluir, estoque)
                    └─► Apps Script ──► Planilha Google
                    └─► renova o cache do /bar
```

Em desenvolvimento local, basta `BAR_ADMIN_PASSWORD`; sem `BAR_SCRIPT_URL`, as edições vão para uma cópia em memória que volta ao original quando o servidor reinicia.

## Onde investigar mais

- Login e sessão: `lib/bar/session.js`, `app/api/bar/session/route.js`
- Validação e escrita: `lib/bar/store.js`, `app/api/bar/admin/route.js`
- Script da planilha: `apps-script/bar/Code.gs` e o README ao lado

## Histórico

- 2026-12-15 · Admin criado, com estoque, cadastro de drinks, foto de referência e tabela ordenável.
