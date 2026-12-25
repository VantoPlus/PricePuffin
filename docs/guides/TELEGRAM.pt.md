# PricePuffin · Criar e personalizar o bot do Telegram

[← PricePuffin](../../docs/languages/README.pt.md)　·　[Guia do usuário](GUIDE-0.9.1.pt.md)

[English](TELEGRAM.md) · [Deutsch](TELEGRAM.de.md) · [Français](TELEGRAM.fr.md) · [Español](TELEGRAM.es.md) · **Português** · [RU](TELEGRAM.ru.md) · [简体中文](TELEGRAM.zh.md) · [한국어](TELEGRAM.ko.md) · [日本語](TELEGRAM.ja.md)

Extraia o pacote do Windows. Use um bot exclusivo para o PricePuffin.

1. Abra [@BotFather](https://t.me/BotFather) no Telegram e envie `/newbot`. Escolha um nome como “Meu PricePuffin” e um nome de usuário exclusivo terminado em bot. Use de 5 a 32 letras latinas, algarismos ou sublinhados.
2. Copie o token e cole-o apenas no instalador local. Qualquer pessoa com o token pode controlar o bot. Se ele vazar, revogue-o no BotFather.
3. Envie `/setuserpic` ao BotFather, selecione seu bot e envie como foto a imagem quadrada do PricePuffin abaixo. Centralize o pássaro no círculo.

[<img src="../images/PricePuffin.png" alt="PricePuffin" width="210">](../images/PricePuffin.png)

[Abrir avatar · PNG · 1254 × 1254](../images/PricePuffin.png)　·　`docs\images\PricePuffin.png`

Abra `/mybots`. Use `/setname` para o nome, `/setabouttext` para a biografia curta e `/setdescription` para a apresentação. Veja os textos sugeridos.

**Biografia** · `/setabouttext`

> Alertas de preços dos produtos que acompanho.

**Apresentação** · `/setdescription`

> Verifico páginas e listas de preços públicas. Aviso quando o preço muda ou atinge sua meta.

## Conectar ao Windows

Execute `Install.cmd` como administrador. Pressione Enter para aceitar o fuso horário do Windows ou informe outro. Cole o token com `Ctrl+V`. Em até três minutos, abra o link exibido e toque em Iniciar no seu bot. Você também pode enviar a ele, em particular, o comando `/start` completo com o código. Mantenha o link e o código em segredo.

Aguarde `PASS` e a mensagem de boas-vindas. O PricePuffin vincula o chat privado e registra os comandos automaticamente. Escolha português com `/language`. Se o código expirar, reinicie a instalação e use o novo código.

**Telegram** · [@BotFather](https://t.me/BotFather)　·　[Telegram Docs](https://core.telegram.org/bots/features)

## Gerenciar o monitoramento

Arquivar interrompe as verificações e mantém os preços. Em **Ver arquivo**, escolha a página e o produto para consultar o preço inicial e as mudanças sem reiniciar o monitoramento. Para retomá-lo, toque em **Restaurar página**.

Use /settings para alterar o idioma e o fuso horário mesmo sem páginas ativas. Para configurar uma página, selecione-a em /pages. Toque em **Notificação de teste** (/push), saia da conversa e bloqueie o telefone. O bot enviará uma mensagem em 15 segundos. Se não aparecer, permita notificações do Telegram na tela de bloqueio e ative as desta conversa.

[**Gerenciar o monitoramento** · **Excluir para sempre** · **Esvaziar arquivo**](GUIDE-0.9.1.pt.md#tracking)

[Como encontrar seletores CSS](GUIDE-0.9.1.pt.md#css-help)

[Guia do usuário](GUIDE-0.9.1.pt.md)　·　[← PricePuffin](../../docs/languages/README.pt.md)
