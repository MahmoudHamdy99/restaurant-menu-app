// ============================================================
// Food Shop — op.js  (Full Rewrite with all Report Fixes)
// ============================================================

// ====== Dark Mode ======
(function initDarkMode() {
    const saved = localStorage.getItem('foodShopDark');
    if (saved === 'true') document.body.classList.add('dark');
})();

const darkToggleBtn = document.getElementById('dark-toggle-btn');
const darkIcon = document.getElementById('dark-icon');

function applyDarkIcon() {
    if (!darkIcon) return;
    const label = document.getElementById('dark-label');
    if (document.body.classList.contains('dark')) {
        darkIcon.className = 'fa-solid fa-sun';
        if (label) label.textContent = 'Light';
    } else {
        darkIcon.className = 'fa-solid fa-moon';
        if (label) label.textContent = 'Dark';
    }
}
applyDarkIcon();

if (darkToggleBtn) {
    darkToggleBtn.addEventListener('click', () => {
        document.body.classList.toggle('dark');
        localStorage.setItem('foodShopDark', document.body.classList.contains('dark'));
        applyDarkIcon();
    });
}

// ====== Nav active link ======
let allLis = document.querySelectorAll('ul#main-nav li a');
allLis.forEach(function (ele) {
    ele.onclick = function () {
        allLis.forEach(e => e.classList.remove('activ'));
        this.classList.add('activ');
    };
});

// ====== Hamburger Menu ======
const hamburger = document.getElementById('hamburger-btn');
const navUl = document.getElementById('main-nav');

if (hamburger && navUl) {
    hamburger.addEventListener('click', (e) => {
        e.stopPropagation();
        navUl.classList.toggle('nav-open');
        hamburger.classList.toggle('active');
        hamburger.setAttribute('aria-expanded', navUl.classList.contains('nav-open'));
    });
    document.addEventListener('click', (e) => {
        if (!navUl.contains(e.target) && !hamburger.contains(e.target)) {
            navUl.classList.remove('nav-open');
            hamburger.classList.remove('active');
            hamburger.setAttribute('aria-expanded', 'false');
        }
    });
    // Close nav on link click (mobile)
    navUl.querySelectorAll('a').forEach(a => {
        a.addEventListener('click', () => {
            navUl.classList.remove('nav-open');
            hamburger.classList.remove('active');
            hamburger.setAttribute('aria-expanded', 'false');
        });
    });
}

// ====== Header scroll shadow ======
window.addEventListener('scroll', () => {
    const header = document.querySelector('header');
    if (header) header.classList.toggle('scrolled', window.scrollY > 50);
}, { passive: true });

// ====== Smooth Scroll ======
document.querySelectorAll('a[href^="#"]').forEach(link => {
    link.addEventListener('click', (e) => {
        const target = document.querySelector(link.getAttribute('href'));
        if (target) {
            e.preventDefault();
            target.scrollIntoView({ behavior: 'smooth' });
        }
    });
});

// ====== Cart Panel refs ======
const panel = document.getElementById('panel');
const openBtn = document.getElementById('cart-open-btn');

function openPanel() {
    if (!panel || !openBtn) return;
    panel.classList.add('open');
    panel.setAttribute('aria-hidden', 'false');
    openBtn.setAttribute('aria-expanded', 'true');
}

function closePanel() {
    if (!panel || !openBtn) return;
    panel.classList.remove('open');
    panel.setAttribute('aria-hidden', 'true');
    openBtn.setAttribute('aria-expanded', 'false');
    openBtn.focus();
}

if (panel) panel.addEventListener('click', (e) => e.stopPropagation());
if (openBtn) openBtn.addEventListener('click', (e) => { e.stopPropagation(); openPanel(); });

document.addEventListener('click', (e) => {
    if (panel && panel.classList.contains('open')) {
        if (!panel.contains(e.target) && !openBtn?.contains(e.target)) closePanel();
    }
});

document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && panel && panel.classList.contains('open')) closePanel();
});

// ====== State ======
let menuData = [];
let currentCategory = 'all';
let currentSearch = '';
let cart = loadCartFromStorage();

// ====== DOM ======
const rowMenu = document.querySelector('.rowmenu');

// ====== localStorage ======
function loadCartFromStorage() {
    try {
        const saved = localStorage.getItem('foodShopCart');
        return saved ? JSON.parse(saved) : [];
    } catch { return []; }
}

function saveCartToStorage() {
    localStorage.setItem('foodShopCart', JSON.stringify(cart));
}

// ====== Toast Notification ======
function showToast(message, type = 'success') {
    const old = document.querySelector('.toast');
    if (old) old.remove();
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    const icon = type === 'success' ? 'circle-check' : type === 'error' ? 'circle-xmark' : 'circle-info';
    toast.innerHTML = `<i class="fa-solid fa-${icon}"></i> <span>${message}</span>`;
    document.body.appendChild(toast);
    setTimeout(() => toast.classList.add('toast-show'), 10);
    setTimeout(() => {
        toast.classList.remove('toast-show');
        setTimeout(() => toast.remove(), 400);
    }, 3000);
}

// ====== Cart Badge ======
function updateCartBadge() {
    const badges = document.querySelectorAll('.cart-badge');
    const total = cart.reduce((s, i) => s + i.qty, 0);
    badges.forEach(b => {
        b.textContent = total;
        b.style.display = total > 0 ? 'flex' : 'none';
        b.classList.remove('badge-bounce');
        void b.offsetWidth;
        b.classList.add('badge-bounce');
    });
}

// ====== Inline Menu Data (works with file:// and http://) ======
const INLINE_MENU = [
    { id:1,  name:'Burger',         price:5.99,  category:'food',     description:'A delicious beef burger with lettuce, tomato, and cheese.',                   image:'img/download (3).jpeg' },
    { id:2,  name:'Pizza',          price:8.99,  category:'food',     description:'A classic margherita pizza with fresh basil and mozzarella.',                image:'img/download.jpeg' },
    { id:3,  name:'Salad',          price:4.99,  category:'food',     description:'A healthy mixed green salad with your choice of dressing.',                  image:'img/salad.jpeg' },
    { id:4,  name:'Pasta',          price:7.99,  category:'food',     description:'Penne pasta in a rich tomato sauce with parmesan cheese.',                  image:'img/Creamy Chicken Garlic Parmesan Pasta.jpeg' },
    { id:5,  name:'Sushi',          price:12.99, category:'food',     description:'Fresh sushi rolls with a variety of fillings and toppings.',               image:'img/California Crunch Roll Sushi.jpeg' },
    { id:6,  name:'Ice Cream',      price:3.99,  category:'desserts', description:'Creamy vanilla ice cream with your choice of toppings.',                   image:'img/ice cream.jpeg' },
    { id:7,  name:'Coffee',         price:2.99,  category:'drinks',   description:'Freshly brewed coffee with a rich aroma and flavor.',                      image:'img/Cappuccino.jpeg' },
    { id:8,  name:'Tea',            price:2.49,  category:'drinks',   description:'A soothing cup of tea with a variety of flavors to choose from.',          image:'img/tea.jpeg' },
    { id:9,  name:'Smoothie',       price:4.49,  category:'drinks',   description:'A refreshing fruit smoothie made with fresh ingredients.',                 image:'img/Smoothie .jpeg' },
    { id:10, name:'Fries',          price:2.99,  category:'food',     description:'Crispy golden fries served with ketchup or your favorite dipping sauce.',  image:'img/Fries.jpeg' },
    { id:11, name:'Wrap',           price:6.49,  category:'food',     description:'A tasty wrap filled with grilled chicken, veggies, and a flavorful sauce.',image:'img/Wrap.jpeg' },
    { id:12, name:'Taco',           price:3.99,  category:'food',     description:'A soft taco filled with seasoned beef, lettuce, cheese, and salsa.',      image:'img/Taco.jpeg' },
    { id:13, name:'Donut',          price:1.99,  category:'desserts', description:'A sweet glazed donut, perfect for a quick treat.',                        image:'img/Donut.jpeg' },
    { id:14, name:'Muffin',         price:2.49,  category:'desserts', description:'A freshly baked blueberry muffin, soft and moist.',                       image:'img/Muffin.jpeg' },
    { id:15, name:'Bagel',          price:1.49,  category:'food',     description:'A warm bagel with cream cheese, perfect for breakfast.',                   image:'img/Bagel.jpeg' },
    { id:16, name:'Hot Dog',        price:3.49,  category:'food',     description:'A classic hot dog topped with mustard, ketchup, and relish.',             image:'img/Hot Dog.jpeg' },
    { id:17, name:'Chicken Wings',  price:7.99,  category:'food',     description:'Spicy chicken wings served with celery and blue cheese dressing.',        image:'img/Sweet and Spicy Chicken Wings.jpeg' },
    { id:18, name:'Fish and Chips', price:9.99,  category:'food',     description:'Crispy battered fish served with golden fries and tartar sauce.',         image:'img/American Dishes.jpeg' },
    { id:19, name:'Steak',          price:14.99, category:'food',     description:'A juicy grilled steak cooked to your liking.',                            image:'img/steak.jpeg' },
    { id:20, name:'Lemonade',       price:2.99,  category:'drinks',   description:'A refreshing glass of homemade lemonade.',                                image:'img/Lemonade.jpeg' },
    { id:21, name:'Chocolate Cake', price:4.99,  category:'desserts', description:'A rich and moist chocolate cake topped with creamy frosting.',            image:'img/Chocolate Cake.jpeg' },
    { id:22, name:'Cheesecake',     price:5.49,  category:'desserts', description:'A classic cheesecake with a graham cracker crust and strawberry topping.',image:'img/Oreo Cheesecake.jpeg' }
];

// ====== Load Data (inline — no server needed) ======
function fetchData() {
    menuData = INLINE_MENU;
    applyFilters();
    setupSearch();
    setupCategoryFilter();
    if (cart.length > 0) { renderCart(); updateCartBadge(); }
}

// ====== Filter Logic ======
function getFilteredData() {
    let data = menuData;
    if (currentCategory !== 'all') {
        data = data.filter(i => i.category === currentCategory);
    }
    if (currentSearch.trim()) {
        const q = currentSearch.toLowerCase();
        data = data.filter(i => i.name.toLowerCase().includes(q) || (i.description || '').toLowerCase().includes(q));
    }
    return data;
}

function applyFilters() {
    renderMenu(getFilteredData());
}

// ====== Render Menu ======
function renderMenu(data) {
    if (!rowMenu) return;
    rowMenu.innerHTML = '';
    const limit = parseInt(rowMenu.dataset.limit) || data.length;
    const display = data.slice(0, limit);

    if (display.length === 0) {
        rowMenu.innerHTML = `
            <div class="no-results">
                <i class="fa-solid fa-magnifying-glass"></i>
                <p>No items found</p>
            </div>`;
        return;
    }

    display.forEach((item, idx) => {
        const div = document.createElement('div');
        div.classList.add('content', 'animate-card');
        div.style.animationDelay = `${idx * 0.07}s`;
        const price = typeof item.price === 'number' ? `$${item.price.toFixed(2)}` : item.price;
        div.innerHTML = `
            <div class="img-content">
                <img src="${item.image || ''}" alt="${item.name || ''}" loading="lazy">
            </div>
            <div class="text-content">
                <h4>${item.name || ''}</h4>
                <p>${item.description || ''}</p>
            </div>
            <div class="prais">
                <p>${price}</p>
                <div class="icon-star">
                    <i class="fa-solid fa-star"></i>
                    <i class="fa-solid fa-star"></i>
                    <i class="fa-solid fa-star"></i>
                    <i class="fa-solid fa-star"></i>
                    <i class="fa-solid fa-star"></i>
                </div>
                <button class="add-card" data-id="${item.id}" aria-label="Add ${item.name} to cart">
                    <i class="fa-solid fa-cart-plus"></i> Add to Cart
                </button>
            </div>`;
        rowMenu.appendChild(div);
    });
}

// ====== Search ======
function setupSearch() {
    const searchInput = document.getElementById('menu-search-input') || document.querySelector('.input');
    if (!searchInput) return;
    searchInput.addEventListener('input', (e) => {
        currentSearch = e.target.value;
        applyFilters();
    });
}

// ====== Category Filter ======
function setupCategoryFilter() {
    const catBtns = document.querySelectorAll('.cat-btn');
    if (!catBtns.length) return;
    catBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            catBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            currentCategory = btn.dataset.cat;
            applyFilters();
        });
    });
}

// ====== Panel Structure ======
function ensurePanelStructure() {
    if (!panel || panel.querySelector('.cart-root')) return;
    panel.innerHTML = `
        <div class="cart-root">
            <div class="cart-header">
                <h3 class="cart-title">🛒 My Cart &nbsp;<span class="cart-count">0</span></h3>
                <button class="section-close-btn" aria-label="Close cart">✕</button>
            </div>
            <div class="cart-items"></div>
            <div class="cart-footer"></div>
        </div>`;
    const closeBtn = panel.querySelector('.section-close-btn');
    if (closeBtn) closeBtn.addEventListener('click', (e) => { e.stopPropagation(); closePanel(); });
}

// ====== Render Cart ======
function renderCart() {
    if (!panel) return;
    ensurePanelStructure();

    const itemsEl = panel.querySelector('.cart-items');
    const countEl = panel.querySelector('.cart-count');
    const footerEl = panel.querySelector('.cart-footer');

    countEl.textContent = cart.reduce((s, i) => s + i.qty, 0);
    itemsEl.innerHTML = '';

    if (cart.length === 0) {
        itemsEl.innerHTML = `
            <div class="cart-empty">
                <i class="fa-solid fa-cart-shopping"></i>
                <p>Your cart is empty</p>
            </div>`;
        footerEl.innerHTML = '';
        updateCartBadge();
        return;
    }

    cart.forEach(item => {
        const d = document.createElement('div');
        d.className = 'cart-item';
        d.dataset.id = item.id;
        d.innerHTML = `
            <img src="${item.image || ''}" alt="${item.name || ''}">
            <div class="cart-item-info">
                <span class="cart-name">${item.name}</span>
                <span class="cart-item-price">$${(item.price * item.qty).toFixed(2)}</span>
            </div>
            <div class="qty-control">
                <button class="decrease" aria-label="Decrease quantity">−</button>
                <span class="qty">${item.qty}</span>
                <button class="increase" aria-label="Increase quantity">+</button>
            </div>
            <button class="remove-item" title="Remove item" aria-label="Remove ${item.name}">✕</button>`;
        itemsEl.appendChild(d);
    });

    const total = cart.reduce((s, i) => s + i.price * i.qty, 0);
    footerEl.innerHTML = `
        <div class="cart-total">
            <span>Total</span>
            <strong>$${total.toFixed(2)}</strong>
        </div>
        <div class="cart-actions">
            <button class="clear-all">Clear All</button>
            <button class="checkout-btn">Checkout 🚀</button>
        </div>`;
    updateCartBadge();
}

// ====== Panel event delegation ======
if (panel) {
    panel.addEventListener('click', (e) => {
        if (e.target.closest('.clear-all')) {
            cart = []; saveCartToStorage(); renderCart();
            showToast('Cart cleared', 'info'); return;
        }
        if (e.target.closest('.checkout-btn')) {
            showToast('Checkout coming soon! 🚀', 'info'); return;
        }
        const parent = e.target.closest('.cart-item');
        if (!parent) return;
        const id = parent.dataset.id;
        const product = cart.find(i => String(i.id) === String(id));
        if (!product) return;

        if (e.target.closest('.increase')) {
            product.qty += 1; saveCartToStorage(); renderCart(); return;
        }
        if (e.target.closest('.decrease')) {
            if (product.qty > 1) { product.qty -= 1; }
            else { cart = cart.filter(i => String(i.id) !== String(id)); showToast(`${product.name} removed`, 'info'); }
            saveCartToStorage(); renderCart(); return;
        }
        if (e.target.closest('.remove-item')) {
            cart = cart.filter(i => String(i.id) !== String(id));
            saveCartToStorage(); renderCart();
            showToast(`${product.name} removed`, 'info'); return;
        }
    });
}

// ====== Add to Cart ======
if (rowMenu) {
    rowMenu.addEventListener('click', (e) => {
        const addBtn = e.target.closest('.add-card');
        if (!addBtn) return;
        const product = menuData.find(i => String(i.id) === String(addBtn.dataset.id));
        if (!product) return;
        const exists = cart.find(i => String(i.id) === String(product.id));
        if (exists) {
            exists.qty += 1;
            showToast(`${product.name} quantity updated ✓`);
        } else {
            cart.push({ id: product.id, image: product.image || '', name: product.name || '', price: parsePrice(product.price), qty: 1 });
            showToast(`${product.name} added to cart ✓`);
        }
        saveCartToStorage(); renderCart(); openPanel();
    });
}

// ====== Helpers ======
function parsePrice(value) {
    const n = Number(String(value).replace(/[^\d.]/g, ''));
    return Number.isFinite(n) ? n : 0;
}

// ====== Order Form Validation ======
const orderForm = document.getElementById('order-form');
if (orderForm) {
    const submitBtn = document.getElementById('order-submit-btn');
    if (submitBtn) {
        submitBtn.addEventListener('click', (e) => {
            e.preventDefault();
            const name = document.getElementById('order-name');
            const email = document.getElementById('order-email');
            const phone = document.getElementById('order-phone');
            const qty = document.getElementById('order-qty');

            if (!name?.value.trim()) { showToast('Please enter your name!', 'error'); name.focus(); return; }
            if (!email?.value.trim()) { showToast('Please enter your email!', 'error'); email.focus(); return; }
            if (!/\S+@\S+\.\S+/.test(email.value)) { showToast('Please enter a valid email!', 'error'); email.focus(); return; }
            if (!phone?.value.trim()) { showToast('Please enter your phone number!', 'error'); phone.focus(); return; }

            showToast('✅ Order placed successfully! We will contact you soon.');
            orderForm.querySelectorAll('input').forEach(inp => inp.value = '');
        });
    }
}

// ====== Reviews Slider ======
function setupReviewsSlider() {
    const track = document.querySelector('.reviews-track');
    const dotsContainer = document.getElementById('reviews-dots');
    if (!track || !dotsContainer) return;

    const cards = Array.from(track.querySelectorAll('.content-reviews'));
    if (cards.length === 0) return;

    let current = 0;
    let autoplayTimer;

    // Create dots
    cards.forEach((_, i) => {
        const dot = document.createElement('button');
        dot.className = 'reviews-dot' + (i === 0 ? ' active' : '');
        dot.setAttribute('aria-label', `Go to review ${i + 1}`);
        dot.addEventListener('click', () => goTo(i));
        dotsContainer.appendChild(dot);
    });

    function goTo(index) {
        cards[current].classList.remove('review-active');
        dotsContainer.querySelectorAll('.reviews-dot')[current].classList.remove('active');
        current = (index + cards.length) % cards.length;
        cards[current].classList.add('review-active');
        dotsContainer.querySelectorAll('.reviews-dot')[current].classList.add('active');
    }

    // Initialize
    cards.forEach(c => c.classList.remove('review-active'));
    cards[0].classList.add('review-active');

    function startAutoplay() {
        autoplayTimer = setInterval(() => goTo(current + 1), 4000);
    }
    function stopAutoplay() { clearInterval(autoplayTimer); }

    startAutoplay();
    track.addEventListener('mouseenter', stopAutoplay);
    track.addEventListener('mouseleave', startAutoplay);
}

// ====== Scroll Animations ======
function setupScrollAnimations() {
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('in-view');
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.1 });

    // NOTE: do NOT add .content-reviews here (the slider hides them via display:none)
    // do NOT add .menu .container h1 (it may be in view already on load)
    document.querySelectorAll(
        '.about, .gallery .container h1, .reviews .container h1, .order .container h1, .img-gallery, .row-order, .see-all-wrap'
    ).forEach(el => { el.classList.add('scroll-animate'); observer.observe(el); });
}

// ====== Init ======
fetchData();
setupScrollAnimations();
setupReviewsSlider();
