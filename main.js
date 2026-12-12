// main.js - Lógica do site Batman Birthday

(function() {
    'use strict';

    // ===== Configuração =====
    const totalPages = 7; // 0 a 6
    let currentPage = 0;
    let starsAnimationActive = false;

    // ===== Elementos do DOM =====
    const pages = document.querySelectorAll('.page');
    const prevBtn = document.getElementById('prevBtn');
    const nextBtn = document.getElementById('nextBtn');
    const indicator = document.getElementById('indicator');
    const canvas = document.getElementById('stars-canvas');
    const ctx = canvas.getContext('2d');

    // ===== Indicadores (bolinhas) =====
    function createIndicators() {
        indicator.innerHTML = '';
        for (let i = 0; i < totalPages; i++) {
            const dot = document.createElement('div');
            dot.classList.add('dot');
            if (i === 0) dot.classList.add('active');
            dot.dataset.page = i;
            dot.addEventListener('click', () => {
                goToPage(i);
            });
            indicator.appendChild(dot);
        }
    }

    // ===== Atualizar interface =====
    function updateUI() {
        // Páginas
        pages.forEach((page, index) => {
            if (index === currentPage) {
                page.classList.add('active');
            } else {
                page.classList.remove('active');
            }
        });

        // Botões
        prevBtn.disabled = currentPage === 0;
        nextBtn.disabled = currentPage === totalPages - 1;

        // Indicadores
        document.querySelectorAll('.dot').forEach((dot, index) => {
            dot.classList.toggle('active', index === currentPage);
        });

        // Controle da animação de estrelas
        if (currentPage === totalPages - 1) {
            startStars();
        } else {
            stopStars();
        }
    }

    // ===== Navegação =====
    function goToPage(pageIndex) {
        if (pageIndex < 0 || pageIndex >= totalPages) return;
        if (pageIndex === currentPage) return;
        currentPage = pageIndex;
        updateUI();
    }

    function nextPage() {
        if (currentPage < totalPages - 1) {
            currentPage++;
            updateUI();
        }
    }

    function prevPage() {
        if (currentPage > 0) {
            currentPage--;
            updateUI();
        }
    }

    // ===== Animação de Estrelas Caindo =====
    let stars = [];
    let animationFrameId = null;

    function resizeCanvas() {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
    }

    function createStar() {
        return {
            x: Math.random() * canvas.width,
            y: -20 - Math.random() * 100,
            size: Math.random() * 2.5 + 1,
            speedY: Math.random() * 3 + 2,
            speedX: Math.random() * 1.5 - 0.75,
            opacity: Math.random() * 0.5 + 0.5,
            twinkle: Math.random() * Math.PI * 2,
            twinkleSpeed: Math.random() * 0.05 + 0.02
        };
    }

    function initStars(count) {
        stars = [];
        for (let i = 0; i < count; i++) {
            const star = createStar();
            star.y = Math.random() * canvas.height; // distribuir na tela
            stars.push(star);
        }
    }

    function drawStars() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        // Desenhar estrelas
        for (let i = stars.length - 1; i >= 0; i--) {
            const star = stars[i];

            // Atualizar posição
            star.y += star.speedY;
            star.x += star.speedX;
            star.twinkle += star.twinkleSpeed;

            // Brilho oscilante
            const glow = Math.sin(star.twinkle) * 0.3 + 0.7;
            const alpha = star.opacity * glow;

            // Desenhar estrela (ponto com brilho)
            ctx.save();
            ctx.globalAlpha = alpha;
            ctx.fillStyle = '#ffffff';
            ctx.shadowColor = '#ffffff';
            ctx.shadowBlur = star.size * 4;
            ctx.beginPath();
            ctx.arc(star.x, star.y, star.size, 0, Math.PI * 2);
            ctx.fill();

            // Pequena cruz/brilho para estrelas maiores
            if (star.size > 2) {
                ctx.globalAlpha = alpha * 0.4;
                ctx.strokeStyle = '#ffffff';
                ctx.lineWidth = 0.5;
                const crossSize = star.size * 2.5;
                ctx.beginPath();
                ctx.moveTo(star.x - crossSize, star.y);
                ctx.lineTo(star.x + crossSize, star.y);
                ctx.moveTo(star.x, star.y - crossSize);
                ctx.lineTo(star.x, star.y + crossSize);
                ctx.stroke();
            }
            ctx.restore();

            // Recolocar estrelas que saíram da tela
            if (star.y > canvas.height + 20 || star.x < -20 || star.x > canvas.width + 20) {
                stars[i] = createStar();
            }
        }

        // Adicionar novas estrelas ocasionalmente
        if (stars.length < 150 && Math.random() < 0.3) {
            stars.push(createStar());
        }

        if (starsAnimationActive) {
            animationFrameId = requestAnimationFrame(drawStars);
        }
    }

    function startStars() {
        if (starsAnimationActive) return;
        starsAnimationActive = true;
        canvas.classList.add('active');
        resizeCanvas();
        initStars(80);
        drawStars();
    }

    function stopStars() {
        starsAnimationActive = false;
        canvas.classList.remove('active');
        if (animationFrameId) {
            cancelAnimationFrame(animationFrameId);
            animationFrameId = null;
        }
        ctx.clearRect(0, 0, canvas.width, canvas.height);
    }

    // ===== Eventos =====
    nextBtn.addEventListener('click', nextPage);
    prevBtn.addEventListener('click', prevPage);

    // Navegação por teclado
    document.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowRight' || e.key === ' ') {
            e.preventDefault();
            nextPage();
        } else if (e.key === 'ArrowLeft') {
            e.preventDefault();
            prevPage();
        }
    });

    // Suporte a swipe (mobile)
    let touchStartX = 0;
    let touchEndX = 0;

    document.addEventListener('touchstart', (e) => {
        touchStartX = e.changedTouches[0].screenX;
    }, { passive: true });

    document.addEventListener('touchend', (e) => {
        touchEndX = e.changedTouches[0].screenX;
        handleSwipe();
    }, { passive: true });

    function handleSwipe() {
        const swipeThreshold = 50;
        const diff = touchStartX - touchEndX;

        if (Math.abs(diff) > swipeThreshold) {
            if (diff > 0) {
                nextPage();
            } else {
                prevPage();
            }
        }
    }

    // Redimensionar canvas
    window.addEventListener('resize', () => {
        if (starsAnimationActive) {
            resizeCanvas();
        }
    });

    // ===== Inicialização =====
    function init() {
        createIndicators();
        updateUI();
    }

    init();
})();
