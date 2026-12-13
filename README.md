# 🎮 Jogos do Wil

Plataforma de jogos gratuita, hospedada no GitHub Pages. Quem acessa vê a
vitrine e joga direto no navegador; o dono coloca jogos novos pelo painel
`admin.html`, sem mexer em código.

**Site:** https://wilyan-al.github.io/jogos-do-muzin/

## Como funciona

| Arquivo | O que é |
| --- | --- |
| `index.html` | Vitrine pública: grade de capas, busca, categorias e ordenação |
| `jogar.html` | Página do jogo: roda o jogo num iframe com botão de tela cheia |
| `admin.html` + `admin.js` | Área do dono: publicar, editar, esconder e excluir jogos |
| `catalogo.json` | A lista de jogos que a vitrine lê (o painel atualiza sozinho) |
| `jogos/<id>/` | Os arquivos de cada jogo web (HTML/CSS/JS) |
| `style.css` | Visual da plataforma |

## Colocar um jogo novo (jeito fácil — pelo painel)

1. Abra `admin.html` no site e conecte com sua chave do GitHub
   (o painel explica como criar a chave; ela fica só no seu navegador).
2. Preencha nome, categoria (pode criar uma nova), descrição e capa.
3. Selecione os arquivos do jogo: um `.html` sozinho já funciona; se o jogo
   tem HTML + CSS + JS + imagens, selecione todos de uma vez. O arquivo
   principal precisa se chamar `index.html`.
4. Toque em **Publicar jogo**. Os arquivos vão pra `jogos/<id>/` e o
   `catalogo.json` é atualizado automaticamente. Em ~1 minuto o jogo
   aparece na vitrine.

Jogos Android entram como tipo **APK**: informe o link de download e a
vitrine mostra o botão "Baixar APK".

## Colocar um jogo novo (pelo GitHub, na mão)

1. Crie a pasta `jogos/meu-jogo/` com o `index.html` do jogo dentro.
2. Adicione uma entrada em `catalogo.json`:

```json
{
  "id": "meu-jogo",
  "titulo": "Meu Jogo",
  "categoria": "Aventura",
  "descricao": "Como o jogo funciona...",
  "capa": { "emoji": "🚀", "cor": "linear-gradient(135deg,#123,#f5d)" },
  "tipo": "web",
  "url": "jogos/meu-jogo/",
  "destaque": false
}
```

Campos: `tipo` é `"web"` ou `"apk"`; `apkUrl` (opcional) é o link de
download do APK; `oculto: true` esconde o jogo da vitrine; a capa pode ser
`emoji` + `cor` ou `{"imagem": "caminho/da/capa.png"}`.

## Ativar o GitHub Pages (só na primeira vez)

1. No repositório, vá em **Settings → Pages**.
2. Em **Build and deployment → Source**, escolha **Deploy from a branch**.
3. Branch: **main**, pasta: **/ (root)**. Salve.
4. Em 1–2 minutos o site fica no ar em
   https://wilyan-al.github.io/jogos-do-muzin/

## Jogos que já vêm na plataforma

- 🐍 **Cobrinha do Muzin** — o clássico, com setas, botões touch e recorde.
- 🐮 **Fazendinha Pixel** — plantar, colher e tirar leite pra ganhar moedas.

Jogos do Wil — feito com ❤️.
