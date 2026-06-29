// Tabelas de taxas
const taxasMasterVisa = {
    1: 4.49, 2: 5.33, 3: 6.00, 4: 6.62, 5: 7.26, 6: 7.89,
    7: 8.71, 8: 9.33, 9: 9.94, 10: 10.55, 11: 11.15, 12: 11.75,
    13: 13.14, 14: 13.75, 15: 14.50, 16: 15.00, 17: 15.50, 18: 16.00
};

const taxasOutros = {
    1: 5.20, 2: 6.37, 3: 7.00, 4: 7.80, 5: 8.50, 6: 9.50,
    7: 10.00, 8: 10.80, 9: 11.50, 10: 12.20, 11: 12.78, 12: 13.00,
    13: 14.00, 14: 14.56, 15: 15.50, 16: 16.00, 17: 16.50, 18: 17.00
};

// Elementos DOM
const loanAmountInput = document.getElementById('loanAmount');
const installmentsSelect = document.getElementById('installments');
const generatePrintBtn = document.getElementById('generatePrint');
const tableBody = document.getElementById('tableBody');
const printModal = document.getElementById('printModal');
const printContent = document.getElementById('printContent');
const downloadPrintBtn = document.getElementById('downloadPrint');
const closePrintBtn = document.getElementById('closePrint');
const closeModal = document.querySelector('.close');

// Variáveis globais
let currentSimulation = null;

// Inicialização
document.addEventListener('DOMContentLoaded', function () {
    updateTable();
    setupEventListeners();
});

// Event Listeners
function setupEventListeners() {
    loanAmountInput.addEventListener('input', updateTable);
    installmentsSelect.addEventListener('change', updateTable);
    const cardBrandSelect = document.getElementById('cardBrand');
    if (cardBrandSelect) {
        cardBrandSelect.addEventListener('change', updateTable);
    }

    generatePrintBtn.addEventListener('click', generatePrint);
    downloadPrintBtn.addEventListener('click', downloadPrint);
    closePrintBtn.addEventListener('click', closePrintModal);
    closeModal.addEventListener('click', closePrintModal);

    // Fechar modal clicando fora
    window.addEventListener('click', function (event) {
        if (event.target === printModal) {
            closePrintModal();
        }
    });
}



// Calcular valores
function calculateValues(loanAmount, parcelas, taxa) {
    // Valor a Receber = Valor do empréstimo - taxa
    const valorReceber = loanAmount - (loanAmount * taxa / 100);

    // Parcela a Receber = Valor do empréstimo / parcelas
    const parcelaReceber = loanAmount / parcelas;

    // Valor a Cobrar = Valor que o cliente precisa pagar para receber o valor desejado
    const valorCobrar = loanAmount / (1 - taxa / 100);

    // Parcela a Cobrar = Valor a Cobrar / parcelas
    const parcelaCobrar = valorCobrar / parcelas;

    return {
        valorReceber: valorReceber,
        parcelaReceber: parcelaReceber,
        valorCobrar: valorCobrar,
        parcelaCobrar: parcelaCobrar
    };
}

// Formatar valor em Real
function formatCurrency(value) {
    return new Intl.NumberFormat('pt-BR', {
        style: 'currency',
        currency: 'BRL'
    }).format(value);
}

// Formatar porcentagem
function formatPercentage(value) {
    return value.toFixed(2) + '%';
}

// Atualizar tabela
function updateTable() {
    const cleanValue = loanAmountInput.value.replace(',', '.');
    const loanAmount = parseFloat(cleanValue) || 0;
    const selectedInstallments = installmentsSelect.value;

    // Detectar taxa baseada na bandeira
    const cardBrand = document.getElementById('cardBrand') ? document.getElementById('cardBrand').value : 'master_visa';
    const taxas = cardBrand === 'master_visa' ? taxasMasterVisa : taxasOutros;

    tableBody.innerHTML = '';

    for (let parcelas = 1; parcelas <= 18; parcelas++) {
        const taxa = taxas[parcelas];
        const row = document.createElement('tr');

        // Destacar linha selecionada
        if (selectedInstallments && parseInt(selectedInstallments) === parcelas) {
            row.classList.add('selected-row');
            row.style.background = 'rgba(16, 185, 129, 0.25)';
            row.style.border = '1px solid rgba(16, 185, 129, 0.5)';
        }

        if (loanAmount > 0) {
            const valores = calculateValues(loanAmount, parcelas, taxa);

            row.innerHTML = `
                <td><strong>${parcelas}x</strong></td>
                <td class="highlight-rate">${formatPercentage(taxa)}</td>
                <td class="highlight-value">${formatCurrency(valores.valorCobrar)}</td>
                <td>${formatCurrency(valores.parcelaCobrar)}</td>
            `;
        } else {
            row.innerHTML = `
                <td><strong>${parcelas}x</strong></td>
                <td class="highlight-rate">${formatPercentage(taxa)}</td>
                <td>-</td>
                <td>-</td>
            `;
        }

        tableBody.appendChild(row);
    }
}

// Gerar print
function generatePrint() {
    const cleanValue = loanAmountInput.value.replace(',', '.');
    const loanAmount = parseFloat(cleanValue);
    const installments = installmentsSelect.value;

    if (!loanAmount || !installments) {
        alert('Por favor, preencha o valor do empréstimo e selecione o número de parcelas.');
        return;
    }

    // Detectar taxa baseada na bandeira
    const cardBrand = document.getElementById('cardBrand').value;
    const taxas = cardBrand === 'master_visa' ? taxasMasterVisa : taxasOutros;

    const taxa = taxas[parseInt(installments)];
    const valores = calculateValues(loanAmount, parseInt(installments), taxa);

    const cardBrandText = cardBrand === 'master_visa' ? 'Master/Visa' : 'Demais';

    currentSimulation = {
        loanAmount,
        installments: parseInt(installments),
        taxa,
        valores,
        cardBrandText
    };

    generatePrintContent();
    printModal.style.display = 'block';
}

// Gerar conteúdo do print
function generatePrintContent() {
    const sim = currentSimulation;

    printContent.innerHTML = `
        <div class="print-header">
            <div class="print-title">Tabela</div>
            <div class="print-subtitle" style="margin-top: 5px; font-size: 0.9rem;">Cartão: ${sim.cardBrandText}</div>
        </div>
        
        <div class="print-section-title">
            <h2>Simulador</h2>
        </div>
        
        <div class="print-section print-highlight">
            <h3>Se você quer receber ${formatCurrency(sim.loanAmount)}</h3>
            <div class="print-info">
                <div class="print-item">
                    <span class="print-label">Você passa:</span>
                    <span class="print-value">${formatCurrency(sim.valores.valorCobrar)}</span>
                </div>
                <div class="print-item">
                    <span class="print-label">Parcela a Pagar:</span>
                    <span class="print-value">${sim.installments}x ${formatCurrency(sim.valores.parcelaCobrar)}</span>
                </div>
            </div>
        </div>
    `;
}

// Download do print
function downloadPrint() {
    const printElement = printContent;

    html2canvas(printElement, {
        backgroundColor: '#ffffff',
        scale: 2,
        useCORS: true,
        allowTaint: true,
        width: printElement.scrollWidth,
        height: printElement.scrollHeight
    }).then(canvas => {
        // Converter para JPG
        const link = document.createElement('a');
        link.download = `simulacao-emprestimo-${Date.now()}.jpg`;
        link.href = canvas.toDataURL('image/jpeg', 0.9);
        link.click();
    }).catch(error => {
        console.error('Erro ao gerar imagem:', error);
        alert('Erro ao gerar a imagem. Tente novamente.');
    });
}

// Fechar modal
function closePrintModal() {
    printModal.style.display = 'none';
}

// Adicionar animações e efeitos
document.addEventListener('DOMContentLoaded', function () {
    // Animação de entrada dos cards
    const cards = document.querySelectorAll('.simulator-card, .table-card');
    cards.forEach((card, index) => {
        card.style.opacity = '0';
        card.style.transform = 'translateY(20px)';
        setTimeout(() => {
            card.style.transition = 'all 0.6s ease';
            card.style.opacity = '1';
            card.style.transform = 'translateY(0)';
        }, index * 200);
    });

    // Efeito de digitação no título
    const title = document.querySelector('.header h1');
    if (title) {
        const text = title.textContent;
        title.textContent = '';
        let i = 0;
        const typeWriter = () => {
            if (i < text.length) {
                title.textContent += text.charAt(i);
                i++;
                setTimeout(typeWriter, 100);
            }
        };
        setTimeout(typeWriter, 500);
    }
});

// Validação de entrada
loanAmountInput.addEventListener('input', function () {
    const start = this.selectionStart;
    const value = this.value;
    let cleanValue = value.replace(/[^\d.,]/g, '');
    
    // Permitir apenas um ponto ou uma vírgula
    const match = cleanValue.match(/[.,]/g);
    if (match && match.length > 1) {
        const firstSeparatorIndex = cleanValue.search(/[.,]/);
        const prefix = cleanValue.substring(0, firstSeparatorIndex + 1);
        const suffix = cleanValue.substring(firstSeparatorIndex + 1).replace(/[.,]/g, '');
        cleanValue = prefix + suffix;
    }
    
    if (value !== cleanValue) {
        this.value = cleanValue;
        // Restaurar cursor ajustando a posição se um caractere foi removido
        const newPosition = Math.max(0, start - (value.length - cleanValue.length));
        this.setSelectionRange(newPosition, newPosition);
    }
});

// Adicionar tooltips informativos
function addTooltips() {
    const tooltips = {
        'loanAmount': 'Digite o valor que você deseja emprestar ou receber',
        'loanType': 'Selecione a faixa de valor para aplicar as taxas corretas',
        'installments': 'Escolha em quantas parcelas deseja dividir o pagamento'
    };

    Object.keys(tooltips).forEach(id => {
        const element = document.getElementById(id);
        if (element) {
            element.title = tooltips[id];
        }
    });
}

// Inicializar tooltips
document.addEventListener('DOMContentLoaded', addTooltips);

