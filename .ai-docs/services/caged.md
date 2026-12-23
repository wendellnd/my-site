# CAGED · `/caged`

> **Técnico:** seção sobre `public/caged/` no [`CLAUDE.md`](../../CLAUDE.md) · **Código:** `public/caged/index.html` (página inteira, com o script embutido), `public/caged/nocturne.css`, rewrite em `next.config.mjs`

## Em uma frase

Ferramenta escondida de estudo de violão que mostra no braço do instrumento as notas de uma tônica pelo sistema CAGED, pentatônica ou escala completa.

## O que essa página faz

Desenha o braço do violão em afinação padrão, da casa solta até a 15ª, e marca onde ficam as notas da tônica e do modo escolhidos. Dá para filtrar entre só a tríade (CAGED), a pentatônica ou a escala inteira, e mostrar cada nota pelo nome ou pelo intervalo. Passar o mouse numa nota acende todas as notas iguais e abre um balão com intervalo, grau, posição na escala, nome em solfejo com oitava, corda e casa. O braço pode ficar na horizontal ou na vertical. Tem ainda um botão de microfone que escuta o que está sendo tocado e mostra a nota ouvida no braço, com quanto ela está desafinada.

## Quando ela roda (gatilhos)

| Gatilho                                     | O que acontece                                                 |
| ------------------------------------------- | -------------------------------------------------------------- |
| Alguém digita `/caged` no navegador         | Abre a página com as últimas escolhas feitas naquele navegador |
| Mudar tônica, modo, filtro, rótulo ou braço | Redesenha na hora e salva a escolha no navegador               |
| Passar o mouse numa nota                    | Destaca as notas iguais e mostra o balão com a função dela     |
| "Ativar microfone"                          | Pede permissão, escuta e marca a nota ouvida                   |

## O que entra e o que produz

Entra só o que a pessoa escolhe nos controles e, se ela ativar, o som do microfone. O áudio é analisado dentro do próprio navegador e não vai para servidor nenhum. A única coisa guardada é a última combinação de controles, no armazenamento local do navegador (`caged-state`).

## Decisões embutidas

- **Escondida de propósito.** Não há link para ela no site e ela pede para ficar fora do Google. Só chega quem sabe o endereço.
- **Fora do Next e do Tailwind.** É um HTML estático com CSS próprio, servido por um rewrite. Mudança visual nela não usa os tokens do resto do site.
- **Grafia certa das notas.** A tônica define se a escala usa sustenido ou bemol (Db maior, C# menor), em vez de sempre sustenido.
- **Padrão ao abrir pela primeira vez:** Dó maior, filtro CAGED, rótulo por nota, braço horizontal.

## Cenários comuns

- **"O microfone não funciona."** O navegador precisa ter a permissão liberada; se foi negada, a página mostra "Microfone indisponível ou bloqueado" e é preciso liberar nas configurações do site.
- **"Abri em outro aparelho e voltou para Dó maior."** As escolhas ficam salvas por navegador, não por pessoa.
- **"No celular o braço não cabe."** Na tela estreita o braço rola para o lado; o modo vertical costuma ficar melhor.
- **"Os acordes CAGED não aparecem desenhados."** A página mostra as notas da tríade em todo o braço, não as cinco formas de acorde separadas.

## Limitações

- Só afinação padrão e só até a 15ª casa.
- Só os modos maior e menor natural.
- No celular não há mouse, então o balão com a função da nota é difícil de abrir.
- A fonte vem do Google Fonts; sem internet, cai para a fonte do sistema.

## Como se conecta

```
navegador ──► /caged ──(rewrite)──► public/caged/index.html + nocturne.css
                                        └─► localStorage "caged-state"
                                        └─► microfone (só no aparelho)
```

Não usa nada do resto do site além do favicon.

## Onde investigar mais

- Lógica de escalas, filtros e detecção de nota: o `<script>` no fim de `public/caged/index.html`
- Rewrite: `next.config.mjs`

## Histórico

- 2026-10-03 · Página criada.
