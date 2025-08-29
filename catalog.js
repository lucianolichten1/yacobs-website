// Catalog Page Functionality
class CatalogPage {
    constructor() {
        this.products = [];
        this.filteredProducts = [];
        this.currentPage = 1;
        this.itemsPerPage = 16;
        this.currentView = 'grid';
        this.sessionId = window.SessionManager ? window.SessionManager.getSessionId() : 'session_' + Date.now();
        
        this.initializeCatalog();
        this.setupEventListeners();
    }

    async initializeCatalog() {
        await this.loadProducts();
        this.handleUrlParameters();
        this.renderProducts();
        this.updatePagination();
    }

    handleUrlParameters() {
        const urlParams = new URLSearchParams(window.location.search);
        const category = urlParams.get('category');
        
        if (category) {
            // Set the category filter dropdown
            const categoryFilter = document.getElementById('category-filter');
            if (categoryFilter) {
                categoryFilter.value = category;
            }
            
            // Apply the filter
            this.filterProducts();
            
            // Show a notification about the filter
            this.showNotification(`Mostrando productos en categoría: ${category}`, 'info');
        }
    }

    async loadProducts() {
        try {
            if (window.SupabaseAPI) {
                console.log('🔄 Loading products from Supabase...');
                this.products = await window.SupabaseAPI.getProducts();
                console.log('✅ Products loaded:', this.products.length, 'products');
                console.log('📦 Products:', this.products);
            } else {
                console.error('❌ SupabaseAPI not available');
                this.products = [];
            }
        } catch (error) {
            console.error('❌ Error loading products:', error);
            if (window.handleSupabaseError) {
                window.handleSupabaseError(error);
            }
            this.products = [];
        }
        
        this.filteredProducts = [...this.products];
        // Sort products by SKU by default
        this.filteredProducts.sort((a, b) => a.sku.localeCompare(b.sku));
        console.log('🔍 Filtered products:', this.filteredProducts.length, 'products');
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

    setupEventListeners() {
        // Search functionality
        const searchInput = document.getElementById('search-products');
        if (searchInput) {
            searchInput.addEventListener('input', (e) => {
                this.filterProducts();
            });
        }

        // Category filter
        const categoryFilter = document.getElementById('category-filter');
        if (categoryFilter) {
            categoryFilter.addEventListener('change', () => {
                this.filterProducts();
            });
        }





        // View toggle
        const gridViewBtn = document.getElementById('grid-view');
        const listViewBtn = document.getElementById('list-view');
        
        if (gridViewBtn) {
            gridViewBtn.addEventListener('click', () => {
                this.setView('grid');
            });
        }
        
        if (listViewBtn) {
            listViewBtn.addEventListener('click', () => {
                this.setView('list');
            });
        }

        // Pagination
        const prevBtn = document.getElementById('prev-page');
        const nextBtn = document.getElementById('next-page');
        
        if (prevBtn) {
            prevBtn.addEventListener('click', () => {
                this.previousPage();
            });
        }
        
        if (nextBtn) {
            nextBtn.addEventListener('click', () => {
                this.nextPage();
            });
        }
    }

    filterProducts() {
        const searchTerm = document.getElementById('search-products')?.value.toLowerCase() || '';
        const categoryFilter = document.getElementById('category-filter')?.value || '';

        this.filteredProducts = this.products.filter(product => {
            // Search filter
            const matchesSearch = product.name.toLowerCase().includes(searchTerm) ||
                                product.description.toLowerCase().includes(searchTerm);

            // Category filter
            const matchesCategory = !categoryFilter || product.category === categoryFilter;

            return matchesSearch && matchesCategory;
        });

        // Always sort by SKU
        this.filteredProducts.sort((a, b) => a.sku.localeCompare(b.sku));

        this.currentPage = 1;
        this.renderProducts();
        this.updatePagination();
    }



    setView(view) {
        this.currentView = view;
        
        // Update button states
        const gridViewBtn = document.getElementById('grid-view');
        const listViewBtn = document.getElementById('list-view');
        
        if (gridViewBtn && listViewBtn) {
            gridViewBtn.classList.toggle('active', view === 'grid');
            listViewBtn.classList.toggle('active', view === 'list');
        }
        
        this.renderProducts();
    }

    renderProducts() {
        const productsContainer = document.getElementById('catalog-grid');
        if (!productsContainer) {
            console.error('❌ Products container not found: catalog-grid');
            return;
        }

        const startIndex = (this.currentPage - 1) * this.itemsPerPage;
        const endIndex = startIndex + this.itemsPerPage;
        const productsToShow = this.filteredProducts.slice(startIndex, endIndex);

        console.log('🎨 Rendering products:', {
            totalProducts: this.filteredProducts.length,
            productsToShow: productsToShow.length,
            currentView: this.currentView,
            startIndex,
            endIndex
        });

        if (this.currentView === 'grid') {
            productsContainer.className = 'products-grid';
            const html = productsToShow.map(product => this.createProductCard(product)).join('');
            productsContainer.innerHTML = html;
            console.log('✅ Grid view rendered with', productsToShow.length, 'products');
        } else {
            productsContainer.className = 'products-list';
            const html = productsToShow.map(product => this.createProductListItem(product)).join('');
            productsContainer.innerHTML = html;
            console.log('✅ List view rendered with', productsToShow.length, 'products');
        }


    }

    createProductCard(product) {
        return `
            <div class="product-card" onclick="window.location.href='product.html?id=${product.id}'" style="cursor: pointer;">
                <div class="product-content">
                    <div class="product-image">
                        <img src="${product.image_url || 'https://via.placeholder.com/300x300?text=No+Image'}" 
                             alt="${product.name}" 
                             onerror="this.src='https://via.placeholder.com/300x300?text=No+Image'">
                    </div>
                    <h3 class="product-name">${product.name}</h3>
                </div>
            </div>
        `;
    }

    createProductListItem(product) {
        return `
            <div class="product-list-item">
                <div class="product-image">
                    <img src="${product.image_url || 'https://via.placeholder.com/150x150?text=No+Image'}" 
                         alt="${product.name}"
                         onerror="this.src='https://via.placeholder.com/150x150?text=No+Image'">
                </div>
                <div class="product-details">
                    <h3 class="product-name">${product.name}</h3>
                    <p class="product-description">${product.description}</p>
                </div>
                <div class="product-actions">
                    <a href="product.html?id=${product.id}" class="view-details-btn">
                        Ver Detalles
                    </a>
                </div>
            </div>
        `;
    }

    updatePagination() {
        const totalPages = Math.ceil(this.filteredProducts.length / this.itemsPerPage);
        const pageNumbersContainer = document.getElementById('page-numbers');
        const prevBtn = document.getElementById('prev-page');
        const nextBtn = document.getElementById('next-page');
        
        if (pageNumbersContainer) {
            pageNumbersContainer.innerHTML = '';
            
            for (let i = 1; i <= totalPages; i++) {
                const pageBtn = document.createElement('button');
                pageBtn.className = `pagination-btn ${i === this.currentPage ? 'active' : ''}`;
                pageBtn.textContent = i;
                pageBtn.addEventListener('click', () => {
                    this.goToPage(i);
                });
                pageNumbersContainer.appendChild(pageBtn);
            }
        }
        
        if (prevBtn) {
            prevBtn.disabled = this.currentPage === 1;
        }
        
        if (nextBtn) {
            nextBtn.disabled = this.currentPage === totalPages;
        }
        
        // Update results count
        const resultsCount = document.getElementById('results-count');
        if (resultsCount) {
            const startIndex = (this.currentPage - 1) * this.itemsPerPage + 1;
            const endIndex = Math.min(this.currentPage * this.itemsPerPage, this.filteredProducts.length);
            resultsCount.textContent = `Mostrando ${startIndex}-${endIndex} de ${this.filteredProducts.length} productos`;
        }
    }

    goToPage(page) {
        this.currentPage = page;
        this.renderProducts();
        this.updatePagination();
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    previousPage() {
        if (this.currentPage > 1) {
            this.goToPage(this.currentPage - 1);
        }
    }

    nextPage() {
        const totalPages = Math.ceil(this.filteredProducts.length / this.itemsPerPage);
        if (this.currentPage < totalPages) {
            this.goToPage(this.currentPage + 1);
        }
    }
}

// Initialize catalog page when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    console.log('🚀 DOM loaded, checking for Supabase...');
    // Wait for Supabase to be ready
    const checkSupabase = () => {
        if (window.SupabaseAPI && window.SessionManager) {
            console.log('✅ Supabase ready, initializing CatalogPage...');
            new CatalogPage();
        } else {
            console.log('⏳ Waiting for Supabase...', {
                hasSupabaseAPI: !!window.SupabaseAPI,
                hasSessionManager: !!window.SessionManager
            });
            setTimeout(checkSupabase, 100);
        }
    };
    checkSupabase();
});
