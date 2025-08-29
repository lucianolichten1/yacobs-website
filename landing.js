// Landing Page Functionality
class LandingPage {
    constructor() {
        this.currentSlide = 0;
        this.slides = document.querySelectorAll('.carousel-slide');
        this.dots = document.querySelectorAll('.dot');
        this.totalSlides = this.slides.length;
        
        this.loadProductImages();
        this.initializeCarousel();

        this.setupEventListeners();
    }

    async loadProductImages() {
        try {
            // Get random products from database
            const products = await window.SupabaseAPI.getProducts();
            
            // Shuffle products to get random selection
            const shuffledProducts = products.sort(() => 0.5 - Math.random());
            const selectedProducts = shuffledProducts.slice(0, 4); // Get first 4 products for carousel
            const featuredProducts = shuffledProducts.slice(4, 7); // Get next 3 products for featured section
            const galleryProducts = shuffledProducts.slice(7, 15); // Get next 8 products for gallery carousel
            
            // Update carousel images with product images
            this.slides.forEach((slide, index) => {
                const img = slide.querySelector('img');
                if (img && selectedProducts[index]) {
                    const product = selectedProducts[index];
                    img.src = product.image_url || 'https://via.placeholder.com/500x400/C71F1F/FFFFFF?text=Product+' + (index + 1);
                    img.alt = product.name || 'Product ' + (index + 1);
                    
                    // Add click event to go to product detail
                    slide.style.cursor = 'pointer';
                    slide.addEventListener('click', () => {
                        if (product.id) {
                            window.location.href = `product.html?id=${product.id}`;
                        }
                    });
                }
            });

            // Update featured products section
            this.updateFeaturedProducts(featuredProducts);
            
            // Update gallery carousel
            this.updateGalleryCarousel(galleryProducts);
        } catch (error) {
            console.error('Error loading product images for carousel:', error);
        }
    }

    updateFeaturedProducts(products) {
        const featuredCards = document.querySelectorAll('.featured-card');
        featuredCards.forEach((card, index) => {
            if (products[index]) {
                const product = products[index];
                const img = card.querySelector('.featured-image img');
                const title = card.querySelector('h3');
                
                if (img) {
                    img.src = product.image_url || 'https://via.placeholder.com/300x200/C71F1F/FFFFFF?text=Featured+' + (index + 1);
                    img.alt = product.name || 'Featured Product ' + (index + 1);
                }
                
                if (title) {
                    title.textContent = product.name || 'Producto Destacado ' + (index + 1);
                }
                
                // Make entire card clickable
                card.style.cursor = 'pointer';
                card.addEventListener('click', () => {
                    if (product.id) {
                        window.location.href = `product.html?id=${product.id}`;
                    }
                });
            }
        });
    }

    updateGalleryCarousel(products) {
        const galleryTrack = document.getElementById('product-gallery');
        if (!galleryTrack) return;
        
        // Create two groups for seamless loop
        const group1 = document.createElement('div');
        group1.className = 'gallery-group';
        
        const group2 = document.createElement('div');
        group2.className = 'gallery-group';
        group2.setAttribute('aria-hidden', 'true');
        
        // Add products to both groups
        products.forEach((product, index) => {
            const card1 = document.createElement('div');
            card1.className = 'gallery-card';
            card1.innerHTML = `<img src="${product.image_url || 'https://via.placeholder.com/182x140/C71F1F/FFFFFF?text=Product+' + (index + 1)}" alt="${product.name || 'Product ' + (index + 1)}">`;
            card1.style.cursor = 'pointer';
            card1.addEventListener('click', () => {
                if (product.id) {
                    window.location.href = `product.html?id=${product.id}`;
                }
            });
            
            const card2 = card1.cloneNode(true);
            card2.addEventListener('click', () => {
                if (product.id) {
                    window.location.href = `product.html?id=${product.id}`;
                }
            });
            
            group1.appendChild(card1);
            group2.appendChild(card2);
        });
        
        // Clear existing content and add new groups
        galleryTrack.innerHTML = '';
        galleryTrack.appendChild(group1);
        galleryTrack.appendChild(group2);
    }

    initializeCarousel() {
        if (this.slides.length > 0) {
            this.showSlide(this.currentSlide);
            this.startAutoSlide();
        }
    }

    showSlide(index) {
        // Hide all slides
        this.slides.forEach(slide => slide.classList.remove('active'));
        this.dots.forEach(dot => dot.classList.remove('active'));
        
        // Show current slide
        if (this.slides[index]) {
            this.slides[index].classList.add('active');
        }
        if (this.dots[index]) {
            this.dots[index].classList.add('active');
        }
    }

    nextSlide() {
        this.currentSlide = (this.currentSlide + 1) % this.totalSlides;
        this.showSlide(this.currentSlide);
    }

    prevSlide() {
        this.currentSlide = (this.currentSlide - 1 + this.totalSlides) % this.totalSlides;
        this.showSlide(this.currentSlide);
    }

    goToSlide(index) {
        this.currentSlide = index - 1; // Convert to 0-based index
        this.showSlide(this.currentSlide);
    }

    startAutoSlide() {
        setInterval(() => {
            this.nextSlide();
        }, 5000); // Change slide every 5 seconds
    }



    setupEventListeners() {
        // Add event listeners for carousel controls
        const prevBtn = document.querySelector('.carousel-btn.prev');
        const nextBtn = document.querySelector('.carousel-btn.next');
        
        if (prevBtn) {
            prevBtn.addEventListener('click', () => this.prevSlide());
        }
        
        if (nextBtn) {
            nextBtn.addEventListener('click', () => this.nextSlide());
        }

        // Add event listeners for dots
        this.dots.forEach((dot, index) => {
            dot.addEventListener('click', () => this.goToSlide(index + 1));
        });

        // Add keyboard navigation
        document.addEventListener('keydown', (e) => {
            if (e.key === 'ArrowLeft') {
                this.prevSlide();
            } else if (e.key === 'ArrowRight') {
                this.nextSlide();
            }
        });

        // Add touch/swipe support for mobile
        let startX = 0;
        let endX = 0;

        const carouselContainer = document.querySelector('.carousel-container');
        if (carouselContainer) {
            carouselContainer.addEventListener('touchstart', (e) => {
                startX = e.touches[0].clientX;
            });

            carouselContainer.addEventListener('touchend', (e) => {
                endX = e.changedTouches[0].clientX;
                this.handleSwipe();
            });
        }
    }

    handleSwipe() {
        const swipeThreshold = 50;
        const diff = startX - endX;

        if (Math.abs(diff) > swipeThreshold) {
            if (diff > 0) {
                // Swipe left - next slide
                this.nextSlide();
            } else {
                // Swipe right - previous slide
                this.prevSlide();
            }
        }
    }
}

// Global functions for onclick handlers
function changeSlide(direction) {
    if (window.landingPage) {
        if (direction > 0) {
            window.landingPage.nextSlide();
        } else {
            window.landingPage.prevSlide();
        }
    }
}

function currentSlide(index) {
    if (window.landingPage) {
        window.landingPage.goToSlide(index);
    }
}

// Search functionality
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

// Add event listeners for new modal structure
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

// Initialize landing page when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    // Wait for Supabase to be ready
    const checkSupabase = () => {
        if (window.SupabaseAPI && window.SessionManager) {
            window.landingPage = new LandingPage();
        } else {
            setTimeout(checkSupabase, 100);
        }
    };
    checkSupabase();
});

// Add smooth scrolling for anchor links
document.addEventListener('DOMContentLoaded', () => {
    const links = document.querySelectorAll('a[href^="#"]');
    
    links.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const targetId = link.getAttribute('href').substring(1);
            const targetElement = document.getElementById(targetId);
            
            if (targetElement) {
                targetElement.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });
});

// Add intersection observer for animations
document.addEventListener('DOMContentLoaded', () => {
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
            }
        });
    }, observerOptions);

    // Observe featured cards for animation
    const featuredCards = document.querySelectorAll('.featured-card');
    featuredCards.forEach(card => {
        card.style.opacity = '0';
        card.style.transform = 'translateY(30px)';
        card.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
        observer.observe(card);
    });
});
