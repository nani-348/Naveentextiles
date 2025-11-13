// Enhanced Admin Dashboard with Advanced Features
// Initialize data from localStorage
let products = JSON.parse(localStorage.getItem('naveenProducts')) || [];
let orders = JSON.parse(localStorage.getItem('naveenOrders')) || [];
let customers = JSON.parse(localStorage.getItem('naveenCustomers')) || [];
let productImages = {}; // Store multiple images per product

// Check authentication - redirect to login if not authenticated
if (sessionStorage.getItem('isLoggedIn') !== 'true') {
    // Store the current page to return after login
    sessionStorage.setItem('returnTo', 'admin-dashboard.html');
    window.location.href = 'login.html';
}

// Navigation
document.querySelectorAll('.nav-item[data-section]').forEach(item => {
    item.addEventListener('click', (e) => {
        e.preventDefault();
        const section = item.dataset.section;
        
        // Update active nav
        document.querySelectorAll('.nav-item').forEach(nav => nav.classList.remove('active'));
        item.classList.add('active');
        
        // Show section
        document.querySelectorAll('.content-section').forEach(sec => sec.classList.remove('active'));
        document.getElementById(`${section}-section`).classList.add('active');
        
        // Update page title
        const titles = {
            'dashboard': 'Dashboard Overview',
            'products': 'Product Management',
            'add-product': 'Add New Product',
            'orders': 'Order Management',
            'analytics': 'Sales Analytics',
            'customers': 'Customer Inquiries',
            'categories': 'Product Categories',
            'inventory': 'Inventory Overview',
            'bulk-upload': 'Bulk Product Upload',
            'hero-slides': 'Hero Slideshow Management',
            'barcode-scan': 'Scan & Sell - Quick Checkout'
        };
        document.getElementById('page-title').textContent = titles[section];
        
        // Load data for section
        if (section === 'dashboard') loadDashboard();
        if (section === 'products') loadProducts();
        if (section === 'orders') loadOrders();
        if (section === 'analytics') loadAnalytics();
        if (section === 'customers') loadCustomers();
        if (section === 'categories') updateCategoryCounts();
        if (section === 'inventory') loadInventory();
        if (section === 'hero-slides') loadHeroSlides();
    });
});

// ============================================
// DASHBOARD FUNCTIONS
// ============================================

function loadDashboard() {
    // Calculate metrics
    const totalRevenue = orders.reduce((sum, order) => sum + order.total, 0);
    const totalOrders = orders.length;
    const totalProducts = products.length;
    
    // Calculate profit margin
    let totalCost = 0;
    let totalSales = 0;
    orders.forEach(order => {
        order.items.forEach(item => {
            const product = products.find(p => p.id === item.productId);
            if (product && product.cost) {
                totalCost += product.cost * item.quantity;
                totalSales += item.price * item.quantity;
            }
        });
    });
    const profitMargin = totalSales > 0 ? ((totalSales - totalCost) / totalSales * 100).toFixed(1) : 0;
    
    // Update metrics
    document.getElementById('total-revenue').textContent = `₹${totalRevenue.toLocaleString()}`;
    document.getElementById('total-orders').textContent = totalOrders;
    document.getElementById('dashboard-total-products').textContent = totalProducts;
    document.getElementById('profit-margin').textContent = `${profitMargin}%`;
    
    // Load recent orders
    loadRecentOrders();
    
    // Load low stock alerts
    loadDashboardLowStock();
    
    // Load inventory forecast
    loadInventoryForecast();
    
    // Load charts
    loadSalesChart();
    loadProductChart();
}

function loadRecentOrders() {
    const container = document.getElementById('recent-orders-list');
    const recentOrders = orders.slice(-5).reverse();
    
    if (recentOrders.length === 0) {
        container.innerHTML = '<p class="empty-message">No orders yet</p>';
        return;
    }
    
    container.innerHTML = recentOrders.map(order => `
        <div class="activity-item">
            <div>
                <strong>Order #${order.id}</strong>
                <p style="font-size: 0.85rem; color: var(--gray);">${order.customerName}</p>
            </div>
            <div style="text-align: right;">
                <strong>₹${order.total}</strong>
                <p style="font-size: 0.85rem; color: var(--gray);">${new Date(order.date).toLocaleDateString()}</p>
            </div>
        </div>
    `).join('');
}

function loadDashboardLowStock() {
    const container = document.getElementById('dashboard-low-stock');
    const lowStockProducts = products.filter(p => p.stock > 0 && p.stock <= 10);
    
    if (lowStockProducts.length === 0) {
        container.innerHTML = '<p class="empty-message">All products well stocked</p>';
        return;
    }
    
    container.innerHTML = lowStockProducts.map(product => `
        <div class="activity-item">
            <div>
                <strong>${product.name}</strong>
                <p style="font-size: 0.85rem; color: var(--gray);">${product.category}</p>
            </div>
            <div style="text-align: right;">
                <strong style="color: var(--warning);">${product.stock} left</strong>
            </div>
        </div>
    `).join('');
}

function loadInventoryForecast() {
    const container = document.getElementById('inventory-forecast');
    
    // Calculate average daily sales per product
    const salesData = {};
    orders.forEach(order => {
        order.items.forEach(item => {
            if (!salesData[item.productId]) {
                salesData[item.productId] = { quantity: 0, count: 0 };
            }
            salesData[item.productId].quantity += item.quantity;
            salesData[item.productId].count++;
        });
    });
    
    // Forecast which products will run out
    const forecasts = products.map(product => {
        const sales = salesData[product.id];
        if (!sales || product.stock === 0) return null;
        
        const avgDailySales = sales.quantity / 30; // Assume 30 days of data
        const daysUntilEmpty = product.stock / avgDailySales;
        
        if (daysUntilEmpty <= 30) {
            return {
                product,
                daysUntilEmpty: Math.floor(daysUntilEmpty),
                avgDailySales: avgDailySales.toFixed(1)
            };
        }
        return null;
    }).filter(f => f !== null).sort((a, b) => a.daysUntilEmpty - b.daysUntilEmpty);
    
    if (forecasts.length === 0) {
        container.innerHTML = '<p class="empty-message">No stock concerns for next 30 days</p>';
        return;
    }
    
    container.innerHTML = forecasts.map(forecast => {
        const urgencyClass = forecast.daysUntilEmpty <= 7 ? 'forecast-critical' : 'forecast-warning';
        return `
            <div class="forecast-item">
                <div>
                    <strong>${forecast.product.name}</strong>
                    <p style="font-size: 0.85rem; color: var(--gray);">
                        Avg. ${forecast.avgDailySales} sales/day
                    </p>
                </div>
                <div class="${urgencyClass}">
                    ${forecast.daysUntilEmpty} days left
                </div>
            </div>
        `;
    }).join('');
}

// ============================================
// CHARTS (Using Chart.js - will work if included)
// ============================================

function loadSalesChart() {
    const ctx = document.getElementById('salesChart');
    if (!ctx) return;
    
    // Group orders by date
    const salesByDate = {};
    orders.forEach(order => {
        const date = new Date(order.date).toLocaleDateString();
        salesByDate[date] = (salesByDate[date] || 0) + order.total;
    });
    
    const dates = Object.keys(salesByDate).slice(-7);
    const sales = dates.map(date => salesByDate[date]);
    
    // Simple text-based chart if Chart.js not available
    ctx.innerHTML = `
        <div style="padding: 2rem; text-align: center;">
            <p style="color: var(--gray);">Last 7 days sales</p>
            <h2 style="color: var(--primary);">₹${sales.reduce((a, b) => a + b, 0).toLocaleString()}</h2>
        </div>
    `;
}

function loadProductChart() {
    const ctx = document.getElementById('productChart');
    if (!ctx) return;
    
    // Count products by category
    const categoryCounts = {};
    products.forEach(product => {
        categoryCounts[product.category] = (categoryCounts[product.category] || 0) + 1;
    });
    
    ctx.innerHTML = `
        <div style="padding: 1rem;">
            ${Object.entries(categoryCounts).map(([category, count]) => `
                <div style="margin-bottom: 1rem;">
                    <div style="display: flex; justify-content: space-between; margin-bottom: 0.3rem;">
                        <span>${category}</span>
                        <strong>${count}</strong>
                    </div>
                    <div style="background: var(--light-gray); height: 10px; border-radius: 5px;">
                        <div style="background: var(--primary); height: 100%; width: ${(count / products.length * 100)}%; border-radius: 5px;"></div>
                    </div>
                </div>
            `).join('')}
        </div>
    `;
}

// ============================================
// PRODUCT MANAGEMENT (Enhanced)
// ============================================

// Multiple Image Upload
let currentProductImages = [];

document.getElementById('product-images').addEventListener('change', function(e) {
    const files = Array.from(e.target.files);
    const gallery = document.getElementById('image-gallery');
    
    files.forEach(file => {
        const reader = new FileReader();
        reader.onload = function(event) {
            currentProductImages.push(event.target.result);
            updateImageGallery();
        };
        reader.readAsDataURL(file);
    });
});

function updateImageGallery() {
    const gallery = document.getElementById('image-gallery');
    gallery.innerHTML = currentProductImages.map((img, index) => `
        <div class="gallery-image">
            <img src="${img}" alt="Product image ${index + 1}">
            <button class="remove-image" onclick="removeImage(${index})">×</button>
        </div>
    `).join('');
}

function removeImage(index) {
    currentProductImages.splice(index, 1);
    updateImageGallery();
}

// Add Product Form (Enhanced)
document.getElementById('add-product-form').addEventListener('submit', function(e) {
    e.preventDefault();
    
    const tags = Array.from(document.getElementById('product-tags').selectedOptions).map(opt => opt.value);
    
    const product = {
        id: Date.now(),
        name: document.getElementById('product-name').value,
        category: document.getElementById('product-category').value,
        price: parseFloat(document.getElementById('product-price').value),
        salePrice: parseFloat(document.getElementById('product-sale-price').value) || null,
        cost: parseFloat(document.getElementById('product-cost').value) || null,
        stock: parseInt(document.getElementById('product-stock').value),
        description: document.getElementById('product-description').value,
        brand: document.getElementById('product-brand').value,
        sizes: document.getElementById('product-sizes').value.split(',').map(s => s.trim()).filter(s => s),
        colors: document.getElementById('product-colors').value.split(',').map(c => c.trim()).filter(c => c),
        sku: document.getElementById('product-sku').value,
        tags: tags,
        images: [...currentProductImages],
        reviewsEnabled: document.getElementById('product-reviews-enabled').checked,
        reviews: [],
        rating: 0,
        salesCount: 0,
        dateAdded: new Date().toISOString()
    };
    
    products.push(product);
    localStorage.setItem('naveenProducts', JSON.stringify(products));
    
    alert('Product added successfully!');
    this.reset();
    currentProductImages = [];
    document.getElementById('image-gallery').innerHTML = '';
    document.getElementById('image-preview').innerHTML = `
        <span class="upload-icon">📷</span>
        <p>Click to upload or drag images here (multiple)</p>
    `;
    
    // Switch to products view
    document.querySelector('.nav-item[data-section="products"]').click();
});

// Load Products (Enhanced)
function loadProducts() {
    const container = document.getElementById('products-list');
    const searchTerm = document.getElementById('search-products').value.toLowerCase();
    const filterCategory = document.getElementById('filter-category').value;
    
    let filteredProducts = products;
    
    if (searchTerm) {
        filteredProducts = filteredProducts.filter(p => 
            p.name.toLowerCase().includes(searchTerm) ||
            p.category.toLowerCase().includes(searchTerm) ||
            (p.tags && p.tags.some(tag => tag.toLowerCase().includes(searchTerm)))
        );
    }
    
    if (filterCategory !== 'all') {
        filteredProducts = filteredProducts.filter(p => p.category === filterCategory);
    }
    
    if (filteredProducts.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <div class="empty-state-icon">📦</div>
                <h3>No products found</h3>
                <p>Add your first product to get started</p>
            </div>
        `;
        return;
    }
    
    container.innerHTML = filteredProducts.map(product => {
        const stockClass = product.stock === 0 ? 'out' : product.stock < 10 ? 'low' : '';
        const stockText = product.stock === 0 ? 'Out of Stock' : product.stock < 10 ? `Low Stock: ${product.stock}` : `In Stock: ${product.stock}`;
        const mainImage = product.images && product.images.length > 0 ? product.images[0] : product.image;
        
        // Price display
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
            priceHTML = `<div class="product-price">₹${product.price.toFixed(2)}</div>`;
        }
        
        // Tags display
        const tagsHTML = product.tags && product.tags.length > 0 ? `
            <div class="product-tags">
                ${product.tags.map(tag => `<span class="product-tag ${tag.toLowerCase()}">${tag}</span>`).join('')}
            </div>
        ` : '';
        
        return `
            <div class="product-card">
                <div class="product-image">
                    ${mainImage ? `<img src="${mainImage}" alt="${product.name}">` : getCategoryIcon(product.category)}
                    ${product.images && product.images.length > 1 ? `<span style="position: absolute; bottom: 10px; right: 10px; background: rgba(0,0,0,0.7); color: white; padding: 0.3rem 0.6rem; border-radius: 15px; font-size: 0.8rem;">+${product.images.length - 1}</span>` : ''}
                </div>
                <div class="product-info">
                    <h3>${product.name}</h3>
                    ${tagsHTML}
                    <span class="product-category">${product.category}</span>
                    ${priceHTML}
                    <div class="product-stock ${stockClass}">${stockText}</div>
                    ${product.rating > 0 ? `<div class="review-rating">${'⭐'.repeat(Math.round(product.rating))} (${product.reviews.length})</div>` : ''}
                    ${product.description ? `<p style="font-size: 0.9rem; color: var(--gray); margin-bottom: 1rem;">${product.description.substring(0, 80)}...</p>` : ''}
                    <div class="product-actions">
                        <button class="btn btn-primary btn-small" onclick="editProduct(${product.id})">Edit</button>
                        <button class="btn btn-danger btn-small" onclick="deleteProduct(${product.id})">Delete</button>
                    </div>
                </div>
            </div>
        `;
    }).join('');
}

function getCategoryIcon(category) {
    const icons = {
        'Shirts': '👔',
        'Pants': '👖',
        'Sarees': '🥻',
        'Dress Materials': '👗'
    };
    return `<span style="font-size: 4rem;">${icons[category] || '📦'}</span>`;
}

// Edit/Delete functions
function editProduct(id) {
    const product = products.find(p => p.id === id);
    if (!product) return;
    
    document.getElementById('edit-product-id').value = product.id;
    document.getElementById('edit-product-name').value = product.name;
    document.getElementById('edit-product-category').value = product.category;
    document.getElementById('edit-product-price').value = product.price;
    document.getElementById('edit-product-stock').value = product.stock;
    document.getElementById('edit-product-description').value = product.description || '';
    
    document.getElementById('edit-modal').classList.add('active');
}

function deleteProduct(id) {
    if (confirm('Are you sure you want to delete this product?')) {
        products = products.filter(p => p.id !== id);
        localStorage.setItem('naveenProducts', JSON.stringify(products));
        loadProducts();
        alert('Product deleted successfully!');
    }
}

// Search and Filter
document.getElementById('search-products').addEventListener('input', loadProducts);
document.getElementById('filter-category').addEventListener('change', loadProducts);

// Continue in next part...


// ============================================
// ORDER MANAGEMENT
// ============================================

function loadOrders() {
    const container = document.getElementById('orders-list');
    
    // Update stats
    const pending = orders.filter(o => o.status === 'pending').length;
    const completed = orders.filter(o => o.status === 'completed').length;
    const cancelled = orders.filter(o => o.status === 'cancelled').length;
    
    document.getElementById('pending-orders').textContent = pending;
    document.getElementById('completed-orders').textContent = completed;
    document.getElementById('cancelled-orders').textContent = cancelled;
    
    if (orders.length === 0) {
        container.innerHTML = '<tr><td colspan="7" style="text-align: center; padding: 2rem;">No orders yet</td></tr>';
        return;
    }
    
    container.innerHTML = orders.slice().reverse().map(order => `
        <tr>
            <td>#${order.id}</td>
            <td>
                <strong>${order.customerName}</strong><br>
                <small>${order.customerPhone}</small>
            </td>
            <td>${order.items.map(item => `${item.name} (${item.quantity}x)`).join(', ')}</td>
            <td><strong>₹${order.total.toFixed(2)}</strong></td>
            <td>${new Date(order.date).toLocaleDateString()}</td>
            <td><span class="order-status ${order.status}">${order.status}</span></td>
            <td>
                <select onchange="updateOrderStatus(${order.id}, this.value)" style="padding: 0.4rem; border-radius: 5px;">
                    <option value="pending" ${order.status === 'pending' ? 'selected' : ''}>Pending</option>
                    <option value="completed" ${order.status === 'completed' ? 'selected' : ''}>Completed</option>
                    <option value="cancelled" ${order.status === 'cancelled' ? 'selected' : ''}>Cancelled</option>
                </select>
            </td>
        </tr>
    `).join('');
}

function updateOrderStatus(orderId, newStatus) {
    const order = orders.find(o => o.id === orderId);
    if (order) {
        order.status = newStatus;
        localStorage.setItem('naveenOrders', JSON.stringify(orders));
        loadOrders();
        alert('Order status updated!');
    }
}

function exportOrders() {
    const csv = [
        ['Order ID', 'Customer', 'Phone', 'Products', 'Total', 'Date', 'Status'],
        ...orders.map(order => [
            order.id,
            order.customerName,
            order.customerPhone,
            order.items.map(item => `${item.name} (${item.quantity}x)`).join('; '),
            order.total,
            new Date(order.date).toLocaleDateString(),
            order.status
        ])
    ].map(row => row.join(',')).join('\n');
    
    downloadCSV(csv, 'orders.csv');
}

// ============================================
// ANALYTICS
// ============================================

function loadAnalytics() {
    // Set default date range (last 30 days)
    const endDate = new Date();
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - 30);
    
    document.getElementById('end-date').valueAsDate = endDate;
    document.getElementById('start-date').valueAsDate = startDate;
    
    filterByDateRange();
}

function filterByDateRange() {
    const startDate = new Date(document.getElementById('start-date').value);
    const endDate = new Date(document.getElementById('end-date').value);
    
    const filteredOrders = orders.filter(order => {
        const orderDate = new Date(order.date);
        return orderDate >= startDate && orderDate <= endDate;
    });
    
    // Calculate analytics
    const totalRevenue = filteredOrders.reduce((sum, order) => sum + order.total, 0);
    let totalCost = 0;
    
    filteredOrders.forEach(order => {
        order.items.forEach(item => {
            const product = products.find(p => p.id === item.productId);
            if (product && product.cost) {
                totalCost += product.cost * item.quantity;
            }
        });
    });
    
    const totalProfit = totalRevenue - totalCost;
    const profitMargin = totalRevenue > 0 ? (totalProfit / totalRevenue * 100).toFixed(1) : 0;
    
    document.getElementById('analytics-revenue').textContent = `₹${totalRevenue.toLocaleString()}`;
    document.getElementById('analytics-cost').textContent = `₹${totalCost.toLocaleString()}`;
    document.getElementById('analytics-profit').textContent = `₹${totalProfit.toLocaleString()}`;
    document.getElementById('analytics-margin').textContent = `${profitMargin}%`;
    
    // Load top products
    loadTopProducts(filteredOrders);
    
    // Load charts
    loadCategoryRevenueChart(filteredOrders);
    loadSalesTrendChart(filteredOrders);
}

function loadTopProducts(filteredOrders) {
    const productSales = {};
    
    filteredOrders.forEach(order => {
        order.items.forEach(item => {
            if (!productSales[item.productId]) {
                productSales[item.productId] = {
                    name: item.name,
                    quantity: 0,
                    revenue: 0
                };
            }
            productSales[item.productId].quantity += item.quantity;
            productSales[item.productId].revenue += item.price * item.quantity;
        });
    });
    
    const topProducts = Object.values(productSales)
        .sort((a, b) => b.revenue - a.revenue)
        .slice(0, 10);
    
    const container = document.getElementById('top-products-list');
    
    if (topProducts.length === 0) {
        container.innerHTML = '<p class="empty-message">No sales data</p>';
        return;
    }
    
    container.innerHTML = topProducts.map((product, index) => `
        <div class="top-product-item">
            <div>
                <strong>${index + 1}. ${product.name}</strong>
                <p style="font-size: 0.85rem; color: var(--gray);">${product.quantity} sold</p>
            </div>
            <strong style="color: var(--primary);">₹${product.revenue.toLocaleString()}</strong>
        </div>
    `).join('');
}

function loadCategoryRevenueChart(filteredOrders) {
    const categoryRevenue = {};
    
    filteredOrders.forEach(order => {
        order.items.forEach(item => {
            const product = products.find(p => p.id === item.productId);
            if (product) {
                const category = product.category;
                categoryRevenue[category] = (categoryRevenue[category] || 0) + (item.price * item.quantity);
            }
        });
    });
    
    const ctx = document.getElementById('categoryRevenueChart');
    if (!ctx) return;
    
    const total = Object.values(categoryRevenue).reduce((a, b) => a + b, 0);
    
    ctx.innerHTML = `
        <div style="padding: 1rem;">
            ${Object.entries(categoryRevenue).map(([category, revenue]) => `
                <div style="margin-bottom: 1rem;">
                    <div style="display: flex; justify-content: space-between; margin-bottom: 0.3rem;">
                        <span>${category}</span>
                        <strong>₹${revenue.toLocaleString()}</strong>
                    </div>
                    <div style="background: var(--light-gray); height: 10px; border-radius: 5px;">
                        <div style="background: var(--secondary); height: 100%; width: ${(revenue / total * 100)}%; border-radius: 5px;"></div>
                    </div>
                </div>
            `).join('')}
        </div>
    `;
}

function loadSalesTrendChart(filteredOrders) {
    const salesByDate = {};
    
    filteredOrders.forEach(order => {
        const date = new Date(order.date).toLocaleDateString();
        salesByDate[date] = (salesByDate[date] || 0) + order.total;
    });
    
    const ctx = document.getElementById('salesTrendChart');
    if (!ctx) return;
    
    const dates = Object.keys(salesByDate).slice(-14);
    const sales = dates.map(date => salesByDate[date]);
    const avgSales = sales.reduce((a, b) => a + b, 0) / sales.length;
    
    ctx.innerHTML = `
        <div style="padding: 2rem; text-align: center;">
            <p style="color: var(--gray); margin-bottom: 0.5rem;">Last ${dates.length} days</p>
            <h2 style="color: var(--primary); margin-bottom: 0.5rem;">₹${sales.reduce((a, b) => a + b, 0).toLocaleString()}</h2>
            <p style="color: var(--gray);">Avg: ₹${avgSales.toFixed(0)}/day</p>
        </div>
    `;
}

// ============================================
// CUSTOMER MANAGEMENT
// ============================================

function loadCustomers() {
    const container = document.getElementById('customers-list');
    
    if (customers.length === 0) {
        container.innerHTML = '<tr><td colspan="7" style="text-align: center; padding: 2rem;">No customer inquiries yet</td></tr>';
        return;
    }
    
    container.innerHTML = customers.slice().reverse().map(customer => `
        <tr>
            <td>${customer.name}</td>
            <td>${customer.phone}</td>
            <td>${customer.email || '-'}</td>
            <td>${customer.inquiry}</td>
            <td>${new Date(customer.date).toLocaleDateString()}</td>
            <td><span class="customer-status ${customer.status}">${customer.status}</span></td>
            <td>
                <select onchange="updateCustomerStatus(${customer.id}, this.value)" style="padding: 0.4rem; border-radius: 5px;">
                    <option value="new" ${customer.status === 'new' ? 'selected' : ''}>New</option>
                    <option value="contacted" ${customer.status === 'contacted' ? 'selected' : ''}>Contacted</option>
                    <option value="resolved" ${customer.status === 'resolved' ? 'selected' : ''}>Resolved</option>
                </select>
            </td>
        </tr>
    `).join('');
}

function updateCustomerStatus(customerId, newStatus) {
    const customer = customers.find(c => c.id === customerId);
    if (customer) {
        customer.status = newStatus;
        localStorage.setItem('naveenCustomers', JSON.stringify(customers));
        loadCustomers();
    }
}

function exportCustomers() {
    const csv = [
        ['Name', 'Phone', 'Email', 'Inquiry', 'Date', 'Status'],
        ...customers.map(customer => [
            customer.name,
            customer.phone,
            customer.email || '',
            customer.inquiry,
            new Date(customer.date).toLocaleDateString(),
            customer.status
        ])
    ].map(row => row.join(',')).join('\n');
    
    downloadCSV(csv, 'customers.csv');
}

// ============================================
// BULK UPLOAD
// ============================================

let csvData = [];

document.getElementById('csv-file').addEventListener('change', function(e) {
    const file = e.target.files[0];
    if (!file) return;
    
    const reader = new FileReader();
    reader.onload = function(event) {
        const csv = event.target.result;
        parseCSV(csv);
    };
    reader.readAsText(file);
});

function parseCSV(csv) {
    const lines = csv.split('\n');
    const headers = lines[0].split(',').map(h => h.trim());
    
    csvData = [];
    for (let i = 1; i < lines.length; i++) {
        if (!lines[i].trim()) continue;
        
        const values = lines[i].split(',').map(v => v.trim());
        const product = {};
        
        headers.forEach((header, index) => {
            product[header] = values[index];
        });
        
        csvData.push(product);
    }
    
    displayCSVPreview();
}

function displayCSVPreview() {
    const container = document.getElementById('csv-preview');
    
    if (csvData.length === 0) {
        container.innerHTML = '<p>No data found in CSV</p>';
        return;
    }
    
    const headers = Object.keys(csvData[0]);
    
    container.innerHTML = `
        <h4>Preview (${csvData.length} products)</h4>
        <table>
            <thead>
                <tr>${headers.map(h => `<th>${h}</th>`).join('')}</tr>
            </thead>
            <tbody>
                ${csvData.slice(0, 5).map(row => `
                    <tr>${headers.map(h => `<td>${row[h]}</td>`).join('')}</tr>
                `).join('')}
            </tbody>
        </table>
        ${csvData.length > 5 ? `<p style="margin-top: 1rem; color: var(--gray);">... and ${csvData.length - 5} more</p>` : ''}
    `;
    
    document.getElementById('import-csv-btn').style.display = 'block';
}

function importCSV() {
    if (csvData.length === 0) {
        alert('No data to import');
        return;
    }
    
    let imported = 0;
    csvData.forEach(row => {
        const product = {
            id: Date.now() + imported,
            name: row.name || row.Name,
            category: row.category || row.Category,
            price: parseFloat(row.price || row.Price) || 0,
            salePrice: parseFloat(row.salePrice || row['Sale Price']) || null,
            cost: parseFloat(row.cost || row.Cost) || null,
            stock: parseInt(row.stock || row.Stock) || 0,
            description: row.description || row.Description || '',
            brand: row.brand || row.Brand || '',
            sizes: (row.sizes || row.Sizes || '').split(';').map(s => s.trim()).filter(s => s),
            colors: (row.colors || row.Colors || '').split(';').map(c => c.trim()).filter(c => c),
            sku: row.sku || row.SKU || '',
            tags: (row.tags || row.Tags || '').split(';').map(t => t.trim()).filter(t => t),
            images: [],
            reviewsEnabled: true,
            reviews: [],
            rating: 0,
            salesCount: 0,
            dateAdded: new Date().toISOString()
        };
        
        products.push(product);
        imported++;
    });
    
    localStorage.setItem('naveenProducts', JSON.stringify(products));
    
    alert(`Successfully imported ${imported} products!`);
    csvData = [];
    document.getElementById('csv-preview').innerHTML = '';
    document.getElementById('import-csv-btn').style.display = 'none';
    document.getElementById('csv-file').value = '';
}

function downloadCSVTemplate() {
    const template = `name,category,price,salePrice,cost,stock,description,brand,sizes,colors,sku,tags
Premium Cotton Shirt,Shirts,899,799,500,25,High-quality cotton shirt,Naveen,S;M;L;XL,Blue;White,SH001,New;Featured
Formal Pants,Pants,1299,1099,700,15,Comfortable formal pants,Naveen,32;34;36,Black;Grey,PT001,Sale
Silk Saree,Sarees,2499,,1500,8,Beautiful silk saree,Naveen,One Size,Red;Gold,SR001,Featured`;
    
    downloadCSV(template, 'product_template.csv');
}

// ============================================
// UTILITY FUNCTIONS
// ============================================

function downloadCSV(content, filename) {
    const blob = new Blob([content], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    window.URL.revokeObjectURL(url);
}

function updateCategoryCounts() {
    const categories = ['Shirts', 'Pants', 'Sarees', 'Dress Materials'];
    categories.forEach(category => {
        const count = products.filter(p => p.category === category).length;
        const element = document.querySelector(`.category-count[data-category="${category}"]`);
        if (element) {
            element.textContent = `${count} Product${count !== 1 ? 's' : ''}`;
        }
    });
}

function loadInventory() {
    const total = products.length;
    const inStock = products.filter(p => p.stock > 10).length;
    const lowStock = products.filter(p => p.stock > 0 && p.stock <= 10).length;
    const outOfStock = products.filter(p => p.stock === 0).length;
    
    document.getElementById('total-products').textContent = total;
    document.getElementById('in-stock').textContent = inStock;
    document.getElementById('low-stock').textContent = lowStock;
    document.getElementById('out-of-stock').textContent = outOfStock;
    
    const alertsContainer = document.getElementById('inventory-alerts');
    const alertProducts = products.filter(p => p.stock <= 10);
    
    if (alertProducts.length === 0) {
        alertsContainer.innerHTML = `
            <tr>
                <td colspan="5" style="text-align: center; padding: 2rem; color: var(--gray);">
                    All products are well stocked! 🎉
                </td>
            </tr>
        `;
        return;
    }
    
    alertsContainer.innerHTML = alertProducts.map(product => {
        const status = product.stock === 0 ? 'out' : 'low';
        const statusText = product.stock === 0 ? 'Out of Stock' : 'Low Stock';
        
        return `
            <tr>
                <td>${product.name}</td>
                <td>${product.category}</td>
                <td>${product.stock}</td>
                <td><span class="status-badge ${status}">${statusText}</span></td>
                <td><button class="btn btn-primary btn-small" onclick="editProduct(${product.id})">Restock</button></td>
            </tr>
        `;
    }).join('');
}

// Edit Product Modal
document.getElementById('edit-product-form').addEventListener('submit', function(e) {
    e.preventDefault();
    
    const id = parseInt(document.getElementById('edit-product-id').value);
    const productIndex = products.findIndex(p => p.id === id);
    
    if (productIndex !== -1) {
        products[productIndex] = {
            ...products[productIndex],
            name: document.getElementById('edit-product-name').value,
            category: document.getElementById('edit-product-category').value,
            price: parseFloat(document.getElementById('edit-product-price').value),
            stock: parseInt(document.getElementById('edit-product-stock').value),
            description: document.getElementById('edit-product-description').value
        };
        
        localStorage.setItem('naveenProducts', JSON.stringify(products));
        alert('Product updated successfully!');
        document.getElementById('edit-modal').classList.remove('active');
        loadProducts();
    }
});

// Close Modal
document.querySelectorAll('.close').forEach(btn => {
    btn.addEventListener('click', () => {
        document.getElementById('edit-modal').classList.remove('active');
    });
});

// Initialize on load
document.addEventListener('DOMContentLoaded', () => {
    loadDashboard();
});

// Add sample data if none exists
if (products.length === 0) {
    const sampleProducts = [
        {
            id: 1,
            name: 'Premium Cotton Shirt',
            category: 'Shirts',
            price: 899,
            salePrice: 799,
            cost: 500,
            stock: 25,
            description: 'High-quality cotton shirt perfect for formal occasions',
            brand: 'Naveen',
            sizes: ['M', 'L', 'XL'],
            colors: ['Blue', 'White'],
            sku: 'SH001',
            tags: ['New', 'Featured'],
            images: [],
            reviewsEnabled: true,
            reviews: [],
            rating: 0,
            salesCount: 0,
            dateAdded: new Date().toISOString()
        }
    ];
    
    products = sampleProducts;
    localStorage.setItem('naveenProducts', JSON.stringify(products));
}

console.log('✨ Enhanced Admin Dashboard Loaded');
console.log('📊 Features: Analytics, Orders, Bulk Upload, Advanced Product Management');


// ============================================
// HERO SLIDES MANAGEMENT
// ============================================

let heroSlides = JSON.parse(localStorage.getItem('naveenHeroSlides')) || [];

// Load hero slides
function loadHeroSlides() {
    const container = document.getElementById('hero-slides-list');
    if (!container) return;
    
    if (heroSlides.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <div class="empty-state-icon">🎬</div>
                <h3>No hero slides yet</h3>
                <p>Add your first slide to create an engaging homepage</p>
            </div>
        `;
        return;
    }
    
    container.innerHTML = heroSlides.map((slide, index) => `
        <div class="hero-slide-card">
            <div class="hero-slide-preview" style="background-image: url(${slide.image || 'none'}); background-color: ${slide.image ? 'transparent' : 'var(--primary)'};">
                ${!slide.image ? '<div style="color: white; font-size: 3rem;">🎬</div>' : ''}
            </div>
            <div class="hero-slide-info">
                <h3>${slide.title}</h3>
                <p>${slide.subtitle}</p>
                <div class="hero-slide-actions">
                    <button class="btn btn-primary btn-small" onclick="editHeroSlide(${index})">Edit</button>
                    <button class="btn btn-danger btn-small" onclick="deleteHeroSlide(${index})">Delete</button>
                    ${index > 0 ? `<button class="btn btn-secondary btn-small" onclick="moveHeroSlide(${index}, -1)">↑</button>` : ''}
                    ${index < heroSlides.length - 1 ? `<button class="btn btn-secondary btn-small" onclick="moveHeroSlide(${index}, 1)">↓</button>` : ''}
                </div>
            </div>
        </div>
    `).join('');
}

// Add new hero slide
function addNewHeroSlide() {
    document.getElementById('hero-slide-modal-title').textContent = 'Add Hero Slide';
    document.getElementById('hero-slide-form').reset();
    document.getElementById('hero-slide-id').value = '';
    document.getElementById('hero-slide-image-preview').innerHTML = `
        <span class="upload-icon">📷</span>
        <p>Click to upload background image</p>
    `;
    document.getElementById('hero-slide-modal').classList.add('active');
}

// Edit hero slide
function editHeroSlide(index) {
    const slide = heroSlides[index];
    document.getElementById('hero-slide-modal-title').textContent = 'Edit Hero Slide';
    document.getElementById('hero-slide-id').value = index;
    document.getElementById('hero-slide-title').value = slide.title;
    document.getElementById('hero-slide-subtitle').value = slide.subtitle;
    document.getElementById('hero-slide-description').value = slide.description || '';
    document.getElementById('hero-slide-button-text').value = slide.buttonText || '';
    document.getElementById('hero-slide-button-link').value = slide.buttonLink || '';
    
    if (slide.image) {
        document.getElementById('hero-slide-image-preview').innerHTML = `<img src="${slide.image}" alt="Preview">`;
    }
    
    document.getElementById('hero-slide-modal').classList.add('active');
}

// Delete hero slide
function deleteHeroSlide(index) {
    if (confirm('Are you sure you want to delete this slide?')) {
        heroSlides.splice(index, 1);
        localStorage.setItem('naveenHeroSlides', JSON.stringify(heroSlides));
        loadHeroSlides();
        alert('Slide deleted successfully!');
    }
}

// Move hero slide
function moveHeroSlide(index, direction) {
    const newIndex = index + direction;
    if (newIndex < 0 || newIndex >= heroSlides.length) return;
    
    [heroSlides[index], heroSlides[newIndex]] = [heroSlides[newIndex], heroSlides[index]];
    localStorage.setItem('naveenHeroSlides', JSON.stringify(heroSlides));
    loadHeroSlides();
}

// Close hero slide modal
function closeHeroSlideModal() {
    document.getElementById('hero-slide-modal').classList.remove('active');
}

// Hero slide image preview
document.getElementById('hero-slide-image')?.addEventListener('change', function(e) {
    const file = e.target.files[0];
    if (file) {
        const reader = new FileReader();
        reader.onload = function(event) {
            document.getElementById('hero-slide-image-preview').innerHTML = `<img src="${event.target.result}" alt="Preview">`;
        };
        reader.readAsDataURL(file);
    }
});

// Save hero slide
document.getElementById('hero-slide-form')?.addEventListener('submit', function(e) {
    e.preventDefault();
    
    const slideId = document.getElementById('hero-slide-id').value;
    const imageFile = document.getElementById('hero-slide-image').files[0];
    
    const saveSlide = (imageData) => {
        const slide = {
            title: document.getElementById('hero-slide-title').value,
            subtitle: document.getElementById('hero-slide-subtitle').value,
            description: document.getElementById('hero-slide-description').value,
            buttonText: document.getElementById('hero-slide-button-text').value,
            buttonLink: document.getElementById('hero-slide-button-link').value,
            image: imageData || (slideId !== '' ? heroSlides[slideId].image : null)
        };
        
        if (slideId === '') {
            // Add new
            heroSlides.push(slide);
        } else {
            // Update existing
            heroSlides[slideId] = slide;
        }
        
        localStorage.setItem('naveenHeroSlides', JSON.stringify(heroSlides));
        closeHeroSlideModal();
        loadHeroSlides();
        alert('Slide saved successfully!');
    };
    
    if (imageFile) {
        const reader = new FileReader();
        reader.onload = function(event) {
            saveSlide(event.target.result);
        };
        reader.readAsDataURL(imageFile);
    } else {
        saveSlide(null);
    }
});

// Update navigation to include hero slides
const originalNavHandler = document.querySelectorAll('.nav-item[data-section]');
originalNavHandler.forEach(item => {
    const originalClick = item.onclick;
    item.addEventListener('click', (e) => {
        const section = item.dataset.section;
        if (section === 'hero-slides') {
            loadHeroSlides();
        }
    });
});


// ============================================
// BARCODE & SCAN-TO-SELL FUNCTIONALITY
// ============================================

let currentSale = [];

// Generate SKU
function generateSKU() {
    const category = document.getElementById('product-category').value;
    const prefix = category ? category.substring(0, 2).toUpperCase() : 'PR';
    const timestamp = Date.now().toString().slice(-6);
    const sku = `${prefix}${timestamp}`;
    document.getElementById('product-sku').value = sku;
}

// Generate barcode (simple text-based)
function generateBarcode(sku, productName) {
    if (!sku) return '';
    
    // Simple barcode representation
    return `
        <div style="font-family: 'Libre Barcode 128', monospace; font-size: 3rem; letter-spacing: 2px;">
            ${sku}
        </div>
        <div style="font-size: 0.9rem; margin-top: 0.5rem;">
            ${productName}
        </div>
        <div style="font-size: 0.8rem; color: var(--gray); margin-top: 0.3rem;">
            SKU: ${sku}
        </div>
    `;
}

// Update product form to include barcode generation
const originalAddProductForm = document.getElementById('add-product-form');
if (originalAddProductForm) {
    originalAddProductForm.addEventListener('submit', function(e) {
        // Auto-generate SKU if empty
        const skuInput = document.getElementById('product-sku');
        if (!skuInput.value) {
            generateSKU();
        }
    });
}

// Barcode Scanner Input Handler
document.getElementById('barcode-input')?.addEventListener('keypress', function(e) {
    if (e.key === 'Enter') {
        const sku = this.value.trim();
        if (sku) {
            addProductToSale(sku);
            this.value = '';
        }
    }
});

// Add product to current sale
function addProductToSale(sku) {
    const products = JSON.parse(localStorage.getItem('naveenProducts')) || [];
    const product = products.find(p => p.sku === sku || p.id.toString() === sku);
    
    if (!product) {
        alert('Product not found! SKU: ' + sku);
        return;
    }
    
    if (product.stock <= 0) {
        alert('Product out of stock!');
        return;
    }
    
    // Check if product already in sale
    const existingItem = currentSale.find(item => item.id === product.id);
    
    if (existingItem) {
        if (existingItem.quantity < product.stock) {
            existingItem.quantity++;
        } else {
            alert('Cannot add more. Stock limit reached!');
            return;
        }
    } else {
        currentSale.push({
            id: product.id,
            name: product.name,
            price: product.salePrice || product.price,
            quantity: 1,
            maxStock: product.stock,
            sku: product.sku
        });
    }
    
    renderSaleItems();
}

// Render sale items
function renderSaleItems() {
    const container = document.getElementById('sale-items');
    const totalElement = document.getElementById('sale-total');
    
    if (currentSale.length === 0) {
        container.innerHTML = '<p class="empty-message">Scan products to add to sale</p>';
        totalElement.textContent = '0.00';
        return;
    }
    
    container.innerHTML = currentSale.map((item, index) => `
        <div class="sale-item">
            <div class="sale-item-info">
                <strong>${item.name}</strong>
                <p style="font-size: 0.85rem; color: var(--gray);">SKU: ${item.sku || 'N/A'}</p>
            </div>
            <div class="sale-item-quantity">
                <button class="qty-btn" onclick="updateSaleQuantity(${index}, -1)">-</button>
                <span style="padding: 0 1rem; font-weight: 600;">${item.quantity}</span>
                <button class="qty-btn" onclick="updateSaleQuantity(${index}, 1)">+</button>
            </div>
            <div class="sale-item-price">
                <strong>₹${(item.price * item.quantity).toFixed(2)}</strong>
            </div>
            <button class="btn btn-danger btn-small" onclick="removeSaleItem(${index})">×</button>
        </div>
    `).join('');
    
    const total = currentSale.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    totalElement.textContent = total.toFixed(2);
}

// Update sale quantity
function updateSaleQuantity(index, change) {
    const item = currentSale[index];
    item.quantity += change;
    
    if (item.quantity <= 0) {
        removeSaleItem(index);
        return;
    }
    
    if (item.quantity > item.maxStock) {
        alert('Cannot add more. Stock limit reached!');
        item.quantity = item.maxStock;
    }
    
    renderSaleItems();
}

// Remove sale item
function removeSaleItem(index) {
    currentSale.splice(index, 1);
    renderSaleItems();
}

// Clear sale
function clearSale() {
    if (currentSale.length > 0 && !confirm('Clear current sale?')) {
        return;
    }
    currentSale = [];
    renderSaleItems();
}

// Complete sale
function completeSale() {
    if (currentSale.length === 0) {
        alert('No items in sale!');
        return;
    }
    
    // Reduce stock
    const products = JSON.parse(localStorage.getItem('naveenProducts')) || [];
    
    currentSale.forEach(saleItem => {
        const productIndex = products.findIndex(p => p.id === saleItem.id);
        if (productIndex !== -1) {
            products[productIndex].stock -= saleItem.quantity;
            if (products[productIndex].stock < 0) {
                products[productIndex].stock = 0;
            }
        }
    });
    
    localStorage.setItem('naveenProducts', JSON.stringify(products));
    
    // Save to orders
    const orders = JSON.parse(localStorage.getItem('naveenOrders')) || [];
    const total = currentSale.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    
    const order = {
        id: Date.now(),
        items: currentSale.map(item => ({
            productId: item.id,
            name: item.name,
            price: item.price,
            quantity: item.quantity
        })),
        total: total,
        date: new Date().toISOString(),
        status: 'completed',
        customerName: 'Walk-in Customer',
        customerPhone: 'N/A',
        saleType: 'barcode-scan'
    };
    
    orders.push(order);
    localStorage.setItem('naveenOrders', JSON.stringify(orders));
    
    alert(`Sale completed! Total: ₹${total.toFixed(2)}\nStock updated automatically.`);
    
    // Clear sale
    currentSale = [];
    renderSaleItems();
    
    // Refocus on barcode input
    document.getElementById('barcode-input')?.focus();
}

// Update navigation handler
const originalTitles = {
    'barcode-scan': 'Scan & Sell - Quick Checkout'
};

// ============================================
// MOBILE BARCODE SCANNER
// ============================================

let cameraStream = null;
let scannerActive = false;
let scannerInterval = null;

// Initialize barcode scanner
function initializeBarcodeScanner() {
    // Populate product select for barcode generation
    populateProductSelect();
    
    // Set up manual barcode input
    const barcodeInput = document.getElementById('barcode-input');
    if (barcodeInput) {
        barcodeInput.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                processManualBarcode();
            }
        });
    }
}

// Start mobile camera scanner
async function startCameraScanner() {
    try {
        // Check if browser supports camera
        if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
            showScannerStatus('Camera not supported on this device', 'error');
            return;
        }
        
        // Request camera permission
        cameraStream = await navigator.mediaDevices.getUserMedia({
            video: {
                facingMode: 'environment', // Use back camera
                width: { ideal: 640 },
                height: { ideal: 480 }
            }
        });
        
        const video = document.getElementById('camera-preview');
        const container = document.getElementById('camera-container');
        const startBtn = document.getElementById('start-camera-btn');
        const stopBtn = document.getElementById('stop-camera-btn');
        
        // Show camera preview
        video.srcObject = cameraStream;
        container.style.display = 'block';
        startBtn.style.display = 'none';
        stopBtn.style.display = 'inline-block';
        
        scannerActive = true;
        showScannerStatus('📱 Camera active - Point at barcode to scan', 'success');
        
        // Start scanning process
        video.addEventListener('loadedmetadata', () => {
            startBarcodeDetection();
        });
        
    } catch (error) {
        console.error('Camera access error:', error);
        showScannerStatus('❌ Camera access denied or not available', 'error');
    }
}

// Stop camera scanner
function stopCameraScanner() {
    if (cameraStream) {
        cameraStream.getTracks().forEach(track => track.stop());
        cameraStream = null;
    }
    
    if (scannerInterval) {
        clearInterval(scannerInterval);
        scannerInterval = null;
    }
    
    const container = document.getElementById('camera-container');
    const startBtn = document.getElementById('start-camera-btn');
    const stopBtn = document.getElementById('stop-camera-btn');
    
    container.style.display = 'none';
    startBtn.style.display = 'inline-block';
    stopBtn.style.display = 'none';
    
    scannerActive = false;
    showScannerStatus('📱 Ready to scan - Click "Start Camera Scanner"', '');
}

// Start barcode detection (simplified - uses canvas to capture frames)
function startBarcodeDetection() {
    const video = document.getElementById('camera-preview');
    const canvas = document.getElementById('scanner-canvas');
    const ctx = canvas.getContext('2d');
    
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    
    // Simulate barcode detection (in real implementation, use a library like QuaggaJS)
    scannerInterval = setInterval(() => {
        if (!scannerActive) return;
        
        // Capture frame
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        
        // In a real implementation, you would use a barcode detection library here
        // For demo purposes, we'll simulate detection
        simulateBarcodeDetection();
        
    }, 500); // Check every 500ms
}

// Simulate barcode detection (replace with real barcode library)
function simulateBarcodeDetection() {
    // This is a placeholder - in real implementation, use libraries like:
    // - QuaggaJS
    // - ZXing-js
    // - jsQR
    
    // For demo, we'll show how it would work
    showScannerStatus('🔍 Scanning for barcodes...', '');
}

// Process scanned or manually entered barcode
function processBarcode(barcode) {
    if (!barcode || barcode.trim() === '') {
        showScannerStatus('❌ Invalid barcode', 'error');
        return;
    }
    
    // Find product by SKU or barcode
    const products = JSON.parse(localStorage.getItem('naveenProducts')) || [];
    const product = products.find(p => 
        p.sku === barcode || 
        p.id.toString() === barcode ||
        p.name.toLowerCase().includes(barcode.toLowerCase())
    );
    
    if (product) {
        addToCurrentSale(product);
        showScannerStatus(`✅ Added: ${product.name}`, 'success');
        
        // Clear input
        document.getElementById('barcode-input').value = '';
        
        // Auto-clear success message after 2 seconds
        setTimeout(() => {
            if (scannerActive) {
                showScannerStatus('🔍 Ready to scan next item', '');
            }
        }, 2000);
    } else {
        showScannerStatus(`❌ Product not found: ${barcode}`, 'error');
    }
}

// Process manual barcode entry
function processManualBarcode() {
    const barcode = document.getElementById('barcode-input').value.trim();
    processBarcode(barcode);
}

// Add product to current sale
function addToCurrentSale(product) {
    // Check if product already in sale
    const existingItem = currentSale.find(item => item.id === product.id);
    
    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        currentSale.push({
            id: product.id,
            name: product.name,
            price: product.salePrice || product.price,
            quantity: 1,
            stock: product.stock
        });
    }
    
    updateSaleDisplay();
}

// Update sale display
function updateSaleDisplay() {
    const container = document.getElementById('sale-items');
    const totalElement = document.getElementById('sale-total');
    const countElement = document.getElementById('sale-item-count');
    
    if (currentSale.length === 0) {
        container.innerHTML = '<p class="empty-message">Scan products to add to sale</p>';
        totalElement.textContent = '0.00';
        countElement.textContent = '0';
        return;
    }
    
    let total = 0;
    let itemCount = 0;
    
    container.innerHTML = currentSale.map(item => {
        const itemTotal = item.price * item.quantity;
        total += itemTotal;
        itemCount += item.quantity;
        
        return `
            <div class="sale-item">
                <div class="sale-item-info">
                    <h4>${item.name}</h4>
                    <p>₹${item.price} × ${item.quantity} = ₹${itemTotal.toFixed(2)}</p>
                </div>
                <button class="sale-item-remove" onclick="removeFromSale(${item.id})">Remove</button>
            </div>
        `;
    }).join('');
    
    totalElement.textContent = total.toFixed(2);
    countElement.textContent = itemCount;
}

// Remove item from sale
function removeFromSale(productId) {
    currentSale = currentSale.filter(item => item.id !== productId);
    updateSaleDisplay();
}

// Complete sale
function completeSale() {
    if (currentSale.length === 0) {
        alert('No items in sale!');
        return;
    }
    
    const total = currentSale.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const itemCount = currentSale.reduce((sum, item) => sum + item.quantity, 0);
    
    const confirmation = confirm(
        `Complete sale?\n\n` +
        `Items: ${itemCount}\n` +
        `Total: ₹${total.toFixed(2)}\n\n` +
        `This will update inventory and create order record.`
    );
    
    if (confirmation) {
        // Create order record
        const order = {
            id: Date.now(),
            items: currentSale.map(item => ({
                productId: item.id,
                name: item.name,
                quantity: item.quantity,
                price: item.price
            })),
            total: total,
            date: new Date().toISOString(),
            customerName: 'Walk-in Customer',
            customerPhone: '',
            status: 'completed'
        };
        
        // Save order
        const orders = JSON.parse(localStorage.getItem('naveenOrders')) || [];
        orders.push(order);
        localStorage.setItem('naveenOrders', JSON.stringify(orders));
        
        // Update product stock
        const products = JSON.parse(localStorage.getItem('naveenProducts')) || [];
        currentSale.forEach(saleItem => {
            const product = products.find(p => p.id === saleItem.id);
            if (product) {
                product.stock = Math.max(0, product.stock - saleItem.quantity);
            }
        });
        localStorage.setItem('naveenProducts', JSON.stringify(products));
        
        alert(`✅ Sale completed!\n\nOrder ID: ${order.id}\nTotal: ₹${total.toFixed(2)}`);
        
        // Clear sale
        clearSale();
    }
}

// Clear current sale
function clearSale() {
    currentSale = [];
    updateSaleDisplay();
    showScannerStatus('🛒 Sale cleared - Ready for new sale', '');
}

// Show scanner status
function showScannerStatus(message, type = '') {
    const statusElement = document.getElementById('scanner-status');
    statusElement.innerHTML = `<p>${message}</p>`;
    statusElement.className = `scanner-status ${type}`;
}

// ============================================
// BARCODE GENERATOR
// ============================================

// Populate product select for barcode generation
function populateProductSelect() {
    const select = document.getElementById('product-select');
    const products = JSON.parse(localStorage.getItem('naveenProducts')) || [];
    
    if (!select) return;
    
    select.innerHTML = '<option value="">Select a product to generate barcode</option>';
    
    products.forEach(product => {
        const option = document.createElement('option');
        option.value = product.id;
        option.textContent = `${product.name} (SKU: ${product.sku || product.id})`;
        select.appendChild(option);
    });
}

// Generate barcode for selected product
function generateProductBarcode() {
    const select = document.getElementById('product-select');
    const productId = select.value;
    
    if (!productId) {
        alert('Please select a product first!');
        return;
    }
    
    const products = JSON.parse(localStorage.getItem('naveenProducts')) || [];
    const product = products.find(p => p.id == productId);
    
    if (!product) {
        alert('Product not found!');
        return;
    }
    
    // Generate barcode (using simple text-based barcode for demo)
    const barcodeValue = product.sku || product.id.toString();
    displayGeneratedBarcode(product, barcodeValue);
}

// Display generated barcode
function displayGeneratedBarcode(product, barcodeValue) {
    const container = document.getElementById('generated-barcode');
    const display = document.getElementById('barcode-display');
    
    // Simple text-based barcode representation
    const barcodeHTML = `
        <div style="text-align: center; padding: 1rem; background: white; border: 1px solid #ddd; border-radius: 5px;">
            <h4 style="margin: 0 0 1rem 0;">${product.name}</h4>
            <div style="font-family: 'Courier New', monospace; font-size: 2rem; letter-spacing: 2px; margin: 1rem 0;">
                ||||| |||| | |||| |||||
            </div>
            <div style="font-family: 'Courier New', monospace; font-size: 1.2rem; margin: 0.5rem 0;">
                ${barcodeValue}
            </div>
            <div style="font-size: 0.9rem; color: #666;">
                Price: ₹${product.price} | Stock: ${product.stock}
            </div>
        </div>
    `;
    
    display.innerHTML = barcodeHTML;
    container.style.display = 'block';
    
    // Store current barcode for download/print
    window.currentBarcode = {
        product: product,
        value: barcodeValue,
        html: barcodeHTML
    };
}

// Download barcode
function downloadBarcode() {
    if (!window.currentBarcode) {
        alert('No barcode generated!');
        return;
    }
    
    // Create downloadable HTML file
    const htmlContent = `
        <!DOCTYPE html>
        <html>
        <head>
            <title>Barcode - ${window.currentBarcode.product.name}</title>
            <style>
                body { font-family: Arial, sans-serif; padding: 2rem; text-align: center; }
                .barcode { border: 2px solid #000; padding: 1rem; display: inline-block; }
            </style>
        </head>
        <body>
            <div class="barcode">
                ${window.currentBarcode.html}
            </div>
        </body>
        </html>
    `;
    
    const blob = new Blob([htmlContent], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `barcode_${window.currentBarcode.product.name.replace(/[^a-zA-Z0-9]/g, '_')}.html`;
    a.click();
    URL.revokeObjectURL(url);
    
    alert('✅ Barcode downloaded! Open the HTML file to print.');
}

// Print barcode
function printBarcode() {
    if (!window.currentBarcode) {
        alert('No barcode generated!');
        return;
    }
    
    const printWindow = window.open('', '_blank');
    printWindow.document.write(`
        <!DOCTYPE html>
        <html>
        <head>
            <title>Print Barcode</title>
            <style>
                body { 
                    font-family: Arial, sans-serif; 
                    padding: 1rem; 
                    text-align: center;
                    margin: 0;
                }
                .barcode { 
                    border: 2px solid #000; 
                    padding: 1rem; 
                    display: inline-block;
                    margin: 1rem;
                }
                @media print {
                    body { margin: 0; }
                    .barcode { page-break-inside: avoid; }
                }
            </style>
        </head>
        <body>
            <div class="barcode">
                ${window.currentBarcode.html}
            </div>
        </body>
        </html>
    `);
    printWindow.document.close();
    printWindow.print();
}

// Initialize barcode scanner when page loads
document.addEventListener('DOMContentLoaded', function() {
    // Add delay to ensure other initialization is complete
    setTimeout(() => {
        initializeBarcodeScanner();
    }, 1000);
});

// Update product select when products change
function updateBarcodeProductSelect() {
    populateProductSelect();
}

// Call this when products are added/updated
const originalAddProduct = window.addProduct || function() {};
window.addProduct = function(...args) {
    const result = originalAddProduct.apply(this, args);
    updateBarcodeProductSelect();
    return result;
};