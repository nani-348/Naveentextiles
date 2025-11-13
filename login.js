// Login credentials
const VALID_EMAIL = 'Naveen143@gmail.com';
const VALID_PASSWORD = 'anchor naveen';

// Check if already logged in
if (sessionStorage.getItem('isLoggedIn') === 'true') {
    window.location.href = 'index.html';
}

document.getElementById('loginForm').addEventListener('submit', function(e) {
    e.preventDefault();
    
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;
    const errorMessage = document.getElementById('errorMessage');
    
    // Validate credentials
    if (email === VALID_EMAIL && password === VALID_PASSWORD) {
        // Set session
        sessionStorage.setItem('isLoggedIn', 'true');
        sessionStorage.setItem('userEmail', email);
        
        // Show selection modal
        showDashboardSelection();
    } else {
        // Show error
        errorMessage.textContent = 'Invalid email or password!';
        errorMessage.classList.add('show');
        
        // Hide error after 3 seconds
        setTimeout(() => {
            errorMessage.classList.remove('show');
        }, 3000);
        
        // Clear password field
        document.getElementById('password').value = '';
    }
});


// Show dashboard selection
function showDashboardSelection() {
    // Check if there's a return URL
    const returnTo = sessionStorage.getItem('returnTo');
    
    // If coming from a specific page, redirect there
    if (returnTo) {
        sessionStorage.removeItem('returnTo');
        window.location.href = returnTo;
        return;
    }
    
    // Otherwise show selection modal
    const modal = document.createElement('div');
    modal.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background: rgba(0, 0, 0, 0.8);
        display: flex;
        align-items: center;
        justify-content: center;
        z-index: 1000;
        animation: fadeIn 0.3s ease;
    `;
    
    modal.innerHTML = `
        <div style="
            background: white;
            padding: 3rem;
            border-radius: 20px;
            max-width: 500px;
            width: 90%;
            text-align: center;
            animation: slideUp 0.3s ease;
        ">
            <h2 style="margin-bottom: 1rem; color: #2D3436;">Select Dashboard</h2>
            <p style="color: #636E72; margin-bottom: 2rem;">Choose which dashboard you want to access</p>
            
            <div style="display: flex; flex-direction: column; gap: 1rem;">
                <button onclick="window.location.href='admin-dashboard.html'" style="
                    padding: 1.5rem;
                    background: linear-gradient(135deg, #6C5CE7, #5F4DD1);
                    color: white;
                    border: none;
                    border-radius: 12px;
                    font-size: 1.1rem;
                    font-weight: 600;
                    cursor: pointer;
                    transition: all 0.3s ease;
                ">
                    🛍️ Product Management Dashboard
                    <div style="font-size: 0.9rem; opacity: 0.9; margin-top: 0.5rem;">
                        Manage products, inventory, and e-commerce
                    </div>
                </button>
                
                <button onclick="window.location.href='management.html'" style="
                    padding: 1.5rem;
                    background: linear-gradient(135deg, #00B894, #00A383);
                    color: white;
                    border: none;
                    border-radius: 12px;
                    font-size: 1.1rem;
                    font-weight: 600;
                    cursor: pointer;
                    transition: all 0.3s ease;
                ">
                    💼 Business Management System
                    <div style="font-size: 0.9rem; opacity: 0.9; margin-top: 0.5rem;">
                        Sales, investments, expenses, and reports
                    </div>
                </button>
            </div>
        </div>
    `;
    
    document.body.appendChild(modal);
}
