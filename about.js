// About Page Functionality
class AboutPage {
    constructor() {
        this.sessionId = window.SessionManager ? window.SessionManager.getSessionId() : 'session_' + Date.now();
        
        this.initializePage();
    }

    async initializePage() {

        this.setupAnimations();
    }



    setupAnimations() {
        // Animate stats when they come into view
        const statsSection = document.querySelector('.stats-section');
        if (statsSection) {
            const observer = new IntersectionObserver((entries) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        this.animateStats();
                        observer.unobserve(entry.target);
                    }
                });
            }, { threshold: 0.5 });
            
            observer.observe(statsSection);
        }

        // Animate value cards when they come into view
        const valueCards = document.querySelectorAll('.value-card');
        const valueObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.style.opacity = '1';
                    entry.target.style.transform = 'translateY(0)';
                }
            });
        }, { threshold: 0.3 });

        valueCards.forEach(card => {
            card.style.opacity = '0';
            card.style.transform = 'translateY(20px)';
            card.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
            valueObserver.observe(card);
        });

        // Animate team members when they come into view
        const teamMembers = document.querySelectorAll('.team-member');
        const teamObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.style.opacity = '1';
                    entry.target.style.transform = 'translateY(0)';
                }
            });
        }, { threshold: 0.3 });

        teamMembers.forEach(member => {
            member.style.opacity = '0';
            member.style.transform = 'translateY(20px)';
            member.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
            teamObserver.observe(member);
        });
    }

    animateStats() {
        const statNumbers = document.querySelectorAll('.stat-number');
        
        statNumbers.forEach(stat => {
            const finalValue = stat.textContent;
            const isPercentage = finalValue.includes('%');
            const isPlus = finalValue.includes('+');
            const isSlash = finalValue.includes('/');
            
            let numericValue = 0;
            let suffix = '';
            
            if (isPercentage) {
                numericValue = parseInt(finalValue.replace('%', ''));
                suffix = '%';
            } else if (isPlus) {
                numericValue = parseInt(finalValue.replace('+', ''));
                suffix = '+';
            } else if (isSlash) {
                // For 24/7, just show the final value
                stat.textContent = finalValue;
                return;
            } else {
                numericValue = parseInt(finalValue);
            }
            
            const duration = 2000; // 2 seconds
            const steps = 60;
            const increment = numericValue / steps;
            let currentValue = 0;
            let currentStep = 0;
            
            const timer = setInterval(() => {
                currentStep++;
                currentValue += increment;
                
                if (currentStep >= steps) {
                    currentValue = numericValue;
                    clearInterval(timer);
                }
                
                stat.textContent = Math.floor(currentValue) + suffix;
            }, duration / steps);
        });
    }
}

// Initialize about page when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    // Wait for Supabase to be ready
    const checkSupabase = () => {
        if (window.SupabaseAPI && window.SessionManager) {
            new AboutPage();
        } else {
            setTimeout(checkSupabase, 100);
        }
    };
    checkSupabase();
});
