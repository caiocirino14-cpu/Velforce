// ===== CONFIGURAÇÃO =====
const PASTA_FOTOS = "../img/";                 // pasta onde ficam as fotos
const EXTENSOES = ["jpg", "JPG", "jpeg", "png", "webp"]; // o site testa uma por uma

// ===== PRODUTOS =====  (genero: m = masculino, f = feminino, u = unissex)
const produtos = [
  { id: 1, foto: "tenis-lightning-1", marca: "Velforce", nome: "Tênis Lightning White/Orange", tipo: "tenis", genero: "m", antes: 399.90, preco: 299.90, nota: 4.9, votos: 34, novo: true },
  { id: 2, foto: "tenis-airmax-1", marca: "Nike", nome: "Nike Air Max Branco/Preto", tipo: "tenis", genero: "m", antes: 599.90, preco: 449.90, nota: 4.8, votos: 89 },
  { id: 3, foto: "tenis-vans-1", marca: "Vans", nome: "Vans Old Skool Preto", tipo: "tenis", genero: "u", antes: 449.90, preco: 349.90, nota: 4.9, votos: 112 },
  { id: 4, foto: "tenis-beige-1", marca: "Nike", nome: "Nike Air Max Bege Nude", tipo: "tenis", genero: "f", antes: 569.90, preco: 429.90, nota: 4.7, votos: 56 },
  { id: 5, foto: "bota-cat-1", marca: "Caterpillar", nome: "Bota CAT Couro Caramelo", tipo: "botas", genero: "m", antes: 449.90, preco: 349.90, nota: 4.9, votos: 47 },
  { id: 6, foto: "slide-adidas-1", marca: "Adidas", nome: "Chinelo Adidas Adilette Preto", tipo: "chinelos", genero: "u", antes: 179.90, preco: 129.90, nota: 4.8, votos: 62 },
  { id: 7, foto: "slide-nike-1", marca: "Nike", nome: "Chinelo Nike Rosa Claro", tipo: "chinelos", genero: "f", antes: 189.90, preco: 139.90, nota: 4.7, votos: 41 }
];

// ===== ATALHOS =====
const $ = (seletor) => document.querySelector(seletor);
const $$ = (seletor) => document.querySelectorAll(seletor);
const dinheiro = (v) => v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
const parcelas = (p) => (p >= 200 ? 6 : 3);
// Texto do parcelamento
const textoParcela = (p) => `ou ${parcelas(p)}x de ${dinheiro(p / parcelas(p))} sem juros`;

// Salva favoritos e carrinho no navegador
function ler(chave) {
  try { return JSON.parse(localStorage.getItem(chave)) || []; } catch { return []; }
}
function salvar(chave, valor) {
  try { localStorage.setItem(chave, JSON.stringify(valor)); } catch { /* sem armazenamento */ }
}
let favoritos = ler("vf-favoritos");
let carrinho = ler("vf-carrinho");
let tipoAtual = "todos";
let soFavoritos = false;

// ===== FOTOS =====
// Se a foto não abrir com uma extensão, tenta a próxima
function proximaFoto(img) {
  const n = Number(img.dataset.n) + 1;
  if (n < EXTENSOES.length) {
    img.dataset.n = n;
    img.src = `${PASTA_FOTOS}${img.dataset.foto}.${EXTENSOES[n]}`;
  } else {
    img.outerHTML = `<div class="sem-foto">Coloque a foto<br>${img.dataset.foto}<br>na pasta img</div>`;
  }
}

// ===== LISTA DE PRODUTOS =====
function montarMarcas() {
  const marcas = [...new Set(produtos.map((p) => p.marca))].sort();
  $("#marcas").innerHTML = marcas.map((m) =>
    `<label><input type="checkbox" name="marca" value="${m}"> ${m}<em>${produtos.filter((p) => p.marca === m).length}</em></label>`
  ).join("");
}

function filtrar() {
  const marcas = [...$$("[name=marca]:checked")].map((c) => c.value);
  const genero = $("[name=genero]:checked").value;
  const [min, max] = $("[name=preco]:checked").value.split("-").map(Number);
  const busca = semAcento($("#busca").value);

  const lista = produtos.filter((p) =>
    (tipoAtual === "todos" || p.tipo === tipoAtual) &&
    (!marcas.length || marcas.includes(p.marca)) &&
    (genero === "todos" || p.genero === genero || p.genero === "u") &&
    p.preco >= min && p.preco <= max &&
    (!soFavoritos || favoritos.includes(p.id)) &&
    semAcento(p.nome + " " + p.marca).includes(busca)
  );

  const ordem = $("#ordem").value;
  if (ordem === "menor") lista.sort((a, b) => a.preco - b.preco);
  if (ordem === "maior") lista.sort((a, b) => b.preco - a.preco);
  if (ordem === "nota") lista.sort((a, b) => b.nota - a.nota);
  mostrar(lista);
}

function mostrar(lista) {
  $("#contagem").textContent = `${lista.length} ${lista.length === 1 ? "produto" : "produtos"}`;
  $("#grade").innerHTML = lista.map((p) => `
    <article class="card">
      <div class="foto">
        <img src="${PASTA_FOTOS}${p.foto}.${EXTENSOES[0]}" data-foto="${p.foto}" data-n="0" onerror="proximaFoto(this)" alt="${p.nome}">
        <div class="selos"><span>-${Math.round((1 - p.preco / p.antes) * 100)}%</span>${p.novo ? '<span class="novo">Novo</span>' : ""}</div>
        <button class="coracao ${favoritos.includes(p.id) ? "ativo" : ""}" data-fav="${p.id}" aria-label="Favoritar">
          <svg viewBox="0 0 24 24"><path d="M12 20S3 14.5 3 8.8A4.8 4.8 0 0 1 12 6a4.8 4.8 0 0 1 9 2.8C21 14.5 12 20 12 20z"/></svg>
        </button>
      </div>
      <div class="info">
        <span class="nome-marca">${p.marca}</span>
        <h3>${p.nome}</h3>
        <p class="nota"><i>★★★★★</i>${p.nota} (${p.votos})</p>
        <p class="preco"><s>${dinheiro(p.antes)}</s><strong>${dinheiro(p.preco)}</strong></p>
        <p class="parcela">${textoParcela(p.preco)}</p>
        <button class="botao" data-comprar="${p.id}">
          <svg viewBox="0 0 24 24"><path d="M3 4h2l3 11h10l3-8H7"/><circle cx="9" cy="19" r="1.5"/><circle cx="17" cy="19" r="1.5"/></svg>
          Escolher tamanho
        </button>
      </div>
    </article>`).join("") || '<p class="vazio">Nenhum produto encontrado. Tente limpar os filtros.</p>';
}

function contadores() {
  $("#qtdFav").textContent = favoritos.length || "";
  $("#qtdCarrinho").textContent = carrinho.length || "";
}

function aviso(texto) {
  const caixa = $("#aviso");
  caixa.textContent = texto;
  caixa.classList.add("mostrar");
  clearTimeout(aviso.tempo);
  aviso.tempo = setTimeout(() => caixa.classList.remove("mostrar"), 2500);
}

// ===== TAMANHO E CARRINHO =====
function escolherTamanho(id) {
  const p = produtos.find((x) => x.id === id);
  const numeros = [34, 35, 36, 37, 38, 39, 40, 41, 42, 43, 44];
  $("#janela").innerHTML = `
    <h2>${p.nome}</h2>
    <p style="margin-bottom:12px">Escolha o tamanho:</p>
    <div class="tamanhos">${numeros.map((n) => `<button data-add="${p.id}" data-tam="${n}">${n}</button>`).join("")}</div>
    <button class="fechar" data-fechar>Cancelar</button>`;
  $("#janela").showModal();
}

// Cupons: usa o melhor desconto que a compra permite
function calcularCupom(total) {
  if (total > 250) return { nome: "EMPIRE20", valor: total * 0.2 };
  if (total > 100) return { nome: "VELFORCE10", valor: total * 0.1 };
  return { nome: "nenhum", valor: 0 };
}

function abrirCarrinho() {
  const itens = carrinho.map((item) => ({ ...produtos.find((p) => p.id === item.id), tam: item.tam }));
  const total = itens.reduce((soma, p) => soma + p.preco, 0);
  const cupom = calcularCupom(total);
  const pedido = itens.map((p) => `${p.nome} (tam. ${p.tam})`).join(", ");
  $("#janela").innerHTML = `
    <h2>Seu carrinho</h2>
    ${itens.map((p, i) => `<div class="item"><span>${p.nome}<br><small>Tamanho ${p.tam}</small></span><span>${dinheiro(p.preco)}<br><button data-tirar="${i}">Remover</button></span></div>`).join("") || "<p>O carrinho está vazio.</p>"}
    ${itens.length ? `<p class="totais">Subtotal: ${dinheiro(total)}<br>Cupom ${cupom.nome}: - ${dinheiro(cupom.valor)}<br><strong>Total: ${dinheiro(total - cupom.valor)}</strong></p>
    <a class="botao" target="_blank" rel="noopener" href="https://wa.me/5511999990000?text=${encodeURIComponent("Olá! Quero comprar: " + pedido + ". Total: " + dinheiro(total - cupom.valor))}">Finalizar pelo WhatsApp</a>` : ""}
    <button class="fechar" data-fechar>Fechar</button>`;
  if (!$("#janela").open) $("#janela").showModal();
}

// ===== ASSISTENTE VIRTUAL (I.A. simples, funciona sem internet) =====
function semAcento(texto) {
  return texto.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").trim();
}

const listar = (lista) => lista.map((p) => `• ${p.nome}: ${dinheiro(p.preco)}`).join("\n");

function responder(pergunta) {
  const t = semAcento(pergunta);
  const tem = (...palavras) => palavras.some((p) => new RegExp("\\b" + p).test(t));

  if (tem("cupom", "cupons", "desconto", "promoc"))
    return "Temos 2 cupons:\n• VELFORCE10: 10% off acima de R$ 100\n• EMPIRE20: 20% off acima de R$ 250\nO carrinho já aplica o melhor para você.";
  if (tem("tamanho", "numeracao", "medida", "meu pe"))
    return /\d{2}([.,]\d)?\s*cm/.test(t)
      ? `Para um pé de ${t.match(/\d{2}([.,]\d)?/)[0]} cm, a numeração aproximada é ${Math.round(parseFloat(t.match(/\d{2}([.,]\d)?/)[0].replace(",", ".")) * 1.5)}.`
      : "Meça seu pé do calcanhar ao dedão e me diga em cm. Exemplo: meu pé tem 26 cm.";
  if (/\d{2}([.,]\d)?\s*cm/.test(t))
    return responder("tamanho " + t);
  if (tem("troca", "devol")) return "Para trocas e devoluções, fale com a gente no WhatsApp (11) 99999-0000 e informe o número do pedido.";
  if (tem("pagamento", "pagar", "pix", "boleto", "cartao", "parcel"))
    return "Aceitamos Pix, Visa, Master, Elo, Amex e Boleto. Produtos a partir de R$ 200 em até 6x sem juros; abaixo disso, em até 3x.";
  if (tem("entrega", "frete", "prazo")) return "Entregamos para todo o Brasil. Para saber prazo e frete, chame no WhatsApp (11) 99999-0000.";
  if (tem("horario", "atendimento", "contato", "email", "whats")) return "Atendemos de segunda a sexta, das 9h às 18h.\nWhatsApp (11) 99999-0000\ncontato@velforce.empire";

  // Recomendação de produtos: entende tipo, marca, gênero e preço
  let lista = [...produtos];
  let entendeu = false;
  const usar = (condicao) => { lista = lista.filter(condicao); entendeu = true; };

  if (tem("tenis")) usar((p) => p.tipo === "tenis");
  if (tem("bota")) usar((p) => p.tipo === "botas");
  if (tem("chinelo", "slide", "sandalia")) usar((p) => p.tipo === "chinelos");
  const marcas = produtos.map((p) => semAcento(p.marca)).filter((m) => tem(m === "velforce" ? "lightning" : m));
  if (tem("cat\\b")) marcas.push("caterpillar");
  if (marcas.length) usar((p) => marcas.includes(semAcento(p.marca)));
  if (tem("feminin", "mulher")) usar((p) => p.genero !== "m");
  if (tem("masculin", "homem")) usar((p) => p.genero !== "f");
  const valor = t.match(/(ate|menos de|abaixo de|acima de|mais de)\s*(r\$)?\s*(\d+)/);
  if (valor) usar((p) => (/acima|mais/.test(valor[1]) ? p.preco > +valor[3] : p.preco <= +valor[3]));
  if (tem("barato", "em conta")) { lista.sort((a, b) => a.preco - b.preco); lista = lista.slice(0, 3); entendeu = true; }
  if (tem("melhor", "recomend", "indica")) { lista.sort((a, b) => b.nota - a.nota || b.votos - a.votos); lista = lista.slice(0, 3); entendeu = true; }

  if (entendeu) return lista.length ? "Encontrei estas opções:\n" + listar(lista) : "Não encontrei produto com essas características. Quer tentar outra marca ou faixa de preço?";
  if (tem("oi\\b", "ola", "bom dia", "boa tarde", "boa noite")) return "Olá! Posso indicar calçados, explicar cupons, tamanhos e pagamento. O que você procura?";
  if (tem("obrigad", "valeu")) return "Por nada! Boas compras na Velforce Empire.";
  return "Ainda não sei responder isso. Pergunte sobre produtos, preços, cupons, tamanhos, pagamento ou trocas, ou chame no WhatsApp (11) 99999-0000.";
}

function mensagem(texto, quem) {
  const div = document.createElement("div");
  div.className = "msg " + quem;
  div.textContent = texto;
  $("#mensagens").appendChild(div);
  $("#mensagens").scrollTop = $("#mensagens").scrollHeight;
}

function perguntar(texto) {
  if (!texto.trim()) return;
  mensagem(texto, "eu");
  setTimeout(() => mensagem(responder(texto), "bot"), 400);
}

function abrirChat() {
  $("#chat").hidden = !$("#chat").hidden;
  if (!$("#mensagens").children.length) mensagem("Olá! Sou o assistente da Velforce. Como posso ajudar?", "bot");
  if (!$("#chat").hidden) $("#chatTexto").focus();
}

// ===== FAIXA DE CUPOM =====
const promos = [
  "Cupom <b>VELFORCE10</b>: 10% off acima de R$ 100 · <b>EMPIRE20</b>: 20% acima de R$ 250",
  "Entrega para <b>todo o Brasil</b> · Compra segura",
  "Parcele em até <b>6x sem juros</b>"
];
let promoAtual = 0;
function trocarPromo(passo) {
  promoAtual = (promoAtual + passo + promos.length) % promos.length;
  $("#promoTexto").innerHTML = promos[promoAtual];
}

// ===== CLIQUES =====
document.addEventListener("click", (e) => {
  const alvo = e.target.closest("button, a");
  if (!alvo) return;
  const d = alvo.dataset;

  if (d.promo) trocarPromo(Number(d.promo));
  if (d.aviso) { e.preventDefault(); aviso(`${d.aviso}: ligue aqui o link da sua página.`); }
  if (d.tipo) {
    tipoAtual = d.tipo;
    $$(".abas button").forEach((b) => b.classList.toggle("ativo", b === alvo));
    filtrar();
  }
  if (d.fav) {
    const id = Number(d.fav);
    favoritos = favoritos.includes(id) ? favoritos.filter((f) => f !== id) : [...favoritos, id];
    salvar("vf-favoritos", favoritos); contadores(); filtrar();
  }
  if (d.comprar) escolherTamanho(Number(d.comprar));
  if (d.add) {
    carrinho.push({ id: Number(d.add), tam: d.tam });
    salvar("vf-carrinho", carrinho); contadores(); $("#janela").close(); aviso("Produto adicionado ao carrinho!");
  }
  if (d.tirar) { carrinho.splice(Number(d.tirar), 1); salvar("vf-carrinho", carrinho); contadores(); abrirCarrinho(); }
  if ("fechar" in d) $("#janela").close();
  if (alvo.matches(".chat-sugestoes button")) perguntar(alvo.textContent);

  if (alvo.id === "menuFavoritos" || alvo.id === "btnFavoritos") {
    e.preventDefault(); verFavoritos(true);
  }
  if (alvo.id === "menuTenis") { e.preventDefault(); verFavoritos(false); }
});

function verFavoritos(ligado) {
  soFavoritos = ligado;
  $("#menuFavoritos").classList.toggle("ativo", ligado);
  $("#menuTenis").classList.toggle("ativo", !ligado);
  filtrar();
}

$("#filtros").addEventListener("change", filtrar);
$("#limpar").addEventListener("click", () => { $("#filtros").reset(); $("#busca").value = ""; filtrar(); });
$("#busca").addEventListener("input", filtrar);
$("#ordem").addEventListener("change", filtrar);
$("#btnCarrinho").addEventListener("click", abrirCarrinho);
$("#btnRobo").addEventListener("click", abrirChat);
$("#fecharChat").addEventListener("click", abrirChat);
$("#chatForm").addEventListener("submit", (e) => {
  e.preventDefault();
  perguntar($("#chatTexto").value);
  $("#chatTexto").value = "";
});

// ===== INÍCIO =====
montarMarcas();
trocarPromo(0);
contadores();
filtrar();
