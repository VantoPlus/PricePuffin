# PricePuffin 0.9.2 · Guia do usuário

[← PricePuffin](../../docs/languages/README.pt.md)　·　[Configurar o bot do Telegram](TELEGRAM.pt.md)

[English](GUIDE-0.9.2.md) · [Deutsch](GUIDE-0.9.2.de.md) · [Français](GUIDE-0.9.2.fr.md) · [Español](GUIDE-0.9.2.es.md) · **Português** · [RU](GUIDE-0.9.2.ru.md) · [简体中文](GUIDE-0.9.2.zh.md) · [한국어](GUIDE-0.9.2.ko.md) · [日本語](GUIDE-0.9.2.ja.md)

## Como funciona

No chat privado com o bot, adicione um link e escolha os produtos. Para cada fonte, você pode definir a moeda, o intervalo e o horário das verificações.

<picture>
  <source media="(max-width: 720px)" srcset="../images/guide/cycle-mobile.pt.svg">
  <img src="../images/guide/cycle.pt.svg" width="100%" alt="Configuração → Consulta → Avisos · Nos horários definidos">
</picture>

Por padrão, o bot avisa sempre que o preço muda. Se você definir um preço-alvo, só receberá um aviso quando a condição for atendida. O histórico mantém todas as alterações.

<p align="center">
  <img src="../images/PricePuffin.pt.gif" width="600" alt="Exemplos de avisos no Telegram · SSD, BTC, ETH">
</p>

## Primeiros passos

Baixe o [PricePuffin para Windows](https://github.com/VantoPlus/PricePuffin/releases/download/v0.9.2/PricePuffin-0.9.2-PublicPreview.zip) no PC ou VPS que verificará os preços. Mantenha o computador ligado e conectado à internet e desative a suspensão. Você pode controlar o bot pelo celular.

<picture>
  <source media="(max-width: 720px)" srcset="../images/guide/start-mobile.pt.svg">
  <img src="../images/guide/start.pt.svg" width="100%" alt="PC ou VPS — Verifica preços e guarda o histórico · Telegram — Controle pelo celular onde estiver">
</picture>

Cole o token apenas no instalador. O PricePuffin inicia automaticamente quando o Windows é reiniciado. Envie `/language` ao bot para escolher português.

## Instalação

Windows 11 x64 · Windows Server 2022 x64 · Chrome / Edge

Instale o Chrome ou Edge para todos os usuários. Mantenha o computador conectado e sem suspensão. O pacote inclui Node.js, Playwright Core e Python. Não é preciso instalá-los separadamente nem ter o Excel. O PATH não muda. Configure o bot conforme indicado acima. A lista começa vazia e o idioma inicial é inglês.

**[Configurar o bot do Telegram](TELEGRAM.pt.md)**

## Primeira consulta

Envie `/coincodex`. Confira os preços do bitcoin e do ether em USD. Salve para consultar a cada cinco minutos ou cancele para sair. Os preços são lidos a cada consulta.

Com `/newpage` informe um nome, uma URL HTTPS pública, um intervalo de 5 a 10.080 minutos e a moeda. Tente a detecção automática. São sugeridos até 20 itens. Digite os demais nomes ou trechos únicos, um por linha, em quantas mensagens precisar. Confira os resultados e salve. Voltar retorna à etapa anterior e `/cancel` descarta a entrada.

## Detecção de preços

O PricePuffin agora pode detectar preços que aparecem na página principal após o carregamento de uma página incorporada do mesmo site.

Preços sem símbolo usam a moeda escolhida. Outra moeda explícita é rejeitada. São mantidas de 0 a 8 casas decimais, inclusive zeros finais em texto. Valores mais precisos são ignorados. Alterar apenas a formatação não gera alerta. Para distinguir valores e quantidades, informe em linhas separadas os seletores CSS do bloco do produto, do nome e do preço. A detecção automática ignora preços riscados e resultados ambíguos. Não há suporte para páginas com login ou CAPTCHA. Em caso de HTTP 403, tente outra fonte.

## Horários

Use `/pages` para selecionar a fonte e `/interval 15` para consultar a cada 15 minutos. O padrão é 24/7. `/hours 05:00-21:00` inclui o início e exclui o fim. 17:00-02:00 atravessa a meia-noite. Os horários devem ser diferentes. Escolha 24/7 para remover o limite. `/timezone` define o fuso comum. Copie o do sistema ou informe um deslocamento UTC ou uma zona IANA com ajustes sazonais. Se a detecção falhar, será usado UTC. O intervalo e a pausa são mantidos. Consultas perdidas não se repetem. Uma consulta em andamento pode terminar depois do horário.

As consultas ocorrem em sequência. Cada URL é acessada no máximo uma vez a cada cinco minutos, mesmo com `/check` e `/checkall`. Nesse período pode ser usada uma cópia local com o horário original. Consultas manuais funcionam fora do horário. `/test2` informa cada resultado e repete dois minutos após a conclusão. O teste termina com uma leitura completa, após 30 minutos ou com `/normal`.

## Alertas e histórico

Abra `/target` após a primeira leitura. Informe uma meta positiva com até oito casas decimais. Se o preço inicial for 100, a meta 90 vale para ≤ 90, a meta 110 para ≥ 110 e a meta 100 para o valor exato. Para repetir o alerta, o preço deve sair da faixa e voltar. Escolha qualquer mudança de preço para retirar a meta. Cada item tem alertas próprios com histórico e link original, mesmo após o arquivamento. Uma confirmação perdida pode causar duplicatas.

> **PricePuffin** · Tea　▼ $12.50 → $10.50 (−16.00%)

## Disponibilidade

`/availability` mostra seis eventos por página. Um preço ausente nunca vira zero. Os demais itens continuam ativos. Ao retornar, o preço é comparado ao último valor válido. `/reminders 12` lembra o problema na primeira consulta que o confirmar após doze horas. Aceita de 1 a 168 horas, com padrão de 24. Use 0 para desligar os lembretes. Após sete dias, o bot sugere uma vez `/remove` com confirmação ou `/pause` para o último item. Nada é excluído automaticamente.

Se toda a página falhar, as decisões individuais ficam suspensas. Para intervalo de dez minutos, as novas tentativas aguardam 10, 10, 20, 40, 80, 160, 320 e depois 360 minutos. O retorno da página é informado mesmo se ainda faltarem preços.

## Listas de preços

Use `/newpage` com link HTTPS direto sem redirecionamentos. Parâmetros são aceitos. Veja abaixo formatos e limites. O bot lê a primeira planilha sem criptografia e não recalcula fórmulas. Use as duas primeiras colunas para item e preço ou os cabeçalhos Name e Price, com Currency opcional. No Excel, use A–Z. Use texto para preservar os zeros finais. CSV aceita vírgula ou ponto e vírgula, TSV usa tabulação. Codificação UTF-8 ou Windows-1251.

XLS · XLSX · CSV · TSV · JSON　≤ 5 MiB · ≤ 20 000　·　XLSX (ZIP → ≤ 24 MiB)

~~~json
[{"name":"Tea","price":12.50,"currency":"USD"}]
~~~

## Operação e segurança

A tarefa inicia como LOCAL SERVICE sem login e pode reiniciar a cada minuto. Execute `Install.cmd` como administrador para consultar o estado. O Windows DPAPI criptografa o token em `config.json` para este computador, acessível aos administradores, SYSTEM e LOCAL SERVICE. Proteja a configuração, os backups e data. O arquivo `data/prices.json` contém histórico, configurações e alertas pendentes. `languages.gz` contém traduções e padrões de reconhecimento.

Use apenas links públicos. O bot omite parâmetros de consulta e fragmentos nas respostas. Excluir uma página preserva as mensagens já enviadas ao Telegram e os backups externos.

Windows · `C:\Program Files\PricePuffin`　·　`PricePuffin`　·　LOCAL SERVICE

## Gerar o pacote

O código-fonte não inclui os ambientes do Windows. No Linux, use os comandos abaixo e informe o caminho do Chromium em `PRICE_TEST_CHROMIUM`. O fluxo manual do GitHub gera o ZIP sem publicar. Mantenha segredos fora do Git. A instalação verifica o SHA-256 do arquivo Python e testa XLS e XLSX. Abra `tables.pyz` como ZIP para consultar o código e a licença do xlrd. As licenças dos componentes são preservadas.

Linux · Node.js ≥ 22 · Python ≥ 3.10 · [GitHub Actions](../../.github/workflows/verify.yml)

~~~sh
npm ci --prefix src --ignore-scripts
npm --prefix src test
python3 src/package_windows.py
~~~

Windows x64 · Node.js 24.24.0 · NODE-LICENSE.txt · [CPython 3.14.11](https://www.python.org/ftp/python/3.14.11/python-3.14.11-embed-amd64.zip) · runtime314/LICENSE.txt · xlrd 2.0.1

[MIT](../../LICENSE) · © 2026 VantoPlus

## Imagens

[Abrir avatar](../images/PricePuffin.png)　·　[PricePuffin-mark.png](../images/PricePuffin-mark.png)　·　[PricePuffin-cover.png](../images/PricePuffin-cover.png)

## Moeda da página

Escolha uma moeda por página. A escolha define o significado de $, ¥ e ₩. Confira o código antes de salvar. Não há conversão de preços.

**Moedas sugeridas** · BR→BRL · PT→EUR · AO→AOA · MZ→MZN · CV→CVE · GW→XOF · ST→STN · TL→USD · GQ→XAF

**Todas as moedas** · AMD, AOA, ARS, AUD, BRL, BYN, CAD, CHF, CLP, CNY, COP, CRC, CVE, DOP, EUR, GBP, GEL, HKD, INR, JPY, KGS, KPW, KRW, KZT, MAD, MDL, MOP, MXN, MYR, MZN, NZD, PEN, PHP, PLN, RUB, SGD, STN, THB, TJS, TWD, UAH, USD, UYU, UZS, XAF, XOF, ZAR

<a id="css-help"></a>

## Como encontrar seletores CSS

Um seletor indica ao bot onde procurar. Tente a detecção automática primeiro. Se faltar um item, escolha Configurar busca → Usar CSS.

1. No computador, abra a mesma página pública no Chrome ou Edge. Clique com o botão direito no nome do produto e escolha Inspecionar. Outra opção é pressionar Ctrl+Shift+C e clicar no nome. A linha ficará destacada em Elementos.

2. Encontre o cartão do produto. Suba pelas linhas com recuo menor e passe o mouse sobre elas até destacar um único produto com nome e preço. Para class="product featured", tente .product, um ponto seguido de uma classe.

3. Inspecione o nome e o preço atual dentro do cartão da mesma forma. Para class="title" use .title e para class="price" use .price. Evite preços riscados, parcelas e frete. Se a página tiver uma única oferta, tente main como cartão.

```html
<article class="product featured">
  <h2 class="title">Tea</h2>
  <del>15.00 USD</del>
  <span class="price">12.50 USD</span>
</article>
```

4. Em Elementos, pressione Ctrl+F. Procure separadamente .product, .product .title e .product .price. Percorra os resultados. Cada cartão deve ter um único nome visível e um preço atual. Um seletor longo copiado pode apontar apenas para o primeiro cartão.

5. No Telegram, escolha Usar CSS. Envie três linhas em uma mensagem na ordem cartão, nome, preço. Não repita o cartão nas linhas 2 e 3. Troque as classes do exemplo pelas do site.

```text
.product
.title
.price
```

6. Selecione um item, toque em Verificar e confira nome, valor e moeda antes de tocar em Salvar. Em caso de erro, volte a Configurar busca. Se a lista estiver vazia, tente outra classe ou um bloco menor. CSS não resolve o erro HTTP 403 nem a exigência de login.

**Envie apenas os seletores. Não compartilhe o código da página, cookies, senhas ou tokens.**

<a id="tracking"></a>

## Gerenciar o monitoramento

Em **Páginas**, escolha uma página. **Remover item** interrompe o monitoramento de um item e mantém o histórico. Para o último item, pause as verificações ou arquive a página.

Arquivar interrompe as verificações e mantém os preços. Em **Ver arquivo**, escolha a página e o produto para consultar o preço inicial e as mudanças sem reiniciar o monitoramento. Para retomá-lo, toque em **Restaurar página**.

Use /settings para alterar o idioma e o fuso horário mesmo sem páginas ativas. Para configurar uma página, selecione-a em /pages. Toque em **Notificação de teste** (/push), saia da conversa e bloqueie o telefone. O bot enviará uma mensagem em 15 segundos. Se não aparecer, permita notificações do Telegram na tela de bloqueio e ative as desta conversa.

Com a versão 0.9.0 ou 0.9.1 em execução, extraia a 0.9.2 em outra pasta e execute Install.cmd como administrador. O instalador faz uma cópia dos arquivos substituídos, das configurações e do histórico antes de reiniciar o mesmo bot. Não compartilhe a cópia.

Em **Ver arquivo**, toque em **Excluir para sempre** ao lado da página e confirme. Para excluir todas as páginas arquivadas, inclusive as de outras telas, escolha **Esvaziar arquivo** → **Excluir tudo para sempre**.

Confira o nome ou o total de páginas. Você tem 3 minutos para confirmar ou tocar em **Cancelar**. O bot exclui permanentemente as páginas selecionadas e o histórico de preços delas. As páginas ativas são mantidas.

## Todos os comandos

| Telegram | Ação |
|---|---|
| `/menu` | Menu principal |
| `/language` | Escolher o idioma |
| `/timezone` | Fuso horário |
| `/test2` | Testar a cada 2 minutos |
| `/normal` | Restaurar o horário normal |
| `/status` | Ver o status de todas as páginas |
| `/pages` | Selecione uma página |
| `/newpage` | Adicionar uma página |
| `/coincodex` | CoinCodex · BTC + ETH · 5 min |
| `/settings` | Configurações do aplicativo |
| `/push` | Notificação de teste |
| `/items` | Escolher itens na página |
| `/editpage` | Editar a página e a busca de preços |
| `/rename` | Renomear uma página |
| `/archive` | Arquivar uma página |
| `/restore` | Restaurar uma página arquivada |
| `/checkall` | Verificar todas as páginas ativas |
| `/detail` | Ver o status da página selecionada |
| `/prices` | Ver os preços mais recentes |
| `/check` | Verificar esta página agora |
| `/availability` | Histórico de disponibilidade |
| `/reminders` | Lembretes |
| `/history` | Ver as últimas alterações de preço |
| `/interval` | Alterar o intervalo entre verificações |
| `/hours` | Horário de verificação |
| `/target` | Alertas de preço |
| `/add` | Adicionar um item |
| `/remove` | Parar de acompanhar um item |
| `/url` | Alterar o endereço da página |
| `/pause` | Pausar as verificações |
| `/resume` | Retomar as verificações |
| `/cancel` | Cancelar a operação |
| `/help` | Ver todos os comandos |

[Configurar o bot do Telegram](TELEGRAM.pt.md)　·　[← PricePuffin](../../docs/languages/README.pt.md)
