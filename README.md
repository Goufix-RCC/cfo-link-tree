# CFO Link Tree

Central de links do Centro de Formação de Oficiais, com acesso organizado conforme o cargo do usuário autenticado no fórum.

## Estrutura

- `forum/index.html`: carregador mínimo para publicação como página personalizada no fórum.
- `public/assets/`: CSS e JavaScript publicados no Cloudflare Pages.
- `google-apps-script/`: scripts de criação da planilha e da API de links.

## Desenvolvimento

```bash
npm install
npm run dev
```

Em ambiente local, a identificação automática do usuário depende de uma rota `/forum` que contenha a variável `_userdata["username"]`.

## Deploy dos assets

```bash
npm run deploy
```

O HTML do fórum carrega o JavaScript publicado em `cfo-link-tree.goufix.dev`. Toda a estrutura da página, fontes e stylesheet são inseridos pelo próprio JavaScript.

## Ícones

A coluna `Ícone` aceita classes do Font Awesome Free, por exemplo `fa-solid fa-database`, `fa-regular fa-file` ou `fa-brands fa-google-drive`. Também são aceitos emoji, texto curto e URL de imagem.
