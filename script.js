const toggleSwitch = document.querySelector('.theme-switch input[type="checkbox"]');
const currentTheme = localStorage.getItem('theme');

// Check for saved user preference, if any, on load of the website
if (currentTheme) {
    document.documentElement.setAttribute('data-theme', currentTheme);
  
    if (currentTheme === 'dark') {
        toggleSwitch.checked = true;
    }
} else {
    // Default to dark theme if no preference is set, looks cooler
    document.documentElement.setAttribute('data-theme', 'dark');
    toggleSwitch.checked = true;
}

// Function to switch theme
function switchTheme(e) {
    if (e.target.checked) {
        document.documentElement.setAttribute('data-theme', 'dark');
        localStorage.setItem('theme', 'dark');
    } else {
        document.documentElement.setAttribute('data-theme', 'light');
        localStorage.setItem('theme', 'light');
    }    
}

// Event listener
toggleSwitch.addEventListener('change', switchTheme, false);

// ==========================================
// Galaxy Particle System (Runs away from mouse)
// ==========================================

const canvas = document.getElementById('galaxyCanvas');
const ctx = canvas.getContext('2d');
let particlesArray = [];

// Set canvas to full screen
canvas.width = window.innerWidth;
canvas.height = window.innerHeight;

// Mouse interaction
let mouse = {
    x: null,
    y: null,
    radius: 150 // Distance particles will react to the mouse
};

window.addEventListener('mousemove', function(event) {
    mouse.x = event.x;
    mouse.y = event.y;
});

// Reset mouse position when it leaves the window
window.addEventListener('mouseout', function() {
    mouse.x = null;
    mouse.y = null;
});

// Handle resize
window.addEventListener('resize', function() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    initParticles();
});

// Particle Class
class Particle {
    constructor(x, y, directionX, directionY, size, color) {
        this.x = x;
        this.y = y;
        this.directionX = directionX;
        this.directionY = directionY;
        this.size = size;
        this.color = color;
        this.baseX = this.x;
        this.baseY = this.y;
        this.density = (Math.random() * 30) + 1; // Used for calculate push speed
    }

    // Draw particle
    draw() {
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2, false);
        ctx.fillStyle = this.color;
        ctx.fill();
    }

    // Update particle position and handle mouse interaction
    update() {
        // Bounce off edges
        if (this.x > canvas.width || this.x < 0) {
            this.directionX = -this.directionX;
        }
        if (this.y > canvas.height || this.y < 0) {
            this.directionY = -this.directionY;
        }

        // Mouse collision detection
        let dx = mouse.x - this.x;
        let dy = mouse.y - this.y;
        let distance = Math.sqrt(dx * dx + dy * dy);
        
        // If mouse is close enough
        if (distance < mouse.radius) {
            // Calculate angle and push direction
            let forceDirectionX = dx / distance;
            let forceDirectionY = dy / distance;
            
            // The closer the mouse, the stronger the push
            let force = (mouse.radius - distance) / mouse.radius;
            let directionX = forceDirectionX * force * this.density;
            let directionY = forceDirectionY * force * this.density;
            
            // Push particle AWAY from mouse (minus sign)
            this.x -= directionX;
            this.y -= directionY;
        } else {
            // If not near mouse, slowly move in normal direction
            this.x += this.directionX;
            this.y += this.directionY;
        }

        this.draw();
    }
}

// Initialize particles
function initParticles() {
    particlesArray = [];
    let numberOfParticles = (canvas.height * canvas.width) / 9000;
    
    // Determine color based on theme
    let isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    
    for (let i = 0; i < numberOfParticles; i++) {
        let size = (Math.random() * 2) + 0.5;
        let x = (Math.random() * ((canvas.width - size * 2) - (size * 2)) + size * 2);
        let y = (Math.random() * ((canvas.height - size * 2) - (size * 2)) + size * 2);
        let directionX = (Math.random() * 0.4) - 0.2;
        let directionY = (Math.random() * 0.4) - 0.2;
        
        // Colors that look good as "stars"
        // In dark mode: white, in light mode: deep blue/grey so it's visible
        let color = isDark ? 'rgba(255, 255, 255, 0.8)' : 'rgba(59, 130, 246, 0.8)';
        
        particlesArray.push(new Particle(x, y, directionX, directionY, size, color));
    }
}

// Animation loop
function animateParticles() {
    requestAnimationFrame(animateParticles);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    for (let i = 0; i < particlesArray.length; i++) {
        particlesArray[i].update();
    }
}

// Re-init particles on theme change so colors match
toggleSwitch.addEventListener('change', function() {
    setTimeout(initParticles, 50); // slight delay to allow DOM update
}, false);

// Start
initParticles();
animateParticles();
