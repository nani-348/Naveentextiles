// Google Apps Script Template for Daily Data Management
// Copy this code to your Google Apps Script project

// Main function to handle POST requests
function doPost(e) {
  try {
    const data = JSON.parse(e.postData.contents);
    
    // Handle different request types
    switch(data.type) {
      case 'daily_backup':
        return handleDailyBackup(data);
      
      case 'admin_backup':
        return handleAdminBackup(data);
      
      case 'sale':
        return handleSale(data);
      
      case 'investment':
        return handleInvestment(data);
      
      case 'update':
        return handleUpdate(data);
      
      case 'delete':
        return handleDelete(data);
      
      default:
        return createResponse('error', 'Unknown request type');
    }
    
  } catch (error) {
    Logger.log('Error in doPost: ' + error.toString());
    return createResponse('error', error.toString());
  }
}

// Handle GET requests (for loading data)
function doGet(e) {
  try {
    const sheet = e.parameter.sheet;
    
    if (sheet === 'sales') {
      return getSalesData();
    } else if (sheet === 'investment') {
      return getInvestmentData();
    } else if (sheet === 'inventory') {
      return getInventoryData();
    } else if (sheet === 'products') {
      return getAdminProducts();
    } else if (sheet === 'orders') {
      return getAdminOrders();
    } else if (sheet === 'customers') {
      return getAdminCustomers();
    }
    
    return createResponse('error', 'Invalid sheet parameter');
    
  } catch (error) {
    Logger.log('Error in doGet: ' + error.toString());
    return createResponse('error', error.toString());
  }
}

// ============================================
// DAILY BACKUP HANDLER
// ============================================

function handleDailyBackup(data) {
  try {
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const backupDate = data.backupDate;
    const sheetName = 'Backup_' + backupDate;
    
    // Create or get backup sheet
    let backupSheet = ss.getSheetByName(sheetName);
    if (backupSheet) {
      // Clear existing content
      backupSheet.clear();
    } else {
      // Create new sheet
      backupSheet = ss.insertSheet(sheetName);
    }
    
    let currentRow = 1;
    
    // ===== SALES DATA =====
    backupSheet.getRange(currentRow, 1).setValue('SALES DATA - ' + backupDate);
    backupSheet.getRange(currentRow, 1).setFontWeight('bold').setFontSize(14);
    currentRow += 2;
    
    // Sales headers
    const salesHeaders = ['ID', 'Date', 'Time', 'Item Name', 'Quantity', 'Price', 'Customer', 'Total'];
    backupSheet.getRange(currentRow, 1, 1, salesHeaders.length).setValues([salesHeaders]);
    backupSheet.getRange(currentRow, 1, 1, salesHeaders.length).setFontWeight('bold').setBackground('#667eea').setFontColor('#ffffff');
    currentRow++;
    
    // Sales data
    if (data.salesData && data.salesData.length > 0) {
      data.salesData.forEach(sale => {
        backupSheet.getRange(currentRow, 1, 1, 8).setValues([[
          sale.id,
          sale.date,
          sale.time || '',
          sale.itemName,
          sale.quantity,
          sale.price,
          sale.customer || '',
          sale.total
        ]]);
        currentRow++;
      });
    } else {
      backupSheet.getRange(currentRow, 1).setValue('No sales data');
      currentRow++;
    }
    
    currentRow += 2; // Empty rows
    
    // ===== INVESTMENT DATA =====
    backupSheet.getRange(currentRow, 1).setValue('INVESTMENT DATA - ' + backupDate);
    backupSheet.getRange(currentRow, 1).setFontWeight('bold').setFontSize(14);
    currentRow += 2;
    
    // Investment headers
    const investHeaders = ['ID', 'Date', 'Time', 'Item Name', 'Quantity', 'Cost', 'Supplier', 'Total'];
    backupSheet.getRange(currentRow, 1, 1, investHeaders.length).setValues([investHeaders]);
    backupSheet.getRange(currentRow, 1, 1, investHeaders.length).setFontWeight('bold').setBackground('#f44336').setFontColor('#ffffff');
    currentRow++;
    
    // Investment data
    if (data.investmentData && data.investmentData.length > 0) {
      data.investmentData.forEach(inv => {
        backupSheet.getRange(currentRow, 1, 1, 8).setValues([[
          inv.id,
          inv.date,
          inv.time || '',
          inv.itemName,
          inv.quantity,
          inv.cost,
          inv.supplier || '',
          inv.total
        ]]);
        currentRow++;
      });
    } else {
      backupSheet.getRange(currentRow, 1).setValue('No investment data');
      currentRow++;
    }
    
    currentRow += 2; // Empty rows
    
    // ===== EXPENSE DATA =====
    backupSheet.getRange(currentRow, 1).setValue('EXPENSE DATA - ' + backupDate);
    backupSheet.getRange(currentRow, 1).setFontWeight('bold').setFontSize(14);
    currentRow += 2;
    
    // Expense headers
    const expenseHeaders = ['ID', 'Date', 'Category', 'Amount', 'Description'];
    backupSheet.getRange(currentRow, 1, 1, expenseHeaders.length).setValues([expenseHeaders]);
    backupSheet.getRange(currentRow, 1, 1, expenseHeaders.length).setFontWeight('bold').setBackground('#ff9800').setFontColor('#ffffff');
    currentRow++;
    
    // Expense data
    if (data.expenseData && data.expenseData.length > 0) {
      data.expenseData.forEach(exp => {
        backupSheet.getRange(currentRow, 1, 1, 5).setValues([[
          exp.id,
          exp.date,
          exp.category,
          exp.amount,
          exp.description || ''
        ]]);
        currentRow++;
      });
    } else {
      backupSheet.getRange(currentRow, 1).setValue('No expense data');
      currentRow++;
    }
    
    currentRow += 2; // Empty rows
    
    // ===== PAYMENT DATA =====
    backupSheet.getRange(currentRow, 1).setValue('PAYMENT DATA - ' + backupDate);
    backupSheet.getRange(currentRow, 1).setFontWeight('bold').setFontSize(14);
    currentRow += 2;
    
    // Payment headers
    const paymentHeaders = ['ID', 'Date', 'Customer', 'Total Amount', 'Paid Amount', 'Pending Amount', 'Status', 'Notes'];
    backupSheet.getRange(currentRow, 1, 1, paymentHeaders.length).setValues([paymentHeaders]);
    backupSheet.getRange(currentRow, 1, 1, paymentHeaders.length).setFontWeight('bold').setBackground('#4caf50').setFontColor('#ffffff');
    currentRow++;
    
    // Payment data
    if (data.paymentData && data.paymentData.length > 0) {
      data.paymentData.forEach(payment => {
        backupSheet.getRange(currentRow, 1, 1, 8).setValues([[
          payment.id,
          payment.date,
          payment.customer,
          payment.totalAmount,
          payment.paidAmount,
          payment.pendingAmount,
          payment.status,
          payment.notes || ''
        ]]);
        currentRow++;
      });
    } else {
      backupSheet.getRange(currentRow, 1).setValue('No payment data');
      currentRow++;
    }
    
    currentRow += 2; // Empty rows
    
    // ===== INVENTORY SNAPSHOT =====
    backupSheet.getRange(currentRow, 1).setValue('INVENTORY SNAPSHOT - ' + backupDate);
    backupSheet.getRange(currentRow, 1).setFontWeight('bold').setFontSize(14);
    currentRow += 2;
    
    // Inventory headers
    const inventoryHeaders = ['Item Name', 'Quantity', 'Last Updated'];
    backupSheet.getRange(currentRow, 1, 1, inventoryHeaders.length).setValues([inventoryHeaders]);
    backupSheet.getRange(currentRow, 1, 1, inventoryHeaders.length).setFontWeight('bold').setBackground('#9c27b0').setFontColor('#ffffff');
    currentRow++;
    
    // Inventory data
    if (data.inventoryData && data.inventoryData.length > 0) {
      data.inventoryData.forEach(item => {
        backupSheet.getRange(currentRow, 1, 1, 3).setValues([[
          item.name,
          item.quantity,
          item.lastUpdated
        ]]);
        currentRow++;
      });
    } else {
      backupSheet.getRange(currentRow, 1).setValue('No inventory data');
      currentRow++;
    }
    
    // Format the sheet
    backupSheet.autoResizeColumns(1, 8);
    backupSheet.setFrozenRows(0);
    
    // Add summary at the top
    backupSheet.insertRowBefore(1);
    const summaryText = 'Daily Backup - ' + backupDate + ' | Created: ' + new Date().toLocaleString();
    backupSheet.getRange(1, 1).setValue(summaryText);
    backupSheet.getRange(1, 1).setFontWeight('bold').setFontSize(12).setBackground('#e0e0e0');
    
    Logger.log('Daily backup completed successfully for ' + backupDate);
    
    return createResponse('success', 'Daily backup completed successfully');
    
  } catch (error) {
    Logger.log('Error in handleDailyBackup: ' + error.toString());
    return createResponse('error', error.toString());
  }
}

// ============================================
// ADMIN BACKUP HANDLER
// ============================================

function handleAdminBackup(data) {
  try {
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const backupDate = data.backupDate ? data.backupDate.split('T')[0] : new Date().toISOString().split('T')[0];
    
    // ===== PRODUCTS SHEET =====
    let productsSheet = ss.getSheetByName('Admin_Products');
    if (!productsSheet) {
      productsSheet = ss.insertSheet('Admin_Products');
    } else {
      productsSheet.clear();
    }
    
    // Products Headers
    const productHeaders = [
      'ID', 'Name', 'Category', 'Price', 'Sale Price', 'Cost', 
      'Stock', 'SKU', 'Brand', 'Description', 'Sizes', 'Colors', 
      'Tags', 'Reviews Enabled', 'Rating', 'Sales Count', 'Date Added'
    ];
    productsSheet.getRange(1, 1, 1, productHeaders.length).setValues([productHeaders]);
    productsSheet.getRange(1, 1, 1, productHeaders.length)
      .setFontWeight('bold')
      .setBackground('#667eea')
      .setFontColor('#ffffff');
    
    // Products Data
    if (data.products && data.products.length > 0) {
      let row = 2;
      data.products.forEach(p => {
        productsSheet.getRange(row, 1, 1, 17).setValues([[
          p.id || '',
          p.name || '',
          p.category || '',
          p.price || 0,
          p.salePrice || '',
          p.cost || '',
          p.stock || 0,
          p.sku || '',
          p.brand || '',
          p.description || '',
          p.sizes || '',
          p.colors || '',
          p.tags || '',
          p.reviewsEnabled ? 'Yes' : 'No',
          p.rating || 0,
          p.salesCount || 0,
          p.dateAdded || ''
        ]]);
        row++;
      });
    }
    
    productsSheet.autoResizeColumns(1, productHeaders.length);
    
    // ===== ORDERS SHEET =====
    let ordersSheet = ss.getSheetByName('Admin_Orders');
    if (!ordersSheet) {
      ordersSheet = ss.insertSheet('Admin_Orders');
    } else {
      ordersSheet.clear();
    }
    
    // Orders Headers
    const orderHeaders = ['Order ID', 'Customer Name', 'Phone', 'Products', 'Total', 'Date', 'Status'];
    ordersSheet.getRange(1, 1, 1, orderHeaders.length).setValues([orderHeaders]);
    ordersSheet.getRange(1, 1, 1, orderHeaders.length)
      .setFontWeight('bold')
      .setBackground('#4caf50')
      .setFontColor('#ffffff');
    
    // Orders Data
    if (data.orders && data.orders.length > 0) {
      let row = 2;
      data.orders.forEach(o => {
        const products = o.items ? o.items.map(i => `${i.name} (${i.quantity}x)`).join('; ') : '';
        ordersSheet.getRange(row, 1, 1, 7).setValues([[
          o.id || '',
          o.customerName || '',
          o.customerPhone || '',
          products,
          o.total || 0,
          o.date || '',
          o.status || ''
        ]]);
        row++;
      });
    }
    
    ordersSheet.autoResizeColumns(1, orderHeaders.length);
    
    // ===== CUSTOMERS SHEET =====
    let customersSheet = ss.getSheetByName('Admin_Customers');
    if (!customersSheet) {
      customersSheet = ss.insertSheet('Admin_Customers');
    } else {
      customersSheet.clear();
    }
    
    // Customers Headers
    const customerHeaders = ['ID', 'Name', 'Phone', 'Email', 'Inquiry', 'Date', 'Status'];
    customersSheet.getRange(1, 1, 1, customerHeaders.length).setValues([customerHeaders]);
    customersSheet.getRange(1, 1, 1, customerHeaders.length)
      .setFontWeight('bold')
      .setBackground('#ff9800')
      .setFontColor('#ffffff');
    
    // Customers Data
    if (data.customers && data.customers.length > 0) {
      let row = 2;
      data.customers.forEach(c => {
        customersSheet.getRange(row, 1, 1, 7).setValues([[
          c.id || '',
          c.name || '',
          c.phone || '',
          c.email || '',
          c.inquiry || '',
          c.date || '',
          c.status || ''
        ]]);
        row++;
      });
    }
    
    customersSheet.autoResizeColumns(1, customerHeaders.length);
    
    // ===== SUMMARY SHEET =====
    let summarySheet = ss.getSheetByName('Admin_Backup_Summary');
    if (!summarySheet) {
      summarySheet = ss.insertSheet('Admin_Backup_Summary');
    }
    
    // Add backup summary at the top
    summarySheet.getRange(1, 1).setValue('Last Backup: ' + new Date().toLocaleString());
    summarySheet.getRange(2, 1).setValue('Products: ' + (data.products ? data.products.length : 0));
    summarySheet.getRange(3, 1).setValue('Orders: ' + (data.orders ? data.orders.length : 0));
    summarySheet.getRange(4, 1).setValue('Customers: ' + (data.customers ? data.customers.length : 0));
    
    if (data.stats) {
      summarySheet.getRange(5, 1).setValue('Total Revenue: ₹' + (data.stats.totalRevenue || 0));
    }
    
    summarySheet.getRange(1, 1, 5, 1).setFontWeight('bold');
    summarySheet.autoResizeColumns(1, 1);
    
    Logger.log('Admin backup completed successfully: ' + backupDate);
    
    return createResponse('success', 'Admin data backed up successfully');
    
  } catch (error) {
    Logger.log('Error in handleAdminBackup: ' + error.toString());
    return createResponse('error', error.toString());
  }
}

// ============================================
// REGULAR DATA HANDLERS (Keep your existing code)
// ============================================

function handleSale(data) {
  try {
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const sheet = ss.getSheetByName('Sales');
    
    if (!sheet) {
      return createResponse('error', 'Sales sheet not found');
    }
    
    sheet.appendRow([
      data.id,
      data.date,
      data.time || '',
      data.itemName,
      data.quantity,
      data.price,
      data.customer || '',
      data.total
    ]);
    
    return createResponse('success', 'Sale recorded');
    
  } catch (error) {
    Logger.log('Error in handleSale: ' + error.toString());
    return createResponse('error', error.toString());
  }
}

function handleInvestment(data) {
  try {
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const sheet = ss.getSheetByName('Investment');
    
    if (!sheet) {
      return createResponse('error', 'Investment sheet not found');
    }
    
    sheet.appendRow([
      data.id,
      data.date,
      data.time || '',
      data.itemName,
      data.quantity,
      data.cost,
      data.supplier || '',
      data.total
    ]);
    
    return createResponse('success', 'Investment recorded');
    
  } catch (error) {
    Logger.log('Error in handleInvestment: ' + error.toString());
    return createResponse('error', error.toString());
  }
}

function handleUpdate(data) {
  // Implement update logic based on your needs
  return createResponse('success', 'Update completed');
}

function handleDelete(data) {
  // Implement delete logic based on your needs
  return createResponse('success', 'Delete completed');
}

// ============================================
// DATA RETRIEVAL FUNCTIONS
// ============================================

function getSalesData() {
  try {
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const sheet = ss.getSheetByName('Sales');
    
    if (!sheet) {
      return createResponse('error', 'Sales sheet not found');
    }
    
    const data = sheet.getDataRange().getValues();
    const headers = data[0];
    const rows = data.slice(1);
    
    const salesData = rows.map(row => {
      const obj = {};
      headers.forEach((header, index) => {
        obj[header] = row[index];
      });
      return obj;
    });
    
    return ContentService.createTextOutput(JSON.stringify(salesData))
      .setMimeType(ContentService.MimeType.JSON);
    
  } catch (error) {
    Logger.log('Error in getSalesData: ' + error.toString());
    return createResponse('error', error.toString());
  }
}

function getInvestmentData() {
  try {
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const sheet = ss.getSheetByName('Investment');
    
    if (!sheet) {
      return createResponse('error', 'Investment sheet not found');
    }
    
    const data = sheet.getDataRange().getValues();
    const headers = data[0];
    const rows = data.slice(1);
    
    const investmentData = rows.map(row => {
      const obj = {};
      headers.forEach((header, index) => {
        obj[header] = row[index];
      });
      return obj;
    });
    
    return ContentService.createTextOutput(JSON.stringify(investmentData))
      .setMimeType(ContentService.MimeType.JSON);
    
  } catch (error) {
    Logger.log('Error in getInvestmentData: ' + error.toString());
    return createResponse('error', error.toString());
  }
}

function getInventoryData() {
  try {
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const sheet = ss.getSheetByName('Inventory');
    
    if (!sheet) {
      return createResponse('error', 'Inventory sheet not found');
    }
    
    const data = sheet.getDataRange().getValues();
    const headers = data[0];
    const rows = data.slice(1);
    
    const inventoryData = rows.map(row => {
      const obj = {};
      headers.forEach((header, index) => {
        obj[header] = row[index];
      });
      return obj;
    });
    
    return ContentService.createTextOutput(JSON.stringify(inventoryData))
      .setMimeType(ContentService.MimeType.JSON);
    
  } catch (error) {
    Logger.log('Error in getInventoryData: ' + error.toString());
    return createResponse('error', error.toString());
  }
}

// ============================================
// ADMIN DATA RETRIEVAL FUNCTIONS
// ============================================

function getAdminProducts() {
  try {
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const sheet = ss.getSheetByName('Admin_Products');
    
    if (!sheet) {
      return ContentService.createTextOutput(JSON.stringify([]))
        .setMimeType(ContentService.MimeType.JSON);
    }
    
    const data = sheet.getDataRange().getValues();
    if (data.length <= 1) {
      return ContentService.createTextOutput(JSON.stringify([]))
        .setMimeType(ContentService.MimeType.JSON);
    }
    
    const headers = data[0];
    const rows = data.slice(1);
    
    const products = rows.map(row => {
      const obj = {};
      headers.forEach((header, index) => {
        obj[header] = row[index];
      });
      return obj;
    });
    
    return ContentService.createTextOutput(JSON.stringify(products))
      .setMimeType(ContentService.MimeType.JSON);
    
  } catch (error) {
    Logger.log('Error in getAdminProducts: ' + error.toString());
    return createResponse('error', error.toString());
  }
}

function getAdminOrders() {
  try {
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const sheet = ss.getSheetByName('Admin_Orders');
    
    if (!sheet) {
      return ContentService.createTextOutput(JSON.stringify([]))
        .setMimeType(ContentService.MimeType.JSON);
    }
    
    const data = sheet.getDataRange().getValues();
    if (data.length <= 1) {
      return ContentService.createTextOutput(JSON.stringify([]))
        .setMimeType(ContentService.MimeType.JSON);
    }
    
    const headers = data[0];
    const rows = data.slice(1);
    
    const orders = rows.map(row => {
      const obj = {};
      headers.forEach((header, index) => {
        obj[header] = row[index];
      });
      return obj;
    });
    
    return ContentService.createTextOutput(JSON.stringify(orders))
      .setMimeType(ContentService.MimeType.JSON);
    
  } catch (error) {
    Logger.log('Error in getAdminOrders: ' + error.toString());
    return createResponse('error', error.toString());
  }
}

function getAdminCustomers() {
  try {
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const sheet = ss.getSheetByName('Admin_Customers');
    
    if (!sheet) {
      return ContentService.createTextOutput(JSON.stringify([]))
        .setMimeType(ContentService.MimeType.JSON);
    }
    
    const data = sheet.getDataRange().getValues();
    if (data.length <= 1) {
      return ContentService.createTextOutput(JSON.stringify([]))
        .setMimeType(ContentService.MimeType.JSON);
    }
    
    const headers = data[0];
    const rows = data.slice(1);
    
    const customers = rows.map(row => {
      const obj = {};
      headers.forEach((header, index) => {
        obj[header] = row[index];
      });
      return obj;
    });
    
    return ContentService.createTextOutput(JSON.stringify(customers))
      .setMimeType(ContentService.MimeType.JSON);
    
  } catch (error) {
    Logger.log('Error in getAdminCustomers: ' + error.toString());
    return createResponse('error', error.toString());
  }
}

// ============================================
// HELPER FUNCTIONS
// ============================================

function createResponse(status, message) {
  return ContentService.createTextOutput(JSON.stringify({
    status: status,
    message: message,
    timestamp: new Date().toISOString()
  })).setMimeType(ContentService.MimeType.JSON);
}

// ============================================
// DEPLOYMENT INSTRUCTIONS
// ============================================

/*
1. Copy this entire code to your Google Apps Script project
2. Save the project
3. Deploy as Web App:
   - Click "Deploy" > "New deployment"
   - Select type: "Web app"
   - Execute as: "Me"
   - Who has access: "Anyone"
   - Click "Deploy"
4. Copy the Web App URL
5. Paste the URL in script.js as GOOGLE_SCRIPT_URL
6. Test with manual backup button

REQUIRED SHEETS IN YOUR GOOGLE SPREADSHEET:
- Sales (with headers: ID, Date, Time, Item Name, Quantity, Price, Customer, Total)
- Investment (with headers: ID, Date, Time, Item Name, Quantity, Cost, Supplier, Total)
- Inventory (with headers: Item Name, Quantity, Last Updated)

BACKUP SHEETS:
- Created automatically with name: Backup_YYYY-MM-DD
- One sheet per day
- Contains all data from that day

TESTING:
1. Use manual backup button in dashboard
2. Check if new backup sheet is created
3. Verify data is properly formatted
4. Check Google Apps Script logs for errors
*/
