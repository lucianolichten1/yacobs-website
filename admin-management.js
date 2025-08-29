// Admin Management System
class AdminManagement {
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
                this.loadAdminUsers();
                return;
            }
        } catch (error) {
            console.error('Error checking auth status:', error);
        }
        
        // Redirect to admin login if not authenticated
        window.location.href = 'admin.html';
    }

    // Setup event listeners
    setupEventListeners() {
        const addAdminForm = document.getElementById('add-admin-form');
        
        if (addAdminForm) {
            addAdminForm.addEventListener('submit', (e) => this.handleAddAdmin(e));
        }
    }

    // Handle add admin form submission
    async handleAddAdmin(e) {
        e.preventDefault();
        
        const formData = new FormData(e.target);
        const email = formData.get('email').toLowerCase().trim();
        const password = formData.get('password');
        const role = formData.get('role');
        
        // Validate email format
        if (!this.isValidEmail(email)) {
            this.showNotification('Please enter a valid email address.', 'error');
            return;
        }
        
        // Validate password strength
        if (password.length < 6) {
            this.showNotification('Password must be at least 6 characters long.', 'error');
            return;
        }
        
        // Show loading state
        const submitBtn = document.querySelector('#add-admin-form .admin-login-btn');
        submitBtn.classList.add('loading');
        submitBtn.disabled = true;
        
        try {
            // Add admin user using Supabase
            const result = await window.SupabaseAPI.addAdminUser(email, password, role);
            
            if (result) {
                this.showNotification('Admin user added successfully!', 'success');
                e.target.reset();
                this.loadAdminUsers(); // Refresh the list
            }
        } catch (error) {
            console.error('Add admin error:', error);
            this.showNotification(error.message || 'Failed to add admin user. Please try again.', 'error');
        } finally {
            // Reset loading state
            submitBtn.classList.remove('loading');
            submitBtn.disabled = false;
        }
    }

    // Load admin users list
    async loadAdminUsers() {
        try {
            const adminUsers = await window.SupabaseAPI.getAdminUsers();
            this.renderAdminUsers(adminUsers);
        } catch (error) {
            console.error('Error loading admin users:', error);
            this.showNotification('Failed to load admin users.', 'error');
        }
    }

    // Render admin users list
    renderAdminUsers(adminUsers) {
        const container = document.getElementById('admin-users-list');
        if (!container) return;

        if (adminUsers.length === 0) {
            container.innerHTML = '<p>No admin users found.</p>';
            return;
        }

        const html = adminUsers.map(user => `
            <div class="admin-item">
                <div class="admin-info">
                    <div class="admin-email">${user.email}</div>
                    <div class="admin-role">${user.role}</div>
                </div>
                <div class="admin-status ${user.is_active ? 'status-active' : 'status-inactive'}">
                    ${user.is_active ? 'Active' : 'Inactive'}
                </div>
            </div>
        `).join('');

        container.innerHTML = html;
    }

    // Validate email format
    isValidEmail(email) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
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

// Initialize admin management
let adminManagement;

document.addEventListener('DOMContentLoaded', () => {
    adminManagement = new AdminManagement();
});

// Global functions for onclick handlers
function closeNotification() {
    const notification = document.getElementById('admin-notification');
    if (notification) {
        notification.classList.remove('show');
    }
}
