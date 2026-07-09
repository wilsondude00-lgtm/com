// Initialize Lucide Icons
lucide.createIcons();

// Scroll Reveal Animations
document.addEventListener('DOMContentLoaded', () => {
    const reveals = document.querySelectorAll('.reveal');

    const revealOnScroll = () => {
        const windowHeight = window.innerHeight;
        // The point at which the element should start revealing
        const elementVisible = 100;

        reveals.forEach((reveal) => {
            const elementTop = reveal.getBoundingClientRect().top;
            
            if (elementTop < windowHeight - elementVisible) {
                reveal.classList.add('active');
            }
        });
    };

    // Listen to scroll events
    window.addEventListener('scroll', revealOnScroll);
    
    // Trigger once on page load to reveal elements currently in view
    setTimeout(revealOnScroll, 150);
});

// Dynamic hover effect on cards for an added 3D premium feel
const cards = document.querySelectorAll('.card');
cards.forEach(card => {
    card.addEventListener('mousemove', e => {
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;

        // Apply a very subtle radial gradient that follows the mouse
        card.style.background = `
            radial-gradient(
                800px circle at ${x}px ${y}px, 
                rgba(0, 194, 255, 0.05),
                rgba(30, 34, 42, 0.85) 40%
            )
        `;
    });

    card.addEventListener('mouseleave', () => {
        // Reset background
        card.style.background = 'var(--surface)';
    });
});

// Custom Cursor Logic
const isTouchDevice = () => {
    return (('ontouchstart' in window) ||
       (navigator.maxTouchPoints > 0) ||
       (navigator.msMaxTouchPoints > 0));
};

if (!isTouchDevice() && window.matchMedia("(pointer: fine)").matches) {
    const cursorDot = document.getElementById('cursor-dot');
    const cursorRing = document.getElementById('cursor-ring');
    const canvas = document.getElementById('cursor-particles');
    const ctx = canvas.getContext('2d');
    
    let mouseX = window.innerWidth / 2;
    let mouseY = window.innerHeight / 2;
    let ringX = mouseX;
    let ringY = mouseY;
    let isVisible = false;
    
    const resizeCanvas = () => {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', resizeCanvas);
    resizeCanvas();

    window.addEventListener('mousemove', (e) => {
        if (!isVisible) {
            cursorDot.style.opacity = 1;
            cursorRing.style.opacity = 1;
            isVisible = true;
        }
        mouseX = e.clientX;
        mouseY = e.clientY;
        
        cursorDot.style.transform = `translate3d(${mouseX}px, ${mouseY}px, 0)`;
        
        spawnParticle(mouseX, mouseY);
    });

    document.addEventListener('mouseleave', () => {
        cursorDot.style.opacity = 0;
        cursorRing.style.opacity = 0;
        isVisible = false;
    });

    const interactables = document.querySelectorAll('a, button, .contact-card');
    interactables.forEach(el => {
        el.addEventListener('mouseenter', () => {
            cursorDot.classList.add('hover');
            cursorRing.classList.add('hover');
        });
        el.addEventListener('mouseleave', () => {
            cursorDot.classList.remove('hover');
            cursorRing.classList.remove('hover');
        });
    });

    let particles = [];
    let lastSpawnTime = 0;
    
    function drawStar(ctx, x, y, size, color, alpha) {
        ctx.save();
        ctx.translate(x, y);
        ctx.beginPath();
        ctx.moveTo(0, -size);
        ctx.quadraticCurveTo(0, 0, size, 0);
        ctx.quadraticCurveTo(0, 0, 0, size);
        ctx.quadraticCurveTo(0, 0, -size, 0);
        ctx.quadraticCurveTo(0, 0, 0, -size);
        ctx.fillStyle = color;
        ctx.globalAlpha = alpha;
        ctx.fill();
        ctx.restore();
    }
    
    function spawnParticle(x, y) {
        const now = Date.now();
        if (now - lastSpawnTime < 25) return; // Limit spawn rate
        if (Math.random() > 0.6) return; // Chance to spawn on move
        
        lastSpawnTime = now;
        particles.push({
            type: 'trail',
            shape: Math.random() > 0.4 ? 'star' : 'circle',
            x: x,
            y: y,
            vx: (Math.random() - 0.5) * 1.2,
            vy: (Math.random() - 0.5) * 1.2,
            life: 1,
            size: Math.random() * 3 + 2,
            color: Math.random() > 0.5 ? '#00C2FF' : '#7C3AED'
        });
    }

    function spawnFallingStar() {
        if (Math.random() > 0.015) return; // Very low chance per frame
        particles.push({
            type: 'falling',
            shape: 'star',
            x: Math.random() * canvas.width,
            y: -20,
            vx: (Math.random() - 0.5) * 0.4,
            vy: Math.random() * 0.8 + 0.4,
            life: 1,
            size: Math.random() * 4 + 3,
            color: Math.random() > 0.5 ? '#00C2FF' : '#7C3AED'
        });
    }

    const animate = () => {
        // Smooth easing for the outer ring
        ringX += (mouseX - ringX) * 0.15;
        ringY += (mouseY - ringY) * 0.15;
        cursorRing.style.transform = `translate3d(${ringX}px, ${ringY}px, 0)`;
        
        // Render particles
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        
        spawnFallingStar();
        
        for (let i = particles.length - 1; i >= 0; i--) {
            let p = particles[i];
            p.x += p.vx;
            p.y += p.vy;
            
            if (p.type === 'trail') {
                p.life -= 0.03; // Fades out in ~0.5-1s
            } else if (p.type === 'falling') {
                p.life -= 0.002; // Fades out very slowly
            }
            
            if (p.life <= 0 || p.y > canvas.height + 20) {
                particles.splice(i, 1);
            } else {
                if (p.shape === 'star') {
                    drawStar(ctx, p.x, p.y, p.size * p.life, p.color, p.life);
                } else {
                    ctx.beginPath();
                    ctx.arc(p.x, p.y, (p.size * 0.5) * p.life, 0, Math.PI * 2);
                    ctx.fillStyle = p.color;
                    ctx.globalAlpha = p.life;
                    ctx.fill();
                }
            }
        }
        ctx.globalAlpha = 1;

        requestAnimationFrame(animate);
    };
    
    animate();
}
