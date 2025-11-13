// Mobile Navigation Toggle
const hamburger = document.querySelector('.hamburger');
const navLinks = document.querySelector('.nav-links');

if (hamburger) {
    hamburger.addEventListener('click', () => {
        navLinks.classList.toggle('active');
        hamburger.classList.toggle('active');
    });

    // Close menu when clicking on a link
    document.querySelectorAll('.nav-links a').forEach(link => {
        link.addEventListener('click', () => {
            navLinks.classList.remove('active');
            hamburger.classList.remove('active');
        });
    });
}

// Smooth Scrolling
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            const offsetTop = target.offsetTop - 80;
            window.scrollTo({
                top: offsetTop,
                behavior: 'smooth'
            });
        }
    });
});

// Hero Slideshow
let currentHeroSlide = 0;
let heroSlides = [];
let heroSlideInterval;

// Load hero slides from admin
function loadHeroSlides() {
    const savedSlides = JSON.parse(localStorage.getItem('naveenHeroSlides')) || [];
    
    // If no slides saved, use default
    if (savedSlides.length === 0) {
        heroSlides = [{
            title: 'Welcome to Naveen Textiles',
            subtitle: 'Your Destination for Quality Fabrics & Fashion',
            description: 'Discover our exquisite collection of shirts, pants, sarees, and dress materials',
            buttonText: 'Explore Our Collection',
            buttonLink: '#products',
            image: null
        }];
    } else {
        heroSlides = savedSlides;
    }
    
    renderHeroSlides();
    startHeroSlideshow();
}

function renderHeroSlides() {
    const container = document.getElementById('hero-slides-container');
    const dotsContainer = document.getElementById('hero-dots');
    
    if (!container || !dotsContainer) return;
    
    // Clear existing
    container.innerHTML = '';
    dotsContainer.innerHTML = '';
    
    // Create slides
    heroSlides.forEach((slide, index) => {
        // Create slide
        const slideDiv = document.createElement('div');
        slideDiv.className = `hero-slide-item ${index === 0 ? 'active' : ''}`;
        
        // Add background image if exists
        if (slide.image) {
            slideDiv.classList.add('has-image');
            slideDiv.style.backgroundImage = `url(${slide.image})`;
        }
        
        slideDiv.innerHTML = `
            <div class="hero-slide-overlay"></div>
            <div class="hero-slide-content">
                <h1 class="hero-title">${slide.title}</h1>
                <p class="hero-subtitle">${slide.subtitle}</p>
                ${slide.description ? `<p class="hero-description">${slide.description}</p>` : ''}
                ${slide.buttonText ? `<a href="${slide.buttonLink || '#products'}" class="cta-button">${slide.buttonText}</a>` : ''}
            </div>
        `;
        
        container.appendChild(slideDiv);
        
        // Create dot
        const dot = document.createElement('div');
        dot.className = `hero-dot ${index === 0 ? 'active' : ''}`;
        dot.onclick = () => goToHeroSlide(index);
        dotsContainer.appendChild(dot);
    });
}

function showHeroSlide(n) {
    const slides = document.querySelectorAll('.hero-slide-item');
    const dots = document.querySelectorAll('.hero-dot');
    
    if (slides.length === 0) return;
    
    // Loop continuously - if at end, go to start; if before start, go to end
    if (n >= slides.length) {
        currentHeroSlide = 0;
    } else if (n < 0) {
        currentHeroSlide = slides.length - 1;
    } else {
        currentHeroSlide = n;
    }
    
    // Remove active class from all slides and dots
    slides.forEach(slide => slide.classList.remove('active'));
    dots.forEach(dot => dot.classList.remove('active'));
    
    // Add active class to current slide and dot
    slides[currentHeroSlide].classList.add('active');
    if (dots[currentHeroSlide]) {
        dots[currentHeroSlide].classList.add('active');
    }
}

function changeHeroSlide(direction) {
    showHeroSlide(currentHeroSlide + direction);
}

function goToHeroSlide(n) {
    showHeroSlide(n);
}

function startHeroSlideshow() {
    // Clear existing interval
    if (heroSlideInterval) {
        clearInterval(heroSlideInterval);
    }
    
    // Auto-advance slides every 5 seconds (continuous loop)
    if (heroSlides.length > 1) {
        heroSlideInterval = setInterval(() => {
            changeHeroSlide(1); // Move to next slide
        }, 5000); // 5 seconds interval
    }
}

// Stop slideshow
function stopHeroSlideshow() {
    if (heroSlideInterval) {
        clearInterval(heroSlideInterval);
        heroSlideInterval = null;
    }
}

// Pause slideshow on hover
document.addEventListener('DOMContentLoaded', () => {
    const heroSection = document.querySelector('.hero-slideshow');
    if (heroSection) {
        heroSection.addEventListener('mouseenter', () => {
            if (heroSlideInterval) {
                clearInterval(heroSlideInterval);
            }
        });
        
        heroSection.addEventListener('mouseleave', () => {
            startHeroSlideshow();
        });
    }
});

// Navbar scroll effect
let lastScroll = 0;
const navbar = document.querySelector('.navbar');

window.addEventListener('scroll', () => {
    const currentScroll = window.pageYOffset;

    if (currentScroll <= 0) {
        navbar.style.boxShadow = '0 4px 20px rgba(0, 0, 0, 0.1)';
    } else {
        navbar.style.boxShadow = '0 4px 30px rgba(0, 0, 0, 0.2)';
    }

    lastScroll = currentScroll;
});

// Intersection Observer for animations
const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -100px 0px'
};

const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.style.opacity = '1';
            entry.target.style.transform = 'translateY(0)';
        }
    });
}, observerOptions);

// Observe product cards
document.querySelectorAll('.product-card').forEach((card, index) => {
    card.style.opacity = '0';
    card.style.transform = 'translateY(30px)';
    card.style.transition = `all 0.6s ease ${index * 0.1}s`;
    observer.observe(card);
});

// Observe info cards
document.querySelectorAll('.info-card').forEach((card, index) => {
    card.style.opacity = '0';
    card.style.transform = 'translateY(30px)';
    card.style.transition = `all 0.6s ease ${index * 0.1}s`;
    observer.observe(card);
});

// Add loading animation
window.addEventListener('load', () => {
    document.body.style.opacity = '0';
    setTimeout(() => {
        document.body.style.transition = 'opacity 0.5s ease';
        document.body.style.opacity = '1';
    }, 100);
});

// Phone number click tracking (optional)
const phoneLink = document.querySelector('a[href^="tel:"]');
if (phoneLink) {
    phoneLink.addEventListener('click', () => {
        console.log('Phone number clicked');
    });
}

// Email click tracking (optional)
const emailLink = document.querySelector('a[href^="mailto:"]');
if (emailLink) {
    emailLink.addEventListener('click', () => {
        console.log('Email link clicked');
    });
}

// Add parallax effect to hero section
window.addEventListener('scroll', () => {
    const scrolled = window.pageYOffset;
    const hero = document.querySelector('.hero');
    if (hero) {
        hero.style.transform = `translateY(${scrolled * 0.5}px)`;
    }
});

// Console message
console.log('%c🎨 Naveen Textiles Website', 'color: #FF6B6B; font-size: 20px; font-weight: bold;');
console.log('%cManagement System: login.html', 'color: #4ECDC4; font-size: 14px;');


// E-commerce Functionality
let cart = JSON.parse(localStorage.getItem('naveenCart')) || [];
let currentFilters = {
    category: 'all',
    price: 'all',
    color: 'all',
    size: 'all',
    sort: 'default'
};
let searchQuery = '';

// Load products from admin dashboard
function loadShopProducts() {
    const products = JSON.parse(localStorage.getItem('naveenProducts')) || [];
    const container = document.getElementById('shop-products');
    
    if (!container) return;
    
    // Populate filter options
    populateFilterOptions(products);
    
    // Apply all filters
    let filteredProducts = products.filter(p => p.stock > 0); // Only in stock
    
    // Search filter
    if (searchQuery) {
        const query = searchQuery.toLowerCase();
        filteredProducts = filteredProducts.filter(p => {
            return (
                p.name.toLowerCase().includes(query) ||
                p.category.toLowerCase().includes(query) ||
                (p.description && p.description.toLowerCase().includes(query)) ||
                (p.brand && p.brand.toLowerCase().includes(query)) ||
                (p.colors && p.colors.some(c => c.toLowerCase().includes(query))) ||
                (p.sizes && p.sizes.some(s => s.toLowerCase().includes(query))) ||
                (p.tags && p.tags.some(t => t.toLowerCase().includes(query)))
            );
        });
    }
    
    // Category filter
    if (currentFilters.category !== 'all') {
        filteredProducts = filteredProducts.filter(p => p.category === currentFilters.category);
    }
    
    // Price filter
    if (currentFilters.price !== 'all') {
        filteredProducts = filteredProducts.filter(p => {
            const price = p.salePrice || p.price;
            if (currentFilters.price === '0-500') return price < 500;
            if (currentFilters.price === '500-1000') return price >= 500 && price < 1000;
            if (currentFilters.price === '1000-2000') return price >= 1000 && price < 2000;
            if (currentFilters.price === '2000-5000') return price >= 2000 && price < 5000;
            if (currentFilters.price === '5000+') return price >= 5000;
            return true;
        });
    }
    
    // Color filter
    if (currentFilters.color !== 'all') {
        filteredProducts = filteredProducts.filter(p => {
            if (!p.colors || p.colors.length === 0) return false;
            return p.colors.some(color => color.toLowerCase() === currentFilters.color.toLowerCase());
        });
    }
    
    // Size filter
    if (currentFilters.size !== 'all') {
        filteredProducts = filteredProducts.filter(p => {
            if (!p.sizes || p.sizes.length === 0) return false;
            return p.sizes.some(size => size.toLowerCase() === currentFilters.size.toLowerCase());
        });
    }
    
    // Sort products
    if (currentFilters.sort === 'price-low') {
        filteredProducts.sort((a, b) => (a.salePrice || a.price) - (b.salePrice || b.price));
    } else if (currentFilters.sort === 'price-high') {
        filteredProducts.sort((a, b) => (b.salePrice || b.price) - (a.salePrice || a.price));
    } else if (currentFilters.sort === 'name') {
        filteredProducts.sort((a, b) => a.name.localeCompare(b.name));
    } else if (currentFilters.sort === 'newest') {
        filteredProducts.sort((a, b) => new Date(b.dateAdded) - new Date(a.dateAdded));
    }
    
    // Update search results count
    updateSearchResultsCount(filteredProducts.length, products.filter(p => p.stock > 0).length);
    
    if (filteredProducts.length === 0) {
        container.innerHTML = `
            <div style="grid-column: 1/-1; text-align: center; padding: 3rem; color: var(--gray);">
                <div style="font-size: 4rem; margin-bottom: 1rem;">🔍</div>
                <h3>No products found</h3>
                <p>${searchQuery ? 'Try different search terms or clear filters' : 'Check back soon for new arrivals!'}</p>
                ${searchQuery || currentFilters.category !== 'all' || currentFilters.price !== 'all' || currentFilters.color !== 'all' || currentFilters.size !== 'all' ? 
                    '<button class="btn" onclick="clearAllFiltersAndSearch()" style="margin-top: 1rem; padding: 0.8rem 2rem; background: var(--secondary-color); color: white; border: none; border-radius: 5px; cursor: pointer;">Clear All Filters & Search</button>' : ''}
            </div>
        `;
        return;
    }
    
    container.innerHTML = filteredProducts.map(product => {
        const stockClass = product.stock < 10 ? 'low' : '';
        const stockText = product.stock < 10 ? `Only ${product.stock} left!` : 'In Stock';
        const categoryIcon = getCategoryIconForShop(product.category);
        
        // Get main image (first image from array or fallback to single image)
        const mainImage = (product.images && product.images.length > 0) ? product.images[0] : product.image;
        
        // Price display with sale price
        let priceHTML = '';
        if (product.salePrice && product.salePrice < product.price) {
            const discount = Math.round((1 - product.salePrice / product.price) * 100);
            priceHTML = `
                <div class="price-display">
                    <span class="original-price">₹${product.price.toFixed(2)}</span>
                    <span class="sale-price">₹${product.salePrice.toFixed(2)}</span>
                    <span class="discount-badge">${discount}% OFF</span>
                </div>
            `;
        } else {
            priceHTML = `<div class="shop-product-price">₹${product.price.toFixed(2)}</div>`;
        }
        
        // Product tags
        let tagsHTML = '';
        if (product.tags && product.tags.length > 0) {
            tagsHTML = `
                <div class="product-tags">
                    ${product.tags.map(tag => `<span class="product-tag ${tag.toLowerCase()}">${tag}</span>`).join('')}
                </div>
            `;
        }
        
        // Rating display
        let ratingHTML = '';
        if (product.rating > 0) {
            ratingHTML = `
                <div class="product-rating">
                    ${'⭐'.repeat(Math.round(product.rating))}
                    <span>(${product.reviews ? product.reviews.length : 0})</span>
                </div>
            `;
        }
        
        return `
            <div class="shop-product-card" onclick="handleProductClick(event, ${product.id})">
                <div class="shop-product-image">
                    ${mainImage ? `<img src="${mainImage}" alt="${product.name}">` : categoryIcon}
                    ${product.stock < 10 ? '<div class="product-badge">Limited Stock</div>' : ''}
                    ${product.images && product.images.length > 1 ? `<div class="image-count-badge">${product.images.length} photos</div>` : ''}
                </div>
                <div class="shop-product-info">
                    ${tagsHTML}
                    <span class="shop-product-category">${product.category}</span>
                    <h3 class="shop-product-name">${product.name}</h3>
                    ${ratingHTML}
                    ${product.description ? `<p class="shop-product-description">${product.description.substring(0, 100)}...</p>` : ''}
                    ${priceHTML}
                    <div class="shop-product-stock ${stockClass}">${stockText}</div>
                    <button class="add-to-cart-btn" onclick="event.stopPropagation(); addToCart(${product.id})">
                        Add to Cart 🛒
                    </button>
                </div>
            </div>
        `;
    }).join('');
}

function getCategoryIconForShop(category) {
    const icons = {
        'Shirts': '👔',
        'Pants': '👖',
        'Sarees': '🥻',
        'Dress Materials': '👗'
    };
    return `<span style="font-size: 5rem;">${icons[category] || '📦'}</span>`;
}

// Populate filter options dynamically
function populateFilterOptions(products) {
    // Get unique colors
    const colors = new Set();
    products.forEach(p => {
        if (p.colors && Array.isArray(p.colors)) {
            p.colors.forEach(color => colors.add(color));
        }
    });
    
    const colorFilter = document.getElementById('color-filter');
    if (colorFilter) {
        const currentValue = colorFilter.value;
        colorFilter.innerHTML = '<option value="all">All Colors</option>';
        Array.from(colors).sort().forEach(color => {
            const option = document.createElement('option');
            option.value = color;
            option.textContent = color;
            if (color === currentValue) option.selected = true;
            colorFilter.appendChild(option);
        });
    }
    
    // Get unique sizes
    const sizes = new Set();
    products.forEach(p => {
        if (p.sizes && Array.isArray(p.sizes)) {
            p.sizes.forEach(size => sizes.add(size));
        }
    });
    
    const sizeFilter = document.getElementById('size-filter');
    if (sizeFilter) {
        const currentValue = sizeFilter.value;
        sizeFilter.innerHTML = '<option value="all">All Sizes</option>';
        Array.from(sizes).sort().forEach(size => {
            const option = document.createElement('option');
            option.value = size;
            option.textContent = size;
            if (size === currentValue) option.selected = true;
            sizeFilter.appendChild(option);
        });
    }
}

// Product category filters
document.querySelectorAll('.filter-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        currentFilters.category = btn.dataset.category;
        loadShopProducts();
    });
});

// Price filter
document.getElementById('price-filter')?.addEventListener('change', function() {
    currentFilters.price = this.value;
    loadShopProducts();
});

// Color filter
document.getElementById('color-filter')?.addEventListener('change', function() {
    currentFilters.color = this.value;
    loadShopProducts();
});

// Size filter
document.getElementById('size-filter')?.addEventListener('change', function() {
    currentFilters.size = this.value;
    loadShopProducts();
});

// Sort filter
document.getElementById('sort-filter')?.addEventListener('change', function() {
    currentFilters.sort = this.value;
    loadShopProducts();
});

// Search products
function searchProducts() {
    const searchInput = document.getElementById('product-search');
    searchQuery = searchInput.value.trim();
    
    // Show/hide clear button
    const clearBtn = document.querySelector('.clear-search-btn');
    if (searchQuery) {
        clearBtn.style.display = 'flex';
    } else {
        clearBtn.style.display = 'none';
    }
    
    loadShopProducts();
}

// Clear search
function clearSearch() {
    searchQuery = '';
    document.getElementById('product-search').value = '';
    document.querySelector('.clear-search-btn').style.display = 'none';
    loadShopProducts();
}

// Update search results count
function updateSearchResultsCount(filtered, total) {
    const countElement = document.getElementById('search-results-count');
    if (!countElement) return;
    
    if (searchQuery || currentFilters.category !== 'all' || currentFilters.price !== 'all' || 
        currentFilters.color !== 'all' || currentFilters.size !== 'all') {
        countElement.textContent = `Showing ${filtered} of ${total} products`;
        countElement.classList.add('has-results');
    } else {
        countElement.textContent = `${total} products available`;
        countElement.classList.remove('has-results');
    }
}

// Real-time search as user types
document.getElementById('product-search')?.addEventListener('input', function(e) {
    // Debounce search
    clearTimeout(this.searchTimeout);
    this.searchTimeout = setTimeout(() => {
        searchProducts();
    }, 300); // Wait 300ms after user stops typing
});

// Search on Enter key
document.getElementById('product-search')?.addEventListener('keypress', function(e) {
    if (e.key === 'Enter') {
        searchProducts();
    }
});

// Clear all filters
function clearAllFilters() {
    currentFilters = {
        category: 'all',
        price: 'all',
        color: 'all',
        size: 'all',
        sort: 'default'
    };
    
    // Reset UI
    document.querySelectorAll('.filter-btn').forEach(btn => {
        btn.classList.remove('active');
        if (btn.dataset.category === 'all') {
            btn.classList.add('active');
        }
    });
    
    document.getElementById('price-filter').value = 'all';
    document.getElementById('color-filter').value = 'all';
    document.getElementById('size-filter').value = 'all';
    document.getElementById('sort-filter').value = 'default';
    
    loadShopProducts();
}

// Clear all filters and search
function clearAllFiltersAndSearch() {
    clearSearch();
    clearAllFilters();
}

// Add to cart
function addToCart(productId) {
    const products = JSON.parse(localStorage.getItem('naveenProducts')) || [];
    const product = products.find(p => p.id === productId);
    
    if (!product || product.stock === 0) {
        alert('Sorry, this product is out of stock!');
        return;
    }
    
    const existingItem = cart.find(item => item.id === productId);
    
    if (existingItem) {
        if (existingItem.quantity < product.stock) {
            existingItem.quantity++;
        } else {
            alert('Cannot add more items. Stock limit reached!');
            return;
        }
    } else {
        cart.push({
            id: product.id,
            name: product.name,
            price: product.price,
            image: product.image,
            category: product.category,
            quantity: 1,
            maxStock: product.stock
        });
    }
    
    localStorage.setItem('naveenCart', JSON.stringify(cart));
    updateCartCount();
    
    // Show feedback
    const btn = event.target;
    const originalText = btn.textContent;
    btn.textContent = 'Added! ✓';
    btn.style.background = '#00B894';
    setTimeout(() => {
        btn.textContent = originalText;
        btn.style.background = '';
    }, 1000);
}

// Update cart count
function updateCartCount() {
    const count = cart.reduce((sum, item) => sum + item.quantity, 0);
    const countElement = document.getElementById('cart-count');
    if (countElement) {
        countElement.textContent = count;
    }
}

// Toggle cart modal
function toggleCart() {
    const modal = document.getElementById('cart-modal');
    modal.classList.toggle('active');
    if (modal.classList.contains('active')) {
        loadCartItems();
    }
}

// Load cart items
function loadCartItems() {
    const container = document.getElementById('cart-items');
    
    if (cart.length === 0) {
        container.innerHTML = `
            <div class="empty-cart">
                <div class="empty-cart-icon">🛒</div>
                <h3>Your cart is empty</h3>
                <p>Add some products to get started!</p>
            </div>
        `;
        document.getElementById('cart-total').textContent = '₹0.00';
        return;
    }
    
    container.innerHTML = cart.map(item => {
        const categoryIcon = getCategoryIconForShop(item.category);
        return `
            <div class="cart-item">
                <div class="cart-item-image">
                    ${item.image ? `<img src="${item.image}" alt="${item.name}">` : categoryIcon}
                </div>
                <div class="cart-item-info">
                    <div class="cart-item-name">${item.name}</div>
                    <div class="cart-item-price">₹${item.price.toFixed(2)} each</div>
                    <div class="cart-item-quantity">
                        <button class="qty-btn" onclick="updateQuantity(${item.id}, -1)">-</button>
                        <span style="padding: 0 1rem; font-weight: 600;">${item.quantity}</span>
                        <button class="qty-btn" onclick="updateQuantity(${item.id}, 1)">+</button>
                        <button class="cart-item-remove" onclick="removeFromCart(${item.id})">Remove</button>
                    </div>
                </div>
                <div style="font-weight: 700; color: var(--primary-color);">
                    ₹${(item.price * item.quantity).toFixed(2)}
                </div>
            </div>
        `;
    }).join('');
    
    const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    document.getElementById('cart-total').textContent = `₹${total.toFixed(2)}`;
}

// Update quantity
function updateQuantity(productId, change) {
    const item = cart.find(i => i.id === productId);
    if (!item) return;
    
    item.quantity += change;
    
    if (item.quantity <= 0) {
        removeFromCart(productId);
        return;
    }
    
    if (item.quantity > item.maxStock) {
        alert('Cannot add more items. Stock limit reached!');
        item.quantity = item.maxStock;
    }
    
    localStorage.setItem('naveenCart', JSON.stringify(cart));
    loadCartItems();
    updateCartCount();
}

// Remove from cart
function removeFromCart(productId) {
    cart = cart.filter(item => item.id !== productId);
    localStorage.setItem('naveenCart', JSON.stringify(cart));
    loadCartItems();
    updateCartCount();
}

// Checkout - Direct WhatsApp
function checkout() {
    if (cart.length === 0) {
        alert('Your cart is empty!');
        return;
    }
    
    const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const itemsList = cart.map(item => `${item.name} (${item.quantity}x) - ₹${(item.price * item.quantity).toFixed(2)}`).join('\n');
    
    const message = `Hello! I would like to order:\n\n${itemsList}\n\n*Total: ₹${total.toFixed(2)}*\n\nPlease confirm availability.`;
    const whatsappUrl = `https://wa.me/919390429873?text=${encodeURIComponent(message)}`;
    
    // Reduce stock automatically
    reduceStockAfterOrder();
    
    // Clear cart
    cart = [];
    localStorage.setItem('naveenCart', JSON.stringify(cart));
    updateCartCount();
    
    // Open WhatsApp
    window.open(whatsappUrl, '_blank');
    
    // Close cart modal
    toggleCart();
    
    alert('Order sent! Stock updated automatically.');
}

// Reduce stock after order
function reduceStockAfterOrder() {
    const products = JSON.parse(localStorage.getItem('naveenProducts')) || [];
    
    cart.forEach(cartItem => {
        const productIndex = products.findIndex(p => p.id === cartItem.id);
        if (productIndex !== -1) {
            products[productIndex].stock -= cartItem.quantity;
            if (products[productIndex].stock < 0) {
                products[productIndex].stock = 0;
            }
        }
    });
    
    localStorage.setItem('naveenProducts', JSON.stringify(products));
    
    // Save order to history
    saveOrderToHistory();
}

// Save order to history
function saveOrderToHistory() {
    const orders = JSON.parse(localStorage.getItem('naveenOrders')) || [];
    const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    
    const order = {
        id: Date.now(),
        items: cart.map(item => ({
            productId: item.id,
            name: item.name,
            price: item.price,
            quantity: item.quantity
        })),
        total: total,
        date: new Date().toISOString(),
        status: 'pending',
        customerName: 'WhatsApp Customer',
        customerPhone: '9390429873'
    };
    
    orders.push(order);
    localStorage.setItem('naveenOrders', JSON.stringify(orders));
}

// Handle product card click with animation
function handleProductClick(event, productId) {
    const card = event.currentTarget;
    
    // Add clicked class for ripple effect
    card.classList.add('clicked');
    
    // Remove the class after animation completes
    setTimeout(() => {
        card.classList.remove('clicked');
    }, 600);
    
    // Show product detail after a short delay for animation
    setTimeout(() => {
        showProductDetail(productId);
    }, 150);
}

// Show product detail
function showProductDetail(productId) {
    const products = JSON.parse(localStorage.getItem('naveenProducts')) || [];
    const product = products.find(p => p.id === productId);
    
    if (!product) return;
    
    const categoryIcon = getCategoryIconForShop(product.category);
    const stockClass = product.stock < 10 ? 'low' : '';
    const stockText = product.stock === 0 ? 'Out of Stock' : product.stock < 10 ? `Only ${product.stock} left!` : 'In Stock';
    
    // Get all images
    const images = (product.images && product.images.length > 0) ? product.images : (product.image ? [product.image] : []);
    
    // Image gallery HTML
    let imageGalleryHTML = '';
    if (images.length > 0) {
        imageGalleryHTML = `
            <div class="product-image-gallery">
                <div class="main-product-image" id="main-product-image">
                    <img src="${images[0]}" alt="${product.name}">
                </div>
                ${images.length > 1 ? `
                    <div class="product-thumbnails">
                        ${images.map((img, index) => `
                            <img src="${img}" alt="View ${index + 1}" onclick="changeMainImage('${img}')" class="${index === 0 ? 'active' : ''}">
                        `).join('')}
                    </div>
                ` : ''}
            </div>
        `;
    } else {
        imageGalleryHTML = `<div class="product-detail-image">${categoryIcon}</div>`;
    }
    
    // Price display
    let priceHTML = '';
    if (product.salePrice && product.salePrice < product.price) {
        const discount = Math.round((1 - product.salePrice / product.price) * 100);
        const savings = product.price - product.salePrice;
        priceHTML = `
            <div class="price-display">
                <div class="sale-price" style="font-size: 2.5rem;">₹${product.salePrice.toFixed(2)}</div>
                <div>
                    <span class="original-price" style="font-size: 1.5rem;">₹${product.price.toFixed(2)}</span>
                    <span class="discount-badge">${discount}% OFF</span>
                </div>
                <p style="color: #00B894; font-weight: 600; margin-top: 0.5rem;">You save ₹${savings.toFixed(2)}!</p>
            </div>
        `;
    } else {
        priceHTML = `<div class="shop-product-price">₹${product.price.toFixed(2)}</div>`;
    }
    
    // Tags
    let tagsHTML = '';
    if (product.tags && product.tags.length > 0) {
        tagsHTML = `
            <div class="product-tags" style="margin-bottom: 1rem;">
                ${product.tags.map(tag => `<span class="product-tag ${tag.toLowerCase()}">${tag}</span>`).join('')}
            </div>
        `;
    }
    
    // Rating and reviews
    let reviewsHTML = '';
    if (product.reviewsEnabled && product.reviews && product.reviews.length > 0) {
        const avgRating = product.rating || 0;
        reviewsHTML = `
            <div class="product-reviews">
                <h3>Customer Reviews</h3>
                <div class="review-summary">
                    <div class="review-rating" style="font-size: 1.5rem;">
                        ${'⭐'.repeat(Math.round(avgRating))}
                        <span style="font-size: 1rem; color: var(--gray);">${avgRating.toFixed(1)} (${product.reviews.length} reviews)</span>
                    </div>
                </div>
                <div class="reviews-list">
                    ${product.reviews.slice(0, 3).map(review => `
                        <div class="review-item">
                            <div class="review-rating">${'⭐'.repeat(review.rating)}</div>
                            <p><strong>${review.name}</strong></p>
                            <p style="color: var(--gray); font-size: 0.9rem;">${review.comment}</p>
                            <p style="color: var(--gray); font-size: 0.8rem;">${new Date(review.date).toLocaleDateString()}</p>
                        </div>
                    `).join('')}
                </div>
            </div>
        `;
    }
    
    // Variants (sizes/colors)
    let variantsHTML = '';
    if (product.sizes && product.sizes.length > 0) {
        variantsHTML += `
            <div class="product-variants">
                <p><strong>Available Sizes:</strong></p>
                <div class="variant-options">
                    ${product.sizes.map(size => `<span class="variant-option">${size}</span>`).join('')}
                </div>
            </div>
        `;
    }
    if (product.colors && product.colors.length > 0) {
        variantsHTML += `
            <div class="product-variants">
                <p><strong>Available Colors:</strong></p>
                <div class="variant-options">
                    ${product.colors.map(color => `<span class="variant-option">${color}</span>`).join('')}
                </div>
            </div>
        `;
    }
    
    const detailHTML = `
        <div class="product-detail-grid">
            ${imageGalleryHTML}
            <div class="product-detail-info">
                ${tagsHTML}
                <span class="shop-product-category">${product.category}</span>
                <h2>${product.name}</h2>
                ${priceHTML}
                <div class="shop-product-stock ${stockClass}">${stockText}</div>
                ${product.description ? `<p style="color: var(--gray); line-height: 1.8; margin: 1rem 0;">${product.description}</p>` : ''}
                
                ${variantsHTML}
                
                <div class="product-detail-specs">
                    ${product.brand ? `<p><strong>Brand:</strong> ${product.brand}</p>` : ''}
                    ${product.sku ? `<p><strong>SKU:</strong> ${product.sku}</p>` : ''}
                </div>
                
                ${product.stock > 0 ? `
                    <button class="add-to-cart-btn" onclick="addToCart(${product.id}); closeProductModal();">
                        Add to Cart 🛒
                    </button>
                ` : `
                    <button class="add-to-cart-btn" disabled>
                        Out of Stock
                    </button>
                `}
                
                ${reviewsHTML}
            </div>
        </div>
    `;
    
    document.getElementById('product-detail').innerHTML = detailHTML;
    document.getElementById('product-modal').classList.add('active');
}

// Change main product image
function changeMainImage(imageSrc) {
    const mainImage = document.querySelector('#main-product-image img');
    if (mainImage) {
        mainImage.src = imageSrc;
    }
    
    // Update active thumbnail
    document.querySelectorAll('.product-thumbnails img').forEach(thumb => {
        thumb.classList.remove('active');
        if (thumb.src === imageSrc) {
            thumb.classList.add('active');
        }
    });
}

// Close product modal
function closeProductModal() {
    document.getElementById('product-modal').classList.remove('active');
}

// Close modals on outside click
window.addEventListener('click', (e) => {
    if (e.target.id === 'cart-modal') {
        toggleCart();
    }
    if (e.target.id === 'product-modal') {
        closeProductModal();
    }
});

// Initialize on page load
document.addEventListener('DOMContentLoaded', () => {
    loadHeroSlides();
    loadShopProducts();
    updateCartCount();
});
