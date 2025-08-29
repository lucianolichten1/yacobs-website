// Product Management System with Supabase
class ProductManager {
    constructor() {
        this.products = [];
        this.currentPage = 1;
        this.itemsPerPage = 12;
        this.filteredProducts = [];
        this.currentProductId = null;
        
        // Wait for Supabase to be ready
        this.waitForSupabase();
    }

    // Wait for Supabase to be initialized
    async waitForSupabase() {
        // Check if Supabase is ready
        if (window.SupabaseAPI && window.handleSupabaseError) {
            this.initialize();
        } else {
            // Wait a bit and try again
            setTimeout(() => this.waitForSupabase(), 100);
        }
    }

    // Initialize after Supabase is ready
    async initialize() {
        this.initializeEventListeners();
        await this.loadProducts();
    }

    // Load products from Supabase
    async loadProducts() {
        try {
            this.products = await window.SupabaseAPI.getProducts();
            this.applyFilters();
            this.renderProducts();
            this.updatePagination();
        } catch (error) {
            this.handleError(error);
        }
    }

    // Error handling method
    handleError(error) {
        console.error('Supabase Error:', error);
        
        let message = 'An error occurred. Please try again.';
        
        if (error.message) {
            message = error.message;
        } else if (error.details) {
            message = error.details;
        } else if (error.hint) {
            message = error.hint;
        }
        
        this.showNotification(message, 'error');
    }

    // Initialize event listeners
    initializeEventListeners() {
        // Search functionality
        const searchInput = document.getElementById('search-products');
        if (searchInput) {
            searchInput.addEventListener('input', (e) => this.handleSearch(e.target.value));
        }

        // Filter functionality
        const categoryFilter = document.getElementById('category-filter');
        const stockFilter = document.getElementById('stock-filter');
        
        if (categoryFilter) {
            categoryFilter.addEventListener('change', () => this.applyFilters());
        }
        if (stockFilter) {
            stockFilter.addEventListener('change', () => this.applyFilters());
        }

        // Form submissions
        const addForm = document.getElementById('add-product-form');
        const editForm = document.getElementById('edit-product-form');
        
        if (addForm) addForm.addEventListener('submit', (e) => this.handleAddProduct(e));
        if (editForm) editForm.addEventListener('submit', (e) => this.handleEditProduct(e));

        // Image upload handlers
        this.setupImageUpload('product-image', 'image-preview');
        this.setupImageUpload('edit-product-image', 'edit-image-preview');
    }

    // Handle search
    handleSearch(searchTerm) {
        this.currentPage = 1;
        this.applyFilters();
    }

    // Apply filters and search
    applyFilters() {
        const searchTerm = document.getElementById('search-products')?.value.toLowerCase() || '';
        const categoryFilter = document.getElementById('category-filter')?.value || '';
        const stockFilter = document.getElementById('stock-filter')?.value || '';

        this.filteredProducts = this.products.filter(product => {
            const matchesSearch = !searchTerm || 
                product.name.toLowerCase().includes(searchTerm) ||
                product.sku.toLowerCase().includes(searchTerm) ||
                product.description.toLowerCase().includes(searchTerm);

            const matchesCategory = !categoryFilter || product.category === categoryFilter;

            let matchesStock = true;
            if (stockFilter) {
                if (stockFilter === 'in-stock') matchesStock = product.stock > 10;
                else if (stockFilter === 'low-stock') matchesStock = product.stock <= 10 && product.stock > 0;
                else if (stockFilter === 'out-of-stock') matchesStock = product.stock === 0;
            }

            return matchesSearch && matchesCategory && matchesStock;
        });

        this.renderProducts();
        this.updatePagination();
    }

    // Render products grid
    renderProducts() {
        const grid = document.getElementById('products-grid');
        if (!grid) return;

        const startIndex = (this.currentPage - 1) * this.itemsPerPage;
        const endIndex = startIndex + this.itemsPerPage;
        const productsToShow = this.filteredProducts.slice(startIndex, endIndex);

        if (productsToShow.length === 0) {
            grid.innerHTML = `
                <div class="no-products">
                    <h3>No products found</h3>
                    <p>Try adjusting your search or filter criteria.</p>
                </div>
            `;
            return;
        }

        grid.innerHTML = productsToShow.map(product => this.createProductCard(product)).join('');
    }

    // Create product card HTML
    createProductCard(product) {
        const stockStatus = this.getStockStatus(product.stock);
        const stockClass = this.getStockClass(product.stock);

        return `
            <div class="product-card" data-product-id="${product.id}">
                <div class="product-image">
                    ${product.image_url 
                        ? `<img src="${product.image_url}" alt="${product.name}">` 
                        : '<div class="placeholder">📦</div>'
                    }
                </div>
                <div class="product-content">
                    <div class="product-header">
                        <div>
                            <div class="product-name">${product.name}</div>
                            <div class="product-sku">SKU: ${product.sku}</div>
                        </div>
                        <div class="product-category">${product.category}</div>
                    </div>
                    
                    <div class="product-description">${product.description}</div>
                    

                    

                    
                    <div class="product-actions">
                        <button class="action-btn edit-btn" onclick="productManager.editProduct('${product.id}')">
                            Edit
                        </button>
                        <button class="action-btn delete-btn" onclick="productManager.deleteProduct('${product.id}')">
                            Delete
                        </button>
                    </div>
                </div>
            </div>
        `;
    }

    // Get stock status text
    getStockStatus(stock) {
        if (stock === 0) return 'Out of Stock';
        if (stock <= 10) return `Low Stock (${stock})`;
        return `In Stock (${stock})`;
    }

    // Get stock status class
    getStockClass(stock) {
        if (stock === 0) return 'out-of-stock';
        if (stock <= 10) return 'low-stock';
        return 'in-stock';
    }

    // Pagination methods
    updatePagination() {
        const totalPages = Math.ceil(this.filteredProducts.length / this.itemsPerPage);
        const pageNumbers = document.getElementById('page-numbers');
        const prevBtn = document.getElementById('prev-page');
        const nextBtn = document.getElementById('next-page');

        if (pageNumbers) {
            pageNumbers.innerHTML = '';
            for (let i = 1; i <= totalPages; i++) {
                const pageBtn = document.createElement('button');
                pageBtn.className = `page-number ${i === this.currentPage ? 'active' : ''}`;
                pageBtn.textContent = i;
                pageBtn.addEventListener('click', () => this.goToPage(i));
                pageNumbers.appendChild(pageBtn);
            }
        }

        if (prevBtn) prevBtn.disabled = this.currentPage === 1;
        if (nextBtn) nextBtn.disabled = this.currentPage === totalPages;
    }

    goToPage(page) {
        this.currentPage = page;
        this.renderProducts();
        this.updatePagination();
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

    // Modal management
    openAddProductModal() {
        const modal = document.getElementById('add-product-modal');
        if (modal) {
            modal.classList.add('show');
            this.resetForm('add-product-form');
        }
    }

    closeAddProductModal() {
        const modal = document.getElementById('add-product-modal');
        if (modal) {
            modal.classList.remove('show');
        }
    }

    openEditProductModal() {
        const modal = document.getElementById('edit-product-modal');
        if (modal) {
            modal.classList.add('show');
        }
    }

    closeEditProductModal() {
        const modal = document.getElementById('edit-product-modal');
        if (modal) {
            modal.classList.remove('show');
        }
    }

    openDeleteModal() {
        const modal = document.getElementById('delete-modal');
        if (modal) {
            modal.classList.add('show');
        }
    }

    closeDeleteModal() {
        const modal = document.getElementById('delete-modal');
        if (modal) {
            modal.classList.remove('show');
        }
    }

    // Product CRUD operations
    async addProduct(productData) {
        try {
            console.log('🚀 Starting addProduct with data:', productData);
            
            // Handle image upload with WebP conversion
            const imageInput = document.getElementById('product-image');
            let imageUrl = null;
            let imagePath = null;
            
            if (imageInput && imageInput.files[0]) {
                const file = imageInput.files[0];
                
                // Validate file type and size
                if (!window.ImageUtils.isValidImageType(file)) {
                    throw new Error('Please select a valid image file (PNG, JPG, GIF, WebP).');
                }
                
                if (!window.ImageUtils.isValidFileSize(file)) {
                    throw new Error('Image file size must be less than 10MB.');
                }
                
                // Process image: convert to WebP, make square, use SKU as filename
                const processedImage = await window.ImageUtils.processImageForUpload(file, productData.sku, 0.8);
                
                // Upload to Supabase Storage
                imageUrl = await window.SupabaseAPI.uploadImage(processedImage.file, processedImage.path);
                imagePath = processedImage.path;
            }

            const productToSave = {
                name: productData.name,
                description: productData.description,
                category: productData.category,
                sku: productData.sku,
                image_url: imageUrl,
                image_path: imagePath
            };

            console.log('💾 Saving product to Supabase:', productToSave);
            const newProduct = await window.SupabaseAPI.createProduct(productToSave);
            console.log('✅ Product saved successfully:', newProduct);
            this.products.unshift(newProduct);
            this.applyFilters();
            this.closeAddProductModal();
            this.showNotification('Product added successfully!', 'success');
        } catch (error) {
            console.error('❌ Error in addProduct:', error);
            this.handleError(error);
        }
    }

    async editProduct(productId) {
        const product = this.products.find(p => p.id === productId);
        if (!product) return;

        this.currentProductId = productId;
        this.populateEditForm(product);
        this.openEditProductModal();
    }

    async updateProduct(productData) {
        try {
            const index = this.products.findIndex(p => p.id === this.currentProductId);
            if (index === -1) return;

            // Handle image upload for edit
            const imageInput = document.getElementById('edit-product-image');
            let imageUrl = this.products[index].image_url; // Keep existing image by default
            let imagePath = this.products[index].image_path; // Keep existing path by default
            
            if (imageInput && imageInput.files[0]) {
                const file = imageInput.files[0];
                
                // Validate file type and size
                if (!window.ImageUtils.isValidImageType(file)) {
                    throw new Error('Please select a valid image file (PNG, JPG, GIF, WebP).');
                }
                
                if (!window.ImageUtils.isValidFileSize(file)) {
                    throw new Error('Image file size must be less than 10MB.');
                }
                
                // Process image: convert to WebP, make square, use SKU as filename
                const processedImage = await window.ImageUtils.processImageForUpload(file, productData.sku, 0.8);
                
                // Upload to Supabase Storage
                imageUrl = await window.SupabaseAPI.uploadImage(processedImage.file, processedImage.path);
                imagePath = processedImage.path;
            }

            const productToUpdate = {
                name: productData.name,
                description: productData.description,
                category: productData.category,
                sku: productData.sku,
                image_url: imageUrl,
                image_path: imagePath
            };

            const updatedProduct = await window.SupabaseAPI.updateProduct(this.currentProductId, productToUpdate);
            this.products[index] = updatedProduct;
            this.applyFilters();
            this.closeEditProductModal();
            this.currentProductId = null;
            this.showNotification('Product updated successfully!', 'success');
        } catch (error) {
            this.handleError(error);
        }
    }

    async deleteProduct(productId) {
        this.currentProductId = productId;
        this.openDeleteModal();
    }

    async confirmDelete() {
        try {
            const index = this.products.findIndex(p => p.id === this.currentProductId);
            if (index === -1) return;

            await window.SupabaseAPI.deleteProduct(this.currentProductId);
            this.products.splice(index, 1);
            this.applyFilters();
            this.closeDeleteModal();
            this.currentProductId = null;
            this.showNotification('Product deleted successfully!', 'success');
        } catch (error) {
            this.handleError(error);
        }
    }

    // Form handling
    handleAddProduct(e) {
        e.preventDefault();
        const formData = new FormData(e.target);
        const productData = Object.fromEntries(formData.entries());
        
        console.log('🔍 Form Data:', productData);
        
        // Validate required fields
        if (!productData.name || !productData.sku || !productData.category) {
            console.log('❌ Validation failed:', {
                name: !!productData.name,
                sku: !!productData.sku,
                category: !!productData.category
            });
            this.showNotification('Please fill in all required fields.', 'error');
            return;
        }

        console.log('✅ Validation passed, adding product...');
        this.addProduct(productData);
    }

    handleEditProduct(e) {
        e.preventDefault();
        const formData = new FormData(e.target);
        const productData = Object.fromEntries(formData.entries());
        
        // Validate required fields
        if (!productData.name || !productData.sku || !productData.category) {
            this.showNotification('Please fill in all required fields.', 'error');
            return;
        }

        this.updateProduct(productData);
    }

    populateEditForm(product) {
        const form = document.getElementById('edit-product-form');
        if (!form) return;

        form.querySelector('#edit-product-id').value = product.id;
        form.querySelector('#edit-product-name').value = product.name;
        form.querySelector('#edit-product-sku').value = product.sku;
        form.querySelector('#edit-product-category').value = product.category;



        form.querySelector('#edit-product-description').value = product.description;

        // Handle image preview
        const imagePreview = document.getElementById('edit-image-preview');
        if (imagePreview) {
            if (product.image_url) {
                imagePreview.innerHTML = `<img src="${product.image_url}" alt="${product.name}">`;
                imagePreview.style.display = 'block';
            } else {
                imagePreview.style.display = 'none';
            }
        }
    }

    resetForm(formId) {
        const form = document.getElementById(formId);
        if (form) {
            form.reset();
            const imagePreview = form.querySelector('.image-preview');
            if (imagePreview) {
                imagePreview.style.display = 'none';
            }
        }
    }

    // Image upload handling
    setupImageUpload(inputId, previewId) {
        const input = document.getElementById(inputId);
        const preview = document.getElementById(previewId);
        
        if (!input || !preview) return;

        input.addEventListener('change', async (e) => {
            const file = e.target.files[0];
            if (file) {
                // Validate file type using ImageUtils
                if (!window.ImageUtils.isValidImageType(file)) {
                    this.showNotification('Please select a valid image file (PNG, JPG, GIF, WebP).', 'error');
                    input.value = '';
                    return;
                }
                
                // Validate file size using ImageUtils (max 10MB)
                if (!window.ImageUtils.isValidFileSize(file)) {
                    this.showNotification('Image file size must be less than 10MB.', 'error');
                    input.value = '';
                    return;
                }

                // Show loading state
                preview.innerHTML = '<div style="text-align: center; padding: 20px;">Processing image...</div>';
                preview.style.display = 'block';

                try {
                    // Get SKU for filename (if available)
                    const skuInput = document.getElementById('product-sku') || document.getElementById('edit-product-sku');
                    const sku = skuInput ? skuInput.value : 'temp';
                    
                    // Process image to WebP and show preview
                    const processedImage = await window.ImageUtils.processImageForUpload(file, sku, 0.8);
                    
                    // Create preview URL from the processed WebP blob
                    const previewUrl = URL.createObjectURL(processedImage.file);
                    
                    preview.innerHTML = `
                        <img src="${previewUrl}" alt="Preview" style="max-width: 100%; height: auto;">
                        <div style="margin-top: 10px; font-size: 12px; color: #666;">
                            ✓ Converted to WebP (square format)<br>
                            ✓ Filename: ${processedImage.path}
                        </div>
                    `;
                    preview.style.display = 'block';
                    
                    // Clean up the preview URL when component unmounts
                    setTimeout(() => URL.revokeObjectURL(previewUrl), 60000); // 1 minute
                    
                } catch (error) {
                    console.error('Error processing image:', error);
                    this.showNotification('Error processing image. Please try again.', 'error');
                    preview.style.display = 'none';
                    input.value = '';
                }
            } else {
                preview.style.display = 'none';
            }
        });
    }

    // Notification system
    showNotification(message, type = 'info') {
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.textContent = message;
        
        document.body.appendChild(notification);
        
        setTimeout(() => {
            notification.classList.add('show');
        }, 100);
        
        setTimeout(() => {
            notification.classList.remove('show');
            setTimeout(() => {
                document.body.removeChild(notification);
            }, 300);
        }, 3000);
    }
}

// Global functions for onclick handlers
function openAddProductModal() {
    productManager.openAddProductModal();
}

function closeAddProductModal() {
    productManager.closeAddProductModal();
}

function closeEditProductModal() {
    productManager.closeEditProductModal();
}

function closeDeleteModal() {
    productManager.closeDeleteModal();
}

function confirmDelete() {
    productManager.confirmDelete();
}

// Initialize product manager when DOM is loaded
let productManager;
document.addEventListener('DOMContentLoaded', () => {
    productManager = new ProductManager();
});

// Add notification styles
const notificationStyles = `
    .notification {
        position: fixed;
        top: 20px;
        right: 20px;
        padding: 1rem 1.5rem;
        border-radius: 5px;
        color: white;
        font-weight: 500;
        z-index: 10000;
        transform: translateX(100%);
        transition: transform 0.3s ease;
    }
    
    .notification.show {
        transform: translateX(0);
    }
    
    .notification-success {
        background: #28a745;
    }
    
    .notification-error {
        background: #dc3545;
    }
    
    .notification-info {
        background: #17a2b8;
    }
    
    .no-products {
        grid-column: 1 / -1;
        text-align: center;
        padding: 3rem;
        background: white;
        border-radius: 10px;
        box-shadow: 0 2px 10px rgba(0,0,0,0.1);
    }
    
    .no-products h3 {
        color: #333;
        margin-bottom: 1rem;
    }
    
    .no-products p {
        color: #6c757d;
    }
`;

// Inject notification styles
const styleSheet = document.createElement('style');
styleSheet.textContent = notificationStyles;
document.head.appendChild(styleSheet);

