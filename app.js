// Altere para o número oficial da loja com DDI + DDD (ex.: 5584999999999)
const WHATSAPP_NUMBER = "5584994453607";

const PRODUCTS = [
    {
        id: 1,
        name: "Cimento Portland 50kg",
        category: "Básicos",
        price: 38.00,
        desc: "Saco de 50kg ideal para estruturas, lajes, pisos e argamassas em geral.",
        icon: "cimento"
    },
    {
        id: 2,
        name: "Trena Emborrachada 5m",
        category: "Ferramentas",
        price: 22.50,
        desc: "Fita métrica de 5 metros com trava firme e capa emborrachada anti-impacto.",
        icon: "trena"
    },
    {
        id: 3,
        name: "Tubo PVC Soldável 25mm (6m)",
        category: "Hidráulica",
        price: 19.90,
        desc: "Barra de 6 metros para instalações hidráulicas de água fria residencial.",
        icon: "tubo"
    },
    {
        id: 4,
        name: "Cabo Flexível 2,5mm (100m)",
        category: "Elétrica",
        price: 165.00,
        desc: "Rolo de 100 metros antichama para tomadas e circuitos elétricos.",
        icon: "cabo"
    },
    {
        id: 5,
        name: "Registro de Gaveta Bruto 3/4\"",
        category: "Hidráulica",
        price: 34.90,
        desc: "Controle de fluxo resistente para manutenção e bloqueio de linha hidráulica.",
        icon: "registro"
    },
    {
        id: 6,
        name: "Chave de Fenda / Philips Aço",
        category: "Ferramentas",
        price: 16.00,
        desc: "Haste em aço temperado com cabo ergonômico para montagens e reparos.",
        icon: "chave"
    },
    {
        id: 7,
        name: "Disjuntor Monopolar 20A DIN",
        category: "Elétrica",
        price: 18.50,
        desc: "Proteção térmica e magnética para quadros de distribuição elétrica.",
        icon: "disjuntor"
    },
    {
        id: 8,
        name: "Argamassa AC-II Interna/Externa 20kg",
        category: "Básicos",
        price: 27.90,
        desc: "Indicada para assentamento de cerâmicas e porcelanatos em áreas internas e externas.",
        icon: "cimento"
    }
];

const STORAGE_KEY = "lj_construcao_carrinho_v1";
let cart = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
let selectedCategory = "Todos";
let searchTerm = "";
let paymentMethod = "pix";

const formatBRL = (value) =>
    value.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

function saveCart() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(cart));
}

function getProductSvg(type) {
    switch (type) {
        case "cimento":
            return `<svg width="64" height="64" viewBox="0 0 64 64" fill="none">
        <path d="M18 12h28l4 10-4 30H18l-4-30 4-10z" fill="#1B365D" stroke="#F37021" stroke-width="2.5"/>
        <path d="M16 24h32" stroke="#F37021" stroke-width="3"/>
        <text x="32" y="40" text-anchor="middle" fill="#FFFFFF" font-family="Inter,sans-serif" font-weight="800" font-size="11">50KG</text>
      </svg>`;
        case "trena":
            return `<svg width="64" height="64" viewBox="0 0 64 64" fill="none">
        <circle cx="28" cy="34" r="16" fill="#F37021" stroke="#1B365D" stroke-width="3"/>
        <circle cx="28" cy="34" r="6" fill="#FFFFFF"/>
        <path d="M44 34h10v8H44" fill="#CBD5E1" stroke="#1B365D" stroke-width="2.5"/>
      </svg>`;
        case "tubo":
            return `<svg width="64" height="64" viewBox="0 0 64 64" fill="none">
        <rect x="10" y="22" width="44" height="20" rx="4" fill="#E2E8F0" stroke="#1B365D" stroke-width="3"/>
        <line x1="18" y1="22" x2="18" y2="42" stroke="#F37021" stroke-width="3"/>
        <line x1="46" y1="22" x2="46" y2="42" stroke="#F37021" stroke-width="3"/>
      </svg>`;
        case "cabo":
            return `<svg width="64" height="64" viewBox="0 0 64 64" fill="none">
        <circle cx="32" cy="34" r="18" fill="#1B365D" stroke="#F37021" stroke-width="3"/>
        <circle cx="32" cy="34" r="8" fill="#F4F6F9" stroke="#1B365D" stroke-width="2.5"/>
        <path d="M48 42c6 4 6 12-2 12" stroke="#F37021" stroke-width="3" stroke-linecap="round"/>
      </svg>`;
        default:
            return `<svg width="64" height="64" viewBox="0 0 64 64" fill="none">
        <rect x="14" y="16" width="36" height="32" rx="6" fill="#1B365D" stroke="#F37021" stroke-width="2.5"/>
        <circle cx="32" cy="32" r="8" fill="#F37021"/>
      </svg>`;
    }
}

function renderProducts() {
    const grid = document.getElementById("productsGrid");
    const filtered = PRODUCTS.filter((item) => {
        const matchesCat = selectedCategory === "Todos" || item.category === selectedCategory;
        const matchesSearch =
            item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            item.desc.toLowerCase().includes(searchTerm.toLowerCase());
        return matchesCat && matchesSearch;
    });

    if (!filtered.length) {
        grid.innerHTML = `<p style="grid-column: 1 / -1; color: var(--muted);">Nenhum produto encontrado para o filtro atual.</p>`;
        return;
    }

    grid.innerHTML = filtered
        .map(
            (item) => `
      <article class="product-card">
        <div class="product-thumb">
          <span class="product-cat">${item.category}</span>
          ${getProductSvg(item.icon)}
        </div>
        <div class="product-body">
          <h3 class="product-title">${item.name}</h3>
          <p class="product-desc">${item.desc}</p>
        </div>
        <div class="product-footer">
          <div class="price">
            ${formatBRL(item.price)}
            <small>PIX: ${formatBRL(item.price * 0.95)}</small>
          </div>
          <button class="add-btn" type="button" onclick="addToCart(${item.id})">+ Adicionar</button>
        </div>
      </article>
    `
        )
        .join("");
}

function addToCart(productId) {
    const product = PRODUCTS.find((p) => p.id === productId);
    if (!product) return;

    const existing = cart.find((item) => item.id === productId);
    if (existing) {
        existing.qty += 1;
    } else {
        cart.push({ ...product, qty: 1 });
    }
    saveCart();
    renderCart();
    openCart();
}

function changeQty(productId, delta) {
    const item = cart.find((i) => i.id === productId);
    if (!item) return;
    item.qty += delta;
    if (item.qty <= 0) {
        cart = cart.filter((i) => i.id !== productId);
    }
    saveCart();
    renderCart();
}

function clearCart() {
    cart = [];
    saveCart();
    renderCart();
}

function getCartSubtotal() {
    return cart.reduce((sum, item) => sum + item.price * item.qty, 0);
}

function renderCart() {
    const container = document.getElementById("cartItems");
    const countEl = document.getElementById("cartCount");
    const totalEl = document.getElementById("cartTotal");

    const totalQty = cart.reduce((sum, item) => sum + item.qty, 0);
    const subtotal = getCartSubtotal();

    countEl.textContent = totalQty;
    totalEl.textContent = formatBRL(subtotal);

    if (!cart.length) {
        container.innerHTML = `
      <div style="text-align: center; padding: 36px 12px; color: var(--muted);">
        <p style="font-weight: 600; margin-bottom: 6px;">Seu carrinho está vazio</p>
        <p style="font-size: 0.85rem;">Adicione materiais do catálogo para montar seu pedido.</p>
      </div>
    `;
        return;
    }

    container.innerHTML = cart
        .map(
            (item) => `
      <div class="cart-item">
        <div>
          <div class="cart-item-title">${item.name}</div>
          <div class="cart-item-sub">${formatBRL(item.price)} cada • Subtotal: ${formatBRL(item.price * item.qty)}</div>
        </div>
        <div class="qty-controls">
          <button class="qty-btn" type="button" onclick="changeQty(${item.id}, -1)">-</button>
          <span style="min-width: 18px; text-align: center; font-weight: 700;">${item.qty}</span>
          <button class="qty-btn" type="button" onclick="changeQty(${item.id}, 1)">+</button>
        </div>
      </div>
    `
        )
        .join("");
}

function sendOrderWhatsApp() {
    if (!cart.length) {
        alert("Adicione pelo menos um item ao carrinho antes de enviar no WhatsApp.");
        return;
    }

    const lines = cart.map(
        (item) => `• ${item.qty}x ${item.name} — ${formatBRL(item.price * item.qty)}`
    );
    const subtotal = getCartSubtotal();
    const message = [
        "*LJ Construção e Ferramentas*",
        "Olá! Gostaria de fazer o seguinte pedido:",
        "",
        ...lines,
        "",
        `*Total Estimado:* ${formatBRL(subtotal)}`
    ].join("\n");

    const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
    window.open(url, "_blank", "noopener,noreferrer");
}

function renderPaymentDetails() {
    const box = document.getElementById("paymentDetails");
    const totalEl = document.getElementById("modalFinalTotal");
    const subtotal = getCartSubtotal();
    const finalAmount = paymentMethod === "pix" ? subtotal * 0.95 : subtotal;
    totalEl.textContent = formatBRL(finalAmount);

    if (paymentMethod === "pix") {
        box.innerHTML = `
      <p style="font-size: 0.85rem; color: var(--navy); font-weight: 600;">
        PIX com 5% de desconto aplicado automaticamente:
      </p>
      <div class="pix-code">00020126580014BR.GOV.BCB.PIX0136ljconstrucao@exemplo.com.br5204000053039865802BR5925LJ CONSTRUCAO E FERRAMENTAS6009BRASIL62070503***6304A1B2</div>
      <button type="button" class="clear-btn" onclick="navigator.clipboard?.writeText('00020126580014BR.GOV.BCB.PIX0136ljconstrucao@exemplo.com.br5204000053039865802BR5925LJ CONSTRUCAO E FERRAMENTAS6009BRASIL62070503***6304A1B2'); alert('Código PIX copiado!');">
        Copiar Código PIX
      </button>
    `;
    } else if (paymentMethod === "cartao") {
        box.innerHTML = `
      <div class="field-group">
        <label for="cardNumber">Número do Cartão</label>
        <input type="text" id="cardNumber" placeholder="0000 0000 0000 0000" />
      </div>
      <div class="two-cols">
        <div class="field-group">
          <label for="cardExp">Validade</label>
          <input type="text" id="cardExp" placeholder="MM/AA" />
        </div>
        <div class="field-group">
          <label for="cardCvv">CVV</label>
          <input type="text" id="cardCvv" placeholder="123" />
        </div>
      </div>
      <div class="field-group">
        <label for="installments">Parcelamento</label>
        <select id="installments">
          <option value="1">1x de ${formatBRL(finalAmount)} sem juros</option>
          <option value="2">2x de ${formatBRL(finalAmount / 2)} sem juros</option>
          <option value="3">3x de ${formatBRL(finalAmount / 3)} sem juros</option>
          <option value="6">6x de ${formatBRL(finalAmount / 6)}</option>
        </select>
      </div>
    `;
    } else {
        box.innerHTML = `
      <p style="font-size: 0.85rem; color: var(--muted);">
        O boleto será gerado com vencimento para 3 dias úteis após a confirmação do pedido.
      </p>
      <div class="pix-code">34191.79001 01043.510047 91020.150008 6 98410000015000</div>
    `;
    }
}

function openCart() {
    document.getElementById("cartBackdrop").classList.add("open");
}

function closeCart() {
    document.getElementById("cartBackdrop").classList.remove("open");
}

function openCheckout() {
    if (!cart.length) {
        alert("Seu carrinho está vazio.");
        return;
    }
    closeCart();
    renderPaymentDetails();
    document.getElementById("checkoutModal").classList.add("open");
}

function closeCheckout() {
    document.getElementById("checkoutModal").classList.remove("open");
}

function confirmOrder() {
    const name = document.getElementById("customerName").value.trim() || "Cliente";
    const subtotal = getCartSubtotal();
    const finalAmount = paymentMethod === "pix" ? subtotal * 0.95 : subtotal;
    const orderCode = "LJ-" + Math.floor(100000 + Math.random() * 900000);

    const itemsSummary = cart
        .map((i) => `<li>${i.qty}x ${i.name} — ${formatBRL(i.price * i.qty)}</li>`)
        .join("");

    document.getElementById("modalContent").innerHTML = `
    <div class="receipt-box">
      <strong style="color: var(--success); font-size: 1.05rem;">Pedido Registrado com Sucesso!</strong>
      <div style="font-size: 0.88rem;"><strong>Código:</strong> ${orderCode}</div>
      <div style="font-size: 0.88rem;"><strong>Cliente:</strong> ${name}</div>
      <div style="font-size: 0.88rem;"><strong>Pagamento:</strong> ${paymentMethod.toUpperCase()}</div>
      <ul style="padding-left: 18px; font-size: 0.85rem;">${itemsSummary}</ul>
      <div class="total-row" style="margin-top: 4px;">
        <span>Total:</span>
        <span>${formatBRL(finalAmount)}</span>
      </div>
    </div>
    <button type="button" class="btn-primary" onclick="location.reload()">Fazer Novo Pedido</button>
  `;

    clearCart();
}

document.getElementById("openCartBtn").addEventListener("click", openCart);
document.getElementById("heroCartBtn").addEventListener("click", openCart);
document.getElementById("closeCartBtn").addEventListener("click", closeCart);
document.getElementById("cartBackdrop").addEventListener("click", (e) => {
    if (e.target.id === "cartBackdrop") closeCart();
});

document.getElementById("checkoutBtn").addEventListener("click", openCheckout);
document.getElementById("closeModalBtn").addEventListener("click", closeCheckout);
document.getElementById("whatsappBtn").addEventListener("click", sendOrderWhatsApp);
document.getElementById("clearCartBtn").addEventListener("click", clearCart);
document.getElementById("confirmPaymentBtn").addEventListener("click", confirmOrder);

document.querySelectorAll(".cat-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
        document.querySelectorAll(".cat-btn").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        selectedCategory = btn.dataset.category;
        renderProducts();
    });
});

document.getElementById("searchInput").addEventListener("input", (e) => {
    searchTerm = e.target.value;
    renderProducts();
});

document.querySelectorAll(".pay-tab").forEach((tab) => {
    tab.addEventListener("click", () => {
        document.querySelectorAll(".pay-tab").forEach((t) => t.classList.remove("active"));
        tab.classList.add("active");
        paymentMethod = tab.dataset.method;
        renderPaymentDetails();
    });
});

renderProducts();
renderCart();