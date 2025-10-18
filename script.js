// Gerenciamento do Carrinho
class Carrinho {
    constructor() {
        this.itens = this.carregarCarrinho();
        this.atualizarContador();
    }

    carregarCarrinho() {
        const carrinhoSalvo = localStorage.getItem('carrinho');
        return carrinhoSalvo ? JSON.parse(carrinhoSalvo) : [];
    }

    salvarCarrinho() {
        localStorage.setItem('carrinho', JSON.stringify(this.itens));
        this.atualizarContador();
    }

    adicionarItem(produto, preco, imagem) {
        const itemExistente = this.itens.find(item => item.produto === produto);
        
        if (itemExistente) {
            itemExistente.quantidade += 1;
        } else {
            this.itens.push({
                produto,
                preco,
                imagem,
                quantidade: 1
            });
        }
        
        this.salvarCarrinho();
        this.mostrarModalConfirmacao();
    }

    removerItem(produto) {
        this.itens = this.itens.filter(item => item.produto !== produto);
        this.salvarCarrinho();
    }

    atualizarQuantidade(produto, novaQuantidade) {
        if (novaQuantidade <= 0) {
            this.removerItem(produto);
            return;
        }

        const item = this.itens.find(item => item.produto === produto);
        if (item) {
            item.quantidade = novaQuantidade;
            this.salvarCarrinho();
        }
    }

    calcularTotal() {
        return this.itens.reduce((total, item) => total + (item.preco * item.quantidade), 0);
    }

    limparCarrinho() {
        this.itens = [];
        this.salvarCarrinho();
    }

    atualizarContador() {
        const countElement = document.querySelector('.carrinho-count');
        if (countElement) {
            const totalItens = this.itens.reduce((total, item) => total + item.quantidade, 0);
            countElement.textContent = totalItens;
        }
    }

    mostrarModalConfirmacao() {
        const modal = document.getElementById('modal-carrinho');
        if (modal) {
            modal.style.display = 'block';
        }
    }

    fecharModal() {
        const modal = document.getElementById('modal-carrinho');
        if (modal) {
            modal.style.display = 'none';
        }
    }
}

// Inicializar carrinho
const carrinho = new Carrinho();

// Event Listeners
document.addEventListener('DOMContentLoaded', function() {
    // Adicionar ao carrinho
    const botoesAdicionar = document.querySelectorAll('.btn-adicionar-carrinho');
    botoesAdicionar.forEach(botao => {
        botao.addEventListener('click', function() {
            const produto = this.getAttribute('data-produto');
            const preco = parseFloat(this.getAttribute('data-preco'));
            const imagem = this.getAttribute('data-imagem');
            
            carrinho.adicionarItem(produto, preco, imagem);
        });
    });

    // Modal
    const modal = document.getElementById('modal-carrinho');
    if (modal) {
        const closeBtn = modal.querySelector('.modal-close');
        const btnContinuar = modal.querySelector('.btn-continuar');
        
        closeBtn.addEventListener('click', () => carrinho.fecharModal());
        btnContinuar.addEventListener('click', () => carrinho.fecharModal());
        
        window.addEventListener('click', (e) => {
            if (e.target === modal) {
                carrinho.fecharModal();
            }
        });
    }

    // Newsletter Form
    const formNewsletter = document.getElementById('form-newsletter');
    if (formNewsletter) {
        formNewsletter.addEventListener('submit', function(e) {
            e.preventDefault();
            const email = this.querySelector('input[type="email"]').value;
            alert(`Obrigado por assinar nossa newsletter! Enviaremos ofertas para: ${email}`);
            this.reset();
        });
    }

    // Contato Form
    const formContato = document.getElementById('form-contato');
    if (formContato) {
        formContato.addEventListener('submit', function(e) {
            e.preventDefault();
            alert('Mensagem enviada com sucesso! Entraremos em contato em breve.');
            this.reset();
        });
    }
});

// Funções para a página do carrinho
function renderizarCarrinho() {
    const container = document.querySelector('.carrinho-itens');
    const resumo = document.querySelector('.carrinho-resumo');
    const vazio = document.querySelector('.carrinho-vazio');
    
    if (!container) return;

    if (carrinho.itens.length === 0) {
        if (vazio) vazio.style.display = 'block';
        if (container) container.style.display = 'none';
        if (resumo) resumo.style.display = 'none';
        return;
    }

    if (vazio) vazio.style.display = 'none';
    if (container) container.style.display = 'block';
    if (resumo) resumo.style.display = 'block';

    container.innerHTML = '';
    
    carrinho.itens.forEach(item => {
        const itemElement = document.createElement('div');
        itemElement.className = 'carrinho-item';
        itemElement.innerHTML = `
            <img src="${item.imagem}" alt="${item.produto}" class="carrinho-item-imagem">
            <div class="carrinho-item-info">
                <div class="carrinho-item-nome">${item.produto}</div>
                <div class="carrinho-item-preco">R$ ${item.preco.toFixed(2)}</div>
                <div class="carrinho-item-quantidade">
                    <button class="quantidade-btn diminuir" data-produto="${item.produto}">-</button>
                    <span>${item.quantidade}</span>
                    <button class="quantidade-btn aumentar" data-produto="${item.produto}">+</button>
                </div>
            </div>
            <button class="carrinho-item-remover" data-produto="${item.produto}">
                <i class="fas fa-trash"></i>
            </button>
        `;
        container.appendChild(itemElement);
    });

    // Atualizar total
    const totalElement = document.querySelector('.carrinho-total span:last-child');
    if (totalElement) {
        totalElement.textContent = `R$ ${carrinho.calcularTotal().toFixed(2)}`;
    }

    // Adicionar event listeners para os botões
    adicionarEventListenersCarrinho();
}

function adicionarEventListenersCarrinho() {
    // Botões de quantidade
    document.querySelectorAll('.quantidade-btn.aumentar').forEach(btn => {
        btn.addEventListener('click', function() {
            const produto = this.getAttribute('data-produto');
            const item = carrinho.itens.find(item => item.produto === produto);
            if (item) {
                carrinho.atualizarQuantidade(produto, item.quantidade + 1);
                renderizarCarrinho();
            }
        });
    });

    document.querySelectorAll('.quantidade-btn.diminuir').forEach(btn => {
        btn.addEventListener('click', function() {
            const produto = this.getAttribute('data-produto');
            const item = carrinho.itens.find(item => item.produto === produto);
            if (item) {
                carrinho.atualizarQuantidade(produto, item.quantidade - 1);
                renderizarCarrinho();
            }
        });
    });

    // Botões de remover
    document.querySelectorAll('.carrinho-item-remover').forEach(btn => {
        btn.addEventListener('click', function() {
            const produto = this.getAttribute('data-produto');
            carrinho.removerItem(produto);
            renderizarCarrinho();
        });
    });

    // Finalizar compra
    const btnFinalizar = document.querySelector('.btn-finalizar-compra');
    if (btnFinalizar) {
        btnFinalizar.addEventListener('click', function() {
            if (carrinho.itens.length > 0) {
                alert('Compra finalizada com sucesso! Redirecionando para o WhatsApp...');
                const total = carrinho.calcularTotal();
                const mensagem = `Olá, gostaria de finalizar minha compra:\n\n${carrinho.itens.map(item => 
                    `${item.produto} - ${item.quantidade}x - R$ ${(item.preco * item.quantidade).toFixed(2)}`
                ).join('\n')}\n\nTotal: R$ ${total.toFixed(2)}`;
                
                const urlWhatsApp = `https://wa.me/5591983668662?text=${encodeURIComponent(mensagem)}`;
                window.open(urlWhatsApp, '_blank');
                carrinho.limparCarrinho();
                renderizarCarrinho();
            }
        });
    }
}

// Inicializar página do carrinho
if (window.location.pathname.includes('carrinho.html')) {
    document.addEventListener('DOMContentLoaded', function() {
        renderizarCarrinho();
    });
}

// Filtros de Produtos
function inicializarFiltros() {
    const filtroBtns = document.querySelectorAll('.filtro-btn');
    const produtoCards = document.querySelectorAll('.produto-card');

    filtroBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            // Remove active de todos os botões
            filtroBtns.forEach(b => b.classList.remove('active'));
            // Adiciona active ao botão clicado
            this.classList.add('active');

            const categoria = this.getAttribute('data-categoria');

            // Filtra os produtos
            produtoCards.forEach(card => {
                if (categoria === 'todos') {
                    card.style.display = 'block';
                    setTimeout(() => {
                        card.style.opacity = '1';
                        card.style.transform = 'translateY(0)';
                    }, 100);
                } else {
                    const cardCategoria = card.getAttribute('data-categoria');
                    if (cardCategoria === categoria) {
                        card.style.display = 'block';
                        setTimeout(() => {
                            card.style.opacity = '1';
                            card.style.transform = 'translateY(0)';
                        }, 100);
                    } else {
                        card.style.opacity = '0';
                        card.style.transform = 'translateY(20px)';
                        setTimeout(() => {
                            card.style.display = 'none';
                        }, 300);
                    }
                }
            });

            // Rolagem suave para a seção
            if (categoria !== 'todos') {
                const section = document.getElementById(categoria);
                if (section) {
                    section.scrollIntoView({ behavior: 'smooth', block: 'start' });
                }
            }
        });
    });
}

// Navegação por âncoras
function inicializarNavegacaoAncoras() {
    const links = document.querySelectorAll('a[href^="#"]');
    
    links.forEach(link => {
        link.addEventListener('click', function(e) {
            const href = this.getAttribute('href');
            
            if (href !== '#') {
                const target = document.querySelector(href);
                if (target) {
                    e.preventDefault();
                    target.scrollIntoView({ behavior: 'smooth', block: 'start' });
                }
            }
        });
    });
}

// Newsletter específica da página de produtos
function inicializarNewsletterProdutos() {
    const formNewsletter = document.getElementById('form-newsletter-produtos');
    if (formNewsletter) {
        formNewsletter.addEventListener('submit', function(e) {
            e.preventDefault();
            const email = this.querySelector('input[type="email"]').value;
            alert(`Obrigado por assinar nossa newsletter de produtos! Você receberá novidades em: ${email}`);
            this.reset();
        });
    }
}

// Atualizar o DOMContentLoaded para incluir as novas funções
document.addEventListener('DOMContentLoaded', function() {
    // ... (código anterior permanece)

    // Novas inicializações para a página de produtos
    inicializarFiltros();
    inicializarNavegacaoAncoras();
    inicializarNewsletterProdutos();
});

// Função para rolagem suave entre seções
function scrollParaSecao(secaoId) {
    const secao = document.getElementById(secaoId);
    if (secao) {
        secao.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
}