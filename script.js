// Sales Analytics Dashboard
document.addEventListener('DOMContentLoaded', function() {
    // Initialize the dashboard
    initializeDashboard();
    
    // Smooth scrolling for navigation links
    const navLinks = document.querySelectorAll('.nav-links a[href^="#"]');
    
    navLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            const targetId = this.getAttribute('href');
            const targetSection = document.querySelector(targetId);
            
            if (targetSection) {
                targetSection.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });

    // Contact form handling
    const contactForm = document.querySelector('.contact-form');
    if (contactForm) {
        contactForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            const name = this.querySelector('input[type="text"]').value;
            const email = this.querySelector('input[type="email"]').value;
            const message = this.querySelector('textarea').value;
            
            if (!name || !email || !message) {
                alert('Please fill in all fields');
                return;
            }
            
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!emailRegex.test(email)) {
                alert('Please enter a valid email address');
                return;
            }
            
            alert('Thank you for your message! We will get back to you soon.');
            this.reset();
        });
    }

    // CTA button functionality
    const ctaButton = document.querySelector('.cta-button');
    if (ctaButton) {
        ctaButton.addEventListener('click', function() {
            const analyticsSection = document.querySelector('#analytics');
            if (analyticsSection) {
                analyticsSection.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    }

    // Add scroll effect to navigation
    window.addEventListener('scroll', function() {
        const header = document.querySelector('header');
        if (window.scrollY > 100) {
            header.style.background = 'rgba(102, 126, 234, 0.95)';
        } else {
            header.style.background = 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)';
        }
    });
});

// Utility functions
function formatCurrency(amount) {
    return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD',
        minimumFractionDigits: 0,
        maximumFractionDigits: 0
    }).format(amount);
}

function formatNumber(num) {
    return new Intl.NumberFormat('en-US').format(num);
}

function formatDateTime(date) {
    const d = new Date(date);
    return {
        dateOnly: d.toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        }),
        full: d.toLocaleString('en-US')
    };
}

// Mock data for demonstration
const mockData = {
    totalOrders: 1247,
    totalSales: 45678,
    pendingOrders: 23,
    deliveredOrders: 1224,
    productCount: 89,
    salesData: [
        { month: 'Jan', totalSales: 3200 },
        { month: 'Feb', totalSales: 4100 },
        { month: 'Mar', totalSales: 3800 },
        { month: 'Apr', totalSales: 5200 },
        { month: 'May', totalSales: 4800 },
        { month: 'Jun', totalSales: 6100 },
        { month: 'Jul', totalSales: 5800 },
        { month: 'Aug', totalSales: 6700 },
        { month: 'Sep', totalSales: 7200 },
        { month: 'Oct', totalSales: 6800 },
        { month: 'Nov', totalSales: 7500 },
        { month: 'Dec', totalSales: 8200 }
    ],
    categoryData: [
        { category: 'Electronics', sales: 18500 },
        { category: 'Clothing', sales: 12400 },
        { category: 'Home & Garden', sales: 8900 },
        { category: 'Books', sales: 5800 }
    ],
    topProducts: [
        { id: '1', name: 'Wireless Headphones', quantity: 156, revenue: 12480, isWeightBased: false },
        { id: '2', name: 'Organic Coffee Beans', quantity: 89, revenue: 8900, isWeightBased: true, weightSold: 445, weightUnit: 'kg' },
        { id: '3', name: 'Smart Watch', quantity: 98, revenue: 7840, isWeightBased: false },
        { id: '4', name: 'Yoga Mat', quantity: 234, revenue: 7020, isWeightBased: false },
        { id: '5', name: 'Premium Tea', quantity: 67, revenue: 6700, isWeightBased: true, weightSold: 134, weightUnit: 'kg' }
    ],
    latestOrders: [
        { id: '1', createdAt: new Date('2024-01-15'), user: { name: 'John Smith' }, totalPrice: 299.99 },
        { id: '2', createdAt: new Date('2024-01-14'), user: { name: 'Sarah Johnson' }, totalPrice: 149.50 },
        { id: '3', createdAt: new Date('2024-01-14'), user: { name: 'Mike Davis' }, totalPrice: 89.99 },
        { id: '4', createdAt: new Date('2024-01-13'), user: { name: 'Emily Wilson' }, totalPrice: 199.99 },
        { id: '5', createdAt: new Date('2024-01-13'), user: { name: 'David Brown' }, totalPrice: 79.99 }
    ]
};

// Initialize dashboard
function initializeDashboard() {
    // Set current date
    const currentDateElement = document.getElementById('current-date');
    if (currentDateElement) {
        currentDateElement.textContent = new Date().toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });
    }

    // Update metric cards
    updateMetricCards();
    
    // Update products count
    updateProductsCount();
    
    // Initialize charts
    initializeSalesChart();
    
    // Populate tables
    populateRecentOrdersTable();
    populateTopProductsTable();
    populateCategorySalesTable();
    
    // Add animations
    addMetricAnimations();
}

// Update metric cards with animated counters
function updateMetricCards() {
    const metrics = [
        { id: 'total-revenue', value: mockData.totalSales, formatter: formatCurrency },
        { id: 'total-orders', value: mockData.totalOrders, formatter: formatNumber },
        { id: 'pending-orders', value: mockData.pendingOrders, formatter: formatNumber },
        { id: 'completed-orders', value: mockData.deliveredOrders, formatter: formatNumber }
    ];

    metrics.forEach(metric => {
        const element = document.getElementById(metric.id);
        if (element) {
            animateCounter(element, metric.value, metric.formatter);
        }
    });
}

// Animate counter
function animateCounter(element, target, formatter) {
    let start = 0;
    const duration = 2000;
    const increment = target / (duration / 16);
    
    const timer = setInterval(() => {
        start += increment;
        if (start >= target) {
            element.textContent = formatter(target);
            clearInterval(timer);
        } else {
            element.textContent = formatter(Math.floor(start));
        }
    }, 16);
}

// Update products count
function updateProductsCount() {
    const productCountElement = document.getElementById('product-count');
    if (productCountElement) {
        animateCounter(productCountElement, mockData.productCount, formatNumber);
    }
}

// Initialize sales chart
function initializeSalesChart() {
    const ctx = document.getElementById('sales-chart');
    if (!ctx) return;

    const chart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: mockData.salesData.map(item => item.month),
            datasets: [{
                label: 'Monthly Sales',
                data: mockData.salesData.map(item => item.totalSales),
                borderColor: '#667eea',
                backgroundColor: 'rgba(102, 126, 234, 0.1)',
                borderWidth: 3,
                fill: true,
                tension: 0.4,
                pointBackgroundColor: '#667eea',
                pointBorderColor: '#fff',
                pointBorderWidth: 2,
                pointRadius: 6
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    display: false
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: {
                        callback: function(value) {
                            return formatCurrency(value);
                        }
                    }
                }
            },
            interaction: {
                intersect: false,
                mode: 'index'
            }
        }
    });
}

// Populate recent orders table
function populateRecentOrdersTable() {
    const tableBody = document.getElementById('recent-orders-table');
    if (!tableBody) return;

    tableBody.innerHTML = mockData.latestOrders.map(order => `
        <tr>
            <td>${order.user.name}</td>
            <td>${formatDateTime(order.createdAt).dateOnly}</td>
            <td>${formatCurrency(order.totalPrice)}</td>
            <td>
                <a href="#" class="view-all-link">Details</a>
            </td>
        </tr>
    `).join('');
}

// Populate top products table
function populateTopProductsTable() {
    const tableBody = document.getElementById('top-products-table');
    if (!tableBody) return;

    tableBody.innerHTML = mockData.topProducts.map(product => `
        <tr>
            <td class="font-medium">${product.name}</td>
            <td>
                ${product.isWeightBased && product.weightSold
                    ? `${formatNumber(product.weightSold)} ${product.weightUnit} (by weight)`
                    : `${formatNumber(product.quantity)} units`}
            </td>
            <td>${formatCurrency(product.revenue)}</td>
        </tr>
    `).join('');
}

// Populate category sales table
function populateCategorySalesTable() {
    const tableBody = document.getElementById('category-sales-table');
    if (!tableBody) return;

    const categorySalesTotal = mockData.categoryData.reduce((sum, category) => sum + category.sales, 0);

    tableBody.innerHTML = mockData.categoryData.map(category => {
        const percentage = ((category.sales / categorySalesTotal) * 100).toFixed(1);
        return `
            <tr>
                <td class="font-medium">${category.category}</td>
                <td>${formatCurrency(category.sales)}</td>
                <td>${percentage}%</td>
            </tr>
        `;
    }).join('');
}

// Add animations to metric cards
function addMetricAnimations() {
    const metricCards = document.querySelectorAll('.metric-card');
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
            }
        });
    }, { threshold: 0.1 });

    metricCards.forEach(card => {
        card.style.opacity = '0';
        card.style.transform = 'translateY(20px)';
        card.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
        observer.observe(card);
    });
}

// Add typing effect to hero title
const heroTitle = document.querySelector('.hero-content h2');
if (heroTitle) {
    const text = heroTitle.textContent;
    heroTitle.textContent = '';
    
    let i = 0;
    const typeWriter = () => {
        if (i < text.length) {
            heroTitle.textContent += text.charAt(i);
            i++;
            setTimeout(typeWriter, 100);
        }
    };
    
    setTimeout(typeWriter, 500);
}

// Add loading animation
window.addEventListener('load', function() {
    document.body.style.opacity = '0';
    document.body.style.transition = 'opacity 0.5s ease';
    
    setTimeout(() => {
        document.body.style.opacity = '1';
    }, 100);
});
