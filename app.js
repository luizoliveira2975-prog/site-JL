// 1. Cole aqui o link CSV gerado em: Arquivo > Compartilhar > Publicar na web (aba "Catalogo")
const URL_PLANILHA_CSV = "https://docs.google.com/spreadsheets/d/e/2PACX-1vQKgZXUN67uuq5FD5pVNVh_X-Ytiz55sSHEL06-4R7QsvF3BHhMAUgwQbJM6taYbSR40BNYAf1fFA79/pub?gid=0&single=true&output=csv";
// 2. Substitua pelo número do WhatsApp da loja: 55 + DDD + número (somente dígitos)
const NUMERO_LOJA = "5584994453607";

// Imagem de reserva caso o produto esteja sem Imagem_URL ou o link falhe
const IMAGEM_PADRAO = "https://images.unsplash.com/photo-1504148455328-c376907d081c?w=500";

let produtos = [];
let carrinho = [];
let categoriaAtiva = "Todos";

function irParaProdutos() {
  const secao = document.getElementById("secao-produtos");
  if (secao) secao.scrollIntoView({ behavior: "smooth" });
}

function irParaCarrinho() {
  const secao = document.getElementById("secao-carrinho");
  if (secao) secao.scrollIntoView({ behavior: "smooth" });
}

function formatarMoeda(valor) {
  return Number(valor || 0).toFixed(2).replace(".", ",");
}

// Aceita formatos como "R$ 34,90", "1.250,00" ou "34.90"
function converterPreco(valorBruto) {
  if (typeof valorBruto === "number") return Number.isFinite(valorBruto) ? valorBruto : 0;
  if (!valorBruto) return 0;

  const limpo = String(valorBruto)
    .replace(/R\$/gi, "")
    .replace(/\s+/g, "")
    .replace(/\./g, "")
    .replace(",", ".");

  const numero = parseFloat(limpo);
  return Number.isFinite(numero) ? numero : 0;
}

function escaparHtml(texto) {
  return String(texto || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function calcularTotal() {
  return carrinho.reduce((soma, item) => soma + item.preco, 0);
}

function selecionarCategoria(categoria) {
  categoriaAtiva = categoria;
  document.querySelectorAll(".chip-cat").forEach((btn) => {
    btn.classList.toggle("ativo", btn.dataset.cat === categoria);
  });
  filtrarProdutos();
}

function filtrarProdutos() {
  const termo = (document.getElementById("campo-busca")?.value || "")
    .trim()
    .toLowerCase();

  const filtrados = produtos.filter((prod) => {
    const bateBusca =
      !termo ||
      prod.nome.toLowerCase().includes(termo) ||
      prod.categoria.toLowerCase().includes(termo) ||
      prod.sku.toLowerCase().includes(termo);

    if (!bateBusca) return false;
    if (categoriaAtiva === "Todos") return true;

    const catProd = prod.categoria.toLowerCase();
    if (categoriaAtiva === "Básicos") {
      return (
        catProd.includes("básic") ||
        catProd.includes("basic") ||
        catProd.includes("alvenaria") ||
        catProd.includes("pintura")
      );
    }
    return catProd.includes(categoriaAtiva.toLowerCase());
  });

  renderizarProdutos(filtrados);
}

function carregarCatalogo() {
  const container = document.getElementById("lista-produtos");
  if (!container) return;

  if (!URL_PLANILHA_CSV || URL_PLANILHA_CSV.startsWith("COLE_AQUI")) {
    container.innerHTML =
      "<p class='mensagem-status'>Cole o link CSV da aba <strong>Catalogo</strong> em <code>URL_PLANILHA_CSV</code> no arquivo <code>script.js</code> para carregar os produtos, imagens e preços.</p>";
    return;
  }

  Papa.parse(URL_PLANILHA_CSV, {
    download: true,
    header: true,
    skipEmptyLines: true,
    complete: function (resultado) {
      produtos = resultado.data
        .filter((linha) => String(linha.Exibir_no_Site || "").trim().toUpperCase() === "SIM")
        .map((linha, idx) => {
          const skuLimpo = String(linha.SKU || "").trim();
          const nomeLimpo = String(linha.Produto || "").trim();
          const imgLimpa = String(linha.Imagem_URL || "").trim();

          return {
            idInterno: skuLimpo || `${nomeLimpo}-${idx}`,
            sku: skuLimpo,
            nome: nomeLimpo,
            categoria: String(linha.Categoria || "").trim(),
            unidade: String(linha.Unidade || "").trim(),
            preco: converterPreco(linha.Preco),
            estoque: parseInt(linha.Estoque_Atual, 10) || 0,
            status: String(linha.Status_Estoque || "").trim(),
            imagem: imgLimpa || IMAGEM_PADRAO
          };
        })
        .filter((item) => item.nome !== "");

      filtrarProdutos();
    },
    error: function () {
      container.innerHTML =
        "<p class='mensagem-status'>Não foi possível carregar a planilha. Confira se a aba <strong>Catalogo</strong> está publicada como CSV e se o link está correto.</p>";
    }
  });
}

function renderizarProdutos(listaProdutos = produtos) {
  const container = document.getElementById("lista-produtos");
  if (!container) return;

  container.innerHTML = "";

  if (listaProdutos.length === 0) {
    container.innerHTML = "<p class='mensagem-status'>Nenhum produto encontrado para o filtro selecionado.</p>";
    return;
  }

  listaProdutos.forEach((prod) => {
    const semEstoque = prod.estoque <= 0;
    const div = document.createElement("div");
    div.className = "produto";

    const idSafe = escaparHtml(prod.idInterno);
    const nomeSafe = escaparHtml(prod.nome);
    const catSafe = escaparHtml(prod.categoria || "Geral");
    const unSafe = escaparHtml(prod.unidade || "Un");
    const imgSafe = escaparHtml(prod.imagem || IMAGEM_PADRAO);
    const fallbackSafe = escaparHtml(IMAGEM_PADRAO);

    div.innerHTML = `
      <div class="produto-corpo-mobile">
        <img
          class="produto-img"
          src="${imgSafe}"
          alt="${nomeSafe}"
          loading="lazy"
          onerror="if (this.src !== '${fallbackSafe}') { this.src = '${fallbackSafe}'; } else { this.style.display = 'none'; }"
        >
        <div>
          <span class="produto-cat">${catSafe}</span>
          <strong>${nomeSafe}</strong>
          <span class="produto-meta">${unSafe} • Estoque: ${prod.estoque}</span>
          <span class="produto-preco">R$ ${formatarMoeda(prod.preco)}</span>
        </div>
      </div>
      <button
        type="button"
        class="btn-add"
        ${semEstoque ? "disabled" : ""}
        onclick="adicionarItem('${idSafe}')"
      >
        ${semEstoque ? "Esgotado" : "+ Adicionar"}
      </button>
    `;

    container.appendChild(div);
  });
}

function adicionarItem(idInterno) {
  const prod = produtos.find((p) => p.idInterno === idInterno);
  if (!prod || prod.estoque <= 0) return;

  const qtdAtual = carrinho.filter((i) => i.idInterno === prod.idInterno).length;
  if (qtdAtual >= prod.estoque) {
    alert(`Quantidade máxima em estoque atingida para "${prod.nome}" (${prod.estoque}).`);
    return;
  }

  carrinho.push(prod);
  atualizarTela();
}

function limparCarrinho() {
  carrinho = [];
  atualizarTela();
}

function atualizarTela() {
  const lista = document.getElementById("lista-carrinho");
  const totalElemento = document.getElementById("valor-total");
  const contadorElemento = document.getElementById("contador-carrinho");
  const mobileQtd = document.getElementById("mobile-qtd");
  const mobileTotal = document.getElementById("mobile-total");

  const total = calcularTotal();
  const totalFormatado = formatarMoeda(total);

  if (contadorElemento) contadorElemento.textContent = String(carrinho.length);
  if (mobileQtd) mobileQtd.textContent = String(carrinho.length);
  if (mobileTotal) mobileTotal.textContent = totalFormatado;

  if (!lista) return;
  lista.innerHTML = "";

  if (carrinho.length === 0) {
    const li = document.createElement("li");
    li.textContent = "Nenhum item adicionado.";
    lista.appendChild(li);
  } else {
    carrinho.forEach((item) => {
      const li = document.createElement("li");
      li.textContent = `${item.nome} - R$ ${formatarMoeda(item.preco)}`;
      lista.appendChild(li);
    });
  }

  if (totalElemento) {
    totalElemento.textContent = totalFormatado;
  }
}

function enviarWhatsApp() {
  if (carrinho.length === 0) {
    alert("Adicione pelo menos um produto antes de enviar o pedido.");
    return;
  }

  const total = calcularTotal();
  let mensagem = "Olá, *LJ Construção e Ferramentas*! Gostaria de fazer este pedido:\n\n";

  carrinho.forEach((item) => {
    const ref = item.sku ? `[${item.sku}] ` : "";
    mensagem += `▪ ${ref}${item.nome} — R$ ${formatarMoeda(item.preco)}\n`;
  });

  mensagem += `\n*Total estimado: R$ ${formatarMoeda(total)}*`;
  mensagem += "\nAguardo confirmação de estoque e entrega.";

  const url = `https://wa.me/${NUMERO_LOJA}?text=${encodeURIComponent(mensagem)}`;
  window.open(url, "_blank", "noopener,noreferrer");
}

carregarCatalogo();
