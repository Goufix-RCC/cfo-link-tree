# CFO Link Tree

Central de links do Centro de Formação de Oficiais, com acesso organizado conforme o cargo do usuário autenticado no fórum.

## Estrutura

- `forum/index.html`: HTML para publicação como página personalizada no fórum.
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

O HTML do fórum referencia os assets publicados em `cfo-link-tree.alifer.workers.dev`.
