![PricePuffin — Price alerts in Telegram by VantoPlus](../images/PricePuffin-cover.png)

<p align="center">
  <a href="https://github.com/VantoPlus/PricePuffin/releases/download/v0.9.2/PricePuffin-0.9.2-PublicPreview.zip"><img src="https://img.shields.io/badge/Baixar%20PricePuffin%200.9.2-00796B?style=for-the-badge" alt="Baixar PricePuffin 0.9.2"></a><br>
  <a href="https://github.com/VantoPlus/PricePuffin/releases/download/v0.9.2/PricePuffin-0.9.2-PublicPreview.zip"><strong>Windows x64 · ZIP</strong></a>
</p>

<p align="center">
  <img alt="Windows x64" src="https://img.shields.io/badge/Windows-x64-102041">
  <img alt="Node.js included" src="https://img.shields.io/badge/Node.js-included-07796c">
  <img alt="9 languages" src="https://img.shields.io/badge/Languages-9-102041">
  <a href="../../LICENSE"><img alt="MIT License" src="https://img.shields.io/badge/License-MIT-07796c"></a>
</p>

🌐 [English](../../README.md) · [Deutsch](README.de.md) · [Français](README.fr.md) · [Español](README.es.md) · **Português** · [Русский](README.ru.md) · [简体中文](README.zh.md) · [한국어](README.ko.md) · [日&#8288;本&#8288;語](README.ja.md)

# PricePuffin · Receba alertas de preços no Telegram

**0.9.2 · Prévia**　 [Guia](../guides/GUIDE-0.9.2.pt.md)　·　[Configurar o bot do Telegram](../guides/TELEGRAM.pt.md)　·　[MIT](../../LICENSE)

Seu fornecedor atualiza os preços em uma página da web ou em uma planilha do Excel? Você acompanha a cotação do bitcoin ou do ether? Cansou de conferir as mudanças manualmente?

Informe o link público e indique quais itens deseja acompanhar. O PricePuffin envia os preços iniciais e avisa quando mudam. Também funciona com páginas públicas.

### Exemplo de alerta

> **Chá · Tabela do fornecedor**  
> ▼ **$12.50 → $10.50**　(−16.00%)  
> 📈 Histórico de preços　 · 　↗ Abrir fonte

Em 100 pacotes, a economia seria de $200. Confira as condições na fonte.

Use `/coincodex` para ver as cotações do bitcoin e do ether em dólares. Salve para consultar os preços a cada cinco minutos.

## Do link ao primeiro relatório

1. Envie `/newpage` no chat privado do bot. Dê um nome à fonte, cole o link HTTPS e escolha o intervalo e a moeda.
2. O PricePuffin sugere até 20 itens. Se algum não aparecer, digite o nome dele. Confira os preços antes de salvar. Para páginas complexas, você pode indicar seletores CSS.
3. Use `/hours` para consultar uma tabela a cada 30 minutos das 05:00 às 21:00 ou acompanhar tarifas noturnas das 17:00 às 02:00.

## Quando receber alertas?

Escolha um item com `/target`. Neste exemplo, o primeiro preço registrado foi $100.

| Opção | Quando o alerta é enviado |
| --- | --- |
| ↕ Qualquer mudança | A cada alta ou queda. É a opção padrão. |
| **≤ $85** | O preço cai para 85 ou menos, mesmo que passe direto para 82. |
| **≥ $120** | O preço sobe para 120 ou mais. |
| **= $100** | O preço volta a exatamente 100. |

Um novo alerta só é enviado quando o preço sai da faixa desejada e volta a ela. O histórico guarda todas as mudanças observadas. O desaparecimento e o retorno de um item geram avisos separados. Preços ausentes nunca são registrados como zero.

## O que acompanhar

📦 Compras empresariais　·　🏷️ Preços da concorrência　·　🖥️ Hospedagem e assinaturas　·　🛒 Compras pessoais　·　📈 Histórico de preços

## Horários e fontes

Cada fonte tem seu próprio intervalo de 5 minutos a 7 dias. Por padrão, as consultas funcionam 24 horas por dia. O horário final fica de fora. Pause ou arquive fontes sem perder o histórico. O instalador sugere o fuso do Windows. Use `/timezone` para alterá-lo em todas as fontes.

**HTML　·　XLS　·　XLSX　·　CSV　·　TSV　·　JSON**

O PricePuffin agora pode detectar preços que aparecem na página principal após o carregamento de uma página incorporada do mesmo site.

Use páginas públicas sem login nem CAPTCHA. O link do arquivo deve ser direto, com extensão e sem redirecionamentos. Use a primeira planilha com as colunas Name e Price. Para JSON, use uma lista de objetos com os campos name e price. As fórmulas não são recalculadas.

📄 XLS / XLSX / CSV / TSV / JSON　·　≤ 5 MiB　·　≤ 20 000 linhas

## Gerenciar o monitoramento

Arquivar interrompe as verificações e mantém os preços. Em **Ver arquivo**, escolha a página e o produto para consultar o preço inicial e as mudanças sem reiniciar o monitoramento. Para retomá-lo, toque em **Restaurar página**.

Use /settings para alterar o idioma e o fuso horário mesmo sem páginas ativas. Para configurar uma página, selecione-a em /pages. Toque em **Notificação de teste** (/push), saia da conversa e bloqueie o telefone. O bot enviará uma mensagem em 15 segundos. Se não aparecer, permita notificações do Telegram na tela de bloqueio e ative as desta conversa.

Com a versão 0.9.0 ou 0.9.1 em execução, extraia a 0.9.2 em outra pasta e execute Install.cmd como administrador. O instalador faz uma cópia dos arquivos substituídos, das configurações e do histórico antes de reiniciar o mesmo bot. Não compartilhe a cópia.

[**Gerenciar o monitoramento** · **Excluir para sempre** · **Esvaziar arquivo**](../guides/GUIDE-0.9.2.pt.md#tracking)

[Como encontrar seletores CSS](../guides/GUIDE-0.9.2.pt.md#css-help)

## No seu PC ou VPS com Windows

Mantenha o computador conectado e fora do modo de suspensão. As configurações e o histórico ficam nele. Comandos e alertas passam pelo Telegram.

- Windows 11 x64 / Windows Server 2022 x64
- Google Chrome / Microsoft Edge
- [Configurar o bot do Telegram](../guides/TELEGRAM.pt.md)

**Execute `Install.cmd` como administrador. Node.js e Python já estão incluídos. Não é preciso instalá-los nem ter o Excel.**

[Guia →](../guides/GUIDE-0.9.2.pt.md)

---

[English](../../README.md) · [Deutsch](README.de.md) · [Français](README.fr.md) · [Español](README.es.md) · **Português** · [Русский](README.ru.md) · [简体中文](README.zh.md) · [한국어](README.ko.md) · [日&#8288;本&#8288;語](README.ja.md)
