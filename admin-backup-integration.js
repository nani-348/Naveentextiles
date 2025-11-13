// Admin Dashboard - Google Sheets Backup Integration
// Add this code to admin-dashboard-enhanced.js or include as separate script

// ============================================
// CONFIGURATION
// ============================================

// Use the same Google Script URL from Management Section
// Or create a separate deployment for admin data
const ADMIN_GOOGLE_SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbz0egEENsqiz69ytqQSbXFDinanbL1q17dC3X9fIsPiHsUlJjyWCCCvBc6Y_HU5r9Ph/exec';

// ============================================
// BACKUP FUNCTIONS
// ============================================

/**
 * Backup all admin data to Google Sheets
 * Excludes large data like images to keep backup size manageable
 */
async function backupAdminDataToSheets() {
    // Check if Google Sheets is configured
    if (!ADMIN_GOOGLE_SCRIPT_URL || ADMIN_GOOGLE_SCRIPT_URL.includes('YOUR_SCRIPT_ID')) {
        alert('⚠️ Google Sheets not configured!\n\nPlease update ADMIN_GOOGLE_SCRIPT_URL in the script.');
        return;
    }
    
    // Show loading indicator
    const loadingMsg = showLoadingMessage('Backing up data to Google Sheets...');
    
    try {
        // Get data from localStorage
        const products = JSON.parse(localStorage.getItem('naveenProducts')) || [];
        const orders = JSON.parse(localStorage.getItem('naveenOrders')) || [];
        const customers = JSON.parse(localStorage.getItem('naveenCustomers')) || [];
        
        // Prepare products for backup (exclude images and large data)
        const productsBackup = products.map(product => ({
            id: product.id,
            name: product.name,
            category: product.category,
            price: product.price,
            salePrice: product.salePrice || null,
            cost: product.cost || null,
            stock: product.stock,
            description: product.description || '',
            brand: product.brand || '',
            sku: product.sku || '',
            sizes: Array.isArray(product.sizes) ? product.sizes.join(', ') : '',
            colors: Array.isArray(product.colors) ? product.colors.join(', ') : '',
            tags: Array.isArray(product.tags) ? product.tags.join(', ') : '',
            reviewsEnabled: product.reviewsEnabled || false,
            rating: product.rating || 0,
            salesCount: product.salesCount || 0,
            dateAdded: product.dateAdded || new Date().toISOString()
            // Excluded: images (too large), reviews (can be large)
        }));
        
        // Send backup request
        await fetch(ADMIN_GOOGLE_SCRIPT_URL, {
            method: 'POST',
            mode: 'no-cors',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                type: 'admin_backup',
                backupDate: new Date().toISOString(),
                products: productsBackup,
                orders: orders,
                customers: customers,
                stats: {
                    totalProducts: products.length,
                    totalOrders: orders.length,
                    totalCustomers: customers.length,
                    totalRevenue: orders.reduce((sum, o) => sum + (o.total || 0), 0)
                }
            })
        });
        
        // Hide loading and show success
        hideLoadingMessage(loadingMsg);
        alert('✅ Admin data backed up successfully!\n\n' +
              `Products: ${products.length}\n` +
              `Orders: ${orders.length}\n` +
              `Customers: ${customers.length}\n\n` +
              'Data is now safely stored in Google Sheets.');
        
        console.log('✅ Admin backup completed successfully');
        
    } catch (error) {
        hideLoadingMessage(loadingMsg);
        alert('❌ Backup failed!\n\n' + error.message);
        console.error('Backup error:', error);
    }
}

/**
 * Load admin data from Google Sheets
 * Useful for restoring data or syncing across devices
 */
async function loadAdminDataFromSheets() {
    if (!ADMIN_GOOGLE_SCRIPT_URL || ADMIN_GOOGLE_SCRIPT_URL.includes('YOUR_SCRIPT_ID')) {
        alert('⚠️ Google Sheets not configured!');
        return;
    }
    
    const loadingMsg = showLoadingMessage('Loading data from Google Sheets...');
    
    try {
        // Load products
        const productsResponse = await fetch(`${ADMIN_GOOGLE_SCRIPT_URL}?sheet=products`);
        const productsData = await productsResponse.json();
        
        if (productsData && Array.isArray(productsData)) {
            // Confirm before overwriting local data
            const confirm = window.confirm(
                `Found ${productsData.length} products in Google Sheets.\n\n` +
                'This will replace your current local data.\n\n' +
                'Continue?'
            );
            
            if (confirm) {
                localStorage.setItem('naveenProducts', JSON.stringify(productsData));
                hideLoadingMessage(loadingMsg);
                alert('✅ Data loaded successfully!\n\nPlease refresh the page.');
                location.reload();
            } else {
                hideLoadingMessage(loadingMsg);
            }
        } else {
            hideLoadingMessage(loadingMsg);
            alert('⚠️ No data found in Google Sheets.');
        }
        
    } catch (error) {
        hideLoadingMessage(loadingMsg);
        alert('❌ Failed to load data!\n\n' + error.message);
        console.error('Load error:', error);
    }
}

/**
 * Export products to CSV file
 * Simple backup method that doesn't require Google Sheets
 */
function exportProductsToCSV() {
    const products = JSON.parse(localStorage.getItem('naveenProducts')) || [];
    
    if (products.length === 0) {
        alert('No products to export!');
        return;
    }
    
    // Create CSV content
    const headers = ['ID', 'Name', 'Category', 'Price', 'Sale Price', 'Cost', 'Stock', 'SKU', 'Brand', 'Description', 'Sizes', 'Colors', 'Tags', 'Date Added'];
    
    const rows = products.map(p => [
        p.id,
        `"${p.name}"`,
        p.category,
        p.price,
        p.salePrice || '',
        p.cost || '',
        p.stock,
        p.sku || '',
        `"${p.brand || ''}"`,
        `"${(p.description || '').replace(/"/g, '""')}"`,
        Array.isArray(p.sizes) ? `"${p.sizes.join(', ')}"` : '',
        Array.isArray(p.colors) ? `"${p.colors.join(', ')}"` : '',
        Array.isArray(p.tags) ? `"${p.tags.join(', ')}"` : '',
        p.dateAdded || ''
    ]);
    
    const csv = [headers, ...rows].map(row => row.join(',')).join('\n');
    
    // Download CSV file
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `naveen_products_${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
    URL.revokeObjectURL(url);
    
    alert(`✅ Exported ${products.length} products to CSV!`);
}

/**
 * Export orders to CSV file
 */
function exportOrdersToCSV() {
    const orders = JSON.parse(localStorage.getItem('naveenOrders')) || [];
    
    if (orders.length === 0) {
        alert('No orders to export!');
        return;
    }
    
    const headers = ['Order ID', 'Customer Name', 'Phone', 'Products', 'Total', 'Date', 'Status'];
    
    const rows = orders.map(o => [
        o.id,
        `"${o.customerName}"`,
        o.customerPhone,
        `"${o.items.map(i => `${i.name} (${i.quantity}x)`).join('; ')}"`,
        o.total,
        o.date,
        o.status
    ]);
    
    const csv = [headers, ...rows].map(row => row.join(',')).join('\n');
    
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `naveen_orders_${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
    URL.revokeObjectURL(url);
    
    alert(`✅ Exported ${orders.length} orders to CSV!`);
}

/**
 * Export customers to CSV file
 */
function exportCustomersToCSV() {
    const customers = JSON.parse(localStorage.getItem('naveenCustomers')) || [];
    
    if (customers.length === 0) {
        alert('No customers to export!');
        return;
    }
    
    const headers = ['ID', 'Name', 'Phone', 'Email', 'Inquiry', 'Date', 'Status'];
    
    const rows = customers.map(c => [
        c.id,
        `"${c.name}"`,
        c.phone,
        c.email || '',
        `"${c.inquiry}"`,
        c.date,
        c.status
    ]);
    
    const csv = [headers, ...rows].map(row => row.join(',')).join('\n');
    
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `naveen_customers_${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
    URL.revokeObjectURL(url);
    
    alert(`✅ Exported ${customers.length} customers to CSV!`);
}

// ============================================
// UI HELPER FUNCTIONS
// ============================================

function showLoadingMessage(message) {
    const overlay = document.createElement('div');
    overlay.id = 'backup-loading-overlay';
    overlay.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        right: 0;
        bottom: 0;
        background: rgba(0, 0, 0, 0.7);
        display: flex;
        align-items: center;
        justify-content: center;
        z-index: 10000;
    `;
    
    const messageBox = document.createElement('div');
    messageBox.style.cssText = `
        background: white;
        padding: 2rem;
        border-radius: 10px;
        text-align: center;
        box-shadow: 0 4px 20px rgba(0, 0, 0, 0.3);
    `;
    
    messageBox.innerHTML = `
        <div style="font-size: 3rem; margin-bottom: 1rem;">⏳</div>
        <h3 style="margin: 0 0 0.5rem 0;">${message}</h3>
        <p style="color: #666; margin: 0;">Please wait...</p>
    `;
    
    overlay.appendChild(messageBox);
    document.body.appendChild(overlay);
    
    return overlay;
}

function hideLoadingMessage(overlay) {
    if (overlay && overlay.parentNode) {
        overlay.parentNode.removeChild(overlay);
    }
}

// ============================================
// UI INTEGRATION
// ============================================

/**
 * Add backup buttons to the admin dashboard
 */
function addBackupButtonsToUI() {
    // Add to top bar
    const topBar = document.querySelector('.top-bar');
    if (topBar) {
        const buttonContainer = document.createElement('div');
        buttonContainer.style.cssText = 'display: flex; gap: 0.5rem; margin-left: auto; margin-right: 1rem;';
        
        // Google Sheets Backup button
        const backupBtn = document.createElement('button');
        backupBtn.className = 'btn btn-primary';
        backupBtn.innerHTML = '💾 Backup to Sheets';
        backupBtn.onclick = backupAdminDataToSheets;
        backupBtn.title = 'Backup all data to Google Sheets';
        
        // CSV Export dropdown
        const exportBtn = document.createElement('button');
        exportBtn.className = 'btn btn-secondary';
        exportBtn.innerHTML = '📥 Export CSV';
        exportBtn.onclick = function() {
            const menu = document.getElementById('export-menu');
            menu.style.display = menu.style.display === 'block' ? 'none' : 'block';
        };
        exportBtn.title = 'Export data to CSV files';
        
        buttonContainer.appendChild(backupBtn);
        buttonContainer.appendChild(exportBtn);
        
        const userInfo = topBar.querySelector('.user-info');
        if (userInfo) {
            topBar.insertBefore(buttonContainer, userInfo);
        } else {
            topBar.appendChild(buttonContainer);
        }
        
        // Add export dropdown menu
        const exportMenu = document.createElement('div');
        exportMenu.id = 'export-menu';
        exportMenu.style.cssText = `
            display: none;
            position: absolute;
            right: 1rem;
            top: 4rem;
            background: white;
            border: 1px solid #ddd;
            border-radius: 5px;
            box-shadow: 0 2px 10px rgba(0,0,0,0.1);
            z-index: 1000;
        `;
        exportMenu.innerHTML = `
            <div style="padding: 0.5rem;">
                <button onclick="exportProductsToCSV()" style="display: block; width: 100%; padding: 0.5rem; border: none; background: none; text-align: left; cursor: pointer;">📦 Export Products</button>
                <button onclick="exportOrdersToCSV()" style="display: block; width: 100%; padding: 0.5rem; border: none; background: none; text-align: left; cursor: pointer;">🛒 Export Orders</button>
                <button onclick="exportCustomersToCSV()" style="display: block; width: 100%; padding: 0.5rem; border: none; background: none; text-align: left; cursor: pointer;">👥 Export Customers</button>
            </div>
        `;
        document.body.appendChild(exportMenu);
        
        // Close menu when clicking outside
        document.addEventListener('click', function(e) {
            if (!e.target.closest('#export-menu') && !e.target.closest('button[onclick*="export-menu"]')) {
                exportMenu.style.display = 'none';
            }
        });
    }
}

// ============================================
// INITIALIZATION
// ============================================

// Add buttons when page loads
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', addBackupButtonsToUI);
} else {
    addBackupButtonsToUI();
}

// Make functions globally available
window.backupAdminDataToSheets = backupAdminDataToSheets;
window.loadAdminDataFromSheets = loadAdminDataFromSheets;
window.exportProductsToCSV = exportProductsToCSV;
window.exportOrdersToCSV = exportOrdersToCSV;
window.exportCustomersToCSV = exportCustomersToCSV;

console.log('✅ Admin backup integration loaded');
