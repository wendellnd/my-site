# Cardápio de drinks · `/bar`

> **Técnico:** seção sobre o bar no [`CLAUDE.md`](../../CLAUDE.md) e [`apps-script/bar/README.md`](../../apps-script/bar/README.md) · **Código:** `app/bar/page.js`, `components/bar/BarMenu.js`, `lib/bar/`
> **Admin:** [`bar-admin.md`](bar-admin.md)

## Em uma frase

Cardápio de drinks da casa em que o convidado vê o que dá para fazer agora, escolhe e copia um pedido pronto para mandar por mensagem.

## O que essa página faz

Lista os drinks ativos em duas seções: "Disponíveis agora", quando todos os ingredientes obrigatórios estão em estoque, e "Indisponíveis no momento", com o que está faltando em destaque. Cada card mostra destilado, nome, perfil de sabor, foto (se houver), ingredientes, potência de 0 a 5 e o copo. Dá para buscar por nome, ingrediente ou perfil e filtrar por destilado, potência e perfil. O convidado seleciona os drinks, revisa a quantidade de cada um, coloca nome e observação se quiser, e copia um texto pronto ("Oi! Meu pedido…") para colar na conversa com o anfitrião.

## Quando ela roda (gatilhos)

| Gatilho                          | O que acontece                                                               |
| -------------------------------- | ---------------------------------------------------------------------------- |
| Alguém abre `/bar`               | Mostra o cardápio com dados de até 30 s atrás                                |
| Admin salva algo em `/bar/admin` | O cardápio público é atualizado na hora                                      |
| Alguém edita a planilha à mão    | O cardápio reflete em até 30 s                                               |
| Clique em "Selecionar"           | O drink entra no pedido e aparece a barra fixa no rodapé                     |
| "Revisar pedido"                 | Abre a tela do pedido, com quantidade, nome, observação e o texto            |
| "Copiar texto"                   | Copia o pedido; se o navegador bloquear, seleciona o texto para copiar à mão |

## O que entra e o que produz

Entra a planilha Google do cardápio, lida por um Apps Script: drinks, ingredientes de cada um e o estoque. Sai só a página. **O pedido não é enviado a lugar nenhum**: o site gera o texto e quem manda é o convidado, pela conversa que ele já tem com o anfitrião.

## Decisões embutidas

- **Disponível depende só do obrigatório.** Ingrediente marcado como opcional não tira o drink de "Disponíveis".
- **O que não está no estoque conta como disponível.** Só some do cardápio o que o admin marcou explicitamente como "não tenho".
- **Indisponível continua pedível.** O convidado pode escolher mesmo assim; o texto do pedido não marca isso, mas a tela de revisão avisa o que falta.
- **Drink desligado (`ativo` falso) some do cardápio** sem ser apagado.
- **Fora do Google.** A página pede para não ser indexada; o link é compartilhado direto.
- **Planilha privada.** Quem lê é o servidor do site, com um segredo; o convidado nunca fala com a planilha.
- **A foto do drink é pública.** O link da imagem aparece no card para qualquer um.

## Cenários comuns

- **"Marquei um ingrediente como acabado e o drink ainda aparece disponível."** O cardápio guarda os dados por até 30 s quando a mudança é feita direto na planilha; pelo admin a atualização é imediata. Recarregue.
- **"Recarreguei e perdi o pedido."** A seleção vive só na tela aberta; recarregar ou fechar zera.
- **"Apareceu 'O cardápio não carregou agora'."** O site não conseguiu falar com a planilha. Normalmente é o Apps Script fora do ar ou as variáveis `BAR_SCRIPT_URL`/`BAR_SCRIPT_SECRET` erradas na Vercel.
- **"A foto não aparece."** O link precisa ser da imagem em si; link de compartilhamento do Drive ou do Google Fotos abre uma página, não a foto, e o card simplesmente esconde a imagem quebrada.
- **"Dá para ver a receita?"** Não no cardápio público; medidas e modo de preparo só aparecem no admin.

## Limitações

- O pedido não chega sozinho ao anfitrião: depende do convidado colar a mensagem.
- Sem quantidade em estoque: um ingrediente é "tem" ou "não tem".
- A seleção não sobrevive a recarregar a página.

## Como se conecta

```
Planilha Google ◄──► Apps Script (Web App, segredo)
                         ▲
                         │ leitura com cache de 30 s
                     servidor do site ──► /bar (convidado)
                         ▲
                         │ escrita + atualiza o cache na hora
                     /bar/admin (anfitrião)
```

Em desenvolvimento local, sem `BAR_SCRIPT_URL`, os dados vêm de uma cópia em memória dos drinks de exemplo.

## Onde investigar mais

- Leitura da planilha e cache: `lib/bar/store.js`
- Regras de disponível, faltando e perfis: `lib/bar/model.js`
- Publicação do Apps Script e formato das abas: `apps-script/bar/README.md`

## Histórico

- 2026-12-15 · Cardápio criado, lendo da planilha via Apps Script.
- 2026-12-16 · Perfil de sabor também nos cards indisponíveis; fotos nos cards, com clique para ampliar.
