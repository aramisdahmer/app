// ==========================================================================
// ARAWORLD - WEB APP INTERACTIVE LOGIC (SPA)
// ==========================================================================

// --- MOCK DATABASE ---
const PHOTOGRAPHERS = [
    {
        id: "p1",
        name: "Lucas Lima",
        age: 29,
        location: "Porto Alegre, RS",
        photo: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80",
        objective: "Registrar o ápice do esforço físico e a explosão de alegria no momento exato do gol.",
        inspirations: "Sebastião Salgado, Walter Iooss Jr.",
        categories: ["Futebol", "Surf", "Futsal", "Corrida"],
        pix: "lucas.lima.pix@araworld.com"
    },
    {
        id: "p2",
        name: "Carlos Marins",
        age: 34,
        location: "Florianópolis, SC",
        photo: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=400&q=80",
        objective: "Eternizar a perfeição das ondas e a conexão mística dos surfistas com a natureza.",
        inspirations: "Clark Little, Chris Burkard",
        categories: ["Surf", "Kite Surf", "Canoa Havaiana", "Trilhas"],
        pix: "carlos.marins.pix@araworld.com"
    },
    {
        id: "p3",
        name: "Julia Santos",
        age: 27,
        location: "São Paulo, SP",
        photo: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=400&q=80",
        objective: "Capturar o limite humano e a força de superação de atletas em provas de endurance.",
        inspirations: "Annie Leibovitz, Jimmy Chin",
        categories: ["Corrida", "Crossfit", "Ciclismo", "Mountain Bike", "Treinos"],
        pix: "julia.santos.pix@araworld.com"
    },
    {
        id: "p4",
        name: "Marina Ramos",
        age: 31,
        location: "Gramado, RS",
        photo: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=400&q=80",
        objective: "Documentar os sentimentos mais espontâneos e verdadeiros em celebrações e conquistas de vida.",
        inspirations: "Henri Cartier-Bresson, Robert Doisneau",
        categories: ["Eventos", "Formaturas", "Festas", "Teatro e Musicais"],
        pix: "marina.ramos.pix@araworld.com"
    },
    {
        id: "p5",
        name: "Thiago Silva",
        age: 26,
        location: "Rio de Janeiro, RJ",
        photo: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=400&q=80",
        objective: "Retratar a plasticidade e o movimento estético dos esportes coletivos rápidos.",
        inspirations: "Richard Avedon, Neil Leifer",
        categories: ["Basquete", "Vôlei", "Beach Tennis", "Padel", "Altinha"],
        pix: "thiago.silva.pix@araworld.com"
    },
    {
        id: "p6",
        name: "Daniel Rezende",
        age: 38,
        location: "Curitiba, PR",
        photo: "https://images.unsplash.com/photo-1492562080023-ab3db95bfbce?auto=format&fit=crop&w=400&q=80",
        objective: "Capturar a tensão muscular e a precisão técnica no instante de uma finalização no tatame.",
        inspirations: "Royce Gracie, Helio Gracie",
        categories: ["Jiu-jitsu", "Jiu Jitsu", "Judô", "MMA", "Boxe", "Kickboxing", "Muay Thai", "Artes Marciais"],
        pix: "daniel.rezende.pix@araworld.com"
    }
];

// All Required Categories
const CATEGORIES = [
    { name: "Futebol", image: "https://images.unsplash.com/photo-1508098682722-e99c43a406b2?auto=format&fit=crop&w=350&q=80", icon: "⚽" },
    { name: "Basquete", image: "https://images.unsplash.com/photo-1519766304817-4f37bda74a27?auto=format&fit=crop&w=350&q=80", icon: "🏀" },
    { name: "Padel", image: "https://images.unsplash.com/photo-1554068865-24cecd4e34b8?auto=format&fit=crop&w=350&q=80", icon: "🎾" },
    { name: "Tênis", image: "https://images.unsplash.com/photo-1595435934249-5df7ed86e1c0?auto=format&fit=crop&w=350&q=80", icon: "🥎" },
    { name: "F1", image: "https://images.unsplash.com/photo-1568605117036-5fe5e7bab0b7?auto=format&fit=crop&w=350&q=80", icon: "🏎️" },
    { name: "Kart", image: "https://images.unsplash.com/photo-1564982752979-3f7bc974d29a?auto=format&fit=crop&w=350&q=80", icon: "🏁" },
    { name: "Rodeio", image: "https://images.unsplash.com/photo-1534067783941-51c9c23eccfd?auto=format&fit=crop&w=350&q=80", icon: "🤠" },
    { name: "Surf", image: "https://images.unsplash.com/photo-1502680390469-be75c86b636f?auto=format&fit=crop&w=350&q=80", icon: "🏄" },
    { name: "Eventos", image: "https://images.unsplash.com/photo-1511795409834-ef04bbd61622?auto=format&fit=crop&w=350&q=80", icon: "🎉" },
    { name: "Crossfit", image: "https://images.unsplash.com/photo-1517838277536-f5f99be501cd?auto=format&fit=crop&w=350&q=80", icon: "🏋️" },
    { name: "Ciclismo", image: "https://images.unsplash.com/photo-1485965120184-e220f721d03e?auto=format&fit=crop&w=350&q=80", icon: "🚲" },
    { name: "Beach Tennis", image: "https://images.unsplash.com/photo-1626224583764-f87db24ac4ea?auto=format&fit=crop&w=350&q=80", icon: "🏖️" },
    { name: "Futsal", image: "https://images.unsplash.com/photo-1518605333140-552e9b22f3d4?auto=format&fit=crop&w=350&q=80", icon: "👟" },
    { name: "Corrida", image: "https://images.unsplash.com/photo-1476480862126-209bfaa8edc8?auto=format&fit=crop&w=350&q=80", icon: "🏃" },
    { name: "Natação", image: "https://images.unsplash.com/photo-1519315901367-f34ff9154487?auto=format&fit=crop&w=350&q=80", icon: "🏊" },
    { name: "Vôlei", image: "https://images.unsplash.com/photo-1592656094267-764a4506857d?auto=format&fit=crop&w=350&q=80", icon: "🏐" },
    { name: "Futevôlei", image: "https://images.unsplash.com/photo-1533443199058-892b3734493e?auto=format&fit=crop&w=350&q=80", icon: "🇧🇷" },
    { name: "Artes Marciais", image: "https://images.unsplash.com/photo-1509198397868-475647b2a1e5?auto=format&fit=crop&w=350&q=80", icon: "🥊" },
    { name: "Motociclismo", image: "https://images.unsplash.com/photo-1558981806-ec527fa84c39?auto=format&fit=crop&w=350&q=80", icon: "🏍️" },
    { name: "Formaturas", image: "https://images.unsplash.com/photo-1523050854058-8df90110c9f1?auto=format&fit=crop&w=350&q=80", icon: "🎓" },
    { name: "Jiu-jitsu", image: "https://images.unsplash.com/photo-1555597673-b21d5c935865?auto=format&fit=crop&w=350&q=80", icon: "🥋" },
    { name: "Grau", image: "https://images.unsplash.com/photo-1485846234645-a62644f84728?auto=format&fit=crop&w=350&q=80", icon: "💨" },
    { name: "Teatro e Musicais", image: "https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&w=350&q=80", icon: "🎭" },
    { name: "Canoa Havaiana", image: "https://images.unsplash.com/photo-1504280390367-361c6d9f38f4?auto=format&fit=crop&w=350&q=80", icon: "🛶" },
    { name: "Festas", image: "https://images.unsplash.com/photo-1492684223066-81342ee5ff30?auto=format&fit=crop&w=350&q=80", icon: "🥳" },
    { name: "Automotiva", image: "https://images.unsplash.com/photo-1511919884226-fd3cad34687c?auto=format&fit=crop&w=350&q=80", icon: "🚗" },
    { name: "Mountain Bike", image: "https://images.unsplash.com/photo-1544192240-4a34feb0104c?auto=format&fit=crop&w=350&q=80", icon: "🚵" },
    { name: "Treinos", image: "https://images.unsplash.com/photo-1517838277536-f5f99be501cd?auto=format&fit=crop&w=350&q=80", icon: "💪" },
    { name: "Ginástica", image: "https://images.unsplash.com/photo-1507652313519-d4e9174996dd?auto=format&fit=crop&w=350&q=80", icon: "🤸" },
    { name: "Hipismo", image: "https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?auto=format&fit=crop&w=350&q=80", icon: "🐎" },
    { name: "Kite Surf", image: "https://images.unsplash.com/photo-1510414842594-fc614097ae0f?auto=format&fit=crop&w=350&q=80", icon: "🪁" },
    { name: "Trilhas", image: "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=350&q=80", icon: "🥾" },
    { name: "Altinha", image: "https://images.unsplash.com/photo-1544698310-74ea9d1c8258?auto=format&fit=crop&w=350&q=80", icon: "⚽" },
    // Extra martial arts
    { name: "Jiu Jitsu", image: "https://images.unsplash.com/photo-1555597673-b21d5c935865?auto=format&fit=crop&w=350&q=80", icon: "🥋" },
    { name: "Judô", image: "https://images.unsplash.com/photo-1555597673-b21d5c935865?auto=format&fit=crop&w=350&q=80", icon: "🥋" },
    { name: "MMA", image: "https://images.unsplash.com/photo-1509198397868-475647b2a1e5?auto=format&fit=crop&w=350&q=80", icon: "🥊" },
    { name: "Boxe", image: "https://images.unsplash.com/photo-1509198397868-475647b2a1e5?auto=format&fit=crop&w=350&q=80", icon: "🥊" },
    { name: "Kickboxing", image: "https://images.unsplash.com/photo-1509198397868-475647b2a1e5?auto=format&fit=crop&w=350&q=80", icon: "🥊" },
    { name: "Muay Thai", image: "https://images.unsplash.com/photo-1509198397868-475647b2a1e5?auto=format&fit=crop&w=350&q=80", icon: "🥊" }
];

// Tournaments covered mock database
const TOURNAMENTS = {
    "Futebol": [
        { id: "t-fut-1", name: "Copa ARAWORLD de Futsal 2026", desc: "A maior liga de futebol de salão amadora", photographers: ["p1", "p5"] },
        { id: "t-fut-2", name: "Paulistão Amador Sub-20", desc: "Classificatórias da copa estadual", photographers: ["p1"] },
        { id: "t-fut-3", name: "Copa das Estrelas Metropolitano", desc: "Liga inter-empresas de campo", photographers: ["p5"] }
    ],
    "Surf": [
        { id: "t-surf-1", name: "Surf Pro Saquarema WSL", desc: "Etapa nacional de divisão de acesso", photographers: ["p1", "p2"] },
        { id: "t-surf-2", name: "Swell Gigante de Torres", desc: "Torneio especial de ondas grandes", photographers: ["p2"] }
    ],
    "Eventos": [
        { id: "t-eve-1", name: "Formatura Universitária Mackenzie 2026", desc: "Colação de grau de engenharia e direito", photographers: ["p4"] },
        { id: "t-eve-2", name: "Casamento de Gabriela & Bruno", desc: "Cerimônia ao ar livre", photographers: ["p4"] }
    ],
    "Jiu-jitsu": [
        { id: "t-jiu-1", name: "Circuito Estadual de Jiu-Jitsu", desc: "Etapa oficial da federação gaúcha", photographers: ["p6"] },
        { id: "t-jiu-2", name: "Open Porto Alegre de Jiu-Jitsu", desc: "Torneio com e sem kimono", photographers: ["p6"] }
    ],
    "Jiu Jitsu": [
        { id: "t-jiu-1", name: "Circuito Estadual de Jiu-Jitsu", desc: "Etapa oficial da federação gaúcha", photographers: ["p6"] }
    ]
};

// Generics for missing mappings
const MOCK_TOURNAMENT_GENERATOR = (category) => [
    { id: `t-gen-1`, name: `Copa ARAWORLD de ${category} 2026`, desc: `Campeonato Regional Aberto de ${category}`, photographers: ["p3", "p5"] },
    { id: `t-gen-2`, name: `Festival Metropolitano de ${category}`, desc: `Encontro amador e profissional`, photographers: ["p1", "p6"] }
];

// Sample photo files inside tournament/photographer view
const MOCK_PHOTOS = [
    "https://images.unsplash.com/photo-1508098682722-e99c43a406b2?auto=format&fit=crop&w=500&q=80",
    "https://images.unsplash.com/photo-1541252260730-0412e8e2108e?auto=format&fit=crop&w=500&q=80",
    "https://images.unsplash.com/photo-1517649763962-0c623066013b?auto=format&fit=crop&w=500&q=80",
    "https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=500&q=80",
    "https://images.unsplash.com/photo-1511556532299-8f662fc26c06?auto=format&fit=crop&w=500&q=80",
    "https://images.unsplash.com/photo-1579586337278-3befd40fd17a?auto=format&fit=crop&w=500&q=80"
];

// --- DATABASE PERSISTENT LAYER & HELPERS ---
if (!localStorage.getItem("araworld_users")) {
    localStorage.setItem("araworld_users", JSON.stringify([
        { name: "Arami Dahmer", email: "aramis.dahmer@icloud.com", password: "123", role: "client" },
        { name: "Lucas Lima", email: "lucas@araworld.com", password: "123", role: "photographer" }
    ]));
}
if (!localStorage.getItem("araworld_purchased")) {
    localStorage.setItem("araworld_purchased", JSON.stringify([]));
}
if (!localStorage.getItem("araworld_cart")) {
    localStorage.setItem("araworld_cart", JSON.stringify([]));
}
if (!localStorage.getItem("araworld_negotiations")) {
    localStorage.setItem("araworld_negotiations", JSON.stringify([
        { id: "neg-1", customer: "Carlos Silva", itemId: "photo-flow-1", itemTitle: "Foto #1046 (Basquete)", currentPrice: 20.00, offeredPrice: 15.00, status: "pending" },
        { id: "neg-2", customer: "Mariana Souza", itemId: "photo-gal-3", itemTitle: "Foto #2203 (Corrida)", currentPrice: 21.00, offeredPrice: 16.50, status: "pending" }
    ]));
}
if (!localStorage.getItem("araworld_stalled_carts")) {
    localStorage.setItem("araworld_stalled_carts", JSON.stringify([
        { id: "stall-1", customer: "Julia Becker", itemCount: 5, totalVal: 105.00, status: "stalled" },
        { id: "stall-2", customer: "Rodrigo Medeiros", itemCount: 3, totalVal: 65.00, status: "stalled" }
    ]));
}
if (!localStorage.getItem("araworld_stats")) {
    localStorage.setItem("araworld_stats", JSON.stringify({
        cartCount: 4,
        soldCount: 8,
        abandonedCount: 12
    }));
}
if (!localStorage.getItem("araworld_revenue")) {
    localStorage.setItem("araworld_revenue", JSON.stringify({ gross: 180.00, fee: 9.00, net: 171.00 }));
}

const getStored = (key) => JSON.parse(localStorage.getItem(key));
const setStored = (key, val) => localStorage.setItem(key, JSON.stringify(val));

function dbGetUsers() { return getStored("araworld_users"); }
function dbSaveUser(user) {
    const users = dbGetUsers();
    users.push(user);
    setStored("araworld_users", users);
}
function dbGetPurchased() { return getStored("araworld_purchased"); }
function dbAddPurchased(itemId) {
    const purchased = dbGetPurchased();
    if (!purchased.includes(itemId)) {
        purchased.push(itemId);
        setStored("araworld_purchased", purchased);
    }
}
function dbGetCart() { return getStored("araworld_cart"); }
function dbSaveCart(cart) {
    setStored("araworld_cart", cart);
    updateCartCountBadge();
}
function dbGetNegotiations() { return getStored("araworld_negotiations"); }
function dbSaveNegotiations(negs) { setStored("araworld_negotiations", negs); }
function dbGetStalledCarts() { return getStored("araworld_stalled_carts"); }
function dbSaveStalledCarts(carts) { setStored("araworld_stalled_carts", carts); }
function dbGetPhotographerRevenue() { return getStored("araworld_revenue"); }
function dbAddRevenue(grossAmount) {
    const rev = dbGetPhotographerRevenue();
    const fee = grossAmount * 0.05;
    const net = grossAmount - fee;
    rev.gross += grossAmount;
    rev.fee += fee;
    rev.net += net;
    setStored("araworld_revenue", rev);
    if (document.getElementById("dash-metric-gross")) {
        updatePhotographerDashMetrics();
    }
}

// --- APP STATE ---
const state = {
    currentView: "home-view",
    currentCategory: null,
    currentTournament: null,
    currentPhotographer: null,
    registerTab: "client",
    escrowPhotoPrice: 20.00,
    escrowDiscountPercent: 0,
    watermarkText: "ARAWORLD PRO",
    watermarkStyle: "minimalist",
    watermarkOpacity: 50,
    activeFilter: "normal",
    
    // New Advanced States
    authMode: "register",
    authRole: "client",
    activePaymentMethod: "pix",
    testingRole: "client",
    currentUser: null
};

// --- SPA ROUTER ---
function switchView(viewId) {
    // Prevent client view of the photographer dash
    if (viewId === "photographer-dash-view" && state.testingRole !== "photographer") {
        showToast("❌ Acesso restrito a fotógrafos parceiros.");
        switchView("home-view");
        return;
    }

    // Hide all sections
    document.querySelectorAll(".spa-section").forEach(sec => {
        sec.classList.remove("active");
    });
    
    // Show target section
    const targetSec = document.getElementById(viewId);
    if (targetSec) {
        targetSec.classList.add("active");
    }
    
    // Update navigation states
    document.querySelectorAll(".nav-link").forEach(link => {
        link.classList.remove("active");
        if (link.getAttribute("data-target") === viewId) {
            link.classList.add("active");
        }
    });
    
    // If returning home, make navigation active on home
    if (viewId === "home-view") {
        document.getElementById("nav-btn-home").classList.add("active");
    }
    if (viewId === "cart-view") {
        renderCartView();
    }

    state.currentView = viewId;
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

// --- INITIALIZATION ---
document.addEventListener("DOMContentLoaded", () => {
    // Header navigators
    document.getElementById("header-logo-home").addEventListener("click", () => switchView("home-view"));
    document.getElementById("nav-btn-home").addEventListener("click", () => switchView("home-view"));
    document.getElementById("nav-btn-fotos").addEventListener("click", () => {
        renderGalleryView();
        switchView("gallery-view");
    });
    document.getElementById("nav-btn-videos").addEventListener("click", () => {
        renderVideosView();
        switchView("videos-view");
    });
    document.getElementById("nav-btn-card").addEventListener("click", () => {
        initCardCreator();
        switchView("card-creator-view");
    });
    document.getElementById("nav-btn-transmission").addEventListener("click", () => {
        switchView("transmission-view");
    });
    document.getElementById("nav-btn-photographer-dash").addEventListener("click", () => {
        switchView("photographer-dash-view");
        renderPhotographerDashMetrics();
        renderPieChart();
        renderPhotographerDashNegotiations();
        renderPhotographerDashStalled();
        initBulkUploader();
    });
    
    // Initialize Cart and persistencies
    updateCartCountBadge();
    switchView("home-view");
    updateRoleRestrictedVisibility();

    // Mobile menu toggle
    const mobileBtn = document.getElementById("mobile-menu-btn");
    const navMenu = document.getElementById("app-nav-menu");
    mobileBtn.addEventListener("click", () => {
        navMenu.classList.toggle("active");
    });

    // Close menu when link is clicked
    document.querySelectorAll(".nav-link").forEach(link => {
        link.addEventListener("click", () => {
            navMenu.classList.remove("active");
        });
    });

    // Load initial category grid
    renderCategoriesGrid(CATEGORIES);

    // Search Category Input
    const searchCat = document.getElementById("category-search-input");
    searchCat.addEventListener("input", (e) => {
        const query = e.target.value.toLowerCase().trim();
        const filtered = CATEGORIES.filter(c => c.name.toLowerCase().includes(query));
        renderCategoriesGrid(filtered);
    });

    // Technical tool bindings: Filters
    document.querySelectorAll(".filter-btn").forEach(btn => {
        btn.addEventListener("click", (e) => {
            document.querySelectorAll(".filter-btn").forEach(b => b.classList.remove("active"));
            e.target.classList.add("active");
            
            const filterType = e.target.getAttribute("data-filter");
            applyFilterToImage(filterType);
        });
    });

    // Technical tool bindings: Watermark Generator
    const watermarkInput = document.getElementById("watermark-text-input");
    if (watermarkInput) {
        watermarkInput.addEventListener("input", (e) => {
            state.watermarkText = e.target.value;
            updateWatermarkPreview();
        });
    }

    const watermarkSelect = document.getElementById("watermark-style-select");
    if (watermarkSelect) {
        watermarkSelect.addEventListener("change", (e) => {
            state.watermarkStyle = e.target.value;
            updateWatermarkPreview();
        });
    }

    const watermarkOpacity = document.getElementById("watermark-opacity-slider");
    if (watermarkOpacity) {
        watermarkOpacity.addEventListener("input", (e) => {
            state.watermarkOpacity = e.target.value;
            const opacityLabel = document.querySelector('label[for="watermark-opacity-slider"]');
            if (opacityLabel) {
                opacityLabel.textContent = `Opacidade (${state.watermarkOpacity}%)`;
            }
            updateWatermarkPreview();
        });
    }

    const aiGenBtn = document.getElementById("btn-watermark-ai-generate");
    if (aiGenBtn) {
        aiGenBtn.addEventListener("click", () => {
            aiGenBtn.textContent = "IA Analisando...";
            aiGenBtn.disabled = true;
            
            setTimeout(() => {
                // Generate visual styles automatically
                const prefixes = ["★ ARAWORLD", "👑 TEAM", "🏆 PRO", "🛡️ SECURE"];
                const selectedPrefix = prefixes[Math.floor(Math.random() * prefixes.length)];
                const generatedText = `${selectedPrefix} | ${state.watermarkText.toUpperCase()}`;
                if (watermarkInput) watermarkInput.value = generatedText;
            state.watermarkText = generatedText;
            state.watermarkOpacity = 65;
            if (watermarkOpacity) watermarkOpacity.value = 65;
            const opacityLabel = document.querySelector('label[for="watermark-opacity-slider"]');
            if (opacityLabel) opacityLabel.textContent = "Opacidade (65%)";
            
            updateWatermarkPreview();
            
            aiGenBtn.textContent = "Gerar Selo com IA";
            aiGenBtn.disabled = false;
            showToast("Marca d'água com IA gerada e estilizada com sucesso!");
        }, 1200);
    }
}

    // Escrow payment bindings
    const priceInput = document.getElementById("simulation-price-input");
    if (priceInput) {
        priceInput.addEventListener("input", (e) => {
            state.escrowPhotoPrice = parseFloat(e.target.value) || 0;
            updateEscrowSimulation();
        });
    }

    const promoSelect = document.getElementById("simulation-promo-input");
    if (promoSelect) {
        promoSelect.addEventListener("change", (e) => {
            state.escrowDiscountPercent = parseInt(e.target.value) || 0;
            updateEscrowSimulation();
        });
    }

    const btnSavePayoutSetup = document.getElementById("btn-save-payout-setup");
    if (btnSavePayoutSetup) {
        btnSavePayoutSetup.addEventListener("click", () => {
            showToast("Dados bancários e PIX atualizados com sucesso no Agente Araworld!");
        });
    }
});

// --- HELPER SCROLL FUNCTION ---
function scrollToCategories() {
    const section = document.getElementById("categories-anchored-section");
    section.scrollIntoView({ behavior: "smooth" });
}

// --- TOAST NOTIFICATIONS ---
function showToast(message) {
    const toast = document.getElementById("success-toast");
    const textSpan = document.getElementById("success-toast-message");
    
    textSpan.textContent = message;
    toast.classList.add("active");
    
    setTimeout(() => {
        toast.classList.remove("active");
    }, 3500);
}

// --- CATEGORIES RENDERER ---
function renderCategoriesGrid(list) {
    const grid = document.getElementById("categories-grid-container");
    grid.innerHTML = "";
    
    if (list.length === 0) {
        grid.innerHTML = `<div style="grid-column: 1/-1; text-align: center; color: var(--text-secondary); padding: 40px;">Nenhuma categoria encontrada.</div>`;
        return;
    }
    
    list.forEach(cat => {
        const card = document.createElement("div");
        card.className = "category-card animate-fade-in";
        card.innerHTML = `
            <img src="${cat.image}" alt="${cat.name}" class="category-bg" loading="lazy">
            <div class="category-overlay">
                <div class="category-name">${cat.icon} ${cat.name}</div>
            </div>
        `;
        
        card.addEventListener("click", () => {
            startFlow(cat.name);
        });
        grid.appendChild(card);
    });
}

// --- CATEGORY FLOW LOGIC (SPA AUTOMATIC SCREENS) ---
function startFlow(categoryName) {
    state.currentCategory = categoryName;
    state.currentTournament = null;
    state.currentPhotographer = null;
    
    // Switch to flow view
    switchView("flow-view");
    
    // Render championships of this category
    renderFlowChampionships();
}

function renderFlowChampionships() {
    const crumbs = document.getElementById("flow-breadcrumbs-nav");
    crumbs.innerHTML = `
        <span class="flow-crumb" onclick="switchView('home-view')">Início</span>
        <span class="flow-separator">&gt;</span>
        <span class="flow-crumb active">${state.currentCategory}</span>
    `;
    
    document.getElementById("flow-display-title").textContent = `Campeonatos de ${state.currentCategory}`;
    
    const grid = document.getElementById("flow-grid-container");
    grid.innerHTML = "";
    
    // Fetch tournaments from mock database or generate dynamically
    const tournamentsList = TOURNAMENTS[state.currentCategory] || MOCK_TOURNAMENT_GENERATOR(state.currentCategory);
    
    tournamentsList.forEach(t => {
        const card = document.createElement("div");
        card.className = "flow-card animate-fade-in";
        card.innerHTML = `
            <div class="flow-card-header">
                <span class="flow-card-title">${t.name}</span>
                <span class="flow-card-icon">🏆</span>
            </div>
            <p class="flow-card-desc">${t.desc}</p>
            <div class="flow-card-footer">
                <span class="flow-card-detail">Ver Cobertura</span>
                <span class="flow-card-count">${t.photographers.length} Fotógrafos</span>
            </div>
        `;
        card.addEventListener("click", () => {
            state.currentTournament = t;
            renderFlowPhotographers(t);
        });
        grid.appendChild(card);
    });
}

function renderFlowPhotographers(tournament) {
    const crumbs = document.getElementById("flow-breadcrumbs-nav");
    crumbs.innerHTML = `
        <span class="flow-crumb" onclick="switchView('home-view')">Início</span>
        <span class="flow-separator">&gt;</span>
        <span class="flow-crumb" onclick="renderFlowChampionships()">${state.currentCategory}</span>
        <span class="flow-separator">&gt;</span>
        <span class="flow-crumb active">${tournament.name}</span>
    `;
    
    document.getElementById("flow-display-title").textContent = `Fotógrafos em: ${tournament.name}`;
    
    const grid = document.getElementById("flow-grid-container");
    grid.innerHTML = "";
    
    // Map photographer IDs to actual object
    const list = PHOTOGRAPHERS.filter(p => tournament.photographers.includes(p.id));
    
    list.forEach(p => {
        const card = document.createElement("div");
        card.className = "flow-card animate-fade-in";
        card.innerHTML = `
            <div class="flow-card-header">
                <span class="flow-card-title" style="font-size: 1.15rem; display:flex; align-items:center; gap:8px;">
                    <img src="${p.photo}" style="width:36px; height:36px; border-radius:50%; object-fit:cover;">
                    ${p.name}
                </span>
                <span class="flow-card-icon" style="color: var(--accent-blue);">📷</span>
            </div>
            <p class="flow-card-desc" style="font-style: italic;">"${p.objective}"</p>
            <div class="flow-card-footer">
                <span class="flow-card-detail" style="color:var(--accent-gold);">Acessar Galeria</span>
                <span class="flow-card-count">10GB Seguros</span>
            </div>
        `;
        card.addEventListener("click", () => {
            state.currentPhotographer = p;
            renderFlowPhotoShop(p, tournament);
        });
        grid.appendChild(card);
    });
}

function renderFlowPhotoShop(photographer, tournament) {
    const crumbs = document.getElementById("flow-breadcrumbs-nav");
    crumbs.innerHTML = `
        <span class="flow-crumb" onclick="switchView('home-view')">Início</span>
        <span class="flow-separator">&gt;</span>
        <span class="flow-crumb" onclick="renderFlowChampionships()">${state.currentCategory}</span>
        <span class="flow-separator">&gt;</span>
        <span class="flow-crumb" onclick="renderFlowPhotographers(state.currentTournament)">${tournament.name}</span>
        <span class="flow-separator">&gt;</span>
        <span class="flow-crumb active">${photographer.name}</span>
    `;
    
    document.getElementById("flow-display-title").textContent = `Fotos de ${photographer.name}`;
    
    const grid = document.getElementById("flow-grid-container");
    grid.innerHTML = "";
    
    const purchased = dbGetPurchased();
    
    MOCK_PHOTOS.forEach((photoUrl, index) => {
        const price = (15 + index * 5);
        const isBought = purchased.includes(photoUrl) || purchased.includes(`photo-flow-${index}`);
        
        const card = document.createElement("div");
        card.className = "work-item animate-fade-in";
        card.innerHTML = `
            <div class="work-img-container">
                <img src="${photoUrl}" alt="Foto ${index}" class="work-img" id="shop-img-${index}">
                ${isBought ? '' : '<div class="watermark-overlay" style="font-size: 1rem; color: rgba(255,255,255,0.25);">ARAWORLD SECURE</div>'}
            </div>
            <div class="work-info">
                <div class="work-meta" style="margin-bottom: 8px;">
                    <span class="work-name">Registro #${index + 1045}</span>
                    <span class="work-photographer" style="color:var(--accent-gold); font-weight:700;">
                        ${isBought ? '🔓 Adquirida' : 'R$ ' + price.toFixed(2)}
                    </span>
                </div>
                <div style="display:flex; gap:10px;">
                    <button class="btn-premium btn-outline" style="flex:1; padding:6px; font-size:0.75rem;" onclick="applyShopFilter(${index})">P&B</button>
                    ${isBought ? 
                      `<button class="btn-download-media" style="flex:1.2; justify-content:center;" onclick="downloadMedia('${photoUrl}', 'Araworld_Foto_${index + 1045}.jpg')">⬇️ Baixar</button>` : 
                      `<button class="btn-premium btn-gold" style="flex:1.2; padding:6px; font-size:0.75rem;" onclick="addPhotoToCart('photo-flow-${index}', 'Foto #${index + 1045}', ${price}, '${photoUrl}')">Comprar</button>`
                    }
                </div>
                ${isBought ? '' : `
                <div style="text-align:right; margin-top:8px;">
                    <span style="color:var(--accent-gold); cursor:pointer; font-size:0.75rem; font-weight:700;" onclick="openNegotiationDialog('photo-flow-${index}', 'Foto #${index + 1045}', ${price})">🤝 Negociar Valor</span>
                </div>
                `}
            </div>
        `;
        grid.appendChild(card);
    });
}

function handleFlowBack() {
    if (state.currentPhotographer) {
        state.currentPhotographer = null;
        renderFlowPhotographers(state.currentTournament);
    } else if (state.currentTournament) {
        state.currentTournament = null;
        renderFlowChampionships();
    } else {
        switchView("home-view");
    }
}

function goBackToHome() {
    switchView("home-view");
}

function applyShopFilter(index) {
    const img = document.getElementById(`shop-img-${index}`);
    if (img) {
        if (img.style.filter === "grayscale(1)") {
            img.style.filter = "none";
            showToast("Visualização do filtro removida.");
        } else {
            img.style.filter = "grayscale(1)";
            showToast("Visualização em Preto e Branco ativada!");
        }
    }
}

// --- PURCHASE SIMULATION (ESCROW & PRIVACY) ---
function simulatePurchase(price, photographerName) {
    // Money goes to escrow
    const value = parseFloat(price);
    const araworldFee = (value * 0.05).toFixed(2);
    const photographerNet = (value - araworldFee).toFixed(2);
    
    // Dynamic Escrow node simulation
    document.getElementById("diagram-client-val").textContent = `R$ ${value.toFixed(2)}`;
    document.getElementById("diagram-fee-val").textContent = `R$ ${araworldFee}`;
    document.getElementById("diagram-photographer-val").textContent = `R$ ${photographerNet}`;
    
    // Ledger updates
    document.getElementById("ledger-base-price").textContent = `R$ ${value.toFixed(2)}`;
    document.getElementById("ledger-discount-price").textContent = `R$ 0,00 (0%)`;
    document.getElementById("ledger-commission-price").textContent = `- R$ ${araworldFee}`;
    document.getElementById("ledger-net-earning").textContent = `R$ ${photographerNet}`;
    
    // Success alerts
    showToast(`Compra realizada! R$ ${value.toFixed(2)} depositado em Conta Escrow da Araworld.`);
    
    setTimeout(() => {
        showToast(`Saldo positivo de R$ ${photographerNet} liberado privadamente para ${photographerName}!`);
    }, 2000);
}

// --- TECHNICAL TOOLS: FILTER SIMULATOR ---
function applyFilterToImage(filter) {
    const img = document.getElementById("filter-demo-img");
    if (!img) return;
    
    state.activeFilter = filter;
    
    switch (filter) {
        case "normal":
            img.style.filter = "none";
            break;
        case "grayscale":
            img.style.filter = "grayscale(100%)";
            break;
        case "sepia":
            img.style.filter = "sepia(80%)";
            break;
        case "contrast":
            img.style.filter = "contrast(180%)";
            break;
        case "bright":
            img.style.filter = "brightness(150%)";
            break;
        case "blur":
            img.style.filter = "blur(3px)";
            break;
        default:
            img.style.filter = "none";
    }
    showToast(`Filtro "${filter.toUpperCase()}" aplicado para visualização.`);
}

// --- TECHNICAL TOOLS: WATERMARK PREVIEW ---
function updateWatermarkPreview() {
    const overlay = document.getElementById("watermark-preview-overlay");
    if (!overlay) return;
    
    overlay.textContent = state.watermarkText || "ARAWORLD";
    overlay.style.opacity = state.watermarkOpacity / 100;
    
    // Estilos de fonte/caixa
    switch (state.watermarkStyle) {
        case "minimalist":
            overlay.style.fontFamily = "sans-serif";
            overlay.style.letterSpacing = "6px";
            overlay.style.background = "none";
            overlay.style.border = "1px dashed rgba(255,255,255,0.4)";
            overlay.style.color = "#fff";
            break;
        case "classic":
            overlay.style.fontFamily = "'Georgia', serif";
            overlay.style.letterSpacing = "2px";
            overlay.style.background = "none";
            overlay.style.border = "none";
            overlay.style.color = "rgba(255,255,255,0.7)";
            break;
        case "boxed":
            overlay.style.fontFamily = "var(--font-family)";
            overlay.style.letterSpacing = "3px";
            overlay.style.background = "rgba(6,9,19,0.7)";
            overlay.style.border = "2px solid var(--accent-gold)";
            overlay.style.color = "var(--accent-gold)";
            break;
    }
}

// --- PAYMENTS: ESCROW COMPUTATION ---
function updateEscrowSimulation() {
    const discount = state.escrowPhotoPrice * (state.escrowDiscountPercent / 100);
    const finalPrice = state.escrowPhotoPrice - discount;
    const commission = finalPrice * 0.05;
    const netEarning = finalPrice - commission;
    
    // Update labels
    document.getElementById("diagram-client-val").textContent = `R$ ${finalPrice.toFixed(2)}`;
    document.getElementById("diagram-fee-val").textContent = `R$ ${commission.toFixed(2)}`;
    document.getElementById("diagram-photographer-val").textContent = `R$ ${netEarning.toFixed(2)}`;
    
    document.getElementById("ledger-base-price").textContent = `R$ ${state.escrowPhotoPrice.toFixed(2)}`;
    document.getElementById("ledger-discount-price").textContent = `R$ ${discount.toFixed(2)} (${state.escrowDiscountPercent}%)`;
    document.getElementById("ledger-commission-price").textContent = `- R$ ${commission.toFixed(2)}`;
    document.getElementById("ledger-net-earning").textContent = `R$ ${netEarning.toFixed(2)}`;
}

// --- GENERAL PHOTOS VIEW ---
function renderGalleryView() {
    const grid = document.getElementById("gallery-grid-main");
    if (!grid) return;
    grid.innerHTML = "";
    
    const purchased = dbGetPurchased();
    
    MOCK_PHOTOS.forEach((url, i) => {
        const item = document.createElement("div");
        item.className = "work-item animate-fade-in";
        const isBought = purchased.includes(url) || purchased.includes("photo-gal-" + i);
        const price = (15 + i*2);
        
        item.innerHTML = `
            <div class="work-img-container">
                <img src="${url}" alt="Foto Galeria" class="work-img" id="gal-img-${i}">
                ${isBought ? '' : '<div class="watermark-overlay">ARAWORLD PRO</div>'}
            </div>
            <div class="work-info">
                <span class="work-tag">${isBought ? '🔓 Adquirido' : 'Registro Esportivo'}</span>
                <div class="work-meta">
                    <span class="work-name">Foto #${i + 2200}</span>
                    <span class="work-photographer">${isBought ? 'Araworld Artist' : 'R$ ' + price.toFixed(2)}</span>
                </div>
                <div style="display:flex; gap:10px; margin-top: 10px;">
                    <button class="btn-premium btn-outline" style="flex:1; padding:6px; font-size:0.75rem;" onclick="applyGalFilter(${i})">Inverter Cores</button>
                    ${isBought ? 
                      `<button class="btn-download-media" style="flex:1.2; justify-content:center;" onclick="downloadMedia('${url}', 'Araworld_Foto_${i + 2200}.jpg')">⬇️ Baixar</button>` : 
                      `<button class="btn-premium btn-gold" style="flex:1.2; padding:6px; font-size:0.75rem;" onclick="addPhotoToCart('photo-gal-${i}', 'Foto #${i + 2200}', ${price}, '${url}')">Comprar</button>`
                    }
                </div>
                ${isBought ? '' : `
                <div style="text-align:right; margin-top:8px;">
                    <span style="color:var(--accent-gold); cursor:pointer; font-size:0.75rem; font-weight:700;" onclick="openNegotiationDialog('photo-gal-${i}', 'Foto #${i + 2200}', ${price})">🤝 Negociar Valor</span>
                </div>
                `}
            </div>
        `;
        grid.appendChild(item);
    });
}

function applyGalFilter(index) {
    const img = document.getElementById(`gal-img-${index}`);
    if (img) {
        if (img.style.filter === "invert(1)") {
            img.style.filter = "none";
        } else {
            img.style.filter = "invert(1)";
        }
    }
}

// --- GENERAL VIDEOS VIEW ---
function renderVideosView() {
    const grid = document.getElementById("videos-grid-main");
    grid.innerHTML = "";
    
    // Videos layout
    MOCK_PHOTOS.slice(0, 3).forEach((url, i) => {
        const item = document.createElement("div");
        item.className = "work-item animate-fade-in";
        item.innerHTML = `
            <div class="work-img-container" style="background:#000;">
                <video class="work-img" controls style="opacity: 0.85;">
                    <source src="https://player.vimeo.com/external/371433846.sd.mp4?s=236da2f3c054ba273e32448cae5549a5b7c7e52b&profile_id=139&oauth2_token_id=57447761" type="video/mp4">
                </video>
                <div class="watermark-overlay" style="top:20px; left:20px; font-size: 0.75rem; transform:none;">ARAWORLD VIDEO WATERMARK</div>
            </div>
            <div class="work-info">
                <span class="work-tag" style="background:rgba(244,63,94,0.1); color:var(--accent-rose);">Vídeo 4K</span>
                <div class="work-meta">
                    <span class="work-name">Gravação de Lance #${i + 400}</span>
                    <span class="work-photographer">R$ ${(80 + i*15).toFixed(2)}</span>
                </div>
                <div style="margin-top: 10px;">
                    <button class="btn-premium btn-gold" style="width:100%; padding:8px; font-size:0.8rem;" onclick="simulatePurchase(${80 + i*15}, 'Araworld Videomaker')">Comprar Vídeo</button>
                </div>
            </div>
        `;
        grid.appendChild(item);
    });
}

// --- MODAL CONTROLLERS ---
function openModal(modalId, roleType = 'client') {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.classList.add("active");
        if (modalId === 'register-modal') {
            setRegisterTab(roleType);
        }
    }
}

function closeModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.classList.remove("active");
    }
}

function setRegisterTab(role) {
    state.registerTab = role;
    const clientBtn = document.getElementById("modal-tab-client");
    const photoBtn = document.getElementById("modal-tab-photo");
    const portfolioGroup = document.getElementById("group-photographer-only");
    const titleText = document.getElementById("modal-register-title");
    
    if (role === 'client') {
        clientBtn.classList.add("active");
        photoBtn.classList.remove("active");
        portfolioGroup.style.display = "none";
        titleText.textContent = "Cadastro de Cliente";
    } else {
        photoBtn.classList.add("active");
        clientBtn.classList.remove("active");
        portfolioGroup.style.display = "flex";
        titleText.textContent = "Seja um Parceiro (Fotógrafo)";
    }
}

function handleRegistration(e) {
    e.preventDefault();
    const name = document.getElementById("reg-name").value;
    closeModal("register-modal");
    
    const roleMsg = state.registerTab === 'client' ? "comprador" : "fotógrafo parceiro";
    showToast(`Bem-vindo, ${name}! Seu cadastro como ${roleMsg} foi ativado de forma rápida e fácil.`);
}

// --- INSTITUTIONAL TEXT LOADER ---
const MODAL_TEXTS = {
    about: {
        title: "Quem Somos - ARAWORLD",
        content: `
            <h3>Quem Somos</h3>
            <p>A ARAWORLD é uma startup pioneira focada em conectar fotógrafos talentosos e clientes em busca de recordações instantâneas e marcantes.</p>
            <p>Nossa plataforma foi concebida por programadores de renome internacional com o objetivo de simplificar o fluxo de venda de mídias de eventos, campeonatos esportivos amadores e profissionais, e sessões particulares.</p>
            <p>Oferecemos aos fotógrafos uma infraestrutura robusta de 10GB de armazenamento em nuvem de alta velocidade, ferramentas de edição integradas e marca d'água automática por IA para proteção dos direitos autorais. Para os clientes, fornecemos um hub unificado e filtros visuais inteligentes para compras rápidas via PIX, onde o valor pago cai primeiro em nossa conta Escrow de segurança e logo em seguida é transferido ao fotógrafo.</p>
        `
    },
    terms: {
        title: "Termos de Uso - ARAWORLD",
        content: `
            <h3>1. Aceitação dos Termos</h3>
            <p>Ao acessar e se cadastrar na plataforma ARAWORLD, você concorda com estes termos. Nossa tecnologia de intermediação funciona sob a taxa fixa de 5% sobre as vendas publicadas e realizadas.</p>
            <h3>2. Proteção de Dados e Privacidade Financeira</h3>
            <p>A ARAWORLD garante sigilo absoluto de seus recebíveis e repasses. A comissão retida e o faturamento acumulado de cada fotógrafo são estritamente confidenciais e nunca serão exibidos para terceiros na plataforma.</p>
            <h3>3. Utilização da Conta Escrow</h3>
            <p>Para sua segurança, a ARAWORLD atua como agente custodiante (Escrow). Assim que o pagamento do cliente é aprovado pelo banco, o saldo se torna positivo na conta da ARAWORLD e fica garantido até a liquidação automática do Pix direto na conta cadastrada do fotógrafo.</p>
            <h3>4. Armazenamento e Limites</h3>
            <p>O limite de armazenamento de arquivos bruto e compactado é de 10GB por conta de fotógrafo. Excedentes precisarão de upgrade contratual sob demanda.</p>
        `
    },
    privacy: {
        title: "Política de Privacidade - ARAWORLD",
        content: `
            <h3>Privacidade dos Seus Dados</h3>
            <p>Na ARAWORLD, a privacidade dos fotógrafos e clientes é prioridade regulamentar e moral. Em conformidade com a LGPD:</p>
            <ul>
                <li>Não compartilhamos seus dados cadastrais, telefones ou chave Pix com nenhuma entidade parceira.</li>
                <li>Nenhum fotógrafo poderá ver o faturamento, comissão ou campanhas de promoção de outro parceiro.</li>
                <li>As marcas d'água geradas por IA pertencem exclusivamente ao fotógrafo que as configurou.</li>
            </ul>
        `
    }
};

function openInfoText(key) {
    const textData = MODAL_TEXTS[key];
    if (!textData) return;
    
    document.getElementById("info-modal-title").textContent = textData.title;
    document.getElementById("info-modal-body-content").innerHTML = textData.content;
    openModal("info-text-modal");
}

// --- FIFA PLAYER CARD CREATOR LOGIC ---
const CHEM_STYLES = {
    basico: { name: "⚡ Básico", desc: "ℹ️ <strong>Básico:</strong> Aumento equilibrado em todos os atributos (Ritmo, Chute, Passe, Drible, Defesa, Físico)." },
    atirador_elite: { name: "🎯 Atirador de Elite", desc: "ℹ️ <strong>Atirador de Elite (Sniper):</strong> Melhora consideravelmente a pontaria do Chute (SHO) e a agilidade do Drible (DRI)." },
    finalizador: { name: "⚽ Finalizador", desc: "ℹ️ <strong>Finalizador (Finisher):</strong> Aprimora a finalização na grande área, a força do Chute (SHO) e a presença física (PHY)." },
    olho_aguia: { name: "🦅 Olho de Águia", desc: "ℹ️ <strong>Olho de Águia (Deadeye):</strong> Incrementa passes curtos (PAS) e finalizações de média distância (SHO)." },
    atirador: { name: "🏹 Atirador", desc: "ℹ️ <strong>Atirador (Marksman):</strong> Aumenta o controle de bola no Drible (DRI), a precisão de Chute (SHO) e o Físico (PHY)." },
    falcao: { name: "🦅 Falcão", desc: "ℹ️ <strong>Falcão (Hawk):</strong> Aumenta a velocidade de arrancada (PAC), a potência de Chute (SHO) e a impulsão/Físico (PHY)." },
    artista: { name: "🎨 Artista", desc: "ℹ️ <strong>Artista (Artist):</strong> Foco absoluto na criatividade do Drible (DRI) e na precisão do Passe (PAS)." },
    arquiteto: { name: "📐 Arquiteto", desc: "ℹ️ <strong>Arquiteto (Architect):</strong> Focado em passes longos e cruzamentos (PAS) e força de dividida/Físico (PHY)." },
    usina_energia: { name: "🔋 Usina de Energia", desc: "ℹ️ <strong>Usina de Energia (Powerhouse):</strong> Melhora a interceptação na Defesa (DEF) e a qualidade de Passe (PAS) de saída de bola." },
    maestro: { name: "🎵 Maestro", desc: "ℹ️ <strong>Maestro:</strong> Controle absoluto do jogo focando em Passes (PAS), Drible (DRI) e Chutes de longe (SHO)." },
    motor: { name: "⚙️ Motor", desc: "ℹ️ <strong>Motor (Engine):</strong> Aumenta a velocidade e aceleração (PAC), agilidade do Drible (DRI) e Passes rápidos (PAS)." },
    sentinela: { name: "🛡️ Sentinela", desc: "ℹ️ <strong>Sentinela (Sentinel):</strong> Aumenta a firmeza da marcação na Defesa (DEF) e a força/Físico (PHY)." },
    guardiao: { name: "🛡️ Guardião", desc: "ℹ️ <strong>Guardião (Guardian):</strong> Melhora as saídas no Drible (DRI) e os carrinhos/marcação na Defesa (DEF)." },
    gladiador: { name: "🗡️ Gladiador", desc: "ℹ️ <strong>Gladiador (Gladiator):</strong> Melhora o poder de recuperação na Defesa (DEF) e chutes em contra-ataque (SHO)." },
    espinha_dorsal: { name: "🦴 Espinha Dorsal", desc: "ℹ️ <strong>Espinha Dorsal (Backbone):</strong> Melhora o cabeceio na Defesa (DEF), qualidade de Passe (PAS) e resistência (PHY)." },
    ancora: { name: "⚓ Âncora", desc: "ℹ️ <strong>Âncora (Anchor):</strong> Aumento equilibrado na Velocidade (PAC), combate na Defesa (DEF) e combatividade/Físico (PHY)." },
    cacador: { name: "🐆 Caçador", desc: "ℹ️ <strong>Caçador (Hunter):</strong> Aumento expressivo e máximo no Ritmo (PAC) e no poder de finalização/Chute (SHO)." },
    catalisador: { name: "⚡ Catalisador", desc: "ℹ️ <strong>Catalisador (Catalyst):</strong> Melhora a aceleração/Velocidade (PAC) e passes em profundidade (PAS)." },
    sombra: { name: "👤 Sombra", desc: "ℹ️ <strong>Sombra (Shadow):</strong> O estilo mais cobiçado. Aumento máximo no Ritmo (PAC) e no desarme/marcação na Defesa (DEF)." },
    gk_wall: { name: "🧱 GK Wall", desc: "ℹ️ <strong>Muralha GK (Wall):</strong> Aprimora o posicionamento, reflexos em chutes curtos e o manejo geral do goleiro." },
    escudo_goleiro: { name: "🛡️ Escudo GK", desc: "ℹ️ <strong>Escudo do Goleiro (Shield):</strong> Aumenta a velocidade de reação e os chutes/tiros de meta do goleiro." },
    gato_gk: { name: "🐱 Gato GK", desc: "ℹ️ <strong>Gato GK (Cat):</strong> Melhora a velocidade de salto e reflexos rápidos em rebotes do goleiro." },
    luva_goleiro: { name: "🧤 Luva GK", desc: "ℹ️ <strong>Luva de Goleiro (Glove):</strong> Foco total na firmeza de pegada de bola aérea e posicionamento do goleiro." },
    conhecimentos_basicos_gk: { name: "🧤 Básico GK", desc: "ℹ️ <strong>Básico GK:</strong> Melhora geral e equilibrada em todas as habilidades defensivas de goleiro." }
};

const PLAYSTYLE_ABBR = {
    "Chute de Colocada (Finesse)": "COL",
    "Chute Potente (Power Shot)": "POT",
    "Cabeceio Preciso (Power Header)": "CAB",
    "Bola Parada (Dead Ball)": "PAR",
    "Chute por Cobertura (Chip Shot)": "COB",
    "Passe Pingado (Pinged Pass)": "PIN",
    "Passe Incisivo (Incisive Pass)": "INC",
    "Passe Longo (Long Ball)": "LON",
    "Tiki Taka": "TIK",
    "Cruzamento Preciso (Whipped)": "CRU",
    "Domínio (First Touch)": "DOM",
    "Estilo (Flair)": "EST",
    "Pressione Provada (Press Proven)": "PRE",
    "Veloz (Rapid)": "VEL",
    "Técnico (Technical)": "TEC",
    "Driblador (Trickster)": "DRI",
    "Bloqueio (Block)": "BLO",
    "Combate (Bruiser)": "COM",
    "Interceptação (Intercept)": "INT",
    "Cercar (Jockey)": "CER",
    "Carrinho (Slide Tackle)": "CAR",
    "Antecipação (Anticipate)": "ANT",
    "Acrobático (Acrobatic)": "ACR",
    "Aéreo (Aerial)": "AER",
    "Implacável (Relentless)": "IMP",
    "Passo Rápido (Quick Step)": "PAS",
    "Arremesso Longo (Long Throw)": "LAT",
    "Trivela": "TRI",
    "Arremesso Longo GK (Far Throw)": "ARR",
    "Jogo de Pernas (Footwork)": "PER",
    "Dono da Área (Cross Claimer)": "ARE",
    "Saída Rápida (Rush Out)": "SAI",
    "Elasticidade (Far Reach)": "ELA",
    "Reflexos Rápidos (Reflexes)": "REF",
    "Muralha (Wall)": "MUR",
    "Firmeza nas Mãos (Deflector)": "MAO",
    "Posicionamento GK (GK Positioning)": "POS",
    "Chute Longo GK (GK Kicking)": "CHU",
    "Liderança GK (GK Leadership)": "LID",
    "Cobrador de Pênaltis": "PEN",
    "Fôlego Extra (Second Wind)": "FOL"
};

const PLAYSTYLES = [
    { name: "Chute de Colocada (Finesse)", desc: "Finalizações com curva e precisão aprimoradas." },
    { name: "Chute Potente (Power Shot)", desc: "Chutes de força extrema com velocidade rápida de animação." },
    { name: "Cabeceio Preciso (Power Header)", desc: "Cabeceios fortes com maior precisão e direção." },
    { name: "Bola Parada (Dead Ball)", desc: "Cobranças de falta e escanteio com maior curva e velocidade." },
    { name: "Chute por Cobertura (Chip Shot)", desc: "Chutes por cobertura mais rápidos e precisos." },
    { name: "Passe Pingado (Pinged Pass)", desc: "Passes rasteiros mais firmes e velozes sem perder controle." },
    { name: "Passe Incisivo (Incisive Pass)", desc: "Passes em profundidade mais rápidos e precisos entre zagueiros." },
    { name: "Passe Longo (Long Ball)", desc: "Lançamentos e passes aéreos mais precisos e fáceis de dominar." },
    { name: "Tiki Taka", desc: "Passes curtos de primeira extremamente rápidos e precisos." },
    { name: "Cruzamento Preciso (Whipped)", desc: "Cruzamentos com curva acentuada, rápidos e de alta precisão." },
    { name: "Domínio (First Touch)", desc: "Domínio de bola excelente com transição rápida para drible." },
    { name: "Estilo (Flair)", desc: "Passes e chutes de calcanhar/firula com precisão aumentada." },
    { name: "Pressione Provada (Press Proven)", desc: "Mantém a posse sob pressão física intensa de defensores." },
    { name: "Veloz (Rapid)", desc: "Mantém velocidade máxima enquanto conduz a bola em velocidade." },
    { name: "Técnico (Technical)", desc: "Arrancadas ágeis e controle preciso de bola em curvas fechadas." },
    { name: "Driblador (Trickster)", desc: "Habilidade de realizar dribles especiais e fintas de efeito." },
    { name: "Bloqueio (Block)", desc: "Bloqueios e interceptações corporais com maior alcance." },
    { name: "Combate (Bruiser)", desc: "Usa o corpo para desarmar o adversário com impacto físico." },
    { name: "Interceptação (Intercept)", desc: "Antecipa passes adversários e desarma com facilidade." },
    { name: "Cercar (Jockey)", desc: "Movimentação lateral rápida ao marcar um contra um." },
    { name: "Carrinho (Slide Tackle)", desc: "Carrinhos mais longos e precisos que mantêm a bola em jogo." },
    { name: "Antecipação (Anticipate)", desc: "Desarmes em pé precisos e limpos sem cometer faltas." },
    { name: "Acrobático (Acrobatic)", desc: "Chutes e voleios acrobáticos em posições difíceis." },
    { name: "Aéreo (Aerial)", desc: "Impulsão alta e maior força física em disputas aéreas." },
    { name: "Implacável (Relentless)", desc: "Recuperação de stamina no intervalo e menor fadiga." },
    { name: "Passo Rápido (Quick Step)", desc: "Arrancadas explosivas nos primeiros metros." },
    { name: "Arremesso Longo (Long Throw)", desc: "Arremessos de lateral extremamente longos." },
    { name: "Trivela", desc: "Chutes e passes de três dedos com alta precisão e curva." },
    { name: "Arremesso Longo GK (Far Throw)", desc: "Lançamentos de braço extremamente longos e rápidos do goleiro." },
    { name: "Jogo de Pernas (Footwork)", desc: "Goleiro realiza defesas com os pés em bolas rasteiras." },
    { name: "Dono da Área (Cross Claimer)", desc: "Saídas de gol firmes e seguras em cruzamentos aéreos." },
    { name: "Saída Rápida (Rush Out)", desc: "Velocidade de corrida e reação aumentadas ao sair da meta." },
    { name: "Elasticidade (Far Reach)", desc: "Goleiro salta mais longe para defender bolas no ângulo." },
    { name: "Reflexos Rápidos (Reflexes)", desc: "Goleiro tem reações instantâneas em chutes à queima-roupa." },
    { name: "Muralha (Wall)", desc: "Combinação equilibrada de atributos mentais e físicos de goleiro." },
    { name: "Firmeza nas Mãos (Deflector)", desc: "Desvia a bola para áreas seguras fora do alcance do rebote." },
    { name: "Posicionamento GK (GK Positioning)", desc: "Posicionamento aprimorado em jogadas de bola parada e cruzamentos." },
    { name: "Chute Longo GK (GK Kicking)", desc: "Pontapés e tiros de meta longos e de alta precisão." },
    { name: "Liderança GK (GK Leadership)", desc: "Goleiro organiza a barreira e a zaga com eficácia." },
    { name: "Cobrador de Pênaltis", desc: "Foco mental e precisão absoluta em cobranças de pênalti." },
    { name: "Fôlego Extra (Second Wind)", desc: "Recuperação rápida de energia sob cansaço extremo." }
];

const ALL_COUNTRIES = [
    { name: "Brasil", flag: "🇧🇷" },
    { name: "Argentina", flag: "🇦🇷" },
    { name: "França", flag: "🇫🇷" },
    { name: "Alemanha", flag: "🇩🇪" },
    { name: "Itália", flag: "🇮🇹" },
    { name: "Espanha", flag: "🇪🇸" },
    { name: "Inglaterra", flag: "🏴" },
    { name: "Portugal", flag: "🇵🇹" },
    { name: "Holanda", flag: "🇳🇱" },
    { name: "Bélgica", flag: "🇧🇪" },
    { name: "Uruguai", flag: "🇺🇾" },
    { name: "Colômbia", flag: "🇨🇴" },
    { name: "Marrocos", flag: "🇲🇦" },
    { name: "Croácia", flag: "🇭🇷" },
    { name: "Japão", flag: "🇯🇵" },
    { name: "Senegal", flag: "🇸🇳" },
    { name: "Estados Unidos", flag: "🇺🇸" },
    { name: "México", flag: "🇲🇽" },
    { name: "Canadá", flag: "🇨🇦" },
    { name: "Chile", flag: "🇨🇱" },
    { name: "Peru", flag: "🇵🇪" },
    { name: "Paraguai", flag: "🇵🇾" },
    { name: "Equador", flag: "🇪🇨" },
    { name: "Venezuela", flag: "🇻🇪" },
    { name: "Bolívia", flag: "🇧🇴" },
    { name: "Suíça", flag: "🇨🇭" },
    { name: "Suécia", flag: "🇸🇪" },
    { name: "Noruega", flag: "🇳🇴" },
    { name: "Dinamarca", flag: "🇩🇰" },
    { name: "Polônia", flag: "🇵🇱" },
    { name: "Ucrânia", flag: "🇺🇦" },
    { name: "Áustria", flag: "🇦🇹" },
    { name: "Turquia", flag: "🇹🇷" },
    { name: "Egito", flag: "🇪🇬" },
    { name: "Argélia", flag: "🇩🇿" },
    { name: "Nigéria", flag: "🇳🇬" },
    { name: "Camarões", flag: "🇨🇲" },
    { name: "Gana", flag: "🇬🇭" },
    { name: "Costa do Marfim", flag: "🇨🇮" },
    { name: "Coreia do Sul", flag: "🇰🇷" },
    { name: "Austrália", flag: "🇦🇺" },
    { name: "Arábia Saudita", flag: "🇸🇦" },
    { name: "Catar", flag: "🇶🇦" },
    { name: "China", flag: "🇨🇳" },
    { name: "África do Sul", flag: "🇿🇦" },
    { name: "Nova Zelândia", flag: "🇳🇿" },
    { name: "Grécia", flag: "🇬🇷" },
    { name: "Romênia", flag: "🇷🇴" },
    { name: "Hungria", flag: "🇭🇺" },
    { name: "República Tcheca", flag: "🇨🇿" },
    { name: "Eslováquia", flag: "🇸🇰" },
    { name: "Sérvia", flag: "🇷🇸" },
    { name: "Rússia", flag: "🇷🇺" },
    { name: "Angola", flag: "🇦🇴" },
    { name: "Cabo Verde", flag: "🇨🇻" },
    { name: "Moçambique", flag: "🇲🇿" },
    { name: "Costa Rica", flag: "🇨🇷" },
    { name: "Panamá", flag: "🇵🇦" },
    { name: "Honduras", flag: "🇭🇳" },
    { name: "Jamaica", flag: "🇯🇲" },
    { name: "Irã", flag: "🇮🇷" },
    { name: "Iraque", flag: "🇮🇶" },
    { name: "Tunísia", flag: "🇹🇳" },
    { name: "Mali", flag: "🇲🇱" },
    { name: "Guiné", flag: "🇬🇳" },
    { name: "Zâmbia", flag: "🇿🇲" },
    { name: "Uganda", flag: "🇺🇬" },
    { name: "Quênia", flag: "🇰🇪" }
];

const OTHER_NATIONS = [
    "Afeganistão 🇦🇫", "Albânia 🇦🇱", "Andorra 🇦🇩", "Antígua e Barbuda 🇦🇬", "Armênia 🇦🇲", "Azerbaijão 🇦🇿", "Bahamas 🇧🇸", "Bahrein 🇧🇭", "Bangladesh 🇧🇩", "Barbados 🇧🇧", "Bielorrússia 🇧🇾", "Belize 🇧🇿", "Benim 🇧🇯", "Butão 🇧🇹", "Bósnia e Herzegovina 🇧🇦", "Botsuana 🇧🇼", "Brunei 🇧🇳", "Bulgária 🇧🇬", "Burquina Faso 🇧🇫", "Burundi 🇧🇮", "Camboja 🇰🇭", "Chade 🇹🇩", "Chipre 🇨🇾", "Comores 🇰🇲", "Congo 🇨🇬", "Coreia do Norte 🇰🇵", "Cuba 🇨🇺", "Djibuti 🇩🇯", "Dominica 🇩🇲", "El Salvador 🇸🇻", "Emirados Árabes Unidos 🇦🇪", "Eritreia 🇪🇷", "Estônia 🇪🇪", "Eswatini 🇸🇿", "Etiópia 🇪🇹", "Fiji 🇫🇯", "Gabão 🇬🇦", "Gâmbia 🇬🇲", "Geórgia 🇬🇪", "Granada 🇬🇩", "Guatemala 🇬🇹", "Guiana 🇬🇾", "Haiti 🇭🇹", "Iêmen 🇾🇪", "Ilhas Marshall 🇲🇭", "Ilhas Salomão 🇸🇧", "Índia 🇮🇳", "Indonésia 🇮🇩", "Israel 🇮🇱", "Jordânia 🇯🇴", "Cazaquistão 🇰🇿", "Quirguistão 🇰🇬", "Kiribati 🇰🇮", "Kuwait 🇰🇼", "Laos 🇱🇦", "Letônia 🇱🇻", "Líbano 🇱🇧", "Lesoto 🇱🇸", "Libéria 🇱🇷", "Líbia 🇱🇾", "Liechtenstein 🇱🇮", "Lituânia 🇱🇹", "Luxemburgo 🇱🇺", "Madagascar 🇲🇬", "Malaui 🇲🇼", "Malásia 🇲🇾", "Maldivas 🇲🇻", "Malta 🇲🇹", "Mauritânia 🇲🇷", "Maurício 🇲🇺", "Micronésia 🇫🇲", "Moldávia 🇲🇩", "Mônaco 🇲🇨", "Mongólia 🇲🇳", "Montenegro 🇲🇪", "Mianmar 🇲🇲", "Namíbia 🇳🇦", "Nauru 🇳🇷", "Nepal 🇳🇵", "Nicarágua 🇳🇮", "Níger 🇳🇪", "Omã 🇴🇲", "Palau 🇵🇼", "Palestina 🇵🇸", "Papua Nova Guiné 🇵🇬", "Ruanda 🇷🇼", "Samoa 🇼🇸", "San Marino 🇸🇲", "Santa Lúcia 🇱🇨", "São Cristóvão e Névis 🇰🇳", "São Vicente e Granadinas 🇻🇨", "São Tomé e Príncipe 🇸🇹", "Seicheles 🇸🇨", "Serra Leoa 🇸🇱", "Singapura 🇸🇬", "Síria 🇸🇾", "Somália 🇸🇴", "Sri Lanka 🇱🇰", "Sudão 🇸🇩", "Sudão do Sul 🇸🇸", "Suriname 🇸🇷", "Tailândia 🇹🇭", "Tajiquistão 🇹🇯", "Tanzânia 🇹🇿", "Timor-Leste 🇹🇱", "Togo 🇹🇬", "Tonga 🇹🇴", "Trinidad e Tobago 🇹🇹", "Turcomenistão 🇹🇲", "Tuvalu 🇹🇻", "Vanuatu 🇻🇺", "Vaticano 🇻🇦", "Vietnã 🇻🇳", "Zimbábue 🇿🇼"
];

let cardCreatorInitialized = false;

function initCardCreator() {
    if (cardCreatorInitialized) return;
    cardCreatorInitialized = true;

    // Populate Nation select dynamically with 195 nations
    const nationSelect = document.getElementById("card-input-country");
    if (nationSelect) {
        nationSelect.innerHTML = "";
        
        ALL_COUNTRIES.forEach(c => {
            const opt = document.createElement("option");
            opt.value = c.flag;
            opt.textContent = `${c.name} ${c.flag}`;
            if (c.name === "Brasil") opt.selected = true;
            nationSelect.appendChild(opt);
        });

        OTHER_NATIONS.forEach(nameWithFlag => {
            const parts = nameWithFlag.split(" ");
            const flag = parts[parts.length - 1];
            
            const opt = document.createElement("option");
            opt.value = flag;
            opt.textContent = nameWithFlag;
            nationSelect.appendChild(opt);
        });
    }

    // Populate Playstyles selects
    const playstyleSelects = document.querySelectorAll(".playstyle-select");
    playstyleSelects.forEach((select, index) => {
        select.innerHTML = "";
        
        const optDefault = document.createElement("option");
        optDefault.value = "";
        optDefault.textContent = `Nenhum Estilo de Jogo ${index + 1}`;
        select.appendChild(optDefault);

        PLAYSTYLES.forEach(p => {
            const opt = document.createElement("option");
            opt.value = p.name;
            opt.textContent = p.name;
            select.appendChild(opt);
        });

        select.addEventListener("change", () => updateCardPreview());
    });

    const nameInput = document.getElementById("card-input-name");
    const ratingInput = document.getElementById("card-input-rating");
    const posSelect = document.getElementById("card-input-position");
    const styleSelect = document.getElementById("card-input-style");
    const clubInput = document.getElementById("card-input-club");
    const chemSelect = document.getElementById("card-input-chem");
    const mockPhotoSelect = document.getElementById("card-input-mock-photo");
    const filePhotoUpload = document.getElementById("card-input-photo");
    const fileLeagueUpload = document.getElementById("card-input-league-file");

    const triggerUpdate = () => updateCardPreview();

    nameInput.addEventListener("input", triggerUpdate);
    ratingInput.addEventListener("input", triggerUpdate);
    ratingInput.addEventListener("change", triggerUpdate);
    
    posSelect.addEventListener("change", () => {
        const isGK = posSelect.value === "GK";
        document.getElementById("player-sub-stats").style.display = isGK ? "none" : "grid";
        document.getElementById("gk-sub-stats").style.display = isGK ? "grid" : "none";
        
        const statLabels = ["lbl-main-stat-1", "lbl-main-stat-2", "lbl-main-stat-3", "lbl-main-stat-4", "lbl-main-stat-5", "lbl-main-stat-6"];
        const pvStatLabels = ["pv-stat-lbl-1", "pv-stat-lbl-2", "pv-stat-lbl-3", "pv-stat-lbl-4", "pv-stat-lbl-5", "pv-stat-lbl-6"];
        
        const gkNames = ["MER", "MAN", "CHU", "REF", "VEL", "POS"];
        const playerNames = ["PAC", "SHO", "PAS", "DRI", "DEF", "PHY"];
        const targetNames = isGK ? gkNames : playerNames;
        
        for (let i = 0; i < 6; i++) {
            document.getElementById(statLabels[i]).textContent = targetNames[i];
            document.getElementById(pvStatLabels[i]).textContent = targetNames[i];
        }
        triggerUpdate();
    });

    styleSelect.addEventListener("change", triggerUpdate);
    nationSelect.addEventListener("change", triggerUpdate);
    clubInput.addEventListener("input", triggerUpdate);
    chemSelect.addEventListener("change", triggerUpdate);
    
    mockPhotoSelect.addEventListener("change", () => {
        document.getElementById("card-pv-photo").src = mockPhotoSelect.value;
    });

    filePhotoUpload.addEventListener("change", (e) => {
        const file = e.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = function(evt) {
                document.getElementById("card-pv-photo").src = evt.target.result;
            }
            reader.readAsDataURL(file);
            showToast("Foto personalizada carregada no card!");
        }
    });

    fileLeagueUpload.addEventListener("change", (e) => {
        const file = e.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = function(evt) {
                const img = document.getElementById("card-pv-league-img");
                const ph = document.getElementById("card-pv-league-placeholder");
                img.src = evt.target.result;
                img.style.display = "block";
                ph.style.display = "none";
                document.getElementById("league-file-name").textContent = file.name;
            };
            reader.readAsDataURL(file);
            showToast("Emblema da liga personalizado carregado!");
        }
    });

    document.querySelectorAll('input[name="card-layout-type"]').forEach(radio => {
        radio.addEventListener("change", triggerUpdate);
    });

    const subStatInputs = document.querySelectorAll(".sub-stat-input");
    subStatInputs.forEach(input => {
        input.addEventListener("input", triggerUpdate);
    });

    document.getElementById("btn-interest-booking").addEventListener("click", () => {
        const name = nameInput.value || "Jogador";
        const interests = getStored("araworld_booking_interests") || [];
        interests.push({
            playerName: name,
            date: new Date().toISOString(),
            status: "Pendente"
        });
        setStored("araworld_booking_interests", interests);
        alert(`📸 Sensacional, ${name}! Registramos seu interesse em ter uma foto de ação profissional e sem fundo capturada por um fotógrafo ARAWORLD.\n\nNossa equipe entrará em contato para agendar sua sessão esportiva.`);
        switchView("gallery-view");
    });

    document.getElementById("btn-purchase-futcard").addEventListener("click", () => {
        const deliveryType = document.querySelector('input[name="card-delivery-type"]:checked').value;
        const price = deliveryType === 'digital' ? 37.93 : 73.97;
        const formatName = deliveryType === 'digital' ? "Mídia Digital" : "Impressão Física + Digital";
        const playerName = nameInput.value || "Jogador";
        
        showToast(`Carregando pedido de Card Personalizado (${playerName} - ${formatName}) no Agente Escrow...`);
        
        setTimeout(() => {
            document.getElementById("simulation-price-input").value = price.toFixed(2);
            state.escrowPhotoPrice = price;
            state.escrowDiscountPercent = 0;
            document.getElementById("simulation-promo-input").value = "0";
            updateEscrowSimulation();
            simulatePurchase(price, `ARAWORLD Cards Agent (Card: ${playerName})`);
            
            setTimeout(() => {
                switchView("home-view");
                setTimeout(() => {
                    document.querySelector('.payment-section').scrollIntoView({ behavior: 'smooth' });
                }, 400);
            }, 1000);
        }, 1200);
    });

    updateCardPreview();
}

function updateCardPreview() {
    const nameInput = document.getElementById("card-input-name");
    const ratingInput = document.getElementById("card-input-rating");
    const posSelect = document.getElementById("card-input-position");
    const styleSelect = document.getElementById("card-input-style");
    const nationSelect = document.getElementById("card-input-country");
    const clubInput = document.getElementById("card-input-club");
    const chemSelect = document.getElementById("card-input-chem");
    const layoutType = document.querySelector('input[name="card-layout-type"]:checked').value;

    const isGK = posSelect.value === "GK";
    let s1 = 90, s2 = 90, s3 = 90, s4 = 90, s5 = 90, s6 = 90;
    
    if (isGK) {
        const div = parseInt(document.getElementById("sub-gk-div").value) || 0;
        const jum = parseInt(document.getElementById("sub-gk-jum").value) || 0;
        s1 = Math.round((div + jum) / 2);
        
        const han = parseInt(document.getElementById("sub-gk-han").value) || 0;
        const ctrl = parseInt(document.getElementById("sub-gk-ctrl").value) || 0;
        s2 = Math.round((han + ctrl) / 2);
        
        const kic = parseInt(document.getElementById("sub-gk-kic").value) || 0;
        const lon = parseInt(document.getElementById("sub-gk-lon").value) || 0;
        s3 = Math.round((kic + lon) / 2);
        
        const ref = parseInt(document.getElementById("sub-gk-ref").value) || 0;
        const rea = parseInt(document.getElementById("sub-gk-rea").value) || 0;
        s4 = Math.round((ref + rea) / 2);
        
        const acc = parseInt(document.getElementById("sub-gk-acc").value) || 0;
        const spr = parseInt(document.getElementById("sub-gk-spr").value) || 0;
        s5 = Math.round((acc + spr) / 2);
        
        const pos = parseInt(document.getElementById("sub-gk-pos").value) || 0;
        const tac = parseInt(document.getElementById("sub-gk-tac").value) || 0;
        s6 = Math.round((pos + tac) / 2);
    } else {
        const acc = parseInt(document.getElementById("sub-pac-acc").value) || 0;
        const spr = parseInt(document.getElementById("sub-pac-spr").value) || 0;
        s1 = Math.round((acc + spr) / 2);
        
        const fin = parseInt(document.getElementById("sub-sho-fin").value) || 0;
        const lon = parseInt(document.getElementById("sub-sho-lon").value) || 0;
        const pwr = parseInt(document.getElementById("sub-sho-pwr").value) || 0;
        const fk = parseInt(document.getElementById("sub-sho-fk").value) || 0;
        s2 = Math.round((fin + lon + pwr + fk) / 4);
        
        const psho = parseInt(document.getElementById("sub-pas-sho").value) || 0;
        const plon = parseInt(document.getElementById("sub-pas-lon").value) || 0;
        const vis = parseInt(document.getElementById("sub-pas-vis").value) || 0;
        const cur = parseInt(document.getElementById("sub-pas-cur").value) || 0;
        s3 = Math.round((psho + plon + vis + cur) / 4);
        
        const ctrl = parseInt(document.getElementById("sub-dri-ctrl").value) || 0;
        const agi = parseInt(document.getElementById("sub-dri-agi").value) || 0;
        const dri = parseInt(document.getElementById("sub-dri-dri").value) || 0;
        const rea = parseInt(document.getElementById("sub-dri-rea").value) || 0;
        s4 = Math.round((ctrl + agi + dri + rea) / 4);
        
        const dint = parseInt(document.getElementById("sub-def-int").value) || 0;
        const dev = parseInt(document.getElementById("sub-def-dev").value) || 0;
        const std = parseInt(document.getElementById("sub-def-std").value) || 0;
        const hea = parseInt(document.getElementById("sub-def-hea").value) || 0;
        s5 = Math.round((dint + dev + std + hea) / 4);
        
        const sta = parseInt(document.getElementById("sub-phy-sta").value) || 0;
        const str = parseInt(document.getElementById("sub-phy-str").value) || 0;
        const jum = parseInt(document.getElementById("sub-phy-jum").value) || 0;
        s6 = Math.round((sta + str + jum) / 3);
    }

    const autoOverall = Math.round((s1 + s2 + s3 + s4 + s5 + s6) / 6);
    if (ratingInput) ratingInput.value = autoOverall;
    
    document.getElementById("val-main-stat-1").textContent = s1;
    document.getElementById("val-main-stat-2").textContent = s2;
    document.getElementById("val-main-stat-3").textContent = s3;
    document.getElementById("val-main-stat-4").textContent = s4;
    document.getElementById("val-main-stat-5").textContent = s5;
    document.getElementById("val-main-stat-6").textContent = s6;

    document.getElementById("card-pv-pac").textContent = s1;
    document.getElementById("card-pv-sho").textContent = s2;
    document.getElementById("card-pv-pas").textContent = s3;
    document.getElementById("card-pv-dri").textContent = s4;
    document.getElementById("card-pv-def").textContent = s5;
    document.getElementById("card-pv-phy").textContent = s6;

    document.getElementById("card-pv-name").textContent = nameInput.value || "Jogador";
    document.getElementById("card-pv-rating").textContent = autoOverall || "99";
    document.getElementById("card-pv-position").textContent = posSelect.value;

    document.getElementById("card-pv-nation").textContent = nationSelect.value || "🇧🇷";
    document.getElementById("card-pv-club").textContent = getClubBadge(clubInput.value || "ARAWORLD");

    const chemKey = chemSelect.value;
    const chemObj = CHEM_STYLES[chemKey] || CHEM_STYLES.basico;
    document.getElementById("card-pv-chem-badge").textContent = chemObj.name;
    document.getElementById("card-chem-desc").innerHTML = chemObj.desc;

    const pvPlaystyles = document.getElementById("card-pv-playstyles");
    if (pvPlaystyles) {
        pvPlaystyles.innerHTML = "";
        const selectIds = ["card-input-playstyle-1", "card-input-playstyle-2", "card-input-playstyle-3", "card-input-playstyle-4", "card-input-playstyle-5"];
        let count = 0;
        
        selectIds.forEach(id => {
            const selectEl = document.getElementById(id);
            if (selectEl && selectEl.value && count < 5) {
                const styleName = selectEl.value;
                const abbr = PLAYSTYLE_ABBR[styleName] || "FUT";
                const styleObj = PLAYSTYLES.find(p => p.name === styleName);
                const desc = styleObj ? styleObj.desc : styleName;
                
                const badge = document.createElement("div");
                badge.className = "playstyle-badge";
                badge.textContent = abbr;
                badge.setAttribute("data-tooltip", `${styleName}: ${desc}`);
                pvPlaystyles.appendChild(badge);
                count++;
            }
        });
    }

    const cardEl = document.getElementById("card-preview-element");
    if (cardEl) {
        cardEl.className = "fut-card"; 
        cardEl.classList.add(styleSelect.value);
        if (layoutType === "mini") {
            cardEl.classList.add("mini-card");
        }
    }

    const statsContainer = document.getElementById("card-pv-stats-container");
    const slidersContainer = document.getElementById("attributes-sliders-container");

    if (layoutType === "completo") {
        if (statsContainer) statsContainer.style.display = "grid";
        if (slidersContainer) slidersContainer.style.display = "block";
    } else {
        if (statsContainer) statsContainer.style.display = "none";
        if (slidersContainer) slidersContainer.style.display = "none";
    }
}

function getClubBadge(clubName) {
    const nameLower = clubName.toLowerCase().trim();
    if (nameLower.includes("flamengo")) return "🔴⚫";
    if (nameLower.includes("palmeiras")) return "🟢⚪";
    if (nameLower.includes("são paulo") || nameLower.includes("sao paulo")) return "⚪🔴";
    if (nameLower.includes("corinthians")) return "🏴🏳️";
    if (nameLower.includes("real madrid")) return "👑";
    if (nameLower.includes("barcelona")) return "🔵🔴";
    if (nameLower.includes("manchester united")) return "😈";
    if (nameLower.includes("manchester city")) return "🩵";
    if (nameLower.includes("araworld")) return "⚡";
    if (nameLower.includes("psg") || nameLower.includes("paris")) return "🗼";
    if (nameLower.includes("bayern")) return "🔴⚪";
    if (nameLower.includes("chelsea")) return "🦁";
    if (nameLower.includes("gremio") || nameLower.includes("grêmio")) return "🔵⚪";
    if (nameLower.includes("internacional")) return "🔴⚪";
    if (nameLower.includes("santos")) return "🐳";
    if (nameLower.includes("vasco")) return "💢";
    if (nameLower.includes("fluminense")) return "🟢🔴";
    if (nameLower.includes("botafogo")) return "⭐";
    return clubName.substring(0, 3).toUpperCase();
}

// ==========================================================================
// ADVANCED ARAWORLD INTERACTIVE PORTAL ACTIONS
// ==========================================================================

function openAuthModal(mode = 'register') {
    toggleAuthMode(mode);
    const modal = document.getElementById("auth-modal");
    if (modal) modal.classList.add("active");
}

function toggleAuthMode(mode) {
    state.authMode = mode;
    const title = document.getElementById("auth-modal-title");
    const tabs = document.getElementById("auth-tabs");
    const roleTabs = document.getElementById("register-role-tabs");
    const groupName = document.getElementById("auth-group-name");
    const groupPass = document.getElementById("auth-group-pass");
    const groupPortfolio = document.getElementById("auth-group-portfolio");
    const groupTerms = document.getElementById("auth-group-terms");
    const forgotLink = document.getElementById("auth-link-forgot");
    const backToLogin = document.getElementById("auth-back-to-login");
    const submitBtn = document.getElementById("auth-submit-btn");
    const divider = document.getElementById("auth-social-divider");
    const socials = document.getElementById("auth-social-buttons");

    if (!title) return;

    // Reset visibility
    tabs.style.display = "grid";
    roleTabs.style.display = "none";
    groupName.style.display = "flex";
    groupPass.style.display = "flex";
    groupTerms.style.display = "flex";
    forgotLink.style.display = "block";
    backToLogin.style.display = "none";
    divider.style.display = "block";
    socials.style.display = "grid";

    // Set tab states
    document.getElementById("auth-tab-register").classList.remove("active");
    document.getElementById("auth-tab-login").classList.remove("active");

    if (mode === "register") {
        document.getElementById("auth-tab-register").classList.add("active");
        title.textContent = "Cadastro Rápido";
        roleTabs.style.display = "grid";
        submitBtn.textContent = "Finalizar Cadastro";
        setAuthRole(state.authRole); // toggle portfolio based on role
    } else if (mode === "login") {
        document.getElementById("auth-tab-login").classList.add("active");
        title.textContent = "Login ARAWORLD";
        groupName.style.display = "none";
        groupPortfolio.style.display = "none";
        groupTerms.style.display = "none";
        submitBtn.textContent = "Entrar";
    } else if (mode === "forgot") {
        tabs.style.display = "none";
        title.textContent = "Recuperar Senha";
        groupName.style.display = "none";
        groupPass.style.display = "none";
        groupPortfolio.style.display = "none";
        groupTerms.style.display = "none";
        forgotLink.style.display = "none";
        backToLogin.style.display = "block";
        submitBtn.textContent = "Enviar Solicitação";
    }
}

function setAuthRole(role) {
    state.authRole = role;
    const clientBtn = document.getElementById("auth-role-client");
    const photoBtn = document.getElementById("auth-role-photo");
    const groupPortfolio = document.getElementById("auth-group-portfolio");

    if (!clientBtn) return;
    clientBtn.classList.remove("active");
    photoBtn.classList.remove("active");

    if (role === "client") {
        clientBtn.classList.add("active");
        groupPortfolio.style.display = "none";
    } else {
        photoBtn.classList.add("active");
        groupPortfolio.style.display = "flex";
    }
}

function handleAuthSubmit(e) {
    e.preventDefault();
    const email = document.getElementById("auth-email").value.trim();
    const passInput = document.getElementById("auth-pass");
    const nameInput = document.getElementById("auth-name");
    
    if (state.authMode === "register") {
        const name = nameInput.value.trim();
        const pass = passInput.value;
        if (!name || !pass) return;

        // Register user
        const users = dbGetUsers();
        if (users.find(u => u.email === email)) {
            showToast("⚠️ Este e-mail já está cadastrado.");
            return;
        }

        const newUser = { name, email, password: pass, role: state.authRole };
        dbSaveUser(newUser);
        state.currentUser = newUser;
        closeModal("auth-modal");
        
        showToast(`Cadastro realizado com sucesso! Bem-vindo, ${name}!`);
        
        if (newUser.role === "photo") {
            toggleTestingRole("photographer");
        }
    } else if (state.authMode === "login") {
        const pass = passInput.value;
        const users = dbGetUsers();
        const user = users.find(u => u.email === email && u.password === pass);
        
        if (user) {
            state.currentUser = user;
            closeModal("auth-modal");
            showToast(`Bem-vindo de volta, ${user.name}!`);
            if (user.role === "photographer" || user.role === "photo" || user.role === "admin") {
                toggleTestingRole("photographer");
            }
        } else {
            showToast("❌ E-mail ou senha inválidos.");
        }
    } else if (state.authMode === "forgot") {
        showToast("Processando solicitação...");
        
        setTimeout(() => {
            closeModal("auth-modal");
            alert(`⚠️ Solicitação de senha processada!\n\nUma notificação de redefinição para a conta "${email}" foi simulada e encaminhada ao administrador em: aramis.dahmer@icloud.com`);
            showToast("Solicitação de senha enviada para aramis.dahmer@icloud.com");
        }, 1200);
    }
}

function handleSocialLogin(platform) {
    showToast(`Conectando ao ${platform}...`);
    setTimeout(() => {
        const randomNames = {
            Facebook: "Rodrigo Medeiros (Social)",
            Instagram: "Camila Becker (Social)",
            Apple: "Arami Dahmer (Apple ID)"
        };
        const email = `${platform.toLowerCase()}@social.araworld.com`;
        const user = { name: randomNames[platform], email: email, role: "client" };
        state.currentUser = user;
        
        closeModal("auth-modal");
        showToast(`Conectado com sucesso via ${platform}! Bem-vindo, ${user.name}.`);
    }, 1000);
}

// Transmission Forms
function handleTransmissionSubmit(e) {
    e.preventDefault();
    const teamA = document.getElementById("trans-team-a-name").value;
    const teamB = document.getElementById("trans-team-b-name").value;
    const staff = document.getElementById("trans-coaching-staff").value;
    const notes = document.getElementById("trans-notes").value;
    
    const item = {
        id: `trans-${Date.now()}`,
        type: "transmission",
        name: `Transmissão: ${teamA} vs ${teamB}`,
        price: 275.26,
        photoUrl: "https://images.unsplash.com/photo-1508098682722-e99c43a406b2?auto=format&fit=crop&w=150&q=80",
        details: `Comissão Técnica: ${staff || "Não informada"}. Notas: ${notes || "Nenhuma"}.`
    };
    
    const cart = dbGetCart();
    cart.push(item);
    dbSaveCart(cart);
    
    showToast("Transmissão com narração adicionada ao seu carrinho!");
    switchView("cart-view");
}

function addTransmissionToCart() {
    const teamA = document.getElementById("trans-team-a-name").value || "Time A";
    const teamB = document.getElementById("trans-team-b-name").value || "Time B";
    const staff = document.getElementById("trans-coaching-staff").value;
    const notes = document.getElementById("trans-notes").value;
    
    const item = {
        id: `trans-${Date.now()}`,
        type: "transmission",
        name: `Transmissão: ${teamA} vs ${teamB}`,
        price: 275.26,
        photoUrl: "https://images.unsplash.com/photo-1508098682722-e99c43a406b2?auto=format&fit=crop&w=150&q=80",
        details: `Comissão Técnica: ${staff || "Não informada"}. Notas: ${notes || "Nenhuma"}.`
    };
    
    const cart = dbGetCart();
    cart.push(item);
    dbSaveCart(cart);
    
    showToast("Transmissão com narração adicionada ao seu carrinho!");
}

// Shopping Cart UI
function updateCartCountBadge() {
    const cart = dbGetCart();
    const badge = document.getElementById("cart-badge-count");
    if (badge) {
        badge.textContent = cart.length;
    }
}

function renderCartView() {
    const listContainer = document.getElementById("cart-items-list");
    const subtotalLabel = document.getElementById("cart-subtotal-val");
    const discountLabel = document.getElementById("cart-discount-val");
    const discountRow = document.getElementById("cart-discount-row");
    const totalLabel = document.getElementById("cart-total-val");
    
    if (!listContainer) return;
    
    const cart = dbGetCart();
    listContainer.innerHTML = "";
    
    if (cart.length === 0) {
        listContainer.innerHTML = `
            <div style="text-align:center; padding:40px; color:var(--text-secondary);">
                <div style="font-size:3rem; margin-bottom:15px;">🛒</div>
                <p>Seu carrinho está vazio.</p>
                <button class="btn-premium btn-gold" style="margin: 20px auto 0 auto;" onclick="switchView('home-view')">Voltar para a Galeria</button>
            </div>
        `;
        subtotalLabel.textContent = "R$ 0,00";
        totalLabel.textContent = "R$ 0,00";
        discountRow.style.display = "none";
        return;
    }
    
    let subtotal = 0;
    cart.forEach(item => {
        subtotal += item.price;
        const row = document.createElement("div");
        row.className = "cart-item-row";
        row.innerHTML = `
            <div class="cart-item-info">
                <img src="${item.photoUrl}" class="cart-item-thumb">
                <div class="cart-item-details">
                    <span class="cart-item-title">${item.name}</span>
                    <span class="cart-item-desc">${item.details || "Item Digital ARAWORLD"}</span>
                </div>
            </div>
            <div style="display:flex; align-items:center; gap:20px;">
                <span class="cart-item-price">R$ ${item.price.toFixed(2)}</span>
                <button class="btn-remove-cart" onclick="removeCartItem('${item.id}')">&times;</button>
            </div>
        `;
        listContainer.appendChild(row);
    });
    
    subtotalLabel.textContent = `R$ ${subtotal.toFixed(2)}`;
    
    let discount = 0;
    const discountCodeApplied = localStorage.getItem("araworld_active_discount");
    if (discountCodeApplied) {
        const percent = parseInt(discountCodeApplied);
        discount = subtotal * (percent / 100);
        discountRow.style.display = "flex";
        discountLabel.textContent = `- R$ ${discount.toFixed(2)} (${percent}%)`;
    } else {
        discountRow.style.display = "none";
    }
    
    const total = subtotal - discount;
    totalLabel.textContent = `R$ ${total.toFixed(2)}`;
    
    const installmentsSelect = document.getElementById("card-installments-select");
    if (installmentsSelect) {
        installmentsSelect.innerHTML = "";
        for (let i = 1; i <= 12; i++) {
            const pricePerInstallment = (total / i).toFixed(2);
            const opt = document.createElement("option");
            opt.value = i;
            opt.textContent = `${i}x de R$ ${pricePerInstallment} sem juros`;
            installmentsSelect.appendChild(opt);
        }
    }
}

function removeCartItem(itemId) {
    let cart = dbGetCart();
    cart = cart.filter(item => item.id !== itemId);
    dbSaveCart(cart);
    renderCartView();
    showToast("Item removido do carrinho.");
}

function setPaymentMethod(method) {
    state.activePaymentMethod = method;
    
    document.getElementById("pay-tab-pix").classList.remove("active");
    document.getElementById("pay-tab-card").classList.remove("active");
    document.getElementById("pay-tab-boleto").classList.remove("active");
    
    document.getElementById(`pay-tab-${method}`).classList.add("active");
    
    document.getElementById("panel-pay-pix").style.display = method === "pix" ? "block" : "none";
    document.getElementById("panel-pay-card").style.display = method === "card" ? "block" : "none";
    document.getElementById("panel-pay-boleto").style.display = method === "boleto" ? "block" : "none";
}

function copyPixKey() {
    const input = document.getElementById("pix-copia-cola-key");
    input.select();
    navigator.clipboard.writeText(input.value);
    showToast("Chave PIX copiada!");
}

function copyBoletoKey() {
    const input = document.getElementById("boleto-barcode");
    input.select();
    navigator.clipboard.writeText(input.value);
    showToast("Código de barras copiado!");
}

function executeCartCheckout() {
    const cart = dbGetCart();
    if (cart.length === 0) return;
    
    let subtotal = 0;
    cart.forEach(item => subtotal += item.price);
    
    let discount = 0;
    const discountCodeApplied = localStorage.getItem("araworld_active_discount");
    if (discountCodeApplied) {
        discount = subtotal * (parseInt(discountCodeApplied) / 100);
    }
    const finalPrice = subtotal - discount;
    
    showToast("Processando pagamento seguro...");
    
    setTimeout(() => {
        cart.forEach(item => {
            dbAddPurchased(item.id);
            if (item.type === "photo" && item.photoUrl) {
                dbAddPurchased(item.photoUrl);
            }
        });
        
        dbAddRevenue(finalPrice);
        
        const stats = getStored("araworld_stats") || { cartCount: 4, soldCount: 8, abandonedCount: 12 };
        stats.soldCount += cart.length;
        if (stats.cartCount > 0) stats.cartCount = Math.max(0, stats.cartCount - cart.length);
        setStored("araworld_stats", stats);
        
        dbSaveCart([]);
        localStorage.removeItem("araworld_active_discount");
        
        showToast("🎉 Pagamento Aprovado! Lembranças liberadas sem marca d'água.");
        renderCartView();
        
        setTimeout(() => {
            switchView("gallery-view");
            renderGalleryView();
        }, 1500);
        
    }, 1500);
}

// Photographer Dashboard Visualizer
function renderPieChart() {
    const canvas = document.getElementById("salesPieChart");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    
    const stats = getStored("araworld_stats") || { cartCount: 4, soldCount: 8, abandonedCount: 12 };
    
    const data = [stats.cartCount, stats.soldCount, stats.abandonedCount];
    const colors = ["#3b82f6", "#10b981", "#f43f5e"];
    
    const total = data.reduce((sum, val) => sum + val, 0);
    
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    if (total === 0) {
        ctx.fillStyle = "#94a3b8";
        ctx.font = "14px sans-serif";
        ctx.textAlign = "center";
        ctx.fillText("Sem dados", canvas.width/2, canvas.height/2);
        return;
    }
    
    let startAngle = 0;
    const centerX = canvas.width / 2;
    const centerY = canvas.height / 2;
    const radius = Math.min(centerX, centerY) - 10;
    
    for (let i = 0; i < data.length; i++) {
        const sliceAngle = (data[i] / total) * 2 * Math.PI;
        
        ctx.beginPath();
        ctx.arc(centerX, centerY, radius, startAngle, startAngle + sliceAngle);
        ctx.lineTo(centerX, centerY);
        ctx.fillStyle = colors[i];
        ctx.fill();
        
        startAngle += sliceAngle;
    }
}

function renderPhotographerDashNegotiations() {
    const container = document.getElementById("dash-negotiations-list");
    if (!container) return;
    container.innerHTML = "";
    
    const negs = dbGetNegotiations();
    const pendingNegs = negs.filter(n => n.status === "pending");
    
    if (pendingNegs.length === 0) {
        container.innerHTML = `<p style="font-size:0.8rem; color:var(--text-secondary); text-align:center; padding:10px;">Nenhuma proposta pendente.</p>`;
        return;
    }
    
    pendingNegs.forEach(n => {
        const div = document.createElement("div");
        div.className = "negotiation-item";
        div.innerHTML = `
            <div class="negotiation-meta">
                <strong>${n.customer}</strong>
                <span>${n.itemTitle} (Original: R$ ${n.currentPrice.toFixed(2)})</span>
                <span style="color:var(--accent-gold); font-weight:700;">Ofereceu: R$ ${n.offeredPrice.toFixed(2)}</span>
            </div>
            <div style="display:flex; gap:6px;">
                <button class="btn-negotiation-accept" onclick="acceptNegotiation('${n.id}')">Aceitar</button>
                <button class="btn-negotiation-decline" onclick="declineNegotiation('${n.id}')">Recusar</button>
            </div>
        `;
        container.appendChild(div);
    });
}

function openNegotiationDialog(itemId, itemTitle, currentPrice) {
    const offered = prompt(`🤝 Negociar Valor (${itemTitle})\nPreço atual: R$ ${currentPrice.toFixed(2)}\n\nDigite sua contraproposta (R$):`, (currentPrice * 0.85).toFixed(2));
    if (offered) {
        const val = parseFloat(offered);
        if (isNaN(val) || val <= 0) {
            alert("⚠️ Valor inválido.");
            return;
        }
        
        const negs = dbGetNegotiations();
        const newNeg = {
            id: `neg-${Date.now()}`,
            customer: state.currentUser ? state.currentUser.name : "Cliente Visitante",
            itemId: itemId,
            itemTitle: itemTitle,
            currentPrice: currentPrice,
            offeredPrice: val,
            status: "pending"
        };
        negs.push(newNeg);
        dbSaveNegotiations(negs);
        showToast("🤝 Proposta de negociação enviada ao fotógrafo!");
        renderPhotographerDashNegotiations();
    }
}

function acceptNegotiation(negId) {
    const negs = dbGetNegotiations();
    const neg = negs.find(n => n.id === negId);
    if (neg) {
        neg.status = "accepted";
        dbSaveNegotiations(negs);
        
        const cart = dbGetCart();
        const cartItem = cart.find(i => i.id === neg.itemId);
        if (cartItem) {
            cartItem.price = neg.offeredPrice;
            dbSaveCart(cart);
        } else {
            cart.push({
                id: neg.itemId,
                type: "photo",
                name: neg.itemTitle,
                price: neg.offeredPrice,
                photoUrl: MOCK_PHOTOS[0],
                details: "Valor negociado e aprovado!"
            });
            dbSaveCart(cart);
        }
        
        showToast("Proposta de negociação aceita!");
        renderPhotographerDashNegotiations();
        renderCartView();
    }
}

function declineNegotiation(negId) {
    const negs = dbGetNegotiations();
    const neg = negs.find(n => n.id === negId);
    if (neg) {
        neg.status = "declined";
        dbSaveNegotiations(negs);
        showToast("Proposta recusada.");
        renderPhotographerDashNegotiations();
    }
}

function renderPhotographerDashStalled() {
    const container = document.getElementById("dash-stalled-list");
    if (!container) return;
    container.innerHTML = "";
    
    const carts = dbGetStalledCarts();
    
    if (carts.length === 0) {
        container.innerHTML = `<p style="font-size:0.8rem; color:var(--text-secondary); text-align:center; padding:10px;">Nenhum carrinho paralisado.</p>`;
        return;
    }
    
    carts.forEach(c => {
        const div = document.createElement("div");
        div.className = "stalled-item";
        div.innerHTML = `
            <div class="stalled-meta">
                <strong>Carrinho de ${c.customer}</strong>
                <span>Itens: ${c.itemCount} | Total: R$ ${c.totalVal.toFixed(2)}</span>
            </div>
            <button class="btn-stalled-discount" onclick="sendStalledNudge('${c.id}', '${c.customer}')">Enviar 15% Desc.</button>
        `;
        container.appendChild(div);
    });
}

function sendStalledNudge(stallId, customerName) {
    showToast(`Enviando cupom de 15% para ${customerName}...`);
    
    setTimeout(() => {
        localStorage.setItem("araworld_active_discount", "15");
        
        let stalls = dbGetStalledCarts();
        stalls = stalls.filter(s => s.id !== stallId);
        dbSaveStalledCarts(stalls);
        
        showToast(`Cupom aplicado com sucesso no carrinho de ${customerName}!`);
        renderPhotographerDashStalled();
        renderCartView();
        
        alert(`🔔 Notificação de ARAWORLD:\nO fotógrafo parceiro te enviou um desconto especial de 15% para finalizar as fotos do seu carrinho!`);
    }, 1200);
}

// Bulk Drag Zone
function initBulkUploader() {
    const dragzone = document.getElementById("bulk-uploader-dragzone");
    const fileInput = document.getElementById("bulk-uploader-file-input");
    const progressContainer = document.getElementById("bulk-progress-container");
    const progressBar = document.getElementById("bulk-progress-bar");
    const progressText = document.getElementById("bulk-progress-text");
    const progressPercentage = document.getElementById("bulk-progress-percentage");
    const progressDetail = document.getElementById("bulk-progress-detail");
    
    if (!dragzone) return;
    
    dragzone.addEventListener("click", () => fileInput.click());
    
    dragzone.addEventListener("dragover", (e) => {
        e.preventDefault();
        dragzone.classList.add("dragover");
    });
    
    dragzone.addEventListener("dragleave", () => {
        dragzone.classList.remove("dragover");
    });
    
    dragzone.addEventListener("drop", (e) => {
        e.preventDefault();
        dragzone.classList.remove("dragover");
        const files = e.dataTransfer.files;
        handleBulkFiles(files);
    });
    
    fileInput.addEventListener("change", (e) => {
        const files = e.target.files;
        handleBulkFiles(files);
    });
    
    function handleBulkFiles(files) {
        if (files.length === 0) return;
        
        let count = files.length;
        if (count < 20) {
            count = 1000;
        }
        
        progressContainer.style.display = "block";
        dragzone.style.pointerEvents = "none";
        
        let progress = 0;
        const totalSteps = 20;
        const interval = setInterval(() => {
            progress += 100 / totalSteps;
            const pct = Math.min(100, Math.round(progress));
            
            progressBar.style.width = `${pct}%`;
            progressPercentage.textContent = `${pct}%`;
            
            const chunkIndex = Math.floor((pct / 100) * count);
            progressText.textContent = `Enviando arquivos (${chunkIndex}/${count})...`;
            
            if (pct < 30) {
                progressDetail.textContent = "Preparando arquivos brutos e gerando hash seguro...";
            } else if (pct < 70) {
                progressDetail.textContent = "Aplicando Marcas d'Água por IA e compactando metadados...";
            } else if (pct < 95) {
                progressDetail.textContent = "Fazendo upload seguro na nuvem ARAWORLD de 10GB dedicada...";
            } else {
                progressDetail.textContent = "Finalizando conexões e salvando na base de dados...";
            }
            
            if (pct >= 100) {
                clearInterval(interval);
                setTimeout(() => {
                    const storageBar = document.getElementById("dash-storage-bar");
                    const storageBarFill = document.getElementById("storage-bar-fill-indicator");
                    const storagePercent = document.getElementById("dash-storage-percent");
                    const storagePercentVal = document.getElementById("storage-percent-val");
                    const storageUsed = document.getElementById("dash-storage-used");
                    
                    const newPercent = 82;
                    if (storageBar) storageBar.style.width = `${newPercent}%`;
                    if (storageBarFill) storageBarFill.style.width = `${newPercent}%`;
                    if (storagePercent) storagePercent.textContent = `${newPercent}% usado`;
                    if (storagePercentVal) storagePercentVal.textContent = `${newPercent}% usado`;
                    if (storageUsed) storageUsed.textContent = "8.2 GB Utilizados";
                    
                    showToast(`🎉 Lote de ${count} fotos carregado e protegido com sucesso!`);
                    progressContainer.style.display = "none";
                    dragzone.style.pointerEvents = "auto";
                    
                    setTimeout(() => {
                        switchView("home-view");
                    }, 800);
                }, 500);
            }
        }, 150);
    }
}

function toggleTestingRole(forceRole = null) {
    const navBtnDash = document.getElementById("nav-btn-photographer-dash");
    const toggleBtn = document.getElementById("btn-toggle-role");
    
    let target = state.testingRole === "client" ? "photographer" : "client";
    if (forceRole) target = forceRole;
    
    state.testingRole = target;
    
    updateRoleRestrictedVisibility();
    
    if (target === "photographer") {
        navBtnDash.style.display = "inline-block";
        toggleBtn.textContent = "Modo Cliente";
        toggleBtn.style.background = "var(--accent-rose)";
        showToast("Modo Fotógrafo ativado! Painel liberado no menu.");
        switchView("photographer-dash-view");
        
        renderPhotographerDashMetrics();
        renderPieChart();
        renderPhotographerDashNegotiations();
        renderPhotographerDashStalled();
        initBulkUploader();
    } else {
        navBtnDash.style.display = "none";
        toggleBtn.textContent = "Modo Fotógrafo";
        toggleBtn.style.background = "var(--accent-blue)";
        showToast("Modo Cliente ativado.");
        switchView("home-view");
    }
}

function updateRoleRestrictedVisibility() {
    const featuresSection = document.querySelector(".features-section");
    if (featuresSection) {
        if (state.testingRole === "photographer") {
            featuresSection.style.display = "block";
        } else {
            featuresSection.style.display = "none";
        }
    }
    
    // Hide payment & escrow simulator section from clients
    const paymentSection = document.querySelector(".payment-section");
    if (paymentSection) {
        if (state.testingRole === "photographer") {
            paymentSection.style.display = "block";
        } else {
            paymentSection.style.display = "none";
        }
    }
    
    // Redirect if on photographer dash while in client mode
    if (state.testingRole !== "photographer" && state.currentView === "photographer-dash-view") {
        switchView("home-view");
    }
}

function renderPhotographerDashMetrics() {
    const rev = dbGetPhotographerRevenue();
    document.getElementById("dash-metric-gross").textContent = `R$ ${rev.gross.toFixed(2)}`;
    document.getElementById("dash-metric-fee").textContent = `R$ ${rev.fee.toFixed(2)}`;
    document.getElementById("dash-metric-net").textContent = `R$ ${rev.net.toFixed(2)}`;
}

function downloadMedia(url, filename) {
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.target = "_blank";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    showToast("⬇️ Download iniciado para o arquivo original.");
}

function addPhotoToCart(id, name, price, photoUrl) {
    const item = {
        id: id,
        type: "photo",
        name: name,
        price: price,
        photoUrl: photoUrl,
        details: `por Lucas Lima - Copa Araworld`
    };
    
    const cart = dbGetCart();
    if (cart.find(i => i.id === id)) {
        showToast("⚠️ Este item já está no carrinho.");
        return;
    }
    
    cart.push(item);
    dbSaveCart(cart);
    showToast("🛒 Foto adicionada ao carrinho!");
}

