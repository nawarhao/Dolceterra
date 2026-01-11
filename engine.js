/* DOLCETERRA SYSTEM ENGINE V10.4 */
/* SIMULATING NODE.JS ENVIRONMENT... */

const SystemModule = (function() {
    const config = {
        particleCount: 150,
        encryptionKey: "DT-99-X",
        bootDelay: 2500
    };

    // Particle Physics Class
    class Particle {
        constructor(canvas) {
            this.canvas = canvas;
            this.x = Math.random() * canvas.width;
            this.y = Math.random() * canvas.height;
            this.size = Math.random() * 1.5 + 0.5;
            this.speedX = (Math.random() - 0.5) * 0.5;
            this.speedY = (Math.random() - 0.5) * 0.5;
        }
        update() {
            this.x += this.speedX;
            this.y += this.speedY;
            if (this.x > this.canvas.width) this.x = 0;
            if (this.x < 0) this.x = this.canvas.width;
            if (this.y > this.canvas.height) this.y = 0;
            if (this.y < 0) this.y = this.canvas.height;
        }
    }

    // Initialize Background Engine
    function initBackground() {
        const canvas = document.createElement('canvas');
        canvas.id = "physics-engine";
        canvas.style.position = "fixed";
        canvas.style.top = 0;
        canvas.style.zIndex = -1;
        document.getElementById('dolceterra-job-interface').appendChild(canvas);
        const ctx = canvas.getContext('2d');
        
        let particles = [];
        function resize() {
            canvas.width = window.innerWidth;
            canvas.height = window.innerHeight;
        }
        window.addEventListener('resize', resize);
        resize();

        for(let i=0; i<config.particleCount; i++) particles.push(new Particle(canvas));

        function animate() {
            ctx.clearRect(0,0, canvas.width, canvas.height);
            ctx.fillStyle = "rgba(0, 243, 255, 0.5)";
            particles.forEach(p => {
                p.update();
                ctx.beginPath();
                ctx.arc(p.x, p.y, p.size, 0, Math.PI*2);
                ctx.fill();
            });
            requestAnimationFrame(animate);
        }
        animate();
    }

    // Application Logic (The "Job Advancement" System)
    function handleApplication() {
        const terminal = document.createElement('div');
        terminal.className = "terminal-popup";
        terminal.innerHTML = `<h3>[QUANTUM_ENCRYPTION_ACTIVE]</h3><p id="term-log">Initializing connection...</p>`;
        document.body.appendChild(terminal);

        const logs = [
            "Establishing handshake...",
            "Encrypting Biometric data...",
            "Parsing Resume (ECLSS Standards)...",
            "Calculating Mars-Dolceterra Latency...",
            "SUCCESS: Application Logged in Block 77A."
        ];

        let i = 0;
        const interval = setInterval(() => {
            document.getElementById('term-log').innerText = logs[i];
            i++;
            if(i === logs.length) {
                clearInterval(interval);
                setTimeout(() => terminal.remove(), 2000);
            }
        }, 800);
    }

    return {
        boot: function() {
            console.log("Dolceterra OS Booting...");
            initBackground();
            document.querySelector('.apply-btn').addEventListener('click', handleApplication);
        }
    };
})();

document.addEventListener('DOMContentLoaded', SystemModule.boot);