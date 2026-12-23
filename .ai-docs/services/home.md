# Home · `/`

> **Técnico:** [`CLAUDE.md`](../../CLAUDE.md) · **Código:** `app/page.js`, `components/Site.js` e um componente por seção em `components/`; texto em `lib/content.js`

## Em uma frase

Página pessoal de apresentação profissional, em inglês ou português, com resumo, skills, trajetória e contato.

## O que essa página faz

É o cartão de visitas do site em https://wendelldourado.dev. Mostra foto, cargo atual e um resumo curto, depois quatro seções navegáveis pelo menu do topo: Sobre, Skills (cada tecnologia com tempo de experiência e onde foi usada), Jornada (experiência profissional e formação) e Contato (e-mail com botão de copiar, GitHub e LinkedIn). Tem também o link para baixar o currículo em PDF.

## Quando ela roda (gatilhos)

| Gatilho            | O que acontece                                            |
| ------------------ | --------------------------------------------------------- |
| Alguém abre o site | Carrega em inglês, com a animação de entrada do topo      |
| Clique em EN ou PT | Troca todo o texto na hora, sem recarregar                |
| Rolar a página     | Cada bloco aparece com um fade ao entrar na tela          |
| Clique em "Copiar" | Copia o e-mail e mostra "Copiado" por menos de 2 segundos |

## O que entra e o que produz

Não recebe dado de ninguém nem guarda nada. Todo o texto, as skills e a jornada vêm de um arquivo fixo no código (`lib/content.js`), nas duas línguas. A saída é só a página e o PDF do currículo (`public/resume.pdf`).

## Decisões embutidas

- **Inglês é o padrão.** O público principal é recrutador e quem chega pelo LinkedIn.
- **As duas línguas andam juntas.** Todo texto existe em `en` e `pt`; mudar um lado sem o outro deixa a página pela metade quando alguém troca o idioma.
- **Funciona sem JavaScript.** As animações só escondem o conteúdo quando há JS para mostrá-lo de volta, então quem bloqueia script vê tudo normal.
- **Respeita "reduzir movimento".** Quem ativou isso no sistema não vê animação nenhuma.
- **É a única página que o Google indexa.** `/bar` e `/caged` pedem para ficar fora da busca.
- **Idade e tempos são calculados.** A idade sai da data de nascimento; a duração de cada cargo, os anos de cada skill e o destaque de "atual" saem das datas de início e fim. A duração conta o primeiro e o último mês, como o LinkedIn, para os números baterem com o perfil. A página é refeita uma vez por dia.

## Cenários comuns

- **"Troquei para PT e, ao recarregar, voltou para inglês."** É o esperado: a escolha de idioma não é salva.
- **"O botão Copiar disse Copiado, mas não colou nada."** Quando o navegador bloqueia a área de transferência, o botão mostra a confirmação mesmo assim. O e-mail continua clicável e abre o app de e-mail.
- **"Como atualizo cargo, skill ou experiência?"** Edite `lib/content.js`, sempre nas duas línguas. Cargo e curso levam `start` e `end` no formato `AAAA-MM` (sem `end` vira "atual"); skill leva `since`.
- **"Fiz aniversário e a idade não mudou."** A página é refeita uma vez por dia, então pode levar até 24 horas.

## Limitações

- Idioma não fica salvo nem segue o idioma do navegador.
- Os textos de "Sobre" continuam fixos: frases como "cursando" ou "hoje trabalho" não acompanham as datas da jornada.
- O currículo em PDF é um arquivo separado; atualizar a página não atualiza o PDF.

## Como se conecta

```
lib/content.js ──► Site (idioma) ──► Hero · Sobre · Skills · Jornada · Contato
public/resume.pdf ─► link "Baixar currículo"
public/wendell.jpg ─► foto do topo
```

Não depende do `/bar` nem do `/caged` e não linka para eles.

## Onde investigar mais

- Texto e dados: `lib/content.js`
- Animações e tokens de cor: `app/globals.css` (`.reveal`, `.rise`, `.photo`)
- Metadados de SEO e compartilhamento: `app/layout.js`

## Histórico

- 2026-09-18 · Site refeito a partir do redesign, com escala fluida em telas grandes, animação de entrada e foto com placeholder.
- 2026-12-22 · Idade, duração dos cargos, anos de cada skill e o destaque de "atual" passaram a ser calculados a partir das datas.
