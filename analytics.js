// Analytics Dashboard
class AnalyticsDashboard {
    constructor() {
        this.analyticsData = {};
        this.initializeDashboard();
        this.setupEventListeners();
    }

    async initializeDashboard() {
        this.setCurrentDate();
        await this.loadAnalyticsData();
        this.initializeCharts();
        this.populateTables();
        this.addMetricAnimations();
    }

    setCurrentDate() {
        const currentDateElement = document.getElementById('current-date');
        if (currentDateElement) {
            currentDateElement.textContent = new Date().toLocaleDateString('en-US', {
                year: 'numeric',
                month: 'long',
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit'
            });
        }
    }

    async loadAnalyticsData() {
        try {
            if (!window.SupabaseAPI) {
                console.error('SupabaseAPI not available');
                this.loadMockData();
                return;
            }

            // Load real data from Supabase
            const [products, orders, analytics] = await Promise.all([
                window.SupabaseAPI.getProducts(),
                window.SupabaseAPI.getOrders(),
                window.SupabaseAPI.getAnalytics()
            ]);

            // Calculate analytics from real data
            this.analyticsData = this.calculateAnalytics(products, orders, analytics);
            this.updateMetrics();

        } catch (error) {
            console.error('Error loading analytics data:', error);
            if (window.handleSupabaseError) {
                window.handleSupabaseError(error);
            }
            this.loadMockData();
        }
    }

    calculateAnalytics(products, orders, analytics) {
        const totalRevenue = orders.reduce((sum, order) => {
            const orderTotal = order.order_items?.reduce((itemSum, item) => {
                return itemSum + (item.price * item.quantity);
            }, 0) || 0;
            return sum + orderTotal;
        }, 0);

        const totalOrders = orders.length;
        const pendingOrders = orders.filter(order => order.status === 'pending').length;
        const deliveredOrders = orders.filter(order => order.status === 'completed').length;
        const productCount = products.length;
        const avgOrderValue = totalOrders > 0 ? totalRevenue / totalOrders : 0;

        // Calculate category data
        const categoryData = this.calculateCategoryData(products, orders);
        
        // Calculate top products
        const topProducts = this.calculateTopProducts(products, orders);

        // Get recent orders
        const recentOrders = orders
            .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
            .slice(0, 5)
            .map(order => ({
                id: order.id,
                customer: order.customer_name || 'Anonymous',
                date: new Date(order.created_at).toLocaleDateString(),
                status: order.status || 'pending',
                total: order.order_items?.reduce((sum, item) => sum + (item.price * item.quantity), 0) || 0
            }));

        // Generate sales data for the last 12 months
        const salesData = this.generateSalesData(orders);

        return {
            totalRevenue,
            totalOrders,
            pendingOrders,
            deliveredOrders,
            productCount,
            avgOrderValue,
            satisfaction: 4.8, // Mock satisfaction score
            salesData,
            categoryData,
            topProducts,
            recentOrders
        };
    }

    calculateCategoryData(products, orders) {
        const categoryStats = {};
        
        // Initialize categories
        products.forEach(product => {
            if (!categoryStats[product.category]) {
                categoryStats[product.category] = { sales: 0, orders: 0, products: 0 };
            }
            categoryStats[product.category].products++;
        });

        // Calculate sales and orders per category
        orders.forEach(order => {
            order.order_items?.forEach(item => {
                const product = products.find(p => p.id === item.product_id);
                if (product && categoryStats[product.category]) {
                    categoryStats[product.category].sales += item.price * item.quantity;
                    categoryStats[product.category].orders++;
                }
            });
        });

        const totalSales = Object.values(categoryStats).reduce((sum, cat) => sum + cat.sales, 0);
        
        return Object.entries(categoryStats).map(([category, stats]) => ({
            category,
            sales: stats.sales,
            orders: stats.orders,
            percentage: totalSales > 0 ? (stats.sales / totalSales * 100).toFixed(1) : 0
        }));
    }

    calculateTopProducts(products, orders) {
        const productStats = {};
        
        // Initialize product stats
        products.forEach(product => {
            productStats[product.id] = {
                name: product.name,
                category: product.category,
                unitsSold: 0,
                revenue: 0,
                stock: product.stock
            };
        });

        // Calculate sales for each product
        orders.forEach(order => {
            order.order_items?.forEach(item => {
                if (productStats[item.product_id]) {
                    productStats[item.product_id].unitsSold += item.quantity;
                    productStats[item.product_id].revenue += item.price * item.quantity;
                }
            });
        });

        return Object.values(productStats)
            .sort((a, b) => b.revenue - a.revenue)
            .slice(0, 5);
    }

    generateSalesData(orders) {
        const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 
                       'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
        const currentYear = new Date().getFullYear();
        
        return months.map((month, index) => {
            const monthOrders = orders.filter(order => {
                const orderDate = new Date(order.created_at);
                return orderDate.getFullYear() === currentYear && 
                       orderDate.getMonth() === index;
            });

            const totalSales = monthOrders.reduce((sum, order) => {
                return sum + (order.order_items?.reduce((itemSum, item) => {
                    return itemSum + (item.price * item.quantity);
                }, 0) || 0);
            }, 0);

            return {
                month,
                totalSales,
                orders: monthOrders.length
            };
        });
    }

    loadMockData() {
        // Fallback to mock data if Supabase is not available
        this.analyticsData = {
            totalRevenue: 45678,
            totalOrders: 1247,
            pendingOrders: 23,
            deliveredOrders: 1224,
            productCount: 89,
            avgOrderValue: 36.63,
            satisfaction: 4.8,
            salesData: [
                { month: 'Jan', totalSales: 3200, orders: 87 },
                { month: 'Feb', totalSales: 4100, orders: 112 },
                { month: 'Mar', totalSales: 3800, orders: 103 },
                { month: 'Apr', totalSales: 5200, orders: 142 },
                { month: 'May', totalSales: 4800, orders: 131 },
                { month: 'Jun', totalSales: 6100, orders: 167 },
                { month: 'Jul', totalSales: 5800, orders: 158 },
                { month: 'Aug', totalSales: 6700, orders: 183 },
                { month: 'Sep', totalSales: 7200, orders: 197 },
                { month: 'Oct', totalSales: 6800, orders: 186 },
                { month: 'Nov', totalSales: 7500, orders: 205 },
                { month: 'Dec', totalSales: 8200, orders: 224 }
            ],
            categoryData: [
                { category: 'Electronics', sales: 18500, orders: 156, percentage: 40.5 },
                { category: 'Clothing', sales: 12400, orders: 89, percentage: 27.2 },
                { category: 'Home & Garden', sales: 8900, orders: 67, percentage: 19.5 },
                { category: 'Books', sales: 5800, orders: 45, percentage: 12.8 }
            ],
            topProducts: [
                { name: 'Wireless Headphones', category: 'Electronics', unitsSold: 156, revenue: 12480, stock: 45 },
                { name: 'Organic Coffee Beans', category: 'Home & Garden', unitsSold: 89, revenue: 8900, stock: 120 },
                { name: 'Smart Fitness Watch', category: 'Electronics', unitsSold: 98, revenue: 7840, stock: 23 },
                { name: 'Yoga Mat Premium', category: 'Home & Garden', unitsSold: 234, revenue: 7020, stock: 67 },
                { name: 'Designer T-Shirt', category: 'Clothing', unitsSold: 189, revenue: 5670, stock: 89 }
            ],
            recentOrders: [
                { id: 'ORD-001', customer: 'John Smith', date: '2024-01-15', status: 'completed', total: 299.99 },
                { id: 'ORD-002', customer: 'Sarah Johnson', date: '2024-01-14', status: 'processing', total: 149.50 },
                { id: 'ORD-003', customer: 'Mike Davis', date: '2024-01-14', status: 'pending', total: 89.99 },
                { id: 'ORD-004', customer: 'Emily Wilson', date: '2024-01-13', status: 'completed', total: 199.99 },
                { id: 'ORD-005', customer: 'David Brown', date: '2024-01-13', status: 'processing', total: 79.99 }
            ]
        };

        this.updateMetrics();
    }

    updateMetrics() {
        const metrics = [
            { id: 'total-revenue', value: this.analyticsData.totalRevenue, formatter: this.formatCurrency },
            { id: 'total-orders', value: this.analyticsData.totalOrders, formatter: this.formatNumber },
            { id: 'pending-orders', value: this.analyticsData.pendingOrders, formatter: this.formatNumber },
            { id: 'completed-orders', value: this.analyticsData.deliveredOrders, formatter: this.formatNumber },
            { id: 'product-count', value: this.analyticsData.productCount, formatter: this.formatNumber },
            { id: 'avg-order-value', value: this.analyticsData.avgOrderValue, formatter: this.formatCurrency },
            { id: 'satisfaction', value: this.analyticsData.satisfaction, formatter: (val) => `${val}/5` }
        ];

        metrics.forEach(metric => {
            const element = document.getElementById(metric.id);
            if (element) {
                this.animateCounter(element, metric.value, metric.formatter);
            }
        });
    }

    initializeCharts() {
        this.initializeSalesChart();
    }

    initializeSalesChart() {
        const ctx = document.getElementById('sales-chart');
        if (!ctx) return;

        const chartData = {
            labels: this.analyticsData.salesData.map(item => item.month),
            datasets: [
                {
                    label: 'Sales ($)',
                    data: this.analyticsData.salesData.map(item => item.totalSales),
                    borderColor: '#667eea',
                    backgroundColor: 'rgba(102, 126, 234, 0.1)',
                    borderWidth: 2,
                    fill: true,
                    tension: 0.4
                },
                {
                    label: 'Orders',
                    data: this.analyticsData.salesData.map(item => item.orders),
                    borderColor: '#f093fb',
                    backgroundColor: 'rgba(240, 147, 251, 0.1)',
                    borderWidth: 2,
                    fill: true,
                    tension: 0.4,
                    yAxisID: 'y1'
                }
            ]
        };

        const config = {
            type: 'line',
            data: chartData,
            options: {
                responsive: true,
                interaction: {
                    mode: 'index',
                    intersect: false,
                },
                scales: {
                    x: {
                        display: true,
                        title: {
                            display: true,
                            text: 'Month'
                        }
                    },
                    y: {
                        type: 'linear',
                        display: true,
                        position: 'left',
                        title: {
                            display: true,
                            text: 'Sales ($)'
                        }
                    },
                    y1: {
                        type: 'linear',
                        display: true,
                        position: 'right',
                        title: {
                            display: true,
                            text: 'Orders'
                        },
                        grid: {
                            drawOnChartArea: false,
                        },
                    }
                },
                plugins: {
                    legend: {
                        position: 'top',
                    },
                    title: {
                        display: true,
                        text: 'Monthly Sales & Orders'
                    }
                }
            }
        };

        new Chart(ctx, config);
    }

    populateTables() {
        this.populateCategoryTable();
        this.populateTopProductsTable();
        this.populateRecentOrdersTable();
    }

    populateCategoryTable() {
        const tableBody = document.getElementById('category-table-body');
        if (!tableBody) return;

        tableBody.innerHTML = this.analyticsData.categoryData.map(category => `
            <tr>
                <td>${category.category}</td>
                <td>${this.formatCurrency(category.sales)}</td>
                <td>${this.formatNumber(category.orders)}</td>
                <td>${category.percentage}%</td>
            </tr>
        `).join('');
    }

    populateTopProductsTable() {
        const tableBody = document.getElementById('top-products-table-body');
        if (!tableBody) return;

        tableBody.innerHTML = this.analyticsData.topProducts.map(product => `
            <tr>
                <td>${product.name}</td>
                <td>${product.category}</td>
                <td>${this.formatNumber(product.unitsSold)}</td>
                <td>${this.formatCurrency(product.revenue)}</td>
                <td>
                    <span class="stock-indicator ${product.stock > 10 ? 'in-stock' : product.stock > 0 ? 'low-stock' : 'out-of-stock'}"></span>
                    ${product.stock}
                </td>
            </tr>
        `).join('');
    }

    populateRecentOrdersTable() {
        const tableBody = document.getElementById('recent-orders-table-body');
        if (!tableBody) return;

        tableBody.innerHTML = this.analyticsData.recentOrders.map(order => `
            <tr>
                <td>${order.id}</td>
                <td>${order.customer}</td>
                <td>${order.date}</td>
                <td>
                    <span class="status-badge status-${order.status}">${order.status}</span>
                </td>
                <td>${this.formatCurrency(order.total)}</td>
            </tr>
        `).join('');
    }

    setupEventListeners() {
        // Add any additional event listeners here
    }

    addMetricAnimations() {
        // Add smooth animations for metric updates
        const metricElements = document.querySelectorAll('.metric-value');
        metricElements.forEach(element => {
            element.style.transition = 'all 0.3s ease';
        });
    }

    animateCounter(element, targetValue, formatter) {
        const duration = 2000;
        const steps = 60;
        const increment = targetValue / steps;
        let currentValue = 0;
        let currentStep = 0;

        const timer = setInterval(() => {
            currentStep++;
            currentValue += increment;

            if (currentStep >= steps) {
                currentValue = targetValue;
                clearInterval(timer);
            }

            element.textContent = formatter(currentValue);
        }, duration / steps);
    }

    formatCurrency(value) {
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD',
            minimumFractionDigits: 0,
            maximumFractionDigits: 0
        }).format(value);
    }

    formatNumber(value) {
        return new Intl.NumberFormat('en-US').format(Math.round(value));
    }
}

// Initialize analytics dashboard when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    // Wait for Supabase to be ready
    const checkSupabase = () => {
        if (window.SupabaseAPI && window.SessionManager) {
            new AnalyticsDashboard();
        } else {
            setTimeout(checkSupabase, 100);
        }
    };
    checkSupabase();
});

// Add stock indicator styles
const stockIndicatorStyles = `
    .stock-indicator {
        display: inline-block;
        width: 8px;
        height: 8px;
        border-radius: 50%;
        margin-right: 0.5rem;
    }
    
    .stock-indicator.in-stock {
        background: #28a745;
    }
    
    .stock-indicator.low-stock {
        background: #ffc107;
    }
    
    .stock-indicator.out-of-stock {
        background: #dc3545;
    }
`;

// Inject stock indicator styles
const styleSheet = document.createElement('style');
styleSheet.textContent = stockIndicatorStyles;
document.head.appendChild(styleSheet);
