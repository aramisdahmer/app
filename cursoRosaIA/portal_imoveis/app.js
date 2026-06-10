/**
 * VISTA IMÓVEIS - PORTAL IMOBILIÁRIO & SIMULADOR FINANCEIRO
 * Script de gestão de listagem, persistência e simulações matemáticas
 */

// --- CONFIGURAÇÃO CORRETOR ---
const BROKER_CONTACT = {
    whatsapp: '5551992229680',
    email: 'aramis.dahmer@icloud.com'
};

// --- DADOS DE MODELO INICIAIS (PRE-CARREGADOS) ---
const DEFAULT_PROPERTIES = [
    {
        id: 'prop-1',
        title: 'Sobrado Contemporâneo Moinhos de Vento',
        type: 'Casa',
        price: 1350000,
        description: 'Espetacular sobrado contemporâneo com acabamento de altíssimo padrão. Possui 3 suítes amplas, living integrado com lareira, espaço gourmet com churrasqueira e piscina privativa aquecida. Localização privilegiada no coração do bairro Moinhos de Vento.',
        size: 240,
        bedrooms: 3,
        bathrooms: 4,
        parking: 3,
        city: 'Porto Alegre',
        neighborhood: 'Moinhos de Vento',
        address: 'Rua Gonçalo de Carvalho, 450',
        image: 'img/prop1.jpg'
    },
    {
        id: 'prop-2',
        title: 'Apartamento de Luxo Mobiliado Bela Vista',
        type: 'Apartamento',
        price: 780000,
        description: 'Apartamento totalmente decorado e mobiliado por arquiteto de renome. Living para dois ambientes com iluminação planejada, sacada integrada com churrasqueira, copa-cozinha equipada e suíte master. Prédio com infraestrutura completa de lazer e segurança 24h.',
        size: 85,
        bedrooms: 2,
        bathrooms: 2,
        parking: 1,
        city: 'Porto Alegre',
        neighborhood: 'Bela Vista',
        address: 'Avenida Casemiro de Abreu, 920',
        image: 'img/prop2.jpg'
    },
    {
        id: 'prop-3',
        title: 'Casa Plana Aconchegante Tristeza',
        type: 'Casa',
        price: 480000,
        description: 'Excelente casa plana com pátio amplo gramado, ideal para famílias. Conta com 3 dormitórios bem arejados, cozinha integrada, sala de estar espaçosa e garagem fechada. Localizada em rua residencial calma próxima à orla e comércios locais.',
        size: 150,
        bedrooms: 3,
        bathrooms: 2,
        parking: 2,
        city: 'Porto Alegre',
        neighborhood: 'Tristeza',
        address: 'Rua Wenceslau Escobar, 110',
        image: 'img/prop3.jpg'
    },
    {
        id: 'prop-4',
        title: 'Cobertura Duplex com Vista Panorâmica',
        type: 'Cobertura',
        price: 1950000,
        description: 'Maravilhosa cobertura duplex com vista panorâmica espetacular de 360 graus. Primeiro pavimento com 3 suítes e living de estar. Segundo pavimento com salão de festas privativo, lareira, churrasqueira e amplo terraço aberto com deck e jacuzzi.',
        size: 310,
        bedrooms: 3,
        bathrooms: 5,
        parking: 4,
        city: 'Porto Alegre',
        neighborhood: 'Petrópolis',
        address: 'Rua Faria Santos, 230',
        image: 'img/prop4.jpg'
    },
    {
        id: 'prop-5',
        title: 'Restaurante & Café Equipado Moinhos de Vento',
        type: 'Empresa',
        price: 320000,
        description: 'Passa-se o ponto comercial de renomado restaurante e cafeteria em pleno funcionamento. Clientela consolidada com excelente faturamento mensal comprovado. Cozinha industrial completa de aço inox, salão decorado com mesas, cadeiras e aparelhos de ar-condicionado instalados. Localização nobre com alto fluxo de pedestres.',
        size: 110,
        bedrooms: 0,
        bathrooms: 2,
        parking: 0,
        city: 'Porto Alegre',
        neighborhood: 'Moinhos de Vento',
        address: 'Rua Padre Chagas, 180',
        image: 'img/prop5.jpg'
    }
];

// Mapeamento de presets de imagens para seus caminhos locais gerados
const PRESET_IMAGES = {
    'preset-1': 'img/prop1.jpg',
    'preset-2': 'img/prop2.jpg',
    'preset-3': 'img/prop3.jpg',
    'preset-4': 'img/prop4.jpg',
    'preset-5': 'img/prop5.jpg'
};

// --- ESTADO DA APLICAÇÃO ---
let properties = [];
let selectedProperty = null;
let currentSimTab = 'financing';

// --- INICIALIZADOR DE BANCO DE DADOS EM LOCALSTORAGE ---
function initDatabase() {
    const stored = localStorage.getItem('af_properties');
    if (stored) {
        properties = JSON.parse(stored);
    } else {
        properties = [...DEFAULT_PROPERTIES];
        localStorage.setItem('af_properties', JSON.stringify(properties));
    }
}

// --- FORMATADORES ---
const formatCurrency = (val) => {
    return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(val);
};

// --- RENDERIZAÇÃO DO GRID DE IMÓVEIS ---
function renderProperties(filteredList = properties) {
    const grid = document.getElementById('properties-grid');
    const labelCount = document.getElementById('properties-count-label');
    
    grid.innerHTML = '';
    labelCount.textContent = `${filteredList.length} ${filteredList.length === 1 ? 'imóvel encontrado' : 'imóveis encontrados'}`;
    
    if (filteredList.length === 0) {
        grid.innerHTML = `
            <div class="no-results card" style="grid-column: 1 / -1; text-align: center; padding: 40px; color: var(--text-secondary);">
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" width="48" height="48" style="margin: 0 auto 12px; color: var(--border-color);">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M2.25 13.5h3.86a2.25 2.25 0 012.008 1.24l.885 1.77a2.25 2.25 0 002.007 1.24h1.98a2.25 2.25 0 002.007-1.24l.885-1.77a2.25 2.25 0 012.007-1.24h3.86m-18 0h18" />
                </svg>
                <p style="font-weight: 700; font-size: 1.1rem; margin-bottom: 4px; color: var(--text-primary);">Nenhum imóvel corresponde aos filtros</p>
                <p style="font-size: 0.85rem;">Tente ajustar as faixas de preço ou a localidade da busca.</p>
            </div>
        `;
        return;
    }
    
    filteredList.forEach(prop => {
        const typeClass = `badge-${prop.type.toLowerCase()}`;
        const card = document.createElement('div');
        card.className = 'property-card';
        card.addEventListener('click', () => openDetailsModal(prop));
        
        card.innerHTML = `
            <div class="property-card-image">
                <img src="${prop.image}" alt="${prop.title}">
                <span class="tag-badge ${typeClass}">${prop.type}</span>
            </div>
            <div class="property-card-content">
                <h4 class="property-card-title">${prop.title}</h4>
                <div class="property-card-location">
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2.5" stroke="currentColor" width="14" height="14">
                        <path stroke-linecap="round" stroke-linejoin="round" d="M15 10.5a3 3 0 11-6 0 3 3 0 016 0z" />
                        <path stroke-linecap="round" stroke-linejoin="round" d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1 1 15 0z" />
                    </svg>
                    <span>${prop.neighborhood}, ${prop.city}</span>
                </div>
                <div class="property-card-specs">
                    <span><strong>${prop.size}</strong> m²</span>
                    ${prop.bedrooms > 0 ? `<span><strong>${prop.bedrooms}</strong> Qto${prop.bedrooms > 1 ? 's' : ''}</span>` : ''}
                    ${prop.bathrooms > 0 ? `<span><strong>${prop.bathrooms}</strong> Banho${prop.bathrooms > 1 ? 's' : ''}</span>` : ''}
                    ${prop.parking > 0 ? `<span><strong>${prop.parking}</strong> Vaga${prop.parking > 1 ? 's' : ''}</span>` : ''}
                </div>
                <div class="property-card-footer">
                    <span class="property-card-price">${formatCurrency(prop.price)}</span>
                    <span class="property-card-action">
                        Ver Detalhes
                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="3" stroke="currentColor" width="12" height="12">
                            <path stroke-linecap="round" stroke-linejoin="round" d="M8.25 4.5l7.5 7.5-7.5 7.5" />
                        </svg>
                    </span>
                </div>
            </div>
        `;
        grid.appendChild(card);
    });
}

// --- SISTEMA DE FILTRAGEM ---
function applyFilters() {
    const type = document.getElementById('filter-type').value;
    const cityText = document.getElementById('filter-city').value.toLowerCase().trim();
    const maxPriceVal = document.getElementById('filter-price').value;
    const minBedroomsVal = document.getElementById('filter-bedrooms').value;
    
    let filtered = [...properties];
    
    // Filtro por tipo
    if (type !== 'all') {
        filtered = filtered.filter(p => p.type === type);
    }
    
    // Filtro por Cidade / Bairro
    if (cityText !== '') {
        filtered = filtered.filter(p => 
            p.city.toLowerCase().includes(cityText) || 
            p.neighborhood.toLowerCase().includes(cityText) ||
            p.address.toLowerCase().includes(cityText)
        );
    }
    
    // Filtro por Preço
    if (maxPriceVal !== 'all') {
        const maxPrice = parseFloat(maxPriceVal);
        filtered = filtered.filter(p => p.price <= maxPrice);
    }
    
    // Filtro por Quartos
    if (minBedroomsVal !== 'all') {
        const minBedrooms = parseInt(minBedroomsVal);
        filtered = filtered.filter(p => p.bedrooms >= minBedrooms);
    }
    
    // Ordenação
    const sortBy = document.getElementById('sort-by').value;
    if (sortBy === 'price-asc') {
        filtered.sort((a, b) => a.price - b.price);
    } else if (sortBy === 'price-desc') {
        filtered.sort((a, b) => b.price - a.price);
    } else if (sortBy === 'size-desc') {
        filtered.sort((a, b) => b.size - a.size);
    } else {
        // Mais Recentes (usamos id como proxy de adição por ordem inversa)
        filtered.reverse();
    }
    
    renderProperties(filtered);
}

// --- MODAL DE PUBLICAR IMÓVEL ---
function initPublishModal() {
    const openBtn = document.getElementById('open-publish-modal-btn');
    const closeBtn = document.getElementById('close-publish-modal-btn');
    const cancelBtn = document.getElementById('cancel-publish-btn');
    const modal = document.getElementById('publish-modal');
    const form = document.getElementById('publish-property-form');
    
    const presetSelect = document.getElementById('pub-image-preset');
    const customUrlInput = document.getElementById('pub-image-url');

    openBtn.addEventListener('click', () => {
        modal.classList.remove('hidden');
    });

    const closeModal = () => {
        modal.classList.add('hidden');
        form.reset();
        customUrlInput.classList.add('hidden');
    };

    closeBtn.addEventListener('click', closeModal);
    cancelBtn.addEventListener('click', closeModal);

    presetSelect.addEventListener('change', (e) => {
        if (e.target.value === 'custom') {
            customUrlInput.classList.remove('hidden');
            customUrlInput.required = true;
        } else {
            customUrlInput.classList.add('hidden');
            customUrlInput.required = false;
        }
    });

    form.addEventListener('submit', (e) => {
        e.preventDefault();
        
        // Coleta de dados
        const title = document.getElementById('pub-title').value;
        const type = document.getElementById('pub-type').value;
        const price = parseFloat(document.getElementById('pub-price').value);
        const size = parseInt(document.getElementById('pub-size').value);
        const bedrooms = parseInt(document.getElementById('pub-bedrooms').value);
        const bathrooms = parseInt(document.getElementById('pub-bathrooms').value);
        const parking = parseInt(document.getElementById('pub-parking').value);
        const city = document.getElementById('pub-city').value;
        const neighborhood = document.getElementById('pub-neighborhood').value;
        const address = document.getElementById('pub-address').value;
        const description = document.getElementById('pub-description').value;
        
        // Foto
        let imageUrl = '';
        const preset = presetSelect.value;
        if (preset === 'custom') {
            imageUrl = customUrlInput.value;
        } else {
            imageUrl = PRESET_IMAGES[preset];
        }

        const newProp = {
            id: 'prop-' + Date.now(),
            title,
            type,
            price,
            description,
            size,
            bedrooms,
            bathrooms,
            parking,
            city,
            neighborhood,
            address: address || 'Endereço não informado',
            image: imageUrl
        };

        // Salvar e atualizar
        properties.push(newProp);
        localStorage.setItem('vista_properties', JSON.stringify(properties));
        
        closeModal();
        applyFilters(); // Recarrega o grid
    });
}

// --- MODAL DE DETALHES & SIMULAÇÕES ---
function openDetailsModal(prop) {
    selectedProperty = prop;
    const modal = document.getElementById('details-modal');
    
    // Preenche dados estruturados
    document.getElementById('details-img').src = prop.image;
    document.getElementById('details-type').textContent = prop.type;
    document.getElementById('details-type').className = `property-type-badge badge-${prop.type.toLowerCase()}`;
    document.getElementById('details-title').textContent = prop.title;
    document.getElementById('details-location').innerHTML = `
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor" width="16" height="16">
            <path stroke-linecap="round" stroke-linejoin="round" d="M15 10.5a3 3 0 11-6 0 3 3 0 016 0z" />
            <path stroke-linecap="round" stroke-linejoin="round" d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1 1 15 0z" />
        </svg>
        <span>${prop.address}, ${prop.neighborhood} - ${prop.city}</span>
    `;
    document.getElementById('details-price').textContent = formatCurrency(prop.price);
    
    document.getElementById('details-spec-size').textContent = `${prop.size} m²`;
    document.getElementById('details-spec-bedrooms').textContent = prop.bedrooms > 0 ? prop.bedrooms : '-';
    document.getElementById('details-spec-bathrooms').textContent = prop.bathrooms > 0 ? prop.bathrooms : '-';
    document.getElementById('details-spec-parking').textContent = prop.parking > 0 ? prop.parking : '-';
    
    document.getElementById('details-description-text').textContent = prop.description;

    // Resetar campos de simulação de financiamento baseados no preço do imóvel
    const minDown = Math.round(prop.price * 0.20);
    const sliderDown = document.getElementById('sim-down-payment');
    const inputDown = document.getElementById('sim-down-payment-num');
    
    sliderDown.value = 20; // 20%
    inputDown.value = minDown;
    document.getElementById('sim-down-payment-val').textContent = `${formatCurrency(minDown).replace(',00', '')} (20%)`;
    
    // Configura limites do input numérico de entrada
    inputDown.min = minDown;
    inputDown.max = prop.price;
    
    // Configura valores padrão da proposta à vista
    const propInput = document.getElementById('sim-cash-proposal');
    propInput.value = Math.round(prop.price * 0.92); // sugere 8% de desconto padrão
    document.getElementById('sim-cash-original-price').textContent = `Valor original: ${formatCurrency(prop.price)}`;
    document.getElementById('sim-cash-conditions').value = '';
    
    // Roda os cálculos iniciais
    calculateFinancing();
    calculateCashProposal();
    
    // Mostra o modal
    modal.classList.remove('hidden');
}

function initDetailsModal() {
    const closeBtn = document.getElementById('close-details-modal-btn');
    const modal = document.getElementById('details-modal');
    
    closeBtn.addEventListener('click', () => {
        modal.classList.add('hidden');
        selectedProperty = null;
    });

    // Sincronização da Aba de Simulação
    const simTabBtns = document.querySelectorAll('.sim-tab-btn');
    const simTabPanes = document.querySelectorAll('.sim-tab-pane');

    simTabBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const tabId = btn.getAttribute('data-sim-tab');
            currentSimTab = tabId;

            simTabBtns.forEach(b => b.classList.remove('active'));
            simTabPanes.forEach(p => p.classList.remove('active'));

            btn.classList.add('active');
            document.getElementById(`sim-tab-${tabId}`).classList.add('active');
        });
    });

    // Lógicas de Vinculação dos Controles do Financiamento
    const sliderDown = document.getElementById('sim-down-payment');
    const inputDown = document.getElementById('sim-down-payment-num');
    const valBadge = document.getElementById('sim-down-payment-val');
    
    const yearsInput = document.getElementById('sim-years');
    const interestInput = document.getElementById('sim-interest');
    
    const amortRadios = document.getElementsByName('amortization-system');

    // Mudar pelo Slider de Porcentagem
    sliderDown.addEventListener('input', (e) => {
        if (!selectedProperty) return;
        const pct = parseInt(e.target.value);
        const cashValue = Math.round(selectedProperty.price * (pct / 100));
        inputDown.value = cashValue;
        valBadge.textContent = `${formatCurrency(cashValue).replace(',00', '')} (${pct}%)`;
        calculateFinancing();
    });

    // Mudar digitando o valor da Entrada em R$
    inputDown.addEventListener('change', (e) => {
        if (!selectedProperty) return;
        let cash = parseFloat(e.target.value);
        const minVal = Math.round(selectedProperty.price * 0.20);
        
        if (isNaN(cash) || cash < minVal) cash = minVal;
        if (cash > selectedProperty.price) cash = selectedProperty.price;
        
        const pct = Math.round((cash / selectedProperty.price) * 100);
        
        sliderDown.value = pct;
        inputDown.value = cash;
        valBadge.textContent = `${formatCurrency(cash).replace(',00', '')} (${pct}%)`;
        calculateFinancing();
    });

    yearsInput.addEventListener('change', calculateFinancing);
    interestInput.addEventListener('change', calculateFinancing);
    amortRadios.forEach(r => r.addEventListener('change', calculateFinancing));

    // Lógicas do Pagamento à Vista
    const cashProposalInput = document.getElementById('sim-cash-proposal');
    cashProposalInput.addEventListener('input', calculateCashProposal);

    // Botões de Envio
    document.getElementById('send-whatsapp-btn').addEventListener('click', () => sendProposal('whatsapp'));
    document.getElementById('send-email-btn').addEventListener('click', () => sendProposal('email'));
}

// --- CALCULO MATEMÁTICO: FINANCIAMENTO (SAC / PRICE) ---
function calculateFinancing() {
    if (!selectedProperty) return;
    
    const price = selectedProperty.price;
    const downPayment = parseFloat(document.getElementById('sim-down-payment-num').value);
    const years = parseInt(document.getElementById('sim-years').value);
    const annualInterest = parseFloat(document.getElementById('sim-interest').value) / 100;
    const amortizationSystem = document.querySelector('input[name="amortization-system"]:checked').value;

    const financedValue = price - downPayment;
    document.getElementById('res-financed-value').textContent = formatCurrency(financedValue);
    
    if (financedValue <= 0) {
        document.getElementById('res-first-installment').textContent = 'R$ 0,00';
        document.getElementById('res-last-installment').textContent = 'R$ 0,00';
        document.getElementById('res-total-interest').textContent = 'R$ 0,00';
        document.getElementById('res-total-payable').textContent = formatCurrency(downPayment);
        return;
    }

    const months = years * 12;
    const monthlyInterest = Math.pow(1 + annualInterest, 1/12) - 1;

    let firstInstallment = 0;
    let lastInstallment = 0;
    let totalPaid = 0;
    let totalInterest = 0;

    if (amortizationSystem === 'PRICE') {
        // Tabela Price: Parcelas Fixas
        // PMT = PV * (i * (1+i)^n) / ((1+i)^n - 1)
        const pmt = financedValue * (monthlyInterest * Math.pow(1 + monthlyInterest, months)) / (Math.pow(1 + monthlyInterest, months) - 1);
        firstInstallment = pmt;
        lastInstallment = pmt;
        totalPaid = pmt * months;
        totalInterest = totalPaid - financedValue;

        // Esconde a última parcela porque elas são fixas
        document.getElementById('res-parcel-label').textContent = 'Prestação Mensal (Fixa):';
        document.getElementById('res-last-installment-row').style.display = 'none';
    } else {
        // Tabela SAC: Amortização Constante, Parcelas Decrescentes
        // Amortização (A) = PV / n
        // Juros no mês k = Saldo_Devedor_Anterior * i
        // Parcela k = A + Juros_k
        const A = financedValue / months;
        
        // 1ª Parcela: amortização + juros sobre todo o saldo devedor inicial
        firstInstallment = A + (financedValue * monthlyInterest);
        
        // Última Parcela: amortização + juros sobre a última cota de amortização
        lastInstallment = A + (A * monthlyInterest);
        
        // Juros totais pela fórmula do progresso aritmético
        // Total Juros = PV * i * (n + 1) / 2
        totalInterest = financedValue * monthlyInterest * (months + 1) / 2;
        totalPaid = financedValue + totalInterest;

        document.getElementById('res-parcel-label').textContent = 'Primeira Parcela:';
        document.getElementById('res-last-installment-row').style.display = 'flex';
        document.getElementById('res-last-installment').textContent = formatCurrency(lastInstallment);
    }

    document.getElementById('res-first-installment').textContent = formatCurrency(firstInstallment);
    document.getElementById('res-total-interest').textContent = formatCurrency(totalInterest);
    document.getElementById('res-total-payable').textContent = formatCurrency(totalPaid + downPayment);
}

// --- CALCULO MATEMÁTICO: PROPOSTA À VISTA ---
function calculateCashProposal() {
    if (!selectedProperty) return;
    
    const price = selectedProperty.price;
    const proposal = parseFloat(document.getElementById('sim-cash-proposal').value);
    const badge = document.getElementById('sim-cash-discount-pct');
    const alertBox = document.getElementById('proposal-alert');
    const alertText = document.getElementById('proposal-alert-text');

    if (isNaN(proposal) || proposal <= 0) {
        badge.textContent = '0.0% Desc.';
        alertBox.classList.add('hidden');
        return;
    }

    const discountValue = price - proposal;
    const discountPct = (discountValue / price) * 100;
    
    badge.textContent = `${discountPct.toFixed(1)}% Desc.`;

    alertBox.classList.remove('hidden');
    if (discountPct <= 15) {
        alertBox.className = 'proposal-status-badge alert-success';
        alertText.textContent = 'Proposta dentro de uma excelente margem de negociação!';
    } else {
        alertBox.className = 'proposal-status-badge';
        alertBox.style.background = '#fef3c7';
        alertBox.style.border = '1px solid #d97706';
        alertBox.style.color = '#78350f';
        alertText.textContent = 'A proposta contém um desconto alto (acima de 15%). Aramis avaliará os detalhes junto ao proprietário.';
    }
}

// --- COMPILAÇÃO E ENVIO DE PROPOSTA ---
function sendProposal(channel) {
    if (!selectedProperty) return;

    const price = selectedProperty.price;
    const title = selectedProperty.title;
    const refCode = selectedProperty.id;
    let message = '';

    if (currentSimTab === 'financing') {
        const downPayment = parseFloat(document.getElementById('sim-down-payment-num').value);
        const pct = Math.round((downPayment / price) * 100);
        const years = parseInt(document.getElementById('sim-years').value);
        const interest = document.getElementById('sim-interest').value;
        const system = document.querySelector('input[name="amortization-system"]:checked').value;
        
        const firstInstallment = document.getElementById('res-first-installment').textContent;
        const lastInstallment = document.getElementById('res-last-installment').textContent;
        const totalPayable = document.getElementById('res-total-payable').textContent;

        message = `Olá Aramis! Vi o imóvel "${title}" (Ref: ${refCode}) no seu portal e fiz uma simulação de financiamento:\n\n` +
                  `🏠 *Imóvel:* ${title}\n` +
                  `💰 *Valor Total:* ${formatCurrency(price)}\n\n` +
                  `💵 *Simulação de Financiamento (${system}):*\n` +
                  `- Entrada: ${formatCurrency(downPayment)} (${pct}%)\n` +
                  `- Prazo: ${years} anos (${years * 12} meses)\n` +
                  `- Taxa de Juros: ${interest}% a.a.\n` +
                  `- 1ª Prestação: ${firstInstallment}\n` +
                  (system === 'SAC' ? `- Última Prestação: ${lastInstallment}\n` : '') +
                  `- Custo Estimado Total (com entrada): ${totalPayable}\n\n` +
                  `Gostaria de obter mais informações e verificar a aprovação de crédito para este imóvel.`;
    } else {
        const proposal = parseFloat(document.getElementById('sim-cash-proposal').value);
        const discountPct = document.getElementById('sim-cash-discount-pct').textContent;
        const conditions = document.getElementById('sim-cash-conditions').value.trim();

        if (isNaN(proposal) || proposal <= 0) {
            alert('Por favor, informe um valor de proposta à vista válido.');
            return;
        }

        message = `Olá Aramis! Gostaria de fazer uma proposta de pagamento à vista para o imóvel "${title}" (Ref: ${refCode}):\n\n` +
                  `🏠 *Imóvel:* ${title}\n` +
                  `💰 *Preço de Venda:* ${formatCurrency(price)}\n\n` +
                  `⚡ *Minha Proposta à Vista:* ${formatCurrency(proposal)} (${discountPct})\n` +
                  (conditions ? `📝 *Condições adicionais:* ${conditions}\n\n` : '\n') +
                  `Por favor, me dê um retorno se esta proposta é viável.`;
    }

    if (channel === 'whatsapp') {
        const waUrl = `https://api.whatsapp.com/send?phone=${BROKER_CONTACT.whatsapp}&text=${encodeURIComponent(message)}`;
        window.open(waUrl, '_blank');
    } else {
        const mailSubject = `Proposta de Compra: ${title} (Ref: ${refCode})`;
        const mailUrl = `mailto:${BROKER_CONTACT.email}?subject=${encodeURIComponent(mailSubject)}&body=${encodeURIComponent(message)}`;
        window.open(mailUrl, '_blank');
    }
}

// --- CONEXÃO DOS ELEMENTOS DE FILTRAGEM DO FEED ---
function initFilters() {
    document.getElementById('apply-filters-btn').addEventListener('click', applyFilters);
    document.getElementById('sort-by').addEventListener('change', applyFilters);

    // Permitir busca ao teclar Enter no input de localidade
    document.getElementById('filter-city').addEventListener('keyup', (e) => {
        if (e.key === 'Enter') applyFilters();
    });
}

// --- INICIALIZAÇÃO GERAL ---
document.addEventListener('DOMContentLoaded', () => {
    initDatabase();
    renderProperties();
    initFilters();
    initPublishModal();
    initDetailsModal();
});
