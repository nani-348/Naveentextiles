// Check authentication - redirect to login if not authenticated
if (sessionStorage.getItem('isLoggedIn') !== 'true') {
    sessionStorage.setItem('returnTo', 'management.html');
    window.location.href = 'login.html';
}

// Google Sheets Configuration - Easy Method (No Console Required)
// Paste your Google Apps Script Web App URL here
// Example: 'https://script.google.com/macros/s/XXXXX/exec'
const GOOGLE_SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbz0egEENsqiz69ytqQSbXFDinanbL1q17dC3X9fIsPiHsUlJjyWCCCvBc6Y_HU5r9Ph/exec';

// Old method (keep for backward compatibility)
const SHEET_ID = 'YOUR_GOOGLE_SHEET_ID';
const API_KEY = 'YOUR_GOOGLE_API_KEY';
const SALES_RANGE = 'Sales!A:F';
const INVESTMENT_RANGE = 'Investment!A:F';
const INVENTORY_RANGE = 'Inventory!A:D';

// Local storage fallback
let salesData = JSON.parse(localStorage.getItem('salesData')) || [];
let investmentData = JSON.parse(localStorage.getItem('investmentData')) || [];
let inventoryData = JSON.parse(localStorage.getItem('inventoryData')) || [];
let expenseData = JSON.parse(localStorage.getItem('expenseData')) || [];
let paymentData = JSON.parse(localStorage.getItem('paymentData')) || [];

// Chart instances
let salesInvestmentChart = null;
let profitPieChart = null;
let dailyRevenueChart = null;
let topItemsChart = null;

// Current filter settings
let currentFilter = {
    period: 'month',
    startDate: null,
    endDate: null
};

// Initialize app
document.addEventListener('DOMContentLoaded', function() {
    updateDate();
    loadData();
    setupEventListeners();
    updateDashboard();
    initializeCharts();
});

// Landing page functions
function selectSection(section) {
    document.getElementById('landingPage').style.display = 'none';
    document.getElementById('mainApp').style.display = 'block';
    
    // Show the selected section
    showTab(section);
    
    // Update active tab button
    const buttons = document.querySelectorAll('.tab-btn');
    buttons.forEach(btn => btn.classList.remove('active'));
    
    const targetBtn = Array.from(buttons).find(btn => 
        btn.textContent.toLowerCase().includes(section)
    );
    if (targetBtn) {
        targetBtn.classList.add('active');
    }
}

function goBackToLanding() {
    document.getElementById('mainApp').style.display = 'none';
    document.getElementById('landingPage').style.display = 'flex';
}

function logout() {
    if (confirm('Are you sure you want to logout?')) {
        sessionStorage.clear();
        window.location.href = 'login.html';
    }
}

function updateDate() {
    const dateElement = document.getElementById('currentDate');
    const now = new Date();
    dateElement.textContent = now.toLocaleDateString('en-IN', { 
        weekday: 'long', 
        year: 'numeric', 
        month: 'long', 
        day: 'numeric' 
    });
}

function setupEventListeners() {
    document.getElementById('salesForm').addEventListener('submit', handleSaleSubmit);
    document.getElementById('investmentForm').addEventListener('submit', handleInvestmentSubmit);
    document.getElementById('expenseForm').addEventListener('submit', handleExpenseSubmit);
    document.getElementById('paymentForm').addEventListener('submit', handlePaymentSubmit);
    
    // Set current time as default
    setCurrentTime();
    
    // Initialize report dropdowns
    initializeReportFilters();
    
    // Set default expense date
    document.getElementById('expenseDate').valueAsDate = new Date();
    document.getElementById('paymentDate').valueAsDate = new Date();
}

function setCurrentTime() {
    const now = new Date();
    const hours = String(now.getHours()).padStart(2, '0');
    const minutes = String(now.getMinutes()).padStart(2, '0');
    const currentTime = `${hours}:${minutes}`;
    
    const saleTime = document.getElementById('saleTime');
    const investTime = document.getElementById('investTime');
    
    if (saleTime) saleTime.value = currentTime;
    if (investTime) investTime.value = currentTime;
}

function calculateSaleTotal() {
    const quantity = parseFloat(document.getElementById('saleQuantity').value) || 0;
    const price = parseFloat(document.getElementById('salePrice').value) || 0;
    const total = quantity * price;
    
    document.getElementById('saleTotalDisplay').textContent = 
        `₹${total.toLocaleString('en-IN', {minimumFractionDigits: 2, maximumFractionDigits: 2})}`;
}

function calculateInvestmentTotal() {
    const quantity = parseFloat(document.getElementById('investQuantity').value) || 0;
    const cost = parseFloat(document.getElementById('investCost').value) || 0;
    const total = quantity * cost;
    
    document.getElementById('investTotalDisplay').textContent = 
        `₹${total.toLocaleString('en-IN', {minimumFractionDigits: 2, maximumFractionDigits: 2})}`;
}

function showTab(tabName) {
    // Hide all tabs
    const tabs = document.querySelectorAll('.tab-content');
    tabs.forEach(tab => tab.classList.remove('active'));
    
    // Remove active class from all buttons
    const buttons = document.querySelectorAll('.tab-btn');
    buttons.forEach(btn => btn.classList.remove('active'));
    
    // Show selected tab
    document.getElementById(tabName).classList.add('active');
    event.target.classList.add('active');
    
    // Load data for the tab
    if (tabName === 'sales') {
        displaySalesTable();
    } else if (tabName === 'investment') {
        displayInvestmentTable();
    } else if (tabName === 'stock') {
        displayStockDashboard();
    } else if (tabName === 'reports') {
        generateReport();
    } else if (tabName === 'analytics') {
        displayProfitMarginAnalysis();
        displayTopCustomers();
        displaySupplierPerformance();
    } else if (tabName === 'expenses') {
        displayExpenseTable();
        displayExpenseSummary();
    } else if (tabName === 'payments') {
        displayPaymentTable();
    } else if (tabName === 'inventory') {
        displayInventoryTable();
    }
}

function handleSaleSubmit(e) {
    e.preventDefault();
    
    const saleDate = new Date();
    const timeValue = document.getElementById('saleTime').value;
    if (timeValue) {
        const [hours, minutes] = timeValue.split(':');
        saleDate.setHours(parseInt(hours), parseInt(minutes), 0, 0);
    }
    
    const sale = {
        id: Date.now(),
        date: saleDate.toISOString(),
        time: timeValue,
        itemName: document.getElementById('saleItemName').value,
        quantity: parseInt(document.getElementById('saleQuantity').value),
        price: parseFloat(document.getElementById('salePrice').value),
        customer: document.getElementById('customerName').value,
        total: parseInt(document.getElementById('saleQuantity').value) * parseFloat(document.getElementById('salePrice').value)
    };
    
    salesData.push(sale);
    
    // Save to Google Sheets (new method or old method)
    if (GOOGLE_SCRIPT_URL && GOOGLE_SCRIPT_URL !== '') {
        saveSaleToGoogleScript(sale);
    } else {
        saveSaleToSheet(sale);
    }
    
    updateInventory(sale.itemName, -sale.quantity);
    
    localStorage.setItem('salesData', JSON.stringify(salesData));
    
    showNotification('Sale recorded successfully!');
    e.target.reset();
    setCurrentTime();
    calculateSaleTotal();
    updateDashboard();
    displaySalesTable();
}

function handleInvestmentSubmit(e) {
    e.preventDefault();
    
    const investDate = new Date();
    const timeValue = document.getElementById('investTime').value;
    if (timeValue) {
        const [hours, minutes] = timeValue.split(':');
        investDate.setHours(parseInt(hours), parseInt(minutes), 0, 0);
    }
    
    const investment = {
        id: Date.now(),
        date: investDate.toISOString(),
        time: timeValue,
        itemName: document.getElementById('investItemName').value,
        quantity: parseInt(document.getElementById('investQuantity').value),
        cost: parseFloat(document.getElementById('investCost').value),
        supplier: document.getElementById('supplierName').value,
        total: parseInt(document.getElementById('investQuantity').value) * parseFloat(document.getElementById('investCost').value)
    };
    
    investmentData.push(investment);
    
    // Save to Google Sheets (new method or old method)
    if (GOOGLE_SCRIPT_URL && GOOGLE_SCRIPT_URL !== '') {
        saveInvestmentToGoogleScript(investment);
    } else {
        saveInvestmentToSheet(investment);
    }
    
    updateInventory(investment.itemName, investment.quantity);
    
    localStorage.setItem('investmentData', JSON.stringify(investmentData));
    
    showNotification('Investment recorded successfully!');
    e.target.reset();
    setCurrentTime();
    calculateInvestmentTotal();
    updateDashboard();
    displayInvestmentTable();
}

function updateInventory(itemName, quantityChange) {
    const existingItem = inventoryData.find(item => item.name.toLowerCase() === itemName.toLowerCase());
    
    if (existingItem) {
        existingItem.quantity += quantityChange;
        existingItem.lastUpdated = new Date().toISOString();
    } else {
        inventoryData.push({
            name: itemName,
            quantity: quantityChange > 0 ? quantityChange : 0,
            lastUpdated: new Date().toISOString()
        });
    }
    
    localStorage.setItem('inventoryData', JSON.stringify(inventoryData));
    
    // Update stock dashboard if it's visible
    updateStockDashboardIfVisible();
}

function updateDashboard() {
    // Get filtered data
    const filteredSales = getFilteredData(salesData);
    const filteredInvestments = getFilteredData(investmentData);
    
    // Calculate totals
    const totalSales = filteredSales.reduce((sum, sale) => sum + sale.total, 0);
    const totalInvestment = filteredInvestments.reduce((sum, inv) => sum + inv.total, 0);
    const netProfit = totalSales - totalInvestment;
    const itemsSold = filteredSales.reduce((sum, sale) => sum + sale.quantity, 0);
    
    // Update UI with Indian currency format
    document.getElementById('totalSales').textContent = `₹${totalSales.toLocaleString('en-IN', {minimumFractionDigits: 2, maximumFractionDigits: 2})}`;
    document.getElementById('totalInvestment').textContent = `₹${totalInvestment.toLocaleString('en-IN', {minimumFractionDigits: 2, maximumFractionDigits: 2})}`;
    document.getElementById('netProfit').textContent = `₹${netProfit.toLocaleString('en-IN', {minimumFractionDigits: 2, maximumFractionDigits: 2})}`;
    document.getElementById('itemsSold').textContent = itemsSold;
    
    // Update profit card color
    const profitCard = document.querySelector('.profit-card .stat-value');
    if (profitCard) {
        profitCard.style.color = netProfit >= 0 ? 'white' : '#ffcdd2';
    }
    
    // Display recent transactions
    displayRecentTransactions();
    
    // Update charts if they exist
    if (salesInvestmentChart) {
        updateCharts();
    }
}

function displayRecentTransactions() {
    const container = document.getElementById('recentTransactions');
    const allTransactions = [
        ...salesData.map(s => ({...s, type: 'sale'})),
        ...investmentData.map(i => ({...i, type: 'investment'}))
    ].sort((a, b) => new Date(b.date) - new Date(a.date)).slice(0, 10);
    
    if (allTransactions.length === 0) {
        container.innerHTML = '<p style="color: #999;">No transactions yet</p>';
        return;
    }
    
    container.innerHTML = allTransactions.map(trans => `
        <div class="transaction-item ${trans.type}">
            <div class="transaction-info">
                <h4>${trans.itemName}</h4>
                <p>${new Date(trans.date).toLocaleDateString('en-IN')} - ${trans.type === 'sale' ? trans.customer || 'Walk-in' : trans.supplier || 'Supplier'}</p>
            </div>
            <div class="transaction-amount">
                ${trans.type === 'sale' ? '+' : '-'}₹${trans.total.toLocaleString('en-IN', {minimumFractionDigits: 2, maximumFractionDigits: 2})}
            </div>
        </div>
    `).join('');
}

function displaySalesTable() {
    const container = document.getElementById('salesTable');
    
    if (salesData.length === 0) {
        container.innerHTML = '<p style="color: #999;">No sales recorded yet</p>';
        const totalEl = document.getElementById('salesHistoryTotal');
        const itemsEl = document.getElementById('salesHistoryItems');
        if (totalEl) totalEl.textContent = '₹0.00';
        if (itemsEl) itemsEl.textContent = '0';
        return;
    }
    
    const sortedSales = [...salesData].sort((a, b) => new Date(b.date) - new Date(a.date));
    
    // Calculate totals
    const totalAmount = sortedSales.reduce((sum, sale) => sum + sale.total, 0);
    const totalItems = sortedSales.reduce((sum, sale) => sum + sale.quantity, 0);
    
    const totalEl = document.getElementById('salesHistoryTotal');
    const itemsEl = document.getElementById('salesHistoryItems');
    if (totalEl) {
        totalEl.textContent = `₹${totalAmount.toLocaleString('en-IN', {minimumFractionDigits: 2, maximumFractionDigits: 2})}`;
    }
    if (itemsEl) {
        itemsEl.textContent = totalItems;
    }
    
    container.innerHTML = `
        <div class="table-wrapper">
            <table>
                <thead>
                    <tr>
                        <th>Date</th>
                        <th>Time</th>
                        <th>Item</th>
                        <th>Quantity</th>
                        <th>Price</th>
                        <th>Customer</th>
                        <th>Total</th>
                        <th>Actions</th>
                    </tr>
                </thead>
                <tbody>
                    ${sortedSales.map((sale, index) => `
                        <tr>
                            <td>${new Date(sale.date).toLocaleDateString('en-IN')}</td>
                            <td>${sale.time || new Date(sale.date).toLocaleTimeString('en-IN', {hour: '2-digit', minute: '2-digit'})}</td>
                            <td>${sale.itemName}</td>
                            <td>${sale.quantity}</td>
                            <td>₹${sale.price.toLocaleString('en-IN', {minimumFractionDigits: 2, maximumFractionDigits: 2})}</td>
                            <td>${sale.customer || 'Walk-in'}</td>
                            <td><strong>₹${sale.total.toLocaleString('en-IN', {minimumFractionDigits: 2, maximumFractionDigits: 2})}</strong></td>
                            <td>
                                <div class="action-buttons">
                                    <button class="btn-edit" onclick="editSale(${sale.id})">Edit</button>
                                    <button class="btn-delete" onclick="deleteSale(${sale.id})">Delete</button>
                                </div>
                            </td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        </div>
    `;
}

function displayInvestmentTable() {
    const container = document.getElementById('investmentTable');
    
    if (investmentData.length === 0) {
        container.innerHTML = '<p style="color: #999;">No investments recorded yet</p>';
        const totalEl = document.getElementById('investmentHistoryTotal');
        const itemsEl = document.getElementById('investmentHistoryItems');
        if (totalEl) totalEl.textContent = '₹0.00';
        if (itemsEl) itemsEl.textContent = '0';
        return;
    }
    
    const sortedInvestments = [...investmentData].sort((a, b) => new Date(b.date) - new Date(a.date));
    
    // Calculate totals
    const totalAmount = sortedInvestments.reduce((sum, inv) => sum + inv.total, 0);
    const totalItems = sortedInvestments.reduce((sum, inv) => sum + inv.quantity, 0);
    
    const totalEl = document.getElementById('investmentHistoryTotal');
    const itemsEl = document.getElementById('investmentHistoryItems');
    if (totalEl) {
        totalEl.textContent = `₹${totalAmount.toLocaleString('en-IN', {minimumFractionDigits: 2, maximumFractionDigits: 2})}`;
    }
    if (itemsEl) {
        itemsEl.textContent = totalItems;
    }
    
    container.innerHTML = `
        <div class="table-wrapper">
            <table>
                <thead>
                    <tr>
                        <th>Date</th>
                        <th>Time</th>
                        <th>Item</th>
                        <th>Quantity</th>
                        <th>Cost</th>
                        <th>Supplier</th>
                        <th>Total</th>
                        <th>Actions</th>
                    </tr>
                </thead>
                <tbody>
                    ${sortedInvestments.map(inv => `
                        <tr>
                            <td>${new Date(inv.date).toLocaleDateString('en-IN')}</td>
                            <td>${inv.time || new Date(inv.date).toLocaleTimeString('en-IN', {hour: '2-digit', minute: '2-digit'})}</td>
                            <td>${inv.itemName}</td>
                            <td>${inv.quantity}</td>
                            <td>₹${inv.cost.toLocaleString('en-IN', {minimumFractionDigits: 2, maximumFractionDigits: 2})}</td>
                            <td>${inv.supplier || 'N/A'}</td>
                            <td><strong>₹${inv.total.toLocaleString('en-IN', {minimumFractionDigits: 2, maximumFractionDigits: 2})}</strong></td>
                            <td>
                                <div class="action-buttons">
                                    <button class="btn-edit" onclick="editInvestment(${inv.id})">Edit</button>
                                    <button class="btn-delete" onclick="deleteInvestment(${inv.id})">Delete</button>
                                </div>
                            </td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        </div>
    `;
}

function displayInventoryTable() {
    const container = document.getElementById('inventoryTable');
    
    if (inventoryData.length === 0) {
        container.innerHTML = '<p style="color: #999;">No inventory items yet</p>';
        return;
    }
    
    const sortedInventory = [...inventoryData].sort((a, b) => a.name.localeCompare(b.name));
    
    container.innerHTML = `
        <div class="table-wrapper">
            <table>
                <thead>
                    <tr>
                        <th>Item Name</th>
                        <th>Quantity</th>
                        <th>Status</th>
                        <th>Last Updated</th>
                    </tr>
                </thead>
                <tbody>
                    ${sortedInventory.map(item => `
                        <tr>
                            <td>${item.name}</td>
                            <td>${item.quantity}</td>
                            <td>
                                <span style="color: ${item.quantity > 10 ? '#4caf50' : item.quantity > 0 ? '#ff9800' : '#f44336'}">
                                    ${item.quantity > 10 ? 'In Stock' : item.quantity > 0 ? 'Low Stock' : 'Out of Stock'}
                                </span>
                            </td>
                            <td>${new Date(item.lastUpdated).toLocaleDateString('en-IN')}</td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        </div>
    `;
}

function showNotification(message, isError = false) {
    const notification = document.getElementById('notification');
    notification.textContent = message;
    notification.className = 'notification show' + (isError ? ' error' : '');
    
    setTimeout(() => {
        notification.classList.remove('show');
    }, 3000);
}

// Google Sheets Integration Functions
function loadData() {
    // Try to load from Google Sheets using new easy method
    if (GOOGLE_SCRIPT_URL && GOOGLE_SCRIPT_URL !== '') {
        loadFromGoogleScript();
    }
    // Fallback to old method
    else if (SHEET_ID !== 'YOUR_GOOGLE_SHEET_ID' && API_KEY !== 'YOUR_GOOGLE_API_KEY') {
        loadFromGoogleSheets();
    }
}

async function loadFromGoogleSheets() {
    try {
        // Load Sales
        const salesResponse = await fetch(
            `https://sheets.googleapis.com/v4/spreadsheets/${SHEET_ID}/values/${SALES_RANGE}?key=${API_KEY}`
        );
        const salesJson = await salesResponse.json();
        
        if (salesJson.values && salesJson.values.length > 1) {
            salesData = salesJson.values.slice(1).map(row => ({
                id: parseInt(row[0]),
                date: row[1],
                itemName: row[2],
                quantity: parseInt(row[3]),
                price: parseFloat(row[4]),
                customer: row[5],
                total: parseFloat(row[6])
            }));
        }
        
        // Load Investments
        const investResponse = await fetch(
            `https://sheets.googleapis.com/v4/spreadsheets/${SHEET_ID}/values/${INVESTMENT_RANGE}?key=${API_KEY}`
        );
        const investJson = await investResponse.json();
        
        if (investJson.values && investJson.values.length > 1) {
            investmentData = investJson.values.slice(1).map(row => ({
                id: parseInt(row[0]),
                date: row[1],
                itemName: row[2],
                quantity: parseInt(row[3]),
                cost: parseFloat(row[4]),
                supplier: row[5],
                total: parseFloat(row[6])
            }));
        }
        
        updateDashboard();
    } catch (error) {
        console.log('Using local storage:', error.message);
    }
}

async function saveSaleToSheet(sale) {
    if (SHEET_ID === 'YOUR_GOOGLE_SHEET_ID' || API_KEY === 'YOUR_GOOGLE_API_KEY') {
        return;
    }
    
    try {
        const values = [[
            sale.id,
            sale.date,
            sale.itemName,
            sale.quantity,
            sale.price,
            sale.customer,
            sale.total
        ]];
        
        await fetch(
            `https://sheets.googleapis.com/v4/spreadsheets/${SHEET_ID}/values/${SALES_RANGE}:append?valueInputOption=RAW&key=${API_KEY}`,
            {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ values })
            }
        );
    } catch (error) {
        console.log('Could not save to Google Sheets:', error.message);
    }
}

async function saveInvestmentToSheet(investment) {
    if (SHEET_ID === 'YOUR_GOOGLE_SHEET_ID' || API_KEY === 'YOUR_GOOGLE_API_KEY') {
        return;
    }
    
    try {
        const values = [[
            investment.id,
            investment.date,
            investment.itemName,
            investment.quantity,
            investment.cost,
            investment.supplier,
            investment.total
        ]];
        
        await fetch(
            `https://sheets.googleapis.com/v4/spreadsheets/${SHEET_ID}/values/${INVESTMENT_RANGE}:append?valueInputOption=RAW&key=${API_KEY}`,
            {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ values })
            }
        );
    } catch (error) {
        console.log('Could not save to Google Sheets:', error.message);
    }
}


// Filter Functions
function applyFilters() {
    const period = document.getElementById('timePeriodFilter').value;
    const startDate = document.getElementById('startDate').value;
    const endDate = document.getElementById('endDate').value;
    
    currentFilter = {
        period: period,
        startDate: startDate ? new Date(startDate) : null,
        endDate: endDate ? new Date(endDate) : null
    };
    
    updateDashboard();
    updateCharts();
}

function resetFilters() {
    document.getElementById('timePeriodFilter').value = 'month';
    document.getElementById('startDate').value = '';
    document.getElementById('endDate').value = '';
    
    currentFilter = {
        period: 'month',
        startDate: null,
        endDate: null
    };
    
    updateDashboard();
    updateCharts();
}

function getFilteredData(data) {
    const now = new Date();
    
    return data.filter(item => {
        const itemDate = new Date(item.date);
        
        // Custom date range
        if (currentFilter.startDate && currentFilter.endDate) {
            return itemDate >= currentFilter.startDate && itemDate <= currentFilter.endDate;
        }
        
        // Predefined periods
        switch(currentFilter.period) {
            case 'today':
                return itemDate.toDateString() === now.toDateString();
            case 'week':
                const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
                return itemDate >= weekAgo;
            case 'month':
                return itemDate.getMonth() === now.getMonth() && 
                       itemDate.getFullYear() === now.getFullYear();
            case 'year':
                return itemDate.getFullYear() === now.getFullYear();
            case 'all':
                return true;
            default:
                return true;
        }
    });
}

function getPeriodLabel() {
    if (currentFilter.startDate && currentFilter.endDate) {
        return 'Custom Range';
    }
    
    switch(currentFilter.period) {
        case 'today': return 'Today';
        case 'week': return 'This Week';
        case 'month': return 'This Month';
        case 'year': return 'This Year';
        case 'all': return 'All Time';
        default: return 'This Month';
    }
}

// Initialize Charts
function initializeCharts() {
    const ctx1 = document.getElementById('salesInvestmentChart');
    const ctx2 = document.getElementById('profitPieChart');
    const ctx3 = document.getElementById('dailyRevenueChart');
    const ctx4 = document.getElementById('topItemsChart');
    
    if (ctx1) {
        salesInvestmentChart = new Chart(ctx1, {
            type: 'line',
            data: {
                labels: [],
                datasets: [{
                    label: 'Sales',
                    data: [],
                    borderColor: '#667eea',
                    backgroundColor: 'rgba(102, 126, 234, 0.1)',
                    tension: 0.4
                }, {
                    label: 'Investment',
                    data: [],
                    borderColor: '#f44336',
                    backgroundColor: 'rgba(244, 67, 54, 0.1)',
                    tension: 0.4
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: true,
                plugins: {
                    legend: { display: true }
                }
            }
        });
    }
    
    if (ctx2) {
        profitPieChart = new Chart(ctx2, {
            type: 'doughnut',
            data: {
                labels: ['Sales', 'Investment', 'Profit'],
                datasets: [{
                    data: [0, 0, 0],
                    backgroundColor: ['#667eea', '#f44336', '#4caf50']
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: true,
                plugins: {
                    legend: { position: 'bottom' }
                }
            }
        });
    }
    
    if (ctx3) {
        dailyRevenueChart = new Chart(ctx3, {
            type: 'bar',
            data: {
                labels: [],
                datasets: [{
                    label: 'Daily Revenue',
                    data: [],
                    backgroundColor: '#667eea'
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: true,
                plugins: {
                    legend: { display: false }
                }
            }
        });
    }
    
    if (ctx4) {
        topItemsChart = new Chart(ctx4, {
            type: 'bar',
            data: {
                labels: [],
                datasets: [{
                    label: 'Quantity Sold',
                    data: [],
                    backgroundColor: '#38ef7d'
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: true,
                indexAxis: 'y',
                plugins: {
                    legend: { display: false }
                }
            }
        });
    }
    
    updateCharts();
}

// Update Charts with Data
function updateCharts() {
    const filteredSales = getFilteredData(salesData);
    const filteredInvestments = getFilteredData(investmentData);
    
    // Update Sales vs Investment Chart
    if (salesInvestmentChart) {
        const dailyData = getDailyData(filteredSales, filteredInvestments);
        salesInvestmentChart.data.labels = dailyData.labels;
        salesInvestmentChart.data.datasets[0].data = dailyData.sales;
        salesInvestmentChart.data.datasets[1].data = dailyData.investments;
        salesInvestmentChart.update();
    }
    
    // Update Profit Pie Chart
    if (profitPieChart) {
        const totalSales = filteredSales.reduce((sum, s) => sum + s.total, 0);
        const totalInvestment = filteredInvestments.reduce((sum, i) => sum + i.total, 0);
        const profit = totalSales - totalInvestment;
        
        profitPieChart.data.datasets[0].data = [totalSales, totalInvestment, profit > 0 ? profit : 0];
        profitPieChart.update();
    }
    
    // Update Daily Revenue Chart
    if (dailyRevenueChart) {
        const revenueData = getDailyRevenue(filteredSales);
        dailyRevenueChart.data.labels = revenueData.labels;
        dailyRevenueChart.data.datasets[0].data = revenueData.values;
        dailyRevenueChart.update();
    }
    
    // Update Top Items Chart
    if (topItemsChart) {
        const topItems = getTopSellingItems(filteredSales);
        topItemsChart.data.labels = topItems.labels;
        topItemsChart.data.datasets[0].data = topItems.values;
        topItemsChart.update();
    }
    
    // Update Analytics Cards
    updateAnalytics(filteredSales, filteredInvestments);
}

function getDailyData(sales, investments) {
    const dataMap = new Map();
    
    sales.forEach(sale => {
        const date = new Date(sale.date).toLocaleDateString('en-IN', { month: 'short', day: 'numeric' });
        if (!dataMap.has(date)) {
            dataMap.set(date, { sales: 0, investments: 0 });
        }
        dataMap.get(date).sales += sale.total;
    });
    
    investments.forEach(inv => {
        const date = new Date(inv.date).toLocaleDateString('en-IN', { month: 'short', day: 'numeric' });
        if (!dataMap.has(date)) {
            dataMap.set(date, { sales: 0, investments: 0 });
        }
        dataMap.get(date).investments += inv.total;
    });
    
    const sortedDates = Array.from(dataMap.keys()).slice(-10);
    
    return {
        labels: sortedDates,
        sales: sortedDates.map(date => dataMap.get(date).sales),
        investments: sortedDates.map(date => dataMap.get(date).investments)
    };
}

function getDailyRevenue(sales) {
    const revenueMap = new Map();
    
    sales.forEach(sale => {
        const date = new Date(sale.date).toLocaleDateString('en-IN', { month: 'short', day: 'numeric' });
        revenueMap.set(date, (revenueMap.get(date) || 0) + sale.total);
    });
    
    const sortedDates = Array.from(revenueMap.keys()).slice(-7);
    
    return {
        labels: sortedDates,
        values: sortedDates.map(date => revenueMap.get(date))
    };
}

function getTopSellingItems(sales) {
    const itemMap = new Map();
    
    sales.forEach(sale => {
        itemMap.set(sale.itemName, (itemMap.get(sale.itemName) || 0) + sale.quantity);
    });
    
    const sorted = Array.from(itemMap.entries())
        .sort((a, b) => b[1] - a[1])
        .slice(0, 5);
    
    return {
        labels: sorted.map(item => item[0]),
        values: sorted.map(item => item[1])
    };
}

function updateAnalytics(sales, investments) {
    const totalSales = sales.reduce((sum, s) => sum + s.total, 0);
    const totalInvestment = investments.reduce((sum, i) => sum + i.total, 0);
    const profit = totalSales - totalInvestment;
    
    // Average Sale Value
    const avgSale = sales.length > 0 ? totalSales / sales.length : 0;
    document.getElementById('avgSaleValue').textContent = 
        `₹${avgSale.toLocaleString('en-IN', {minimumFractionDigits: 2, maximumFractionDigits: 2})}`;
    
    // Profit Margin
    const margin = totalSales > 0 ? (profit / totalSales * 100) : 0;
    document.getElementById('profitMargin').textContent = `${margin.toFixed(1)}%`;
    document.getElementById('profitMargin').style.color = margin > 0 ? '#4caf50' : '#f44336';
    
    // Total Transactions
    document.getElementById('totalTransactions').textContent = sales.length + investments.length;
    
    // Stock Value (estimated)
    const stockValue = inventoryData.reduce((sum, item) => {
        const lastInvestment = investmentData.find(inv => 
            inv.itemName.toLowerCase() === item.name.toLowerCase()
        );
        return sum + (lastInvestment ? lastInvestment.cost * item.quantity : 0);
    }, 0);
    document.getElementById('stockValue').textContent = 
        `₹${stockValue.toLocaleString('en-IN', {minimumFractionDigits: 2, maximumFractionDigits: 2})}`;
    
    // Update labels
    const periodLabel = getPeriodLabel();
    document.getElementById('salesLabel').textContent = periodLabel;
    document.getElementById('investmentLabel').textContent = periodLabel;
    document.getElementById('profitLabel').textContent = periodLabel;
    document.getElementById('itemsLabel').textContent = periodLabel;
}


// Stock Dashboard Functions
function displayStockDashboard() {
    updateStockSummary();
    displayStockTable();
    displayStockMovements();
}

function updateStockSummary() {
    const totalItems = inventoryData.length;
    const totalQuantity = inventoryData.reduce((sum, item) => sum + item.quantity, 0);
    const lowStockCount = inventoryData.filter(item => item.quantity > 0 && item.quantity <= 10).length;
    const outOfStockCount = inventoryData.filter(item => item.quantity <= 0).length;
    
    document.getElementById('totalStockItems').textContent = totalItems;
    document.getElementById('totalStockQuantity').textContent = totalQuantity;
    document.getElementById('lowStockItems').textContent = lowStockCount;
    document.getElementById('outOfStockItems').textContent = outOfStockCount;
}

function displayStockTable() {
    const container = document.getElementById('stockTable');
    
    if (inventoryData.length === 0) {
        container.innerHTML = '<p style="color: #999;">No stock items yet. Add items through Investment section.</p>';
        return;
    }
    
    const sortedStock = [...inventoryData].sort((a, b) => a.name.localeCompare(b.name));
    
    container.innerHTML = `
        <div class="table-wrapper">
            <table id="stockTableData">
                <thead>
                    <tr>
                        <th>Item Name</th>
                        <th>Current Stock</th>
                        <th>Status</th>
                        <th>Last Purchase</th>
                        <th>Last Sale</th>
                        <th>Last Updated</th>
                    </tr>
                </thead>
                <tbody>
                    ${sortedStock.map(item => {
                        const lastPurchase = investmentData
                            .filter(inv => inv.itemName.toLowerCase() === item.name.toLowerCase())
                            .sort((a, b) => new Date(b.date) - new Date(a.date))[0];
                        
                        const lastSale = salesData
                            .filter(sale => sale.itemName.toLowerCase() === item.name.toLowerCase())
                            .sort((a, b) => new Date(b.date) - new Date(a.date))[0];
                        
                        let statusClass = 'in-stock';
                        let statusText = 'In Stock';
                        if (item.quantity <= 0) {
                            statusClass = 'out-of-stock';
                            statusText = 'Out of Stock';
                        } else if (item.quantity <= 10) {
                            statusClass = 'low-stock';
                            statusText = 'Low Stock';
                        }
                        
                        return `
                            <tr data-status="${statusClass}" data-name="${item.name.toLowerCase()}">
                                <td><strong>${item.name}</strong></td>
                                <td><span style="font-size: 1.2em; font-weight: bold; color: ${item.quantity > 10 ? '#4caf50' : item.quantity > 0 ? '#ff9800' : '#f44336'}">${item.quantity}</span></td>
                                <td><span class="stock-badge ${statusClass}">${statusText}</span></td>
                                <td>${lastPurchase ? new Date(lastPurchase.date).toLocaleDateString('en-IN') : 'N/A'}</td>
                                <td>${lastSale ? new Date(lastSale.date).toLocaleDateString('en-IN') : 'N/A'}</td>
                                <td>${new Date(item.lastUpdated).toLocaleDateString('en-IN')}</td>
                            </tr>
                        `;
                    }).join('')}
                </tbody>
            </table>
        </div>
    `;
}

function filterStockTable() {
    const searchTerm = document.getElementById('stockSearch').value.toLowerCase();
    const statusFilter = document.getElementById('stockStatusFilter').value;
    const table = document.getElementById('stockTableData');
    
    if (!table) return;
    
    const rows = table.querySelectorAll('tbody tr');
    
    rows.forEach(row => {
        const itemName = row.getAttribute('data-name');
        const itemStatus = row.getAttribute('data-status');
        
        let showRow = true;
        
        // Apply search filter
        if (searchTerm && !itemName.includes(searchTerm)) {
            showRow = false;
        }
        
        // Apply status filter
        if (statusFilter !== 'all') {
            if (statusFilter === 'instock' && itemStatus !== 'in-stock') {
                showRow = false;
            } else if (statusFilter === 'low' && itemStatus !== 'low-stock') {
                showRow = false;
            } else if (statusFilter === 'out' && itemStatus !== 'out-of-stock') {
                showRow = false;
            }
        }
        
        row.style.display = showRow ? '' : 'none';
    });
}

function displayStockMovements() {
    const container = document.getElementById('stockMovements');
    
    // Combine sales and investments as stock movements
    const movements = [
        ...investmentData.map(inv => ({
            ...inv,
            type: 'in',
            typeName: 'Stock In (Purchase)',
            quantity: inv.quantity,
            date: inv.date,
            time: inv.time
        })),
        ...salesData.map(sale => ({
            ...sale,
            type: 'out',
            typeName: 'Stock Out (Sale)',
            quantity: -sale.quantity,
            date: sale.date,
            time: sale.time
        }))
    ].sort((a, b) => new Date(b.date) - new Date(a.date)).slice(0, 15);
    
    if (movements.length === 0) {
        container.innerHTML = '<p style="color: #999;">No stock movements yet</p>';
        return;
    }
    
    container.innerHTML = movements.map(movement => `
        <div class="movement-item stock-${movement.type}">
            <div class="movement-info">
                <h4>${movement.itemName}</h4>
                <p>${movement.typeName} - ${new Date(movement.date).toLocaleDateString('en-IN')} ${movement.time ? 'at ' + movement.time : ''}</p>
                <p style="font-size: 0.85em;">${movement.type === 'in' ? 'Supplier: ' + (movement.supplier || 'N/A') : 'Customer: ' + (movement.customer || 'Walk-in')}</p>
            </div>
            <div class="movement-quantity ${movement.type}">
                ${movement.type === 'in' ? '+' : ''}${movement.quantity}
            </div>
        </div>
    `).join('');
}

// Update stock dashboard when inventory changes
function updateStockDashboardIfVisible() {
    const stockTab = document.getElementById('stock');
    if (stockTab && stockTab.classList.contains('active')) {
        displayStockDashboard();
    }
}


// New Easy Google Sheets Integration (No Console Required)
async function loadFromGoogleScript() {
    try {
        // Load Sales
        const salesResponse = await fetch(`${GOOGLE_SCRIPT_URL}?sheet=sales`);
        const salesJson = await salesResponse.json();
        
        if (salesJson && Array.isArray(salesJson)) {
            salesData = salesJson.map(row => ({
                id: row.ID || row.id,
                date: row.Date || row.date,
                time: row.Time || row.time,
                itemName: row['Item Name'] || row.itemName,
                quantity: parseInt(row.Quantity || row.quantity),
                price: parseFloat(row.Price || row.price),
                customer: row.Customer || row.customer,
                total: parseFloat(row.Total || row.total)
            }));
            localStorage.setItem('salesData', JSON.stringify(salesData));
        }
        
        // Load Investments
        const investResponse = await fetch(`${GOOGLE_SCRIPT_URL}?sheet=investment`);
        const investJson = await investResponse.json();
        
        if (investJson && Array.isArray(investJson)) {
            investmentData = investJson.map(row => ({
                id: row.ID || row.id,
                date: row.Date || row.date,
                time: row.Time || row.time,
                itemName: row['Item Name'] || row.itemName,
                quantity: parseInt(row.Quantity || row.quantity),
                cost: parseFloat(row.Cost || row.cost),
                supplier: row.Supplier || row.supplier,
                total: parseFloat(row.Total || row.total)
            }));
            localStorage.setItem('investmentData', JSON.stringify(investmentData));
        }
        
        // Load Inventory
        const inventoryResponse = await fetch(`${GOOGLE_SCRIPT_URL}?sheet=inventory`);
        const inventoryJson = await inventoryResponse.json();
        
        if (inventoryJson && Array.isArray(inventoryJson)) {
            inventoryData = inventoryJson.map(row => ({
                name: row['Item Name'] || row.name,
                quantity: parseInt(row.Quantity || row.quantity),
                lastUpdated: row['Last Updated'] || row.lastUpdated
            }));
            localStorage.setItem('inventoryData', JSON.stringify(inventoryData));
        }
        
        updateDashboard();
        console.log('✅ Data loaded from Google Sheets successfully!');
    } catch (error) {
        console.log('Using local storage:', error.message);
    }
}

async function saveSaleToGoogleScript(sale) {
    if (!GOOGLE_SCRIPT_URL || GOOGLE_SCRIPT_URL === '') {
        return;
    }
    
    try {
        await fetch(GOOGLE_SCRIPT_URL, {
            method: 'POST',
            mode: 'no-cors',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                type: 'sale',
                id: sale.id,
                date: sale.date,
                time: sale.time,
                itemName: sale.itemName,
                quantity: sale.quantity,
                price: sale.price,
                customer: sale.customer,
                total: sale.total
            })
        });
        console.log('✅ Sale saved to Google Sheets');
    } catch (error) {
        console.log('Could not save to Google Sheets:', error.message);
    }
}

async function saveInvestmentToGoogleScript(investment) {
    if (!GOOGLE_SCRIPT_URL || GOOGLE_SCRIPT_URL === '') {
        return;
    }
    
    try {
        await fetch(GOOGLE_SCRIPT_URL, {
            method: 'POST',
            mode: 'no-cors',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                type: 'investment',
                id: investment.id,
                date: investment.date,
                time: investment.time,
                itemName: investment.itemName,
                quantity: investment.quantity,
                cost: investment.cost,
                supplier: investment.supplier,
                total: investment.total
            })
        });
        console.log('✅ Investment saved to Google Sheets');
    } catch (error) {
        console.log('Could not save to Google Sheets:', error.message);
    }
}

async function syncInventoryToGoogleScript() {
    if (!GOOGLE_SCRIPT_URL || GOOGLE_SCRIPT_URL === '') {
        return;
    }
    
    try {
        await fetch(GOOGLE_SCRIPT_URL, {
            method: 'POST',
            mode: 'no-cors',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                type: 'inventory',
                items: inventoryData
            })
        });
        console.log('✅ Inventory synced to Google Sheets');
    } catch (error) {
        console.log('Could not sync inventory:', error.message);
    }
}


// Edit and Delete Functions
let currentEditType = '';
let currentEditId = null;

function editSale(id) {
    const sale = salesData.find(s => s.id === id);
    if (!sale) return;
    
    currentEditType = 'sale';
    currentEditId = id;
    
    const formFields = `
        <div class="form-group">
            <label>Item Name</label>
            <input type="text" id="editItemName" value="${sale.itemName}" required>
        </div>
        <div class="form-group">
            <label>Quantity</label>
            <input type="number" id="editQuantity" value="${sale.quantity}" min="1" required>
        </div>
        <div class="form-group">
            <label>Price per Item (₹)</label>
            <input type="number" id="editPrice" value="${sale.price}" step="0.01" min="0" required>
        </div>
        <div class="form-group">
            <label>Customer Name</label>
            <input type="text" id="editCustomer" value="${sale.customer || ''}">
        </div>
        <div class="form-group">
            <label>Time</label>
            <input type="time" id="editTime" value="${sale.time || ''}">
        </div>
    `;
    
    document.getElementById('editFormFields').innerHTML = formFields;
    document.getElementById('editModal').classList.add('show');
}

function editInvestment(id) {
    const investment = investmentData.find(i => i.id === id);
    if (!investment) return;
    
    currentEditType = 'investment';
    currentEditId = id;
    
    const formFields = `
        <div class="form-group">
            <label>Item Name</label>
            <input type="text" id="editItemName" value="${investment.itemName}" required>
        </div>
        <div class="form-group">
            <label>Quantity</label>
            <input type="number" id="editQuantity" value="${investment.quantity}" min="1" required>
        </div>
        <div class="form-group">
            <label>Cost per Item (₹)</label>
            <input type="number" id="editCost" value="${investment.cost}" step="0.01" min="0" required>
        </div>
        <div class="form-group">
            <label>Supplier</label>
            <input type="text" id="editSupplier" value="${investment.supplier || ''}">
        </div>
        <div class="form-group">
            <label>Time</label>
            <input type="time" id="editTime" value="${investment.time || ''}">
        </div>
    `;
    
    document.getElementById('editFormFields').innerHTML = formFields;
    document.getElementById('editModal').classList.add('show');
}

function closeEditModal() {
    document.getElementById('editModal').classList.remove('show');
    currentEditType = '';
    currentEditId = null;
}

document.getElementById('editForm').addEventListener('submit', function(e) {
    e.preventDefault();
    
    if (currentEditType === 'sale') {
        updateSale();
    } else if (currentEditType === 'investment') {
        updateInvestment();
    }
});

function updateSale() {
    const saleIndex = salesData.findIndex(s => s.id === currentEditId);
    if (saleIndex === -1) return;
    
    const oldSale = salesData[saleIndex];
    
    // Restore old inventory
    updateInventory(oldSale.itemName, oldSale.quantity);
    
    // Update sale data
    const newQuantity = parseInt(document.getElementById('editQuantity').value);
    const newPrice = parseFloat(document.getElementById('editPrice').value);
    
    salesData[saleIndex] = {
        ...oldSale,
        itemName: document.getElementById('editItemName').value,
        quantity: newQuantity,
        price: newPrice,
        customer: document.getElementById('editCustomer').value,
        time: document.getElementById('editTime').value,
        total: newQuantity * newPrice
    };
    
    // Update inventory with new values
    updateInventory(salesData[saleIndex].itemName, -newQuantity);
    
    // Save to storage and Google Sheets
    localStorage.setItem('salesData', JSON.stringify(salesData));
    
    // Update in Google Sheets (modify existing row, not delete and add)
    if (GOOGLE_SCRIPT_URL && GOOGLE_SCRIPT_URL !== '') {
        updateInGoogleSheet('sale', salesData[saleIndex]);
    }
    
    showNotification('Sale updated successfully!');
    closeEditModal();
    displaySalesTable();
    updateDashboard();
    updateCharts(); // Update charts with new data
}

function updateInvestment() {
    const investIndex = investmentData.findIndex(i => i.id === currentEditId);
    if (investIndex === -1) return;
    
    const oldInvestment = investmentData[investIndex];
    
    // Restore old inventory
    updateInventory(oldInvestment.itemName, -oldInvestment.quantity);
    
    // Update investment data
    const newQuantity = parseInt(document.getElementById('editQuantity').value);
    const newCost = parseFloat(document.getElementById('editCost').value);
    
    investmentData[investIndex] = {
        ...oldInvestment,
        itemName: document.getElementById('editItemName').value,
        quantity: newQuantity,
        cost: newCost,
        supplier: document.getElementById('editSupplier').value,
        time: document.getElementById('editTime').value,
        total: newQuantity * newCost
    };
    
    // Update inventory with new values
    updateInventory(investmentData[investIndex].itemName, newQuantity);
    
    // Save to storage and Google Sheets
    localStorage.setItem('investmentData', JSON.stringify(investmentData));
    
    // Update in Google Sheets (modify existing row, not delete and add)
    if (GOOGLE_SCRIPT_URL && GOOGLE_SCRIPT_URL !== '') {
        updateInGoogleSheet('investment', investmentData[investIndex]);
    }
    
    showNotification('Investment updated successfully!');
    closeEditModal();
    displayInvestmentTable();
    updateDashboard();
    updateCharts(); // Update charts with new data
}

function deleteSale(id) {
    if (!confirm('Are you sure you want to delete this sale?')) return;
    
    const saleIndex = salesData.findIndex(s => s.id === id);
    if (saleIndex === -1) return;
    
    const sale = salesData[saleIndex];
    
    // Restore inventory
    updateInventory(sale.itemName, sale.quantity);
    
    // Remove from array
    salesData.splice(saleIndex, 1);
    
    // Save to storage
    localStorage.setItem('salesData', JSON.stringify(salesData));
    
    // Delete from Google Sheets
    if (GOOGLE_SCRIPT_URL && GOOGLE_SCRIPT_URL !== '') {
        deleteFromGoogleSheet('sale', id);
    }
    
    showNotification('Sale deleted successfully!');
    displaySalesTable();
    updateDashboard();
    updateCharts(); // Update charts after deletion
}

function deleteInvestment(id) {
    if (!confirm('Are you sure you want to delete this investment?')) return;
    
    const investIndex = investmentData.findIndex(i => i.id === id);
    if (investIndex === -1) return;
    
    const investment = investmentData[investIndex];
    
    // Restore inventory
    updateInventory(investment.itemName, -investment.quantity);
    
    // Remove from array
    investmentData.splice(investIndex, 1);
    
    // Save to storage
    localStorage.setItem('investmentData', JSON.stringify(investmentData));
    
    // Delete from Google Sheets
    if (GOOGLE_SCRIPT_URL && GOOGLE_SCRIPT_URL !== '') {
        deleteFromGoogleSheet('investment', id);
    }
    
    showNotification('Investment deleted successfully!');
    displayInvestmentTable();
    updateDashboard();
    updateCharts(); // Update charts after deletion
}

async function updateInGoogleSheet(type, data) {
    if (!GOOGLE_SCRIPT_URL || GOOGLE_SCRIPT_URL === '') {
        return;
    }
    
    try {
        await fetch(GOOGLE_SCRIPT_URL, {
            method: 'POST',
            mode: 'no-cors',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                type: 'update',
                dataType: type,
                id: data.id,
                date: data.date,
                time: data.time,
                itemName: data.itemName,
                quantity: data.quantity,
                price: data.price || data.cost,
                customer: data.customer,
                supplier: data.supplier,
                total: data.total
            })
        });
        console.log(`✅ ${type} updated in Google Sheets`);
    } catch (error) {
        console.log('Could not update in Google Sheets:', error.message);
    }
}

async function deleteFromGoogleSheet(type, id) {
    try {
        await fetch(GOOGLE_SCRIPT_URL, {
            method: 'POST',
            mode: 'no-cors',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                type: 'delete',
                dataType: type,
                id: id
            })
        });
        console.log(`✅ ${type} deleted from Google Sheets`);
    } catch (error) {
        console.log('Could not delete from Google Sheets:', error.message);
    }
}


// ============================================
// REPORTS FUNCTIONALITY
// ============================================

function initializeReportFilters() {
    const monthSelect = document.getElementById('reportMonth');
    const yearSelect = document.getElementById('reportYear');
    
    // Populate months
    const months = ['January', 'February', 'March', 'April', 'May', 'June', 
                    'July', 'August', 'September', 'October', 'November', 'December'];
    const currentMonth = new Date().getMonth();
    
    months.forEach((month, index) => {
        const option = document.createElement('option');
        option.value = index;
        option.textContent = month;
        if (index === currentMonth) option.selected = true;
        monthSelect.appendChild(option);
    });
    
    // Populate years
    const currentYear = new Date().getFullYear();
    for (let year = currentYear; year >= currentYear - 5; year--) {
        const option = document.createElement('option');
        option.value = year;
        option.textContent = year;
        yearSelect.appendChild(option);
    }
}

function generateReport() {
    const reportType = document.getElementById('reportType').value;
    const month = parseInt(document.getElementById('reportMonth').value);
    const year = parseInt(document.getElementById('reportYear').value);
    
    let filteredSales, filteredInvestments, filteredExpenses;
    let reportTitle = '';
    
    if (reportType === 'monthly') {
        reportTitle = `Monthly Report - ${getMonthName(month)} ${year}`;
        filteredSales = salesData.filter(s => {
            const date = new Date(s.date);
            return date.getMonth() === month && date.getFullYear() === year;
        });
        filteredInvestments = investmentData.filter(i => {
            const date = new Date(i.date);
            return date.getMonth() === month && date.getFullYear() === year;
        });
        filteredExpenses = expenseData.filter(e => {
            const date = new Date(e.date);
            return date.getMonth() === month && date.getFullYear() === year;
        });
    } else if (reportType === 'yearly') {
        reportTitle = `Yearly Report - ${year}`;
        filteredSales = salesData.filter(s => new Date(s.date).getFullYear() === year);
        filteredInvestments = investmentData.filter(i => new Date(i.date).getFullYear() === year);
        filteredExpenses = expenseData.filter(e => new Date(e.date).getFullYear() === year);
    }
    
    const totalSales = filteredSales.reduce((sum, s) => sum + s.total, 0);
    const totalInvestment = filteredInvestments.reduce((sum, i) => sum + i.total, 0);
    const totalExpenses = filteredExpenses.reduce((sum, e) => sum + e.amount, 0);
    const grossProfit = totalSales - totalInvestment;
    const netProfit = grossProfit - totalExpenses;
    
    const reportHTML = `
        <div class="report-header">
            <h1>Naveen Textiles, Kuppam</h1>
            <h2>${reportTitle}</h2>
            <p>Generated on: ${new Date().toLocaleDateString('en-IN')}</p>
        </div>
        
        <div class="report-section">
            <h3>Financial Summary</h3>
            <table style="width: 100%; border-collapse: collapse;">
                <tr style="background: #f5f5f5;">
                    <td style="padding: 12px; border: 1px solid #ddd;"><strong>Total Sales</strong></td>
                    <td style="padding: 12px; border: 1px solid #ddd; text-align: right;">₹${totalSales.toLocaleString('en-IN', {minimumFractionDigits: 2})}</td>
                </tr>
                <tr>
                    <td style="padding: 12px; border: 1px solid #ddd;"><strong>Total Investment</strong></td>
                    <td style="padding: 12px; border: 1px solid #ddd; text-align: right;">₹${totalInvestment.toLocaleString('en-IN', {minimumFractionDigits: 2})}</td>
                </tr>
                <tr style="background: #f5f5f5;">
                    <td style="padding: 12px; border: 1px solid #ddd;"><strong>Gross Profit</strong></td>
                    <td style="padding: 12px; border: 1px solid #ddd; text-align: right;">₹${grossProfit.toLocaleString('en-IN', {minimumFractionDigits: 2})}</td>
                </tr>
                <tr>
                    <td style="padding: 12px; border: 1px solid #ddd;"><strong>Total Expenses</strong></td>
                    <td style="padding: 12px; border: 1px solid #ddd; text-align: right;">₹${totalExpenses.toLocaleString('en-IN', {minimumFractionDigits: 2})}</td>
                </tr>
                <tr style="background: #e8f5e9;">
                    <td style="padding: 12px; border: 1px solid #ddd;"><strong>Net Profit</strong></td>
                    <td style="padding: 12px; border: 1px solid #ddd; text-align: right; color: #4caf50; font-weight: bold;">₹${netProfit.toLocaleString('en-IN', {minimumFractionDigits: 2})}</td>
                </tr>
            </table>
        </div>
        
        <div class="report-section">
            <h3>Sales Details</h3>
            <p>Total Transactions: ${filteredSales.length}</p>
            <p>Total Items Sold: ${filteredSales.reduce((sum, s) => sum + s.quantity, 0)}</p>
        </div>
        
        <div class="report-section">
            <h3>Investment Details</h3>
            <p>Total Purchases: ${filteredInvestments.length}</p>
            <p>Total Items Purchased: ${filteredInvestments.reduce((sum, i) => sum + i.quantity, 0)}</p>
        </div>
        
        <div class="report-section">
            <h3>Expense Breakdown</h3>
            ${generateExpenseBreakdown(filteredExpenses)}
        </div>
    `;
    
    document.getElementById('reportContent').innerHTML = reportHTML;
}

function generateExpenseBreakdown(expenses) {
    const categories = {};
    expenses.forEach(exp => {
        if (!categories[exp.category]) {
            categories[exp.category] = 0;
        }
        categories[exp.category] += exp.amount;
    });
    
    let html = '<table style="width: 100%; border-collapse: collapse;">';
    for (const [category, amount] of Object.entries(categories)) {
        html += `
            <tr>
                <td style="padding: 10px; border: 1px solid #ddd;">${category}</td>
                <td style="padding: 10px; border: 1px solid #ddd; text-align: right;">₹${amount.toLocaleString('en-IN', {minimumFractionDigits: 2})}</td>
            </tr>
        `;
    }
    html += '</table>';
    return html;
}

function getMonthName(monthIndex) {
    const months = ['January', 'February', 'March', 'April', 'May', 'June', 
                    'July', 'August', 'September', 'October', 'November', 'December'];
    return months[monthIndex];
}

function downloadPDF() {
    window.print();
}

function downloadExcel() {
    const reportContent = document.getElementById('reportContent').innerText;
    const blob = new Blob([reportContent], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Naveen_Textiles_Report_${new Date().toISOString().split('T')[0]}.txt`;
    a.click();
    showNotification('Report downloaded! Open in Excel to format.');
}

function printReport() {
    window.print();
}

// ============================================
// ANALYTICS FUNCTIONALITY
// ============================================

function displayProfitMarginAnalysis() {
    const itemProfits = {};
    
    // Calculate profit for each item
    salesData.forEach(sale => {
        const itemName = sale.itemName.toLowerCase();
        if (!itemProfits[itemName]) {
            itemProfits[itemName] = {
                name: sale.itemName,
                totalSales: 0,
                totalCost: 0,
                quantity: 0
            };
        }
        itemProfits[itemName].totalSales += sale.total;
        itemProfits[itemName].quantity += sale.quantity;
    });
    
    investmentData.forEach(inv => {
        const itemName = inv.itemName.toLowerCase();
        if (itemProfits[itemName]) {
            itemProfits[itemName].totalCost += inv.total;
        }
    });
    
    const profitArray = Object.values(itemProfits).map(item => ({
        ...item,
        profit: item.totalSales - item.totalCost,
        margin: item.totalSales > 0 ? ((item.totalSales - item.totalCost) / item.totalSales * 100) : 0
    })).sort((a, b) => b.profit - a.profit);
    
    const container = document.getElementById('profitMarginTable');
    
    if (profitArray.length === 0) {
        container.innerHTML = '<p style="color: #999;">No data available</p>';
        return;
    }
    
    container.innerHTML = `
        <div class="table-wrapper">
            <table>
                <thead>
                    <tr>
                        <th>Item Name</th>
                        <th>Quantity Sold</th>
                        <th>Total Sales</th>
                        <th>Total Cost</th>
                        <th>Profit</th>
                        <th>Margin %</th>
                    </tr>
                </thead>
                <tbody>
                    ${profitArray.map(item => `
                        <tr>
                            <td><strong>${item.name}</strong></td>
                            <td>${item.quantity}</td>
                            <td>₹${item.totalSales.toLocaleString('en-IN', {minimumFractionDigits: 2})}</td>
                            <td>₹${item.totalCost.toLocaleString('en-IN', {minimumFractionDigits: 2})}</td>
                            <td style="color: ${item.profit >= 0 ? '#4caf50' : '#f44336'}; font-weight: bold;">₹${item.profit.toLocaleString('en-IN', {minimumFractionDigits: 2})}</td>
                            <td><strong>${item.margin.toFixed(1)}%</strong></td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        </div>
    `;
}

function displayTopCustomers() {
    const customerStats = {};
    
    salesData.forEach(sale => {
        const customer = sale.customer || 'Walk-in';
        if (!customerStats[customer]) {
            customerStats[customer] = {
                name: customer,
                totalPurchases: 0,
                totalAmount: 0,
                transactions: 0
            };
        }
        customerStats[customer].totalAmount += sale.total;
        customerStats[customer].totalPurchases += sale.quantity;
        customerStats[customer].transactions++;
    });
    
    const topCustomers = Object.values(customerStats)
        .sort((a, b) => b.totalAmount - a.totalAmount)
        .slice(0, 10);
    
    const container = document.getElementById('topCustomersTable');
    
    if (topCustomers.length === 0) {
        container.innerHTML = '<p style="color: #999;">No customer data available</p>';
        return;
    }
    
    container.innerHTML = `
        <div class="table-wrapper">
            <table>
                <thead>
                    <tr>
                        <th>Rank</th>
                        <th>Customer Name</th>
                        <th>Transactions</th>
                        <th>Items Purchased</th>
                        <th>Total Amount</th>
                    </tr>
                </thead>
                <tbody>
                    ${topCustomers.map((customer, index) => `
                        <tr>
                            <td><strong>${index + 1}</strong></td>
                            <td>${customer.name}</td>
                            <td>${customer.transactions}</td>
                            <td>${customer.totalPurchases}</td>
                            <td><strong>₹${customer.totalAmount.toLocaleString('en-IN', {minimumFractionDigits: 2})}</strong></td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        </div>
    `;
}

function displaySupplierPerformance() {
    const supplierStats = {};
    
    investmentData.forEach(inv => {
        const supplier = inv.supplier || 'Unknown';
        if (!supplierStats[supplier]) {
            supplierStats[supplier] = {
                name: supplier,
                totalOrders: 0,
                totalAmount: 0,
                totalItems: 0
            };
        }
        supplierStats[supplier].totalAmount += inv.total;
        supplierStats[supplier].totalItems += inv.quantity;
        supplierStats[supplier].totalOrders++;
    });
    
    const topSuppliers = Object.values(supplierStats)
        .sort((a, b) => b.totalAmount - a.totalAmount);
    
    const container = document.getElementById('supplierPerformanceTable');
    
    if (topSuppliers.length === 0) {
        container.innerHTML = '<p style="color: #999;">No supplier data available</p>';
        return;
    }
    
    container.innerHTML = `
        <div class="table-wrapper">
            <table>
                <thead>
                    <tr>
                        <th>Rank</th>
                        <th>Supplier Name</th>
                        <th>Total Orders</th>
                        <th>Items Supplied</th>
                        <th>Total Amount</th>
                    </tr>
                </thead>
                <tbody>
                    ${topSuppliers.map((supplier, index) => `
                        <tr>
                            <td><strong>${index + 1}</strong></td>
                            <td>${supplier.name}</td>
                            <td>${supplier.totalOrders}</td>
                            <td>${supplier.totalItems}</td>
                            <td><strong>₹${supplier.totalAmount.toLocaleString('en-IN', {minimumFractionDigits: 2})}</strong></td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        </div>
    `;
}

// ============================================
// EXPENSE TRACKING
// ============================================

function handleExpenseSubmit(e) {
    e.preventDefault();
    
    const expense = {
        id: Date.now(),
        category: document.getElementById('expenseCategory').value,
        amount: parseFloat(document.getElementById('expenseAmount').value),
        date: document.getElementById('expenseDate').value,
        description: document.getElementById('expenseDescription').value
    };
    
    expenseData.push(expense);
    localStorage.setItem('expenseData', JSON.stringify(expenseData));
    
    showNotification('Expense added successfully!');
    e.target.reset();
    document.getElementById('expenseDate').valueAsDate = new Date();
    displayExpenseTable();
    displayExpenseSummary();
}

function displayExpenseTable() {
    const container = document.getElementById('expenseTable');
    
    if (expenseData.length === 0) {
        container.innerHTML = '<p style="color: #999;">No expenses recorded yet</p>';
        return;
    }
    
    const sortedExpenses = [...expenseData].sort((a, b) => new Date(b.date) - new Date(a.date));
    
    container.innerHTML = `
        <div class="table-wrapper">
            <table>
                <thead>
                    <tr>
                        <th>Date</th>
                        <th>Category</th>
                        <th>Description</th>
                        <th>Amount</th>
                        <th>Actions</th>
                    </tr>
                </thead>
                <tbody>
                    ${sortedExpenses.map(exp => `
                        <tr>
                            <td>${new Date(exp.date).toLocaleDateString('en-IN')}</td>
                            <td><strong>${exp.category}</strong></td>
                            <td>${exp.description || '-'}</td>
                            <td><strong>₹${exp.amount.toLocaleString('en-IN', {minimumFractionDigits: 2})}</strong></td>
                            <td>
                                <button class="btn-delete" onclick="deleteExpense(${exp.id})">Delete</button>
                            </td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        </div>
    `;
}

function displayExpenseSummary() {
    const currentMonth = new Date().getMonth();
    const currentYear = new Date().getFullYear();
    
    const monthlyExpenses = expenseData.filter(exp => {
        const expDate = new Date(exp.date);
        return expDate.getMonth() === currentMonth && expDate.getFullYear() === currentYear;
    });
    
    const categories = {};
    monthlyExpenses.forEach(exp => {
        if (!categories[exp.category]) {
            categories[exp.category] = 0;
        }
        categories[exp.category] += exp.amount;
    });
    
    const container = document.getElementById('expenseSummary');
    
    if (Object.keys(categories).length === 0) {
        container.innerHTML = '<p style="color: #999;">No expenses this month</p>';
        return;
    }
    
    container.innerHTML = `
        <div class="expense-categories">
            ${Object.entries(categories).map(([category, amount]) => `
                <div class="expense-category-card">
                    <h4>${category}</h4>
                    <p>₹${amount.toLocaleString('en-IN', {minimumFractionDigits: 2})}</p>
                </div>
            `).join('')}
        </div>
        <div style="margin-top: 20px; padding: 15px; background: #667eea; color: white; border-radius: 8px; text-align: center;">
            <h3>Total Monthly Expenses: ₹${Object.values(categories).reduce((sum, amt) => sum + amt, 0).toLocaleString('en-IN', {minimumFractionDigits: 2})}</h3>
        </div>
    `;
}

function deleteExpense(id) {
    if (!confirm('Are you sure you want to delete this expense?')) return;
    
    const index = expenseData.findIndex(e => e.id === id);
    if (index !== -1) {
        expenseData.splice(index, 1);
        localStorage.setItem('expenseData', JSON.stringify(expenseData));
        showNotification('Expense deleted successfully!');
        displayExpenseTable();
        displayExpenseSummary();
    }
}

// ============================================
// PAYMENT TRACKING
// ============================================

function calculatePending() {
    const total = parseFloat(document.getElementById('paymentTotal').value) || 0;
    const paid = parseFloat(document.getElementById('paymentPaid').value) || 0;
    const pending = total - paid;
    document.getElementById('paymentPending').value = pending.toFixed(2);
    
    // Auto-set status
    const statusSelect = document.getElementById('paymentStatus');
    if (pending === 0) {
        statusSelect.value = 'Paid';
    } else if (paid > 0 && pending > 0) {
        statusSelect.value = 'Partial';
    } else {
        statusSelect.value = 'Pending';
    }
}

function handlePaymentSubmit(e) {
    e.preventDefault();
    
    const payment = {
        id: Date.now(),
        customer: document.getElementById('paymentCustomer').value,
        totalAmount: parseFloat(document.getElementById('paymentTotal').value),
        paidAmount: parseFloat(document.getElementById('paymentPaid').value),
        pendingAmount: parseFloat(document.getElementById('paymentPending').value),
        date: document.getElementById('paymentDate').value,
        status: document.getElementById('paymentStatus').value,
        notes: document.getElementById('paymentNotes').value
    };
    
    paymentData.push(payment);
    localStorage.setItem('paymentData', JSON.stringify(paymentData));
    
    showNotification('Payment record added successfully!');
    e.target.reset();
    document.getElementById('paymentDate').valueAsDate = new Date();
    displayPaymentTable();
    updatePaymentSummary();
}

function displayPaymentTable() {
    const container = document.getElementById('paymentTable');
    
    if (paymentData.length === 0) {
        container.innerHTML = '<p style="color: #999;">No payment records yet</p>';
        updatePaymentSummary();
        return;
    }
    
    const sortedPayments = [...paymentData].sort((a, b) => new Date(b.date) - new Date(a.date));
    
    container.innerHTML = `
        <div class="table-wrapper">
            <table>
                <thead>
                    <tr>
                        <th>Date</th>
                        <th>Customer</th>
                        <th>Total Amount</th>
                        <th>Paid Amount</th>
                        <th>Pending Amount</th>
                        <th>Status</th>
                        <th>Actions</th>
                    </tr>
                </thead>
                <tbody>
                    ${sortedPayments.map(payment => `
                        <tr>
                            <td>${new Date(payment.date).toLocaleDateString('en-IN')}</td>
                            <td><strong>${payment.customer}</strong></td>
                            <td>₹${payment.totalAmount.toLocaleString('en-IN', {minimumFractionDigits: 2})}</td>
                            <td style="color: #4caf50;">₹${payment.paidAmount.toLocaleString('en-IN', {minimumFractionDigits: 2})}</td>
                            <td style="color: #f44336;">₹${payment.pendingAmount.toLocaleString('en-IN', {minimumFractionDigits: 2})}</td>
                            <td><span class="status-badge ${payment.status.toLowerCase()}">${payment.status}</span></td>
                            <td>
                                <button class="btn-delete" onclick="deletePayment(${payment.id})">Delete</button>
                            </td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        </div>
    `;
    
    updatePaymentSummary();
}

function updatePaymentSummary() {
    const totalReceivable = paymentData.reduce((sum, p) => sum + p.totalAmount, 0);
    const totalReceived = paymentData.reduce((sum, p) => sum + p.paidAmount, 0);
    const totalPending = paymentData.reduce((sum, p) => sum + p.pendingAmount, 0);
    
    document.getElementById('totalReceivable').textContent = 
        `₹${totalReceivable.toLocaleString('en-IN', {minimumFractionDigits: 2})}`;
    document.getElementById('totalReceived').textContent = 
        `₹${totalReceived.toLocaleString('en-IN', {minimumFractionDigits: 2})}`;
    document.getElementById('totalPending').textContent = 
        `₹${totalPending.toLocaleString('en-IN', {minimumFractionDigits: 2})}`;
}

function filterPayments() {
    const filter = document.getElementById('paymentStatusFilter').value;
    const rows = document.querySelectorAll('#paymentTable tbody tr');
    
    rows.forEach(row => {
        const statusBadge = row.querySelector('.status-badge');
        if (!statusBadge) return;
        
        const status = statusBadge.textContent;
        if (filter === 'all' || status === filter) {
            row.style.display = '';
        } else {
            row.style.display = 'none';
        }
    });
}

function deletePayment(id) {
    if (!confirm('Are you sure you want to delete this payment record?')) return;
    
    const index = paymentData.findIndex(p => p.id === id);
    if (index !== -1) {
        paymentData.splice(index, 1);
        localStorage.setItem('paymentData', JSON.stringify(paymentData));
        showNotification('Payment record deleted successfully!');
        displayPaymentTable();
    }
}


// ============================================
// DAILY DATA MANAGEMENT
// ============================================

// Check if it's a new day and handle data accordingly
function checkAndHandleNewDay() {
    const lastAccessDate = localStorage.getItem('lastAccessDate');
    const today = new Date().toDateString();
    
    if (lastAccessDate && lastAccessDate !== today) {
        // It's a new day - backup data to Google Sheets if configured
        handleDailyDataBackup();
    }
    
    // Update last access date
    localStorage.setItem('lastAccessDate', today);
}

// Backup yesterday's data to Google Sheets and optionally reset local data
async function handleDailyDataBackup() {
    const shouldBackup = confirm(
        'New day detected! Would you like to:\n\n' +
        '✓ Backup yesterday\'s data to Google Sheets\n' +
        '✓ Start fresh with new data sheets\n\n' +
        'Click OK to backup and reset, or Cancel to continue with existing data.'
    );
    
    if (!shouldBackup) {
        return;
    }
    
    // Check if Google Sheets is configured
    if (!GOOGLE_SCRIPT_URL || GOOGLE_SCRIPT_URL === '') {
        alert('⚠️ Google Sheets not configured!\n\nPlease configure your Google Sheets URL in the script to enable automatic backups.');
        return;
    }
    
    try {
        // Send all data to Google Sheets with a "daily backup" flag
        await backupDailyDataToSheets();
        
        // Ask if user wants to clear local data
        const shouldClear = confirm(
            '✅ Data backed up successfully!\n\n' +
            'Would you like to clear local data and start fresh for today?\n\n' +
            'Note: Your data is safely stored in Google Sheets.'
        );
        
        if (shouldClear) {
            // Clear local data
            salesData = [];
            investmentData = [];
            expenseData = [];
            paymentData = [];
            
            // Save empty arrays
            localStorage.setItem('salesData', JSON.stringify(salesData));
            localStorage.setItem('investmentData', JSON.stringify(investmentData));
            localStorage.setItem('expenseData', JSON.stringify(expenseData));
            localStorage.setItem('paymentData', JSON.stringify(paymentData));
            
            // Keep inventory data (don't reset stock levels)
            
            // Refresh the dashboard
            updateDashboard();
            
            showNotification('✅ Daily reset complete! Starting fresh for today.');
        }
    } catch (error) {
        alert('❌ Error backing up data: ' + error.message);
    }
}

// Backup all data to Google Sheets
async function backupDailyDataToSheets() {
    if (!GOOGLE_SCRIPT_URL || GOOGLE_SCRIPT_URL === '') {
        throw new Error('Google Sheets URL not configured');
    }
    
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const backupDate = yesterday.toISOString().split('T')[0];
    
    try {
        // Send backup request with all data
        await fetch(GOOGLE_SCRIPT_URL, {
            method: 'POST',
            mode: 'no-cors',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                type: 'daily_backup',
                backupDate: backupDate,
                salesData: salesData,
                investmentData: investmentData,
                expenseData: expenseData,
                paymentData: paymentData,
                inventoryData: inventoryData
            })
        });
        
        console.log('✅ Daily backup sent to Google Sheets');
        return true;
    } catch (error) {
        console.error('Error backing up to Google Sheets:', error);
        throw error;
    }
}

// Manual backup function (can be called from UI)
function manualBackupToSheets() {
    if (!GOOGLE_SCRIPT_URL || GOOGLE_SCRIPT_URL === '') {
        alert('⚠️ Google Sheets not configured!\n\nPlease configure your Google Sheets URL in the script.');
        return;
    }
    
    if (confirm('Backup current data to Google Sheets?')) {
        backupDailyDataToSheets()
            .then(() => {
                alert('✅ Data backed up successfully!');
            })
            .catch(error => {
                alert('❌ Error backing up data: ' + error.message);
            });
    }
}

// Add manual backup button functionality
function addManualBackupButton() {
    // Check if button already exists
    if (document.getElementById('manualBackupBtn')) {
        return;
    }
    
    // Add backup button to dashboard
    const dashboardHeader = document.querySelector('#dashboard .dashboard-header');
    if (dashboardHeader) {
        const backupBtn = document.createElement('button');
        backupBtn.id = 'manualBackupBtn';
        backupBtn.className = 'btn-primary';
        backupBtn.innerHTML = '💾 Backup to Google Sheets';
        backupBtn.style.marginLeft = 'auto';
        backupBtn.onclick = manualBackupToSheets;
        dashboardHeader.appendChild(backupBtn);
    }
}

// Initialize daily data management on page load
document.addEventListener('DOMContentLoaded', function() {
    // Check for new day after a short delay to ensure everything is loaded
    setTimeout(() => {
        checkAndHandleNewDay();
        addManualBackupButton();
    }, 1000);
});


// ============================================
// QUANTITY INCREMENT/DECREMENT FUNCTIONS
// ============================================

// Sales Quantity Functions
function incrementSaleQuantity() {
    const input = document.getElementById('saleQuantity');
    const currentValue = parseInt(input.value) || 1;
    input.value = currentValue + 1;
    calculateSaleTotal();
}

function decrementSaleQuantity() {
    const input = document.getElementById('saleQuantity');
    const currentValue = parseInt(input.value) || 1;
    if (currentValue > 1) {
        input.value = currentValue - 1;
        calculateSaleTotal();
    }
}

// Investment Quantity Functions
function incrementInvestQuantity() {
    const input = document.getElementById('investQuantity');
    const currentValue = parseInt(input.value) || 1;
    input.value = currentValue + 1;
    calculateInvestmentTotal();
}

function decrementInvestQuantity() {
    const input = document.getElementById('investQuantity');
    const currentValue = parseInt(input.value) || 1;
    if (currentValue > 1) {
        input.value = currentValue - 1;
        calculateInvestmentTotal();
    }
}

// Validate and handle manual quantity input
function validateQuantityInput(input) {
    let value = parseInt(input.value);
    
    // If empty or invalid, set to 1
    if (isNaN(value) || value < 1) {
        input.value = 1;
    } else {
        input.value = value; // Remove any decimal places
    }
}

// Keyboard support for quantity inputs
document.addEventListener('DOMContentLoaded', function() {
    const saleQtyInput = document.getElementById('saleQuantity');
    const investQtyInput = document.getElementById('investQuantity');
    
    if (saleQtyInput) {
        // Arrow key support
        saleQtyInput.addEventListener('keydown', function(e) {
            if (e.key === 'ArrowUp') {
                e.preventDefault();
                incrementSaleQuantity();
            } else if (e.key === 'ArrowDown') {
                e.preventDefault();
                decrementSaleQuantity();
            }
        });
        
        // Validate on blur (when user clicks away)
        saleQtyInput.addEventListener('blur', function() {
            validateQuantityInput(this);
            calculateSaleTotal();
        });
        
        // Allow only numbers while typing
        saleQtyInput.addEventListener('keypress', function(e) {
            // Allow only numbers
            if (e.key < '0' || e.key > '9') {
                if (e.key !== 'Enter' && e.key !== 'Tab') {
                    e.preventDefault();
                }
            }
        });
        
        // Select all on focus for easy editing
        saleQtyInput.addEventListener('focus', function() {
            this.select();
        });
    }
    
    if (investQtyInput) {
        // Arrow key support
        investQtyInput.addEventListener('keydown', function(e) {
            if (e.key === 'ArrowUp') {
                e.preventDefault();
                incrementInvestQuantity();
            } else if (e.key === 'ArrowDown') {
                e.preventDefault();
                decrementInvestQuantity();
            }
        });
        
        // Validate on blur (when user clicks away)
        investQtyInput.addEventListener('blur', function() {
            validateQuantityInput(this);
            calculateInvestmentTotal();
        });
        
        // Allow only numbers while typing
        investQtyInput.addEventListener('keypress', function(e) {
            // Allow only numbers
            if (e.key < '0' || e.key > '9') {
                if (e.key !== 'Enter' && e.key !== 'Tab') {
                    e.preventDefault();
                }
            }
        });
        
        // Select all on focus for easy editing
        investQtyInput.addEventListener('focus', function() {
            this.select();
        });
    }
});
