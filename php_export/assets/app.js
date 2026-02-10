/**
 * AlisverisX - JavaScript Application
 */

(function() {
    'use strict';
    
    // Theme Management
    const ThemeManager = {
        init() {
            const stored = localStorage.getItem('alisverisx-theme');
            const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
            const theme = stored || (prefersDark ? 'dark' : 'light');
            this.setTheme(theme);
            
            // Listen for toggle
            const toggle = document.getElementById('themeToggle');
            if (toggle) {
                toggle.addEventListener('click', () => this.toggle());
            }
        },
        
        setTheme(theme) {
            document.body.classList.remove('light', 'dark');
            document.body.classList.add(theme);
            localStorage.setItem('alisverisx-theme', theme);
        },
        
        toggle() {
            const current = document.body.classList.contains('dark') ? 'dark' : 'light';
            this.setTheme(current === 'dark' ? 'light' : 'dark');
        }
    };
    
    // Dropdown Management
    const DropdownManager = {
        init() {
            document.querySelectorAll('.dropdown').forEach(dropdown => {
                const btn = dropdown.querySelector('button');
                const menu = dropdown.querySelector('.dropdown-menu');
                
                if (btn && menu) {
                    btn.addEventListener('click', (e) => {
                        e.stopPropagation();
                        menu.classList.toggle('show');
                    });
                }
            });
            
            // Close on outside click
            document.addEventListener('click', () => {
                document.querySelectorAll('.dropdown-menu.show').forEach(menu => {
                    menu.classList.remove('show');
                });
            });
        }
    };
    
    // Compare Form Handler
    const CompareForm = {
        init() {
            const form = document.getElementById('compareForm');
            if (!form) return;
            
            form.addEventListener('submit', async (e) => {
                e.preventDefault();
                
                const product = document.getElementById('productInput').value.trim();
                const usage = document.getElementById('usageInput').value.trim();
                const lang = document.documentElement.lang || 'tr';
                
                if (!product || !usage) {
                    this.showToast('Lutfen tum alanlari doldurun');
                    return;
                }
                
                this.setLoading(true);
                
                try {
                    const response = await fetch('/compare.php', {
                        method: 'POST',
                        headers: {
                            'Content-Type': 'application/json'
                        },
                        body: JSON.stringify({ product, usage, lang })
                    });
                    
                    const data = await response.json();
                    
                    if (data.error) {
                        throw new Error(data.error);
                    }
                    
                    if (data.slug) {
                        window.location.href = '/' + lang + '/' + data.slug + '/';
                    }
                } catch (error) {
                    console.error('Compare error:', error);
                    this.showToast(error.message || 'Bir hata olustu');
                } finally {
                    this.setLoading(false);
                }
            });
        },
        
        setLoading(loading) {
            const btn = document.getElementById('compareBtn');
            if (!btn) return;
            
            const text = btn.querySelector('.btn-text');
            const loadingEl = btn.querySelector('.btn-loading');
            const arrow = btn.querySelector('.btn-arrow');
            
            if (loading) {
                btn.disabled = true;
                if (text) text.style.display = 'none';
                if (loadingEl) loadingEl.style.display = 'inline-flex';
                if (arrow) arrow.style.display = 'none';
            } else {
                btn.disabled = false;
                if (text) text.style.display = 'inline';
                if (loadingEl) loadingEl.style.display = 'none';
                if (arrow) arrow.style.display = 'inline';
            }
        },
        
        showToast(message) {
            Toast.show(message);
        }
    };
    
    // Share Functions
    const ShareManager = {
        init() {
            // WhatsApp Share
            document.querySelectorAll('[data-share="whatsapp"]').forEach(btn => {
                btn.addEventListener('click', () => {
                    const text = btn.dataset.text || document.querySelector('[data-share-text]')?.textContent || '';
                    const encoded = encodeURIComponent(text);
                    window.open('https://wa.me/?text=' + encoded, '_blank');
                });
            });
            
            // Copy Text
            document.querySelectorAll('[data-share="copy"]').forEach(btn => {
                btn.addEventListener('click', async () => {
                    const text = btn.dataset.text || document.querySelector('[data-share-text]')?.textContent || '';
                    try {
                        await navigator.clipboard.writeText(text);
                        Toast.show('Panoya kopyalandi!');
                        
                        // Update button icon
                        const icon = btn.querySelector('svg');
                        if (icon) {
                            icon.innerHTML = '<polyline points="20 6 9 17 4 12"/>';
                            setTimeout(() => {
                                icon.innerHTML = '<rect width="14" height="14" x="8" y="8" rx="2" ry="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/>';
                            }, 2000);
                        }
                    } catch (error) {
                        Toast.show('Kopyalama basarisiz');
                    }
                });
            });
            
            // Native Share
            document.querySelectorAll('[data-share="native"]').forEach(btn => {
                if (!navigator.share) {
                    btn.style.display = 'none';
                    return;
                }
                
                btn.addEventListener('click', async () => {
                    const title = btn.dataset.title || document.title;
                    const text = btn.dataset.text || '';
                    const url = btn.dataset.url || window.location.href;
                    
                    try {
                        await navigator.share({ title, text, url });
                    } catch (error) {
                        if (error.name !== 'AbortError') {
                            // Fallback to copy
                            await navigator.clipboard.writeText(url);
                            Toast.show('Link kopyalandi!');
                        }
                    }
                });
            });
        }
    };
    
    // Toast Notifications
    const Toast = {
        show(message, duration = 3000) {
            let toast = document.querySelector('.toast');
            
            if (!toast) {
                toast = document.createElement('div');
                toast.className = 'toast';
                document.body.appendChild(toast);
            }
            
            toast.textContent = message;
            toast.classList.add('show');
            
            setTimeout(() => {
                toast.classList.remove('show');
            }, duration);
        }
    };
    
    // Initialize on DOM ready
    document.addEventListener('DOMContentLoaded', () => {
        ThemeManager.init();
        DropdownManager.init();
        CompareForm.init();
        ShareManager.init();
    });
})();
