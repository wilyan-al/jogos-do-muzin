// Painel do dono — Jogos do Muzin
// Sobe os arquivos do jogo e atualiza catalogo.json usando a API do GitHub.
// A chave (token) fica só no localStorage do navegador do dono.
"use strict";
const $ = id => document.getElementById(id);
let catalogo = { jogos: [] };
let catalogoSha = null;
let editandoId = null;

function aviso(texto, tipo) {
  const a = $("aviso");
  a.textContent = texto;
  a.className = "aviso " + (tipo || "info");
  a.scrollIntoView({ behavior: "smooth", block: "center" });
}
function progresso(texto) {
  const p = $("progresso");
  if (!texto) { p.className = "aviso info"; p.style.display = "none"; return; }
  p.style.display = "block"; p.className = "aviso info"; p.textContent = texto;
}
function cfg() {
  return {
    dono: $("cfg-dono").value.trim(),
    repo: $("cfg-repo").value.trim(),
    branch: $("cfg-branch").value.trim() || "main",
    token: $("cfg-token").value.trim(),
  };
}
function salvarCfg() {
  const c = cfg();
  localStorage.setItem("muzin-admin", JSON.stringify(c));
}
function carregarCfg() {
  try {
    const c = JSON.parse(localStorage.getItem("muzin-admin") || "{}");
    if (c.dono) $("cfg-dono").value = c.dono;
    if (c.repo) $("cfg-repo").value = c.repo;
    if (c.branch) $("cfg-branch").value = c.branch;
    if (c.token) $("cfg-token").value = c.token;
  } catch (e) { /* sem config salva */ }
}

async function gh(caminho, opcoes) {
  const c = cfg();
  const r = await fetch("https://api.github.com" + caminho, {
    ...opcoes,
    headers: {
      "Authorization": "Bearer " + c.token,
      "Accept": "application/vnd.github+json",
      "X-GitHub-Api-Version": "2022-11-28",
      ...(opcoes && opcoes.headers ? opcoes.headers : {}),
    },
  });
  if (!r.ok) {
    let detalhe = "";
    try { detalhe = (await r.json()).message || ""; } catch (e) { /* sem detalhe */ }
    throw new Error("GitHub respondeu " + r.status + (detalhe ? ": " + detalhe : ""));
  }
  return r.status === 204 ? null : r.json();
}
function b64DeTexto(texto) {
  const bytes = new TextEncoder().encode(texto);
  return b64DeBytes(bytes);
}
function b64DeBytes(bytes) {
  let bin = "";
  const pedaco = 0x8000;
  for (let i = 0; i < bytes.length; i += pedaco) {
    bin += String.fromCharCode.apply(null, bytes.subarray(i, i + pedaco));
  }
  return btoa(bin);
}
function textoDeB64(b64) {
  const bin = atob(b64.replace(/\n/g, ""));
  const bytes = Uint8Array.from(bin, ch => ch.charCodeAt(0));
  return new TextDecoder().decode(bytes);
}

async function lerArquivoRepo(caminho) {
  const c = cfg();
  try {
    const d = await gh(`/repos/${c.dono}/${c.repo}/contents/${caminho}?ref=${encodeURIComponent(c.branch)}`);
    return { sha: d.sha, texto: textoDeB64(d.content) };
  } catch (e) {
    if (String(e.message).includes("404")) return null;
    throw e;
  }
}
async function gravarArquivoRepo(caminho, conteudoB64, mensagem, sha) {
  const c = cfg();
  const corpo = { message: mensagem, content: conteudoB64, branch: c.branch };
  if (sha) corpo.sha = sha;
  return gh(`/repos/${c.dono}/${c.repo}/contents/${caminho}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(corpo),
  });
}

async function carregarCatalogo() {
  const arq = await lerArquivoRepo("catalogo.json");
  if (!arq) { catalogo = { jogos: [] }; catalogoSha = null; return; }
  catalogo = JSON.parse(arq.texto);
  if (!Array.isArray(catalogo.jogos)) catalogo.jogos = [];
  catalogoSha = arq.sha;
}
async function salvarCatalogo(mensagem) {
  const texto = JSON.stringify(catalogo, null, 2) + "\n";
  const r = await gravarArquivoRepo("catalogo.json", b64DeTexto(texto), mensagem, catalogoSha);
  catalogoSha = r.content.sha;
}

function slug(texto) {
  return texto.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "") || "jogo";
}
function esc(s) {
  return String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

function desenharLista() {
  const cats = [...new Set(catalogo.jogos.map(j => j.categoria).filter(Boolean))];
  $("lista-categorias").innerHTML = cats.map(c => `<option value="${esc(c)}">`).join("");
  $("lista-admin").innerHTML = catalogo.jogos.length ? catalogo.jogos.map(j => `
    <div class="item-admin">
      <div class="mini" style="background:${esc((j.capa && j.capa.cor) || "#3a2a8f")}">${esc((j.capa && j.capa.emoji) || "🎮")}</div>
      <div class="info">
        <b>${esc(j.titulo)} ${j.destaque ? "⭐" : ""} ${j.oculto ? '<span class="oculto-badge">(escondido)</span>' : ""}</b>
        <span>${esc(j.categoria || "")} · ${j.tipo === "apk" ? "📱 APK" : "🌐 Web"} · <code>${esc(j.id)}</code></span>
      </div>
      <button class="btn secundario" data-acao="editar" data-id="${esc(j.id)}">✏️ Editar</button>
      <button class="btn secundario" data-acao="ocultar" data-id="${esc(j.id)}">${j.oculto ? "👁 Mostrar" : "🙈 Esconder"}</button>
      <button class="btn perigo" data-acao="excluir" data-id="${esc(j.id)}">🗑 Excluir</button>
    </div>`).join("")
    : "<p class='ajuda'>Nenhum jogo ainda. Publique o primeiro aqui em cima! 🚀</p>";

  $("lista-admin").querySelectorAll("button").forEach(b => b.onclick = () => acaoLista(b.dataset.acao, b.dataset.id));
}

async function acaoLista(acao, id) {
  const j = catalogo.jogos.find(x => x.id === id);
  if (!j) return;
  try {
    if (acao === "editar") {
      editandoId = id;
      $("form-titulo").textContent = "✏️ Editando: " + j.titulo;
      $("j-titulo").value = j.titulo;
      $("j-categoria").value = j.categoria || "";
      $("j-descricao").value = j.descricao || "";
      $("j-emoji").value = (j.capa && j.capa.emoji) || "🎮";
      $("j-tipo").value = j.tipo || "web";
      $("j-apk").value = j.apkUrl || "";
      $("j-destaque").checked = !!j.destaque;
      $("btn-salvar").textContent = "💾 Salvar alterações";
      $("btn-cancelar-edicao").hidden = false;
      $("painel-novo").scrollIntoView({ behavior: "smooth" });
      aviso("Editando \"" + j.titulo + "\". Se quiser trocar os arquivos do jogo, selecione os novos aqui também.", "info");
    } else if (acao === "ocultar") {
      j.oculto = !j.oculto;
      await salvarCatalogo((j.oculto ? "Esconde" : "Mostra") + " o jogo " + j.titulo);
      desenharLista();
      aviso(j.oculto ? "🙈 \"" + j.titulo + "\" escondido da vitrine." : "👁 \"" + j.titulo + "\" de volta na vitrine!", "ok");
    } else if (acao === "excluir") {
      if (!confirm("Excluir \"" + j.titulo + "\" do catálogo?\n\nEle some da vitrine. Os arquivos continuam no repositório.")) return;
      catalogo.jogos = catalogo.jogos.filter(x => x.id !== id);
      await salvarCatalogo("Remove o jogo " + j.titulo + " do catálogo");
      desenharLista();
      aviso("🗑 \"" + j.titulo + "\" excluído do catálogo.", "ok");
    }
  } catch (e) {
    aviso("❌ Deu erro: " + e.message, "erro");
  }
}

function limparFormulario() {
  editandoId = null;
  $("form-titulo").textContent = "2️⃣ Colocar um jogo novo";
  ["j-titulo", "j-categoria", "j-descricao", "j-apk"].forEach(id => $(id).value = "");
  $("j-emoji").value = "🎮";
  $("j-arquivos").value = "";
  $("j-destaque").checked = false;
  $("btn-salvar").textContent = "🚀 Publicar jogo";
  $("btn-cancelar-edicao").hidden = true;
  progresso("");
}
$("btn-cancelar-edicao").onclick = limparFormulario;

$("btn-conectar").onclick = async () => {
  const c = cfg();
  if (!c.dono || !c.repo || !c.token) { aviso("⚠️ Preencha dono, repositório e a chave do GitHub.", "erro"); return; }
  salvarCfg();
  try {
    aviso("🔌 Conectando...", "info");
    await gh(`/repos/${c.dono}/${c.repo}`);
    await carregarCatalogo();
    $("painel-novo").hidden = false;
    $("painel-lista").hidden = false;
    desenharLista();
    aviso("✅ Conectado! " + catalogo.jogos.length + " jogo(s) na plataforma. Pode publicar um novo aqui embaixo.", "ok");
  } catch (e) {
    aviso("❌ Não consegui conectar: " + e.message + " — confira se a chave está certa e se ela tem permissão Contents (Read and write) neste repositório.", "erro");
  }
};
$("btn-esquecer").onclick = () => {
  localStorage.removeItem("muzin-admin");
  $("cfg-token").value = "";
  aviso("🗑 Chave esquecida neste aparelho.", "ok");
};

$("btn-salvar").onclick = async () => {
  const titulo = $("j-titulo").value.trim();
  const categoria = $("j-categoria").value.trim();
  const tipo = $("j-tipo").value;
  const arquivos = [...$("j-arquivos").files];
  if (!titulo || !categoria) { aviso("⚠️ Preencha o nome do jogo e a categoria.", "erro"); return; }
  if (!editandoId && tipo === "web" && arquivos.length === 0) {
    aviso("⚠️ Selecione os arquivos do jogo (pelo menos o HTML).", "erro"); return;
  }
  if (tipo === "apk" && !$("j-apk").value.trim() && !editandoId) {
    aviso("⚠️ Jogo só APK precisa do link pra baixar o APK.", "erro"); return;
  }

  const btn = $("btn-salvar");
  btn.disabled = true;
  try {
    let id = editandoId || slug(titulo);
    if (!editandoId) {
      let base = id, n = 2;
      while (catalogo.jogos.some(j => j.id === id)) id = base + "-" + (n++);
    }

    // Sobe os arquivos do jogo pra jogos/<id>/
    if (arquivos.length) {
      const itens = arquivos.map(f => {
        let caminho = f.webkitRelativePath || f.name;
        const partes = caminho.split("/");
        if (partes.length > 1) partes.shift(); // tira a pasta raiz selecionada
        caminho = partes.join("/");
        return { arquivo: f, caminho };
      });
      const htmls = itens.filter(i => /\.html?$/i.test(i.caminho));
      if (itens.length === 1 && htmls.length === 1) itens[0].caminho = "index.html";
      else if (!itens.some(i => i.caminho === "index.html") && htmls.length === 1) htmls[0].caminho = "index.html";
      if (!itens.some(i => i.caminho === "index.html")) {
        throw new Error("Não achei o arquivo principal. O jogo precisa de um index.html (ou um único arquivo HTML).");
      }
      for (let i = 0; i < itens.length; i++) {
        const { arquivo, caminho } = itens[i];
        progresso(`📤 Enviando ${i + 1} de ${itens.length}: ${caminho}...`);
        const bytes = new Uint8Array(await arquivo.arrayBuffer());
        const destino = `jogos/${id}/${caminho}`;
        const existente = await lerArquivoRepo(destino);
        await gravarArquivoRepo(destino, b64DeBytes(bytes),
          (editandoId ? "Atualiza" : "Adiciona") + " arquivo do jogo " + titulo,
          existente ? existente.sha : undefined);
      }
    }

    progresso("🗂 Atualizando o catálogo...");
    const cor = $("j-cor").value;
    const dados = {
      id, titulo, categoria,
      descricao: $("j-descricao").value.trim(),
      capa: { emoji: $("j-emoji").value.trim() || "🎮", cor: `linear-gradient(135deg, ${cor}, #ff5d8f)` },
      tipo,
      destaque: $("j-destaque").checked,
    };
    if (tipo === "web" || arquivos.length) dados.url = `jogos/${id}/`;
    const apk = $("j-apk").value.trim();
    if (apk) dados.apkUrl = apk;

    if (editandoId) {
      const antigo = catalogo.jogos.find(j => j.id === id);
      Object.assign(antigo, dados);
      if (!apk) delete antigo.apkUrl;
      await salvarCatalogo("Edita o jogo " + titulo);
      aviso("✅ \"" + titulo + "\" atualizado! A vitrine já mostra as mudanças (pode levar 1 minutinho).", "ok");
    } else {
      catalogo.jogos.push(dados);
      await salvarCatalogo("Adiciona o jogo " + titulo + " ao catálogo");
      aviso("🎉 \"" + titulo + "\" publicado! Ele já aparece na vitrine pra todo mundo jogar (pode levar 1 minutinho pro site atualizar).", "ok");
    }
    limparFormulario();
    desenharLista();
  } catch (e) {
    progresso("");
    aviso("❌ Deu erro ao publicar: " + e.message, "erro");
  } finally {
    btn.disabled = false;
  }
};

carregarCfg();
