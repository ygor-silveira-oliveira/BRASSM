# BRASSM — Brazilian Scholars for Sport Management

Site institucional da BRASSM, em **HTML + CSS + JavaScript puro** (sem framework, sem build, sem `node_modules`).
Migrado de Next.js/React preservando design, layout, textos, URLs e comportamentos.

## Rodar localmente

Os componentes são carregados com `fetch`, então **não abra o `index.html` direto (`file://`)**. Sirva a pasta:

```bash
python3 -m http.server 8000
# abra http://localhost:8000
```

> Evite o Live Server do VS Code: ele injeta um script de reload dentro dos fragmentos carregados via `fetch`.
> Os caminhos são absolutos (`/css/...`), então o site precisa estar na raiz do domínio (ou do servidor local).

## Estrutura

```
BRASSM/
├── index.html                  Home (só o "esqueleto"; as seções vêm de components/home/sections.html)
├── <rota>/index.html           Uma pasta por página interna (about, history, board-members, conference/2026, ...)
├── 404.html                    Página não encontrada (a Netlify a usa automaticamente)
├── netlify.toml                Deploy na Netlify e cabeçalhos de segurança
├── site.webmanifest
├── assets/
│   ├── images/                 hero/, carousel/, members/, logo
│   └── icons/                  favicons e ícones do manifest
├── css/
│   ├── variables.css           Tokens de design (cores, espaçamentos, raios, transições)
│   ├── style.css               Reset, tipografia, layout base
│   ├── components.css          Header, footer, botões, seções da Home, páginas internas, Board Members
│   └── responsive.css          Ajustes responsivos globais (tokens, h1/h2, seções)
├── components/
│   ├── header.html · footer.html · board-members.html
│   └── home/                   sections.html (todas as seções da Home)
└── js/
    ├── main.js                 Ponto de entrada (type="module", carregado com defer implícito)
    ├── components/             header.js (menu mobile/submenus) · footer.js (ano) · board-members.js (cards)
    ├── data/members.js         Dados do Board Members
    └── utils/                  include.js (carrega componentes)
```

## Como funciona

- **Componentes:** qualquer `<div data-include="/components/xxx.html"></div>` é substituído pelo HTML do arquivo
  (`js/utils/include.js`). Todos os fetch rodam em paralelo e são inseridos de uma vez.
- **Header:** estado (`mobileMenuOpen`, `openSubmenu`) em `js/components/header.js`. O dropdown do desktop é só CSS.
- **Páginas internas:** cada uma tem seu `<title>`, `<meta description>` e conteúdo direto no HTML.

## Tarefas comuns

**Editar os membros do Board:** abra `js/data/members.js`, preencha `name`, `role` e `university` de cada item
(campos vazios não aparecem). Para incluir alguém, copie uma linha e aponte `image` para a foto em `assets/images/members/`.

**Criar uma página:** copie uma pasta existente (ex.: `about/`), edite o conteúdo e o `<head>`, e adicione o link em
`components/header.html` (e `components/footer.html`, se fizer sentido).

**Mudar cores/espaçamentos:** `css/variables.css`.

## Deploy (Netlify)

Site 100% estático: sem comando de build, publicado da raiz. As configurações estão em `netlify.toml`.
Ao criar o site na Netlify, deixe **Build command** vazio e **Publish directory** como `.`.
Para métricas, use o **Netlify Analytics** (pago, roda no servidor e não precisa de script no site).

## Segurança

- **Cabeçalhos HTTP** (`netlify.toml`, valem para todas as respostas): Content-Security-Policy, HSTS,
  `X-Frame-Options: DENY`, `nosniff`, `Referrer-Policy` e `Permissions-Policy`. Confira em securityheaders.com.
- **Content-Security-Policy:** só permite scripts do próprio site, CSS do site e do Google Fonts, e imagens locais.
  Como é um cabeçalho da Netlify, ela não existe no servidor local (`python -m http.server`).
- **Ao editar:** não use `<script>` inline, atributos como `onclick=` nem `style="..."` (a CSP bloqueia); coloque
  JS em `js/` e estilos em `css/`. Imagens precisam estar em `assets/` (imagens de outros domínios são bloqueadas).
  Se precisar de um serviço externo novo (vídeo, mapa, formulário embutido), libere o domínio na CSP do `netlify.toml`.
- **favicon.svg:** o `<style>` interno dele é liberado por hash na CSP. Se esse trecho mudar, gere o novo hash.

## Pendências conhecidas

- **Open Graph:** `og:image` usa `https://brassm.org/...` (domínio assumido). Se o domínio final for outro, faça uma busca e troque nos `.html`.
- `assets/icons/favicon.svg` (194 KB) embute JPEGs; vale trocar por um SVG vetorial mais leve.
