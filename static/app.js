/**
 * AUTO VIBE — Modern 3D & Kinetic Animation Engine
 * Lightweight, GPU-accelerated, zero-dependency, 60fps optimized.
 */

'use strict';

document.addEventListener('DOMContentLoaded', () => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    initScrollUI();
    initMobileMenu();
    initTextAnimations(prefersReducedMotion);
    initCounters(prefersReducedMotion);
    initWhyCards();
    initFAQ();
    initPackagesScroll();
    initTimelineAnimation();
    initServiceFilters();
    initSmartVideos();

    if (!prefersReducedMotion) {
        initHero3DCanvas();
        initAboutLogo3D();
        init3DTiltCards();
    }
});

/* ===== 1. Scroll Progress & Nav State ===== */
function initScrollUI() {
    const nav = document.getElementById('mainNav');
    const progress = document.getElementById('scrollProgress');
    let ticking = false;

    const update = () => {
        const scrollY = window.scrollY || window.pageYOffset;
        if (nav) {
            nav.classList.toggle('scrolled', scrollY > 40);
        }
        if (progress) {
            const docHeight = document.documentElement.scrollHeight - window.innerHeight;
            const pct = docHeight > 0 ? Math.min(100, (scrollY / docHeight) * 100) : 0;
            progress.style.width = `${pct}%`;
        }
        ticking = false;
    };

    window.addEventListener('scroll', () => {
        if (!ticking) {
            requestAnimationFrame(update);
            ticking = true;
        }
    }, { passive: true });

    update();
}

/* ===== 2. Mobile Menu ===== */
function initMobileMenu() {
    const toggle = document.getElementById('mobileMenuToggle');
    const overlay = document.getElementById('mobileMenuOverlay');
    if (!toggle || !overlay) return;

    const closeMenu = () => {
        toggle.classList.remove('active');
        overlay.classList.remove('active');
        toggle.setAttribute('aria-expanded', 'false');
        document.body.style.overflow = '';
    };

    toggle.addEventListener('click', (e) => {
        e.stopPropagation();
        const isOpen = toggle.classList.toggle('active');
        overlay.classList.toggle('active', isOpen);
        toggle.setAttribute('aria-expanded', String(isOpen));
        document.body.style.overflow = isOpen ? 'hidden' : '';
    });

    overlay.querySelectorAll('a').forEach((link) => {
        link.addEventListener('click', closeMenu);
    });

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && overlay.classList.contains('active')) {
            closeMenu();
        }
    });

    window.addEventListener('resize', () => {
        if (window.innerWidth > 860 && overlay.classList.contains('active')) {
            closeMenu();
        }
    });
}

/* ===== 3. Kinetic Text & Scroll Reveal Animations ===== */
function initTextAnimations(reducedMotion) {
    const headings = document.querySelectorAll('.reveal-heading');

    headings.forEach((heading) => {
        let wordIndex = 0;
        const processNode = (node) => {
            if (node.nodeType === Node.TEXT_NODE) {
                const text = node.textContent;
                if (!text.trim()) return;
                const frag = document.createDocumentFragment();
                const parts = text.split(/(\s+)/);
                parts.forEach((part) => {
                    if (!part) return;
                    if (/^\s+$/.test(part)) {
                        frag.appendChild(document.createTextNode(part));
                    } else {
                        const span = document.createElement('span');
                        span.className = 'word';
                        span.textContent = part;
                        span.style.transitionDelay = `${wordIndex * 70}ms`;
                        wordIndex++;
                        frag.appendChild(span);
                    }
                });
                node.parentNode.replaceChild(frag, node);
            } else if (node.nodeType === Node.ELEMENT_NODE) {
                Array.from(node.childNodes).forEach(processNode);
            }
        };

        Array.from(heading.childNodes).forEach(processNode);
    });

    const revealTargets = document.querySelectorAll('.reveal-heading, .reveal-up');

    if (reducedMotion || !('IntersectionObserver' in window)) {
        revealTargets.forEach((el) => el.classList.add('is-visible'));
        return;
    }

    const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
            if (entry.isIntersecting) {
                entry.target.classList.add('is-visible');
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

    revealTargets.forEach((el) => observer.observe(el));
}

/* ===== 4. Smooth Eased Counter Animation ===== */
function initCounters(reducedMotion) {
    const counters = document.querySelectorAll('.counter[data-count]');
    if (!counters.length) return;

    const animate = (el) => {
        const target = parseInt(el.dataset.count, 10);
        const suffix = el.dataset.suffix || '';
        if (isNaN(target)) return;

        if (reducedMotion) {
            el.textContent = `${target}${suffix}`;
            return;
        }

        const duration = 1600;
        const start = performance.now();

        const step = (now) => {
            const t = Math.min(1, (now - start) / duration);
            const eased = 1 - Math.pow(1 - t, 3);
            const value = Math.round(eased * target);
            el.textContent = `${value}${suffix}`;
            if (t < 1) {
                requestAnimationFrame(step);
            } else {
                el.textContent = `${target}${suffix}`;
            }
        };

        requestAnimationFrame(step);
    };

    if (!('IntersectionObserver' in window)) {
        counters.forEach(animate);
        return;
    }

    const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
            if (entry.isIntersecting) {
                animate(entry.target);
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.45 });

    counters.forEach((c) => observer.observe(c));
}

/* ===== 5. True 3D Flip Cards (Why AutoVibe) ===== */
function initWhyCards() {
    const cards = document.querySelectorAll('.why-card');
    cards.forEach((card) => {
        card.addEventListener('click', (e) => {
            if (e.target.closest('a')) return;
            const willActivate = !card.classList.contains('active');
            cards.forEach((c) => c.classList.remove('active'));
            if (willActivate) card.classList.add('active');
        });

        card.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                card.click();
            }
        });
    });
}

/* ===== 6. FAQ Accordion ===== */
function initFAQ() {
    const faqCards = document.querySelectorAll('.faq-card');
    faqCards.forEach((card) => {
        const btn = card.querySelector('.faq-question');
        if (!btn) return;

        btn.addEventListener('click', () => {
            const isOpen = card.classList.contains('active');
            faqCards.forEach((other) => {
                other.classList.remove('active');
                const otherBtn = other.querySelector('.faq-question');
                if (otherBtn) otherBtn.setAttribute('aria-expanded', 'false');
            });

            if (!isOpen) {
                card.classList.add('active');
                btn.setAttribute('aria-expanded', 'true');
            }
        });
    });
}

/* ===== 7. Services Category Filter ===== */
function initServiceFilters() {
    const filterBtns = document.querySelectorAll('.filter-btn[data-filter]');
    const cards = document.querySelectorAll('#servicesGrid .service-card');
    if (!filterBtns.length || !cards.length) return;

    filterBtns.forEach((btn) => {
        btn.addEventListener('click', () => {
            const filter = btn.dataset.filter;
            filterBtns.forEach((b) => b.classList.remove('active'));
            btn.classList.add('active');

            cards.forEach((card) => {
                const match = filter === 'all' || card.dataset.category === filter;
                card.style.display = match ? 'flex' : 'none';
                if (match) {
                    card.classList.add('is-visible');
                }
            });
        });
    });
}

/* ===== 8. Smart Video Power Saver ===== */
function initSmartVideos() {
    const videos = document.querySelectorAll('video[data-smart-video]');
    if (!videos.length || !('IntersectionObserver' in window)) return;

    const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
            const video = entry.target;
            if (entry.isIntersecting) {
                video.play().catch(() => {});
            } else {
                video.pause();
            }
        });
    }, { threshold: 0.1 });

    videos.forEach((v) => observer.observe(v));
}

/* ===== 9. Interactive 3D Hero Nano-Ceramic Particle Field ===== */
function initHero3DCanvas() {
    const canvas = document.getElementById('hero-canvas-3d');
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let animId = null;
    let isVisible = true;

    const mouse = { x: 0, y: 0, targetX: 0, targetY: 0 };
    const isMobile = window.innerWidth < 768;
    const particleCount = isMobile ? 26 : 78;
    const particles = [];

    const resize = () => {
        const rect = canvas.parentElement.getBoundingClientRect();
        width = rect.width;
        height = rect.height;
        dpr = Math.min(window.devicePixelRatio || 1, 2);
        canvas.width = width * dpr;
        canvas.height = height * dpr;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    for (let i = 0; i < particleCount; i++) {
        particles.push({
            x: (Math.random() - 0.5) * 1400,
            y: (Math.random() - 0.5) * 900,
            z: Math.random() * 900 + 100,
            vz: Math.random() * 0.6 + 0.25,
            size: Math.random() * 2.2 + 0.8,
            isCrimson: Math.random() > 0.42
        });
    }

    const onPointerMove = (e) => {
        mouse.targetX = (e.clientX / window.innerWidth - 0.5) * 160;
        mouse.targetY = (e.clientY / window.innerHeight - 0.5) * 100;
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('resize', resize, { passive: true });
    resize();

    const draw = () => {
        if (!isVisible || document.hidden) {
            animId = null;
            return;
        }

        ctx.clearRect(0, 0, width, height);

        mouse.x += (mouse.targetX - mouse.x) * 0.05;
        mouse.y += (mouse.targetY - mouse.y) * 0.05;

        const fov = 520;
        const cx = width / 2;
        const cy = height / 2;
        const projected = [];

        for (let i = 0; i < particles.length; i++) {
            const p = particles[i];
            p.z -= p.vz;
            if (p.z <= 40) {
                p.z = 1000;
                p.x = (Math.random() - 0.5) * 1400;
                p.y = (Math.random() - 0.5) * 900;
            }

            const scale = fov / p.z;
            const px = cx + (p.x - mouse.x) * scale;
            const py = cy + (p.y - mouse.y) * scale;

            if (px < -40 || px > width + 40 || py < -40 || py > height + 40) continue;

            const alpha = Math.min(0.85, (1 - p.z / 1000) * 0.9);
            const r = Math.max(0.6, p.size * scale);

            ctx.beginPath();
            ctx.arc(px, py, r, 0, Math.PI * 2);
            ctx.fillStyle = p.isCrimson
                ? `rgba(239, 68, 68, ${alpha})`
                : `rgba(248, 250, 252, ${alpha * 0.65})`;
            ctx.fill();

            projected.push({ x: px, y: py, alpha, isCrimson: p.isCrimson });
        }

        // Subtle 3D constellation links for nearby particles (desktop only for mobile battery/FPS)
        if (width >= 768) {
            for (let i = 0; i < projected.length; i++) {
                const a = projected[i];
                for (let j = i + 1; j < projected.length; j++) {
                    const b = projected[j];
                    const dx = a.x - b.x;
                    const dy = a.y - b.y;
                    const distSq = dx * dx + dy * dy;
                    if (distSq < 13000) {
                        const lineAlpha = (1 - distSq / 13000) * 0.16;
                        ctx.beginPath();
                        ctx.moveTo(a.x, a.y);
                        ctx.lineTo(b.x, b.y);
                        ctx.strokeStyle = a.isCrimson || b.isCrimson
                            ? `rgba(220, 38, 38, ${lineAlpha})`
                            : `rgba(255, 255, 255, ${lineAlpha * 0.6})`;
                        ctx.lineWidth = 0.8;
                        ctx.stroke();
                    }
                }
            }
        }

        animId = requestAnimationFrame(draw);
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
            isVisible = entry.isIntersecting;
            if (isVisible && !animId) {
                animId = requestAnimationFrame(draw);
            }
        });
    }, { threshold: 0.05 });

    observer.observe(canvas);
    document.addEventListener('visibilitychange', () => {
        if (!document.hidden && isVisible && !animId) {
            animId = requestAnimationFrame(draw);
        }
    });

    animId = requestAnimationFrame(draw);
}

/* ===== 10. Interactive 3D Trademark Logo Stage ===== */
function initAboutLogo3D() {
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    const stage = document.getElementById('aboutLogoStage');
    const logo3d = document.getElementById('aboutLogo3d');
    if (!stage || !logo3d) return;

    stage.addEventListener('pointermove', (e) => {
        const rect = stage.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width - 0.5;
        const y = (e.clientY - rect.top) / rect.height - 0.5;
        const rx = (-y * 20).toFixed(2);
        const ry = (x * 24).toFixed(2);
        logo3d.style.animation = 'none';
        logo3d.style.transform = `rotateX(${rx}deg) rotateY(${ry}deg) translateZ(36px)`;
    });

    stage.addEventListener('pointerleave', () => {
        logo3d.style.transform = '';
        logo3d.style.animation = '';
    });
}

/* ===== 11. 3D Perspective Tilt + Specular Glare on Cards ===== */
function init3DTiltCards() {
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;

    const cards = document.querySelectorAll('.tilt-3d');
    cards.forEach((card) => {
        let raf = null;

        card.addEventListener('pointermove', (e) => {
            if (raf) cancelAnimationFrame(raf);
            raf = requestAnimationFrame(() => {
                const rect = card.getBoundingClientRect();
                const px = (e.clientX - rect.left) / rect.width;
                const py = (e.clientY - rect.top) / rect.height;
                const rx = ((0.5 - py) * 9).toFixed(2);
                const ry = ((px - 0.5) * 9).toFixed(2);
                card.style.setProperty('--rx', `${rx}deg`);
                card.style.setProperty('--ry', `${ry}deg`);
                card.style.setProperty('--gx', `${(px * 100).toFixed(1)}%`);
                card.style.setProperty('--gy', `${(py * 100).toFixed(1)}%`);
            });
        });

        card.addEventListener('pointerleave', () => {
            if (raf) cancelAnimationFrame(raf);
            card.style.setProperty('--rx', '0deg');
            card.style.setProperty('--ry', '0deg');
        });
    });
}

/* ===== 12. Packages Horizontal Scroll Carousel ===== */
function initPackagesScroll() {
    const track = document.getElementById('packagesTrack');
    const prevBtn = document.getElementById('pkgPrev');
    const nextBtn = document.getElementById('pkgNext');
    if (!track) return;

    const getStep = () => {
        const card = track.querySelector('.package-card');
        return card ? card.getBoundingClientRect().width + 26 : 360;
    };

    const updateButtons = () => {
        if (prevBtn) prevBtn.disabled = track.scrollLeft <= 8;
        if (nextBtn) nextBtn.disabled = track.scrollLeft + track.clientWidth >= track.scrollWidth - 8;
    };

    if (prevBtn) {
        prevBtn.addEventListener('click', () => {
            track.scrollBy({ left: -getStep(), behavior: 'smooth' });
        });
    }

    if (nextBtn) {
        nextBtn.addEventListener('click', () => {
            track.scrollBy({ left: getStep(), behavior: 'smooth' });
        });
    }

    track.addEventListener('scroll', updateButtons, { passive: true });
    window.addEventListener('resize', updateButtons, { passive: true });
    updateButtons();

    // Pointer drag-to-scroll for desktop convenience
    let isDown = false;
    let startX = 0;
    let scrollStart = 0;

    track.addEventListener('mousedown', (e) => {
        if (e.target.closest('a, button')) return;
        isDown = true;
        track.classList.add('is-dragging');
        startX = e.pageX - track.offsetLeft;
        scrollStart = track.scrollLeft;
    });

    window.addEventListener('mouseup', () => {
        if (!isDown) return;
        isDown = false;
        track.classList.remove('is-dragging');
    });

    track.addEventListener('mousemove', (e) => {
        if (!isDown) return;
        e.preventDefault();
        const x = e.pageX - track.offsetLeft;
        const walk = (x - startX) * 1.4;
        track.scrollLeft = scrollStart - walk;
    });
}

/* ===== 13. Animated How AutoVibe Works Timeline & Driving Car ===== */
function initTimelineAnimation() {
    const container = document.getElementById('timelineContainer');
    const fill = document.getElementById('timelineLineFill');
    const car = document.getElementById('processCar');
    if (!container || !fill) return;

    let ticking = false;
    let lastScrollY = window.scrollY || window.pageYOffset;

    const updateLine = () => {
        const currentScrollY = window.scrollY || window.pageYOffset;
        const delta = currentScrollY - lastScrollY;
        lastScrollY = currentScrollY;

        if (car && Math.abs(delta) > 1) {
            car.classList.toggle('is-reversing', delta < 0);
        }

        const rect = container.getBoundingClientRect();
        const vh = window.innerHeight;
        const startY = vh * 0.72;
        const endY = vh * 0.25;
        const totalTravel = rect.height + (startY - endY);
        const progress = Math.max(0, Math.min(1, (startY - rect.top) / totalTravel));

        fill.style.height = `${(progress * 100).toFixed(2)}%`;

        if (car) {
            const carHeight = car.offsetHeight || 110;
            const maxTravelPx = Math.max(0, container.offsetHeight - carHeight);
            const yPx = progress * maxTravelPx;
            car.style.transform = `translate3d(-50%, ${yPx.toFixed(1)}px, 0)`;
        }
        ticking = false;
    };

    window.addEventListener('scroll', () => {
        if (!ticking) {
            requestAnimationFrame(updateLine);
            ticking = true;
        }
    }, { passive: true });

    window.addEventListener('resize', updateLine, { passive: true });
    updateLine();
}
