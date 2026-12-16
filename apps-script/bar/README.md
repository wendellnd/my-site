# Apps Script do /bar

O `/bar` lê e grava a planilha do cardápio por um Web App do Google Apps Script que roda na sua conta. A planilha continua privada: só o script acessa, e o site fala com ele usando um segredo que fica só no servidor.

## Publicar

1. Abra a planilha, vá em **Extensões > Apps Script** e cole o conteúdo de [`Code.gs`](./Code.gs) no lugar do código padrão. Salve.
2. No editor, escolha a função `setup` e clique em **Executar**. Na primeira vez o Google pede autorização para acessar a planilha.
   - Cria as abas `drinks`, `ingredientes` e `estoque` com o cabeçalho (as que já existem só têm o cabeçalho reescrito).
   - Migra os 8 drinks de exemplo se a aba `drinks` estiver vazia.
   - Gera o segredo e o mostra em **Registro de execução** (`BAR_SCRIPT_SECRET = ...`). Ele fica salvo em **Configurações do projeto > Propriedades do script**.
3. **Implantar > Nova implantação**, tipo **App da Web**:
   - Executar como: **Eu**
   - Quem pode acessar: **Qualquer pessoa** (o segredo é que protege o acesso)
4. Copie a URL que termina em `/exec`.

## Variáveis na Vercel

| Variável             | Valor                                |
| -------------------- | ------------------------------------ |
| `BAR_SCRIPT_URL`     | URL `/exec` do passo 4               |
| `BAR_SCRIPT_SECRET`  | segredo do passo 2                   |
| `BAR_ADMIN_PASSWORD` | senha do `/bar/admin`, à sua escolha |

Trocar `BAR_ADMIN_PASSWORD` desloga todas as sessões do admin.

## Rodar local

Sem `BAR_SCRIPT_URL`, o `npm run dev` usa uma cópia em memória dos drinks de exemplo, que volta ao original quando o servidor reinicia. Para o admin, basta a senha:

```sh
BAR_ADMIN_PASSWORD=teste npm run dev
```

Para apontar para a planilha de verdade, crie um `.env.local` com as três variáveis.

## Atualizar o script

Depois de editar o `Code.gs`, publique em **Implantar > Gerenciar implantações > editar > Nova versão**. Assim a URL continua a mesma.

## Como os dados se comportam

- Editar a planilha à mão funciona: o bar reflete em até 30 s, e o admin lê sem cache.
- Cada drink tem `id` próprio. Os ingredientes apontam para ele por `drink_id`, na ordem da coluna `ordem`.
- `ativo` FALSE esconde o drink do bar sem apagá-lo.
- `imagem` é um link (https) para uma foto do drink. Ela só aparece no admin, como referência; o bar não recebe o link. Precisa ser o endereço da imagem em si: link de compartilhamento do Google Drive ou do Google Fotos abre uma página, não a foto.
- Um `item` que não está na aba `estoque` conta como disponível. Ele ganha uma linha na primeira vez que você o marca no admin, com a categoria deduzida pelo nome.
