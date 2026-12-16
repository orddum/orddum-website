# Orddum — site institucional

Site estático da **Orddum Serviços de Tecnologia LTDA** (Itabira, MG), hospedado
no Firebase Hosting em [orddum.com](https://orddum.com).

Ele é um **portfólio**: apresenta os apps da empresa, leva para as lojas e
publica a política de privacidade e os termos de cada um. Além dos apps de
celular, tem a seção **Software** (`#software`), com o Kerux, o primeiro
produto de desktop. O Kerux Controle Remoto, app de celular dele, também é descrito
nessa seção e em `/kerux/`, e tem painel próprio na vitrine dos apps (`#kerux-app`).

## As URLs que NÃO podem quebrar

Estas estão gravadas em app publicado e/ou nos painéis das lojas. Mudar
qualquer uma delas derruba a ficha de um app em produção — e a revisão das lojas
**abre o link**.

| URL | Quem depende dela |
|---|---|
| `/lastro/privacidade/` | App Store Connect e Play Console do Lastro; a `PaywallScreen` do app |
| `/lastro/termos/` | idem |
| `/#contato` | URL de suporte na ficha da App Store do Lastro |
| `/lastro/importar/` | O app do Lastro (Ajustes › Seus dados › "Trazer dados de uma planilha ou de outro app", `AppConfig.importGuideUrl`). Os dois arquivos ao lado dela — `lastro-modelo-para-ia.md` e `lastro-modelo.json` — são **cópias** geradas em `lastro/tools/import-template/`; não edite aqui, regere lá e copie |
| `/ipi/privacidade/` | Play Console e App Store Connect do IPI App; o link "Política de Privacidade" do app a partir da 1.14.3. A âncora `#exclusao` é a URL de exclusão de conta (Play › Segurança dos dados). Canônico: `ipi_app/docs/politica-de-privacidade.md` |
| `/ipi/termos/` | O app IPI a partir da 1.15 (`AppConfig.termsOfUse`): cadastro, tela de aceite, Configurações › Privacidade e "Sobre"; o aceite pede a versão 1 (`LegalVersions.terms`). Canônico: `ipi_app/docs/termos-de-uso.md` |
| `/ordinal/privacidade/` | `AppConfig.privacyPolicyUrl` e o aceite LGPD do app Ordinal; URL de privacidade e de exclusão de dados (âncora `#exclusao`) nas fichas das duas lojas |
| `/ordinal/termos/` | `AppConfig.termsOfUseUrl` do Ordinal |
| `/ararinha/privacidade/` | Play Console e App Store Connect do Ararinha (`AppConfig.privacyPolicyUrl`); o mesmo texto está dentro do app, na área dos adultos. Canônico: `ararinha/docs/politica-de-privacidade.md` |
| `/faco-agora/privacidade/` | `AppConfig.privacyPolicyUrl` do Faço Agora (Ajustes › Política de privacidade) e as fichas das lojas, quando o app for publicado. Canônico: `faco-agora/docs/politica-de-privacidade.md` |
| `/faco-agora/termos/` | `AppConfig.termsOfUseUrl` do Faço Agora. Canônico: `faco-agora/docs/termos-de-uso.md` |
| `/sinete/privacidade/` | Play Console e App Store Connect do Sinete; o mesmo texto está dentro do app (Estante › rodapé › Privacidade). Canônico: `sinete/docs/politica-de-privacidade.md` |
| `/sinete/` | A imagem da lista de desejos que o app gera e a pessoa compartilha traz `orddum.com/sinete` no rodapé, e o app grava `https://orddum.com/sinete/` (`AppLinks.sinete`). A seção `#teste` da página guarda, em comentário, onde entram os links do teste público das lojas |
| `/kerux/privacidade/` | Política do Kerux (software de Mac), linkada na página `/kerux/` e no instalador quando houver. Canônico: `kerux-mac/docs/politica-de-privacidade.md` |
| `/kerux-app/privacidade/` | **App Store Connect e Play Console do Kerux Controle Remoto** ("Kerux: Controle Remoto", `com.orddum.keruxapp`): URL de privacidade das duas fichas, a gravar antes de sair do teste interno. Canônico: `kerux-app/docs/politica-de-privacidade.md` |
| `/lastro/`, `/ipi/`, `/ararinha/`, `/faco-agora/`, `/sponsor/`, `/kerux-app/`, `/midbar/` | Páginas próprias dos apps (links do LinkedIn e de divulgação). Cada uma tem `canonical`, `og:url`, `og:title`, `og:description` e `og:image` próprios — não herdar da home |
| `/kerux/` e `/kerux/#baixar` | A página do Kerux; o `#baixar` é o link do botão de download e do que a igreja recebe por WhatsApp. O botão aponta para o GitHub Releases de `orddum/kerux-releases` (`/releases/download/v<versão>/Kerux-<versão>.dmg`); a cada versão nova, atualize o link, a versão, o tamanho e o SHA-256 da página |
| `/app-ads.txt` | **AdMob**: é onde ele confere que o `pub-2322862933504397` pode vender o inventário do Lastro. Sem o arquivo, boa parte dos compradores não dá lance, e o painel avisa. Tem que ser `text/plain` na RAIZ do domínio da ficha, e a ficha diz `orddum.com` |
| `/` (raiz) | as versões do IPI App **já instaladas** (até a 1.14.1): o link do diálogo "Sobre" delas abre `www.orddum.com`, e vai continuar abrindo por todo o tempo em que alguém não atualizar |

A forma **com barra final** é a que vai nos painéis. Sem a barra, o Hosting
responde 301 para a versão com barra — funciona, mas os três lugares devem dizer
a mesma coisa.

> O remendo da raiz foi desfeito em 21/09/2026: as duas lojas do IPI e o app
> (agora `AppConfig.privacyPolicy`) apontam para `/ipi/privacidade/`.
>
> **A raiz continua na tabela mesmo assim**, e essa é a parte que se esquece: a
> troca no app só chega a quem atualizar, e uma loja leva o que foi enviado, não
> o que está instalado. Enquanto houver 1.14.1 em uso, a seção
> `id="privacidade"` da home **não pode ser renomeada** — é ela que leva da raiz
> até a política em um clique.

## Identidade visual

A paleta sai do **logo**, não de uma referência externa. Os valores foram
amostrados pixel a pixel de `public/logo_large.png` e estão documentados no topo
de [`public/styles.css`](public/styles.css):

| Cor | Onde está no logo |
|---|---|
| `#D1CDB6` | o corpo do wordmark ORDDUM — o bege da carcaça do Super Famicom |
| `#05A83F` `#1581DF` `#F20103` `#FFD604` | as quatro barras, de cima para baixo: as cores dos botões do Super Famicom (Y verde, X azul, A vermelho, B amarelo) |
| `#000000` | o fundo |

São a família **japonesa/europeia**. O SNES norte-americano é o do roxo e
lavanda, e não é o que este logo usa.

**As quatro são acento, nunca superfície.** O logo é 81% preto, 14% bege e 0,4%
colorido; inverter essa proporção transforma a marca num arco-íris.

## Estrutura

```
public/
├── index.html                    # portfólio (hero, grade de apps, como trabalhamos, contato, legal)
├── styles.css                    # tokens da marca + toda a landing page
├── legal.css                     # topo, sumário e texto corrido das páginas filhas
├── script.js                     # menu mobile, seção ativa, painel dos apps, diálogo do vídeo, entrada ao rolar
├── app-ads.txt                   # autorização do AdMob (IAB app-ads.txt), lido pelo Google
├── robots.txt                    # explícito: sem ele o rewrite ** devolvia a home em HTML no lugar dele
├── logo.png  logo_large.png      # material da marca, fundo preto chapado
├── img/
│   ├── logo-mark.png             # os mesmos logos com alfa, para uso na página
│   ├── logo-wordmark.png
│   ├── og.png                    # capa de compartilhamento 1200×630
│   ├── lastro/icon.png           # ícone, de lastro/store/
│   ├── lastro/capa.webp          # a capa 16:9 (1600×900), de lastro/store/site/
│   ├── lastro/screens/*.webp     # as 6 capturas da App Store, 540×1174, de lastro/store/site/screens/
│   ├── lastro/video/             # (quando houver) site.mp4, site.webm, poster.jpg, legendas.vtt e narracao.txt, de lastro/store/video/
│   ├── ipi/{icon,capa}.png       # ainda a arte antiga (capa 1024×500, capturas 540×1169), de ipi_app/store/
│   ├── ipi/screens/*.webp
│   ├── ararinha/icon.png         # idem ao Lastro, de ararinha/store/ e ararinha/store/site/
│   ├── ararinha/capa.webp
│   ├── ararinha/screens/*.webp
│   ├── faco-agora/icon.png       # idem, de faco-agora/store/ (sem vídeo por enquanto)
│   ├── faco-agora/capa.webp
│   ├── faco-agora/screens/*.webp
│   ├── sinete/icon.png           # ícone, de sinete/assets/images/app_icon.png
│   ├── sinete/capa.webp          # a capa 16:9 (1600×900), de sinete/store/site/
│   ├── sinete/screens/*.webp     # as 6 capturas, 540×1174, de sinete/store/site/screens/
│   ├── sinete/video/             # site.mp4, site.webm, poster.jpg, legendas.vtt e narracao.txt, de sinete/store/video/
│   ├── kerux-app/                # vitrine do Kerux Controle Remoto: icon.png, capa.webp, screens/*.webp e video/, de kerux-app/store/site/ e store/video/
│   └── kerux/                    # símbolo, ícone, capturas do Mac (jpg) e do Kerux Controle Remoto, de kerux-mac e kerux-app (docs/historico/imagens/)
├── <app>/index.html              # página própria de cada app de celular (lastro, ipi, ararinha, faco-agora, sponsor, kerux-app, sinete, midbar): mesmo molde, só muda conteúdo, cor e imagens; canonical e og:* próprios com barra final (é o que o LinkedIn lê)
├── lastro/{privacidade,termos}/  # texto legal do Lastro
├── ordinal/{privacidade,termos}/ # texto legal do Ordinal (versão provisória)
├── lastro/importar/              # o modelo de importação para IA (página + .md + .json copiados do app)
├── ipi/{privacidade,termos}/     # texto legal do IPI App (canônico em ipi_app/docs/)
├── ararinha/privacidade/         # texto legal do Ararinha (canônico em ararinha/docs/)
├── sinete/                       # página do app e vitrine na home
├── sinete/privacidade/           # texto legal do Sinete (canônico em sinete/docs/)
├── kerux/                        # página do Kerux (software de Mac) e o botão de download; o DMG NÃO mora aqui
├── kerux/doar/                   # doação ao Kerux por Pix (não linkar em /kerux/acompanhar/ nem nas políticas: abertas pelo app das lojas)
├── kerux/privacidade/            # texto legal do Kerux (canônico em kerux-mac/docs/)
└── kerux-app/privacidade/        # texto legal do Kerux Controle Remoto (canônico em kerux-app/docs/)
```

As imagens dos apps são **cópias**. A home tem uma **grade de apps**: um cartão por
app (capa, ícone, nome, uma linha e as plataformas) que abre o **painel** do app num
diálogo, com setas e teclado para passar aos outros. Os ids dos painéis (`#lastro`,
`#ipi`, `#ararinha`, `#faco-agora`, `#sinete`, `#kerux-app` e `#sponsor`) continuam
abrindo o app certo. App novo: cartão na `.app-grid` (com `data-open="<id>"`) e
painel no trilho. Cada painel leva a capa 16:9, as seis capturas e, quando o app tiver, o vídeo explicativo em
retrato com transcrição, que abre num diálogo. Quem gera tudo isso é o gerador do kit, a partir do `store/` do
app (`orddum-kit/docs/store-mockups.md` § 9); o site só recebe a cópia em
`img/<app>/`. Não edite nem regere nada de `img/<app>/` por aqui: este
repositório é o site, e o que ele sabe sobre um app é só onde a imagem dele
mora. O bloco de vídeo de um app sem `store/video/` fica como comentário HTML
na seção dele, pronto para ligar.

**Quando um app entra aqui:** a política antes do primeiro envio a qualquer
trilha das lojas (com a linha na tabela de URLs acima); o cartão e a vitrine
quando a ficha fica pública. O passo a passo é da empresa, não deste
repositório: `orddum-kit/docs/conformidade.md` § O site, conferido pelo
`scripts/kit-audit.py` do kit.

## O site é um produto só

Cabeçalho e rodapé são os mesmos em todas as páginas, entre `<!-- site-header -->`
e `<!-- site-footer -->`, byte a byte; o que muda por página (link ativo do menu,
sumário "Nesta página") é feito no `script.js`. `tools/check-coerencia.sh` confere
isso, e o `.github/workflows/coerencia.yml` o roda em todo pull request.

## Rodar local

```bash
firebase emulators:start --only hosting     # replica rewrites e index de diretório
```

`python3 -m http.server` também serve, mas **não** reproduz o 301 da URL sem
barra final nem o rewrite do `firebase.json` — e é justamente aí que mora o
contrato de URLs acima.

## Deploy

**Automático no merge da `main`**, por GitHub Actions
(`.github/workflows/firebase-hosting-merge.yml`). Pull request ganha um canal de
preview. Não rode `firebase deploy` à mão: o que está na `main` é o que está no
ar.

## Contato

- luiz.gonzaga@orddum.com · Itabira — MG, Brasil
- WhatsApp (31) 99527-9032 · [LinkedIn](https://www.linkedin.com/in/luizgonzagabn/)

---

© 2026 Orddum Serviços de Tecnologia LTDA
