// Initialize products from localStorage
let products = JSON.parse(localStorage.getItem('naveenProducts')) || [];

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
            'products': 'Product Management',
            'add-product': 'Add New Product',
            'categories': 'Product Categories',
            'inventory': 'Inventory Overview'
        };
        document.getElementById('page-title').textContent = titles[section];
        
        // Load data for section
        if (section === 'products') loadProducts();
        if (section === 'categories') updateCategoryCounts();
        if (section === 'inventory') loadInventory();
    });
});

// Image Upload Preview
document.getElementById('product-image').addEventListener('change', function(e) {
    const file = e.target.files[0];
    if (file) {
        const reader = new FileReader();
        reader.onload = function(event) {
            const preview = document.getElementById('image-preview');
            preview.innerHTML = `<img src="${event.target.result}" alt="Preview">`;
        };
        reader.readAsDataURL(file);
    }
});

// Add Product Form
document.getElementById('add-product-form').addEventListener('submit', function(e) {
    e.preventDefault();
    
    const imageFile = document.getElementById('product-image').files[0];
    let imageData = null;
    
    const saveProduct = (imgData) => {
        const product = {
            id: Date.now(),
            name: document.getElementById('product-name').value,
            category: document.getElementById('product-category').value,
            price: parseFloat(document.getElementById('product-price').value),
            stock: parseInt(document.getElementById('product-stock').value),
            description: document.getElementById('product-description').value,
            brand: document.getElementById('product-brand').value,
            size: document.getElementById('product-size').value,
            color: document.getElementById('product-color').value,
            sku: document.getElementById('product-sku').value,
            image: imgData,
            dateAdded: new Date().toISOString()
        };
        
        products.push(product);
        localStorage.setItem('naveenProducts', JSON.stringify(products));
        
        alert('Product added successfully!');
        this.reset();
        document.getElementById('image-preview').innerHTML = `
            <span class="upload-icon">📷</span>
            <p>Click to upload or drag image here</p>
        `;
        
        // Switch to products view
        document.querySelector('.nav-item[data-section="products"]').click();
    };
    
    if (imageFile) {
        const reader = new FileReader();
        reader.onload = function(event) {
            saveProduct(event.target.result);
        };
        reader.readAsDataURL(imageFile);
    } else {
        saveProduct(null);
    }
});

// Load Products
function loadProducts() {
    const container = document.getElementById('products-list');
    const searchTerm = document.getElementById('search-products').value.toLowerCase();
    const filterCategory = document.getElementById('filter-category').value;
    
    let filteredProducts = products;
    
    if (searchTerm) {
        filteredProducts = filteredProducts.filter(p => 
            p.name.toLowerCase().includes(searchTerm) ||
            p.category.toLowerCase().includes(searchTerm)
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
        
        return `
            <div class="product-card">
                <div class="product-image">
                    ${product.image ? `<img src="${product.image}" alt="${product.name}">` : getCategoryIcon(product.category)}
                </div>
                <div class="product-info">
                    <h3>${product.name}</h3>
                    <span class="product-category">${product.category}</span>
                    <div class="product-price">₹${product.price.toFixed(2)}</div>
                    <div class="product-stock ${stockClass}">${stockText}</div>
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

// Get Category Icon
function getCategoryIcon(category) {
    const icons = {
        'Shirts': '👔',
        'Pants': '👖',
        'Sarees': '🥻',
        'Dress Materials': '👗'
    };
    return `<span style="font-size: 4rem;">${icons[category] || '📦'}</span>`;
}

// Edit Product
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

// Update Product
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

// Delete Product
function deleteProduct(id) {
    if (confirm('Are you sure you want to delete this product?')) {
        products = products.filter(p => p.id !== id);
        localStorage.setItem('naveenProducts', JSON.stringify(products));
        loadProducts();
        alert('Product deleted successfully!');
    }
}

// Close Modal
document.querySelectorAll('.close').forEach(btn => {
    btn.addEventListener('click', () => {
        document.getElementById('edit-modal').classList.remove('active');
    });
});

// Search and Filter
document.getElementById('search-products').addEventListener('input', loadProducts);
document.getElementById('filter-category').addEventListener('change', loadProducts);

// Update Category Counts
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

// Load Inventory
function loadInventory() {
    const total = products.length;
    const inStock = products.filter(p => p.stock > 10).length;
    const lowStock = products.filter(p => p.stock > 0 && p.stock <= 10).length;
    const outOfStock = products.filter(p => p.stock === 0).length;
    
    document.getElementById('total-products').textContent = total;
    document.getElementById('in-stock').textContent = inStock;
    document.getElementById('low-stock').textContent = lowStock;
    document.getElementById('out-of-stock').textContent = outOfStock;
    
    // Load alerts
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

// Initialize on load
document.addEventListener('DOMContentLoaded', () => {
    loadProducts();
    updateCategoryCounts();
});

// Add sample products if none exist
if (products.length === 0) {
    const sampleProducts = [
        {
            id: 1,
            name: 'Premium Cotton Shirt',
            category: 'Shirts',
            price: 899,
            stock: 25,
            description: 'High-quality cotton shirt perfect for formal occasions',
            brand: 'Naveen',
            size: 'M, L, XL',
            color: 'Blue',
            sku: 'SH001',
            image: null,
            dateAdded: new Date().toISOString()
        },
        {
            id: 2,
            name: 'Formal Pants',
            category: 'Pants',
            price: 1299,
            stock: 15,
            description: 'Comfortable formal pants for office wear',
            brand: 'Naveen',
            size: '32, 34, 36',
            color: 'Black',
            sku: 'PT001',
            image: null,
            dateAdded: new Date().toISOString()
        },
        {
            id: 3,
            name: 'Silk Saree',
            category: 'Sarees',
            price: 2499,
            stock: 8,
            description: 'Beautiful silk saree for special occasions',
            brand: 'Naveen',
            size: 'One Size',
            color: 'Red',
            sku: 'SR001',
            image: null,
            dateAdded: new Date().toISOString()
        }
    ];
    
    products = sampleProducts;
    localStorage.setItem('naveenProducts', JSON.stringify(products));
}


// Check authentication
if (sessionStorage.getItem('isLoggedIn') !== 'true') {
    window.location.href = 'login.html';
}
