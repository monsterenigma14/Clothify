/* ==============================
   MAIN APP LOGIC (app.js)
============================== */

document.addEventListener('DOMContentLoaded', () => {

    let cart = JSON.parse(localStorage.getItem('clothifyCart')) || [];
    
    const productGrid = document.getElementById('product-grid');
    const modal = document.getElementById('product-modal');
    const modalBody = document.getElementById('modal-body');
    const closeModalBtn = document.getElementById('modal-close-btn');
    const cartCountEl = document.getElementById('cart-count');
    const toastEl = document.getElementById('toast-notification');

    window.filterAndSortProducts = filterAndSortProducts;

    /* ==============================
       CORE FUNCTIONS
    ============================== */

    function filterAndSortProducts() {
        const searchValue = document.getElementById('product-search')?.value.toLowerCase() || '';
        const sortBy = document.getElementById('sort-by')?.value || 'relevance';
        
        let filteredProducts = [...products];

        if (searchValue) {
            filteredProducts = filteredProducts.filter(product => 
                product.name.toLowerCase().includes(searchValue) ||
                product.description.toLowerCase().includes(searchValue)
            );
        }

        filteredProducts.sort((a, b) => {
            switch (sortBy) {
                case 'price-low': return a.price - b.price;
                case 'price-high': return b.price - a.price;
                case 'name-asc': return a.name.localeCompare(b.name);
                case 'relevance': default: return 0;
            }
        });

        renderProducts(filteredProducts);
    }

    function renderProducts(productsArray = products) {
        if (!productGrid) return; 
        productGrid.innerHTML = ''; 

        productsArray.forEach(product => {
            const productCard = document.createElement('div');
            productCard.className = 'product-card scroll-animate';
            // --- USES IMAGE TAG ---
            productCard.innerHTML = `
                <img src="${product.imageUrl}" alt="${product.name}">
                <div class="product-card-content">
                    <h3>${product.name}</h3>
                    <p class="product-price">$${product.price.toFixed(2)}</p>
                    <button class="btn" data-id="${product.id}">VIEW DETAILS</button>
                </div>
            `;
            productGrid.appendChild(productCard);
        });
        setupScrollAnimation();
    }

    /**
     * Opens the product modal with specific product details
     */
    function openProductModal(productId) {
        const product = products.find(p => p.id === productId);
        if (!product) return;

        // --- USES IMAGE TAG ---
        modalBody.innerHTML = `
            <img src="${product.imageUrl}" alt="${product.name}">
            <div class="modal-product-details">
                <h2>${product.name}</h2>
                <p class="product-price">$${product.price.toFixed(2)}</p>
                <p class="product-description">${product.description}</p>
                <div class="quantity-selector">
                    <label for="quantity">QUANTITY:</label>
                    <input type="number" id="modal-quantity" value="1" min="1">
                </div>
                <button class="btn btn-primary" id="modal-add-to-cart" data-id="${product.id}">
                    ADD TO CART - $${product.price.toFixed(2)}
                </button>
            </div>
        `;
        
        modal.style.display = 'flex';
        setTimeout(() => modal.classList.add('active'), 10); 
    }

    function closeProductModal() {
        modal.classList.remove('active');
        setTimeout(() => {
            modal.style.display = 'none';
            modalBody.innerHTML = ''; 
        }, 300);
    }

    function addToCart(productId, quantity) {
        const existingItemIndex = cart.findIndex(item => item.id === productId);

        if (existingItemIndex > -1) {
            cart[existingItemIndex].quantity += quantity;
        } else {
            cart.push({ id: productId, quantity: quantity });
        }

        saveCart();
        updateCartCount();
        showToast('ADDED TO CART!', 'success');
        closeProductModal();
    }

    function saveCart() {
        localStorage.setItem('clothifyCart', JSON.stringify(cart));
    }

    function updateCartCount() {
        const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
        const cartCountEl = document.getElementById('cart-count');
        if (cartCountEl) cartCountEl.textContent = totalItems;
    }

    function showToast(message, type = 'default') {
        const toastEl = document.getElementById('toast-notification');
        if (!toastEl) return;
        toastEl.textContent = message;
        
        toastEl.classList.remove('success', 'error');
        if (type === 'success') toastEl.classList.add('success');
        if (type === 'error') toastEl.classList.add('error');
        
        toastEl.classList.add('show');
        setTimeout(() => {
            toastEl.classList.remove('show');
        }, 3000);
    }
    
    function setupScrollAnimation() {
        const observerOptions = {
            root: null,
            rootMargin: '0px',
            threshold: 0.1
        };

        const elementsToAnimate = document.querySelectorAll('.product-card.scroll-animate:not(.is-visible)');
        
        if (elementsToAnimate.length === 0) return;

        const observer = new IntersectionObserver((entries, observer) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('is-visible');
                    observer.unobserve(entry.target); 
                }
            });
        }, observerOptions);

        elementsToAnimate.forEach(el => {
            observer.observe(el);
        });
    }


    if (productGrid) {
        productGrid.addEventListener('click', (e) => {
            if (e.target.classList.contains('btn') && e.target.dataset.id) {
                openProductModal(e.target.dataset.id);
            }
        });
    }

    if (closeModalBtn) {
        closeModalBtn.addEventListener('click', closeProductModal);
    }

    if (modal) {
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                closeProductModal();
            }
        });
    }

    if (modalBody) {
        modalBody.addEventListener('click', (e) => {
            if (e.target.id === 'modal-add-to-cart') {
                const productId = e.target.dataset.id;
                const quantityInput = document.getElementById('modal-quantity');
                const quantity = parseInt(quantityInput.value, 10);
                
                if (quantity > 0) {
                    addToCart(productId, quantity);
                }
            }
        });
    }

    filterAndSortProducts(); 
    updateCartCount();
});