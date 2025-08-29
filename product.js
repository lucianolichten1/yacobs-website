// Product Detail Page Functionality
class ProductDetailPage {
    constructor() {
        this.product = null;
        this.relatedProducts = [];
        this.sessionId = window.SessionManager ? window.SessionManager.getSessionId() : 'session_' + Date.now();
        this.quantity = 1;
        
        this.initializePage();
        this.setupEventListeners();
    }

    async initializePage() {
        await this.loadProduct();
        await this.loadRelatedProducts();

    }

    async loadProduct() {
        const productId = this.getProductIdFromURL();
        if (!productId) {
            this.showError('Product not found');
            return;
        }

        try {
            if (window.SupabaseAPI) {
                console.log('🔍 Loading product with ID:', productId);
                this.product = await window.SupabaseAPI.getProduct(productId);
                console.log('📦 Product loaded:', this.product);
                
                if (!this.product) {
                    console.error('❌ Product is null');
                    this.showError('Product not found');
                    return;
                }
                
                this.renderProduct();
            } else {
                console.error('SupabaseAPI not available');
                this.showError('Unable to load product');
            }
        } catch (error) {
            console.error('Error loading product:', error);
            if (window.handleSupabaseError) {
                window.handleSupabaseError(error);
            }
            this.showError('Product not found');
        }
    }

    async loadRelatedProducts() {
        try {
            if (window.SupabaseAPI) {
                const allProducts = await window.SupabaseAPI.getProducts();
                // Filter out current product and get up to 4 related products
                this.relatedProducts = allProducts
                    .filter(p => p.id !== this.product?.id)
                    .slice(0, 4);
                this.renderRelatedProducts();
            }
        } catch (error) {
            console.error('Error loading related products:', error);
        }
    }

    getProductIdFromURL() {
        const urlParams = new URLSearchParams(window.location.search);
        return urlParams.get('id');
    }

    renderProduct() {
        if (!this.product) return;

        const productDetails = document.getElementById('product-details');
        const breadcrumb = document.getElementById('product-name-breadcrumb');
        
        if (breadcrumb) {
            breadcrumb.textContent = this.product.name;
        }

        if (productDetails) {
            productDetails.innerHTML = this.createProductHTML();
        }


    }

    createProductHTML() {
        return `
            <div class="product-image-section">
                <img src="${this.product.image_url || 'https://via.placeholder.com/400x400?text=No+Image'}" 
                     alt="${this.product.name}" 
                     class="product-main-image"
                     onerror="this.src='https://via.placeholder.com/400x400?text=No+Image'">
            </div>
            <div class="product-info-section">
                <h1 class="product-title">${this.product.name}</h1>
                <div class="product-category">${this.product.category}</div>
                <p class="product-description">${this.product.description}</p>
                
                <div class="product-actions">
                    <a href="catalog.html" class="back-to-catalog-btn">
                        ← Volver al Catálogo
                    </a>
                </div>
            </div>
        `;
    }







    renderRelatedProducts() {
        const relatedContainer = document.getElementById('related-products');
        if (!relatedContainer) return;

        if (this.relatedProducts.length === 0) {
            relatedContainer.innerHTML = '<p style="text-align: center; color: #6b7280;">No related products available.</p>';
            return;
        }

        relatedContainer.innerHTML = this.relatedProducts.map(product => this.createRelatedProductHTML(product)).join('');

        // Add click event listeners to related product cards
        this.relatedProducts.forEach(product => {
            const card = document.querySelector(`[data-product-id="${product.id}"]`);
            if (card) {
                card.addEventListener('click', () => {
                    window.location.href = `product.html?id=${product.id}`;
                });
            }
        });
    }

    createRelatedProductHTML(product) {
        return `
            <div class="related-product-card" data-product-id="${product.id}">
                <img src="${product.image_url || 'https://via.placeholder.com/250x200?text=No+Image'}" 
                     alt="${product.name}" 
                     class="related-product-image"
                     onerror="this.src='https://via.placeholder.com/250x200?text=No+Image'">
                <div class="related-product-info">
                    <h3 class="related-product-name">${product.name}</h3>
                    <p class="related-product-category">${product.category}</p>
                    <p class="related-product-description">${product.description}</p>
                </div>
            </div>
        `;
    }



    setupEventListeners() {
        // Add any additional event listeners here
    }

    showNotification(message, type = 'info') {
        // Create notification element
        const notification = document.createElement('div');
        notification.className = `notification ${type}`;
        notification.textContent = message;
        
        // Style the notification
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            padding: 12px 20px;
            border-radius: 8px;
            color: white;
            font-weight: 500;
            z-index: 10000;
            animation: slideIn 0.3s ease-out;
            ${type === 'success' ? 'background-color: #10b981;' : 
              type === 'error' ? 'background-color: #ef4444;' : 
              'background-color: #3b82f6;'}
        `;
        
        // Add animation CSS
        if (!document.getElementById('notification-styles')) {
            const style = document.createElement('style');
            style.id = 'notification-styles';
            style.textContent = `
                @keyframes slideIn {
                    from { transform: translateX(100%); opacity: 0; }
                    to { transform: translateX(0); opacity: 1; }
                }
            `;
            document.head.appendChild(style);
        }
        
        document.body.appendChild(notification);
        
        // Remove after 3 seconds
        setTimeout(() => {
            notification.remove();
        }, 3000);
    }

    showError(message) {
        const productDetails = document.getElementById('product-details');
        if (productDetails) {
            productDetails.innerHTML = `
                <div class="error-message">
                    <h3>Error</h3>
                    <p>${message}</p>
                    <a href="catalog.html" style="color: #3b82f6; text-decoration: none;">← Volver al Catálogo</a>
                </div>
            `;
        }
    }
}

// Initialize product detail page when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    // Wait for Supabase to be ready
    const checkSupabase = () => {
        if (window.SupabaseAPI && window.SessionManager) {
            new ProductDetailPage();
        } else {
            setTimeout(checkSupabase, 100);
        }
    };
    checkSupabase();
});
