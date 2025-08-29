// Search functionality for all pages
let allProducts = [];

function toggleSearch() {
    const modal = document.getElementById('searchModal');
    const searchInput = document.getElementById('search-input');
    
    if (modal.classList.contains('show')) {
        modal.classList.remove('show');
        searchInput.value = '';
        document.getElementById('search-results').innerHTML = '';
        document.body.style.overflow = '';
    } else {
        modal.classList.add('show');
        searchInput.focus();
        loadAllProducts();
        document.body.style.overflow = 'hidden';
    }
}

async function loadAllProducts() {
    try {
        if (allProducts.length === 0) {
            allProducts = await window.SupabaseAPI.getProducts();
        }
    } catch (error) {
        console.error('Error loading products for search:', error);
    }
}

function performSearch() {
    const searchTerm = document.getElementById('search-input').value.toLowerCase();
    const resultsContainer = document.getElementById('search-results');
    
    if (searchTerm.length < 2) {
        resultsContainer.innerHTML = '<p style="text-align: center; color: #6c757d; padding: 1rem;">Escribe al menos 2 caracteres para buscar...</p>';
        return;
    }
    
    const filteredProducts = allProducts.filter(product => 
        product.name.toLowerCase().includes(searchTerm) ||
        product.description.toLowerCase().includes(searchTerm) ||
        product.category.toLowerCase().includes(searchTerm)
    );
    
    displaySearchResults(filteredProducts);
}

function displaySearchResults(products) {
    const resultsContainer = document.getElementById('search-results');
    
    if (products.length === 0) {
        resultsContainer.innerHTML = '<p style="text-align: center; color: #6c757d; padding: 1rem;">No se encontraron productos...</p>';
        return;
    }
    
    const resultsHTML = products.slice(0, 10).map(product => `
        <div class="search-result-item" onclick="goToProduct('${product.id}')">
            <img src="${product.image_url || 'https://via.placeholder.com/50x50/C71F1F/FFFFFF?text=Product'}" alt="${product.name}">
            <div class="result-info">
                <h4>${product.name}</h4>
                <p>${product.category || 'Sin categoría'}</p>
            </div>
        </div>
    `).join('');
    
    resultsContainer.innerHTML = resultsHTML;
}

function goToProduct(productId) {
    window.location.href = `product.html?id=${productId}`;
}

// Close search on escape key
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
        const modal = document.getElementById('searchModal');
        if (modal.classList.contains('show')) {
            toggleSearch();
        }
    }
});

// Initialize search functionality when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    const modal = document.getElementById('searchModal');
    const openSearch = document.getElementById('openSearch');
    const closeSearch = document.getElementById('closeSearch');
    const overlay = document.getElementById('overlay');
    
    if (openSearch) {
        openSearch.addEventListener('click', toggleSearch);
    }
    
    if (closeSearch) {
        closeSearch.addEventListener('click', toggleSearch);
    }
    
    if (overlay) {
        overlay.addEventListener('click', toggleSearch);
    }
});

