// Admin Authentication System with Supabase
class AdminAuth {
    constructor() {
        this.isAuthenticated = false;
        this.adminUser = null;
        
        // Wait for Supabase to be ready
        this.waitForSupabase();
    }

    // Wait for Supabase to be initialized
    async waitForSupabase() {
        if (window.SupabaseAPI && window.handleSupabaseError) {
            this.initialize();
        } else {
            setTimeout(() => this.waitForSupabase(), 100);
        }
    }

    // Initialize after Supabase is ready
    async initialize() {
        await this.checkAuthStatus();
        this.setupEventListeners();

    }

    // Check if user is already authenticated
    async checkAuthStatus() {
        try {
            const adminUser = await window.SupabaseAPI.getCurrentAdminUser();
            if (adminUser) {
                this.isAuthenticated = true;
                this.adminUser = adminUser;
                this.showAdminPanel();
                return;
            }
        } catch (error) {
            console.error('Error checking auth status:', error);
        }
        
        // Clear invalid session
        this.logout();
    }

    // Setup event listeners
    setupEventListeners() {
        const loginForm = document.getElementById('admin-login-form');
        const logoutBtn = document.getElementById('logout-btn');
        
        if (loginForm) {
            loginForm.addEventListener('submit', (e) => this.handleLogin(e));
        }
        
        if (logoutBtn) {
            logoutBtn.addEventListener('click', () => this.logout());
        }
    }

    // Handle login form submission
    async handleLogin(e) {
        e.preventDefault();
        
        const formData = new FormData(e.target);
        const email = formData.get('email').toLowerCase().trim();
        const password = formData.get('password');
        
        // Validate email format
        if (!this.isValidEmail(email)) {
            this.showNotification('Por favor ingresa una dirección de correo válida.', 'error');
            return;
        }
        
        // Show loading state
        const loginBtn = document.querySelector('.admin-login-btn');
        loginBtn.classList.add('loading');
        loginBtn.disabled = true;
        
        try {
            // Authenticate with Supabase
            const authResult = await window.SupabaseAPI.authenticateAdmin(email, password);
            
            if (authResult) {
                this.isAuthenticated = true;
                this.adminUser = authResult.adminUser;
                this.showAdminPanel();
                this.showNotification('¡Inicio de sesión exitoso! Bienvenido al panel administrativo.', 'success');
            }
        } catch (error) {
            console.error('Login error:', error);
            this.showNotification(error.message || 'Credenciales inválidas. Por favor intenta de nuevo.', 'error');
        } finally {
            // Reset loading state
            loginBtn.classList.remove('loading');
            loginBtn.disabled = false;
        }
    }



    // Validate email format
    isValidEmail(email) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
    }



    // Show admin panel
    showAdminPanel() {
        const loginCard = document.querySelector('.admin-login-card');
        const adminPanel = document.getElementById('admin-panel');
        const adminName = document.getElementById('admin-name');
        
        if (loginCard) loginCard.style.display = 'none';
        if (adminPanel) adminPanel.style.display = 'block';
        if (adminName && this.adminUser) {
            adminName.textContent = this.adminUser.email.split('@')[0];
        }
    }

    // Show login form
    showLoginForm() {
        const loginCard = document.querySelector('.admin-login-card');
        const adminPanel = document.getElementById('admin-panel');
        
        if (loginCard) loginCard.style.display = 'block';
        if (adminPanel) adminPanel.style.display = 'none';
        
        // Clear form
        const form = document.getElementById('admin-login-form');
        if (form) form.reset();
    }

    // Logout
    async logout() {
        try {
            await window.SupabaseAPI.signOutAdmin();
        } catch (error) {
            console.error('Logout error:', error);
        }
        
        this.isAuthenticated = false;
        this.adminUser = null;
        this.showLoginForm();
                    this.showNotification('Has cerrado sesión.', 'info');
    }

    // Show notification
    showNotification(message, type = 'info') {
        const notification = document.getElementById('admin-notification');
        if (!notification) return;
        
        notification.textContent = message;
        notification.className = `admin-notification ${type}`;
        notification.classList.add('show');
        
        setTimeout(() => {
            notification.classList.remove('show');
        }, 3000);
    }


}

// Initialize admin authentication
let adminAuth;

document.addEventListener('DOMContentLoaded', () => {
    adminAuth = new AdminAuth();
});

// Global functions for onclick handlers
function closeNotification() {
    const notification = document.getElementById('admin-notification');
    if (notification) {
        notification.classList.remove('show');
    }
}
