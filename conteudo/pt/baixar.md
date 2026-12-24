# Baixar o Rabisco
Para Windows, macOS e Linux.

:: versoes

## Na primeira vez que você abrir
O Rabisco ainda não tem certificado da Microsoft nem da Apple. Por isso, o Windows e o macOS mostram um alerta na primeira abertura. Baixe só por esta página e confira o arquivo como explicado abaixo antes de liberar.

| Sistema | O que aparece | Como abrir |
|---|---|---|
| Windows | "O Windows protegeu o computador" | Clique em **Mais informações** e em **Executar assim mesmo** |
| macOS | Um aviso de que o aplicativo não foi aberto | Feche o aviso, abra **Ajustes do Sistema > Privacidade e Segurança** e clique em **Abrir Mesmo Assim** |
| Linux | Nenhum alerta | Siga as instruções que vêm no pacote |

## Como conferir o arquivo
Cada arquivo publicado aqui vem com um código SHA-256. Se o código calculado no seu computador for igual, o arquivo chegou inteiro. Troque `ARQUIVO` pelo nome do que você baixou.

| Sistema | Comando |
|---|---|
| Windows | `certutil -hashfile ARQUIVO SHA256` |
| macOS | `shasum -a 256 ARQUIVO` |
| Linux | `sha256sum ARQUIVO` |

## Atualizações
O Rabisco avisa quando há uma versão nova e só instala se você aceitar. A consulta leva apenas o número da versão, no máximo uma vez por dia, e pode ser desligada em **Ajuda > Todas as configurações > Aviso de versão nova**.

## Voltar a uma versão anterior
As versões anteriores ficam nesta página. Antes de trocar, use **Arquivo > Salvar como…** para guardar uma cópia dos documentos importantes: uma versão antiga pode não abrir um arquivo salvo por uma mais nova.
