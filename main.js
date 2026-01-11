// main.js - Replace your top 3 lines with these:
import * as THREE from "https://esm.sh/three@0.129.0";
import { OrbitControls } from "https://esm.sh/three@0.129.0/examples/jsm/controls/OrbitControls.js";
import { GLTFLoader } from "https://esm.sh/three@0.129.0/examples/jsm/loaders/GLTFLoader.js";

// ==========================================
//    1. CORE SETUP & 3D SCENE
// ==========================================

// Stop browser from remembering scroll position & Force Top
if (history.scrollRestoration) {
    history.scrollRestoration = 'manual';
}
window.scrollTo(0, 0);

// --- 3D SCENE SETUP ---
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);

const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true }); // Added antialias for smoother edges
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2)); // Better performance on high-res phones
document.getElementById("container3D").appendChild(renderer.domElement);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.05;
controls.enableZoom = false; 
controls.enableRotate = true;
controls.autoRotate = true;
controls.autoRotateSpeed = 2;

// --- LOAD MODEL ---
const loader = new GLTFLoader();
let object; 

loader.load(`./fire_planet/scene.gltf`, function (gltf) {
    object = gltf.scene;
    object.traverse(function (child) {
        if (child.isMesh) {
            child.material.map = null; 
            child.material.color.setHex(0x0D0630); 
            child.material.emissive.setHex(0x384E77); 
            child.material.emissiveIntensity = 6; 
        }
    });
    scene.add(object);
    
    // Center the object perfectly
    const box = new THREE.Box3().setFromObject(object);
    const center = box.getCenter(new THREE.Vector3());
    object.position.sub(center); 

}, function (xhr) {
    // Loading progress
}, function (error) {
    console.error(error);
});

// --- LIGHTING ---
const topLight = new THREE.DirectionalLight(0xe9d6d7, 1); 
topLight.position.set(500, 500, 500);
topLight.castShadow = true;
scene.add(topLight);

const ambientLight = new THREE.AmbientLight(0x2e111a, 5);
scene.add(ambientLight);

// ==========================================
//    THE CRITICAL CAMERA FIX
// ==========================================

function updateCamera() {
    const width = window.innerWidth;
    const height = window.innerHeight;

    // 1. Update Aspect Ratio
    camera.aspect = width / height;

    // 2. LOGIC SPLIT: Mobile vs Desktop
    if (width < 768) {
        // === MOBILE MODE ===
        // Stop pushing the planet to the side. Center it.
        camera.clearViewOffset();
        
        // Move camera WAY back. 
        // On a narrow phone, we need distance to see the whole object.
        camera.position.set(0, 0, 7); 
    } 
    else {
        // === DESKTOP MODE ===
        // Reset Position close up
        camera.position.set(0, 0, 2);
        
        // Push planet to the right side so text fits on the left
        // (Full Width, Full Height, Offset X, Offset Y, Drawing Width, Drawing Height)
        const offsetX = width * 0.25; 
        camera.setViewOffset(width, height, offsetX, 0, width, height);
    }

    // 3. Save Changes
    camera.updateProjectionMatrix();
}

// Initialize Camera
updateCamera();

// Handle Resize
window.addEventListener("resize", function () {
    renderer.setSize(window.innerWidth, window.innerHeight);
    updateCamera(); 
});

function animate() {
    requestAnimationFrame(animate);
    controls.update();
    renderer.render(scene, camera);
}
animate();


// ==========================================
//    2. SMART TYPEWRITER CONTROLLER
// ==========================================

const TypeControl = {
    activeTimeout: null,
    resolveFunction: null,
    isTyping: false,
    currentElement: null,
    fullText: "",

    type: function(elementId, text, speed) {
        return new Promise((resolve) => {
            this.currentElement = document.getElementById(elementId);
            if (!this.currentElement) { resolve(); return; } // Safety check

            this.fullText = text;
            this.resolveFunction = resolve;
            this.isTyping = true;
            
            let i = 0;
            this.currentElement.classList.add('cursor');

            const typeLoop = () => {
                if (i < text.length) {
                    this.checkTrigger(text.substring(i), this.currentElement); 
                    this.currentElement.textContent += text.charAt(i);
                    i++;
                    this.activeTimeout = setTimeout(typeLoop, speed);
                } else {
                    this.finishStep();
                }
            };
            typeLoop();
        });
    },

    wait: function(ms) {
        return new Promise((resolve) => {
            this.resolveFunction = resolve;
            this.isTyping = false; 
            this.activeTimeout = setTimeout(() => {
                if (this.resolveFunction) this.resolveFunction();
            }, ms);
        });
    },

    skip: function() {
        if (this.activeTimeout) {
            clearTimeout(this.activeTimeout); 
            
            if (this.isTyping && this.currentElement) {
                this.currentElement.textContent = this.fullText;
                if (this.fullText.includes("headers")) {
                   this.triggerGlowEffect(this.currentElement);
                }
                this.finishStep();
            } else {
                if (this.resolveFunction) this.resolveFunction();
            }
        }
    },

    finishStep: function() {
        this.isTyping = false;
        if (this.currentElement) this.currentElement.classList.remove('cursor');
        if (this.resolveFunction) this.resolveFunction();
    },

    checkTrigger: function(remainingText, element) {
        if (remainingText.startsWith("headers") && !element.hasAttribute("data-triggered")) {
            this.triggerGlowEffect(element);
        }
    },

    triggerGlowEffect: function(element) {
        if (!element.hasAttribute("data-triggered")) {
            const navBar = document.querySelector('.nav-bar');
            if (navBar) {
                navBar.classList.add('blink-glow');
                setTimeout(() => { navBar.classList.remove('blink-glow'); }, 2000);
            }
            element.setAttribute("data-triggered", "true");
        }
    }
};

// --- TEXT CONTENT ---
const titleText = "Dolceterra | Hope, Grown Anew";
const descText = "Our Earth has been pushed to its limits, facing environmental challenges that threaten our very existence. But amidst these challenges, a beacon of hope emerges — Dolceterra.";

const planetTexts = [
    "Here is a physical example of Dolceterra. You can move her around.",
    "Dolceterra has a rocky like surface with metallic deposits- great for mining and compound construction",
    "Her atmosphere is rich in Nitrogen- only 2% more concentration than Earth (78%), making it breathable for humans to maintain (80%). Dolceterra unfortunately has no water deposits, but with our technology, we can create water from the atmosphere and minerals found on the planet, kickstarting the terraforming process.",
    "For more brief comparison and information, you may scroll down in this page. For more detailed and concise information, please visit our headers."
];

// Safety checks for event listeners
const infoSection = document.getElementById('information-section');
if (infoSection) infoSection.addEventListener('click', () => TypeControl.skip());

const planetSection = document.getElementById('planet-section');
if (planetSection) planetSection.addEventListener('click', () => TypeControl.skip());


// ==========================================
//    3. MEMORY & INTRO LOGIC
// ==========================================

if (performance.getEntriesByType("navigation")[0].type === "reload") {
    sessionStorage.removeItem('introShown');
}

const introPlayed = sessionStorage.getItem('introShown');

if (introPlayed) {
    const navBar = document.querySelector('.nav-bar');
    if(navBar) navBar.classList.add('stable');
    
    const typingTitle = document.getElementById("typing-title");
    if(typingTitle) typingTitle.textContent = titleText;
    
    const typingPara = document.getElementById("typing-paragraph");
    if(typingPara) typingPara.textContent = descText;
    
    const scrollBtn = document.getElementById("scroll-btn");
    if(scrollBtn) scrollBtn.classList.add("visible");
} else {
    runIntro();
    sessionStorage.setItem('introShown', 'true');
}

async function runIntro() {
    setTimeout(() => {
        const navBar = document.querySelector('.nav-bar');
        if (navBar) navBar.classList.add('stable');
    }, 2000);

    await new Promise(r => setTimeout(r, 1500)); 
    await TypeControl.type("typing-title", titleText, 100);
    await TypeControl.type("typing-paragraph", descText, 50);
    const scrollBtn = document.getElementById("scroll-btn");
    if(scrollBtn) scrollBtn.classList.add("visible");
}


// --- PLANET SEQUENCE ---
const scrollBtn = document.getElementById('scroll-btn');
if (scrollBtn) {
    scrollBtn.addEventListener('click', () => {
        const pSection = document.getElementById('planet-section');
        if(pSection) pSection.scrollIntoView({ behavior: 'smooth' });
    });
}

let planetSequenceStarted = false;

const planetSectionEl = document.getElementById('planet-section');
if (planetSectionEl) {
    const planetObserver = new IntersectionObserver((entries) => {
        entries.forEach(async entry => {
            if (entry.isIntersecting && !planetSequenceStarted) {
                planetSequenceStarted = true; 
                const msgBox = document.getElementById('planet-message');
                if (!msgBox) return; // Safety check

                await TypeControl.type("planet-message", planetTexts[0], 60);
                await TypeControl.wait(2000); 
                msgBox.textContent = "";

                await TypeControl.type("planet-message", planetTexts[1], 60);
                await TypeControl.wait(2000);
                msgBox.textContent = "";

                await TypeControl.type("planet-message", planetTexts[2], 60);
                await TypeControl.wait(2000);
                msgBox.textContent = "";

                await TypeControl.type("planet-message", planetTexts[3], 60);
            }
        });
    }, { threshold: 0.5 }); 

    planetObserver.observe(planetSectionEl);
}


// ==========================================
//    4. THE "FUN" INTERACTIVE EXTRAS
//    (Drones, Particles, Tilt, Lightbox)
// ==========================================

document.addEventListener('DOMContentLoaded', () => {
    // console.log("Interactive Systems Online");

    // --- A. DRONE TARGETING SYSTEM ---
    const targets = document.querySelectorAll('#technology-section h2, #technology-section h3');
    
    const droneObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            const drone = entry.target.querySelector('.target-drone');
            if (entry.isIntersecting && drone) {
                drone.classList.add('engaged');
            }
        });
    }, { threshold: 0.5 });

    targets.forEach(header => {
        const originalText = header.innerText;
        // Check for duplicate to avoid errors
        if (!header.querySelector('.target-drone')) {
            header.innerHTML = `<span class="drone-anchor">
                                    <span class="target-drone">►</span>
                                    ${originalText}
                                </span>`;
            droneObserver.observe(header);
        }
    });

    // --- B. HYPER-SCROLL & PARTICLES ---
    const sections = document.querySelectorAll(
        '.examples-technology, .communication-technology, .living-method, .ECLSS-images, .dsn-image, .layout-images'
    );

    const slideObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('tech-active');
            }
        });
    }, { threshold: 0.15 });

    sections.forEach((section, index) => {
        if (index % 2 === 0) section.classList.add('tech-slide-left');
        else section.classList.add('tech-slide-right');
        slideObserver.observe(section);
    });

    // Particle Generator
    const particleContainer = document.createElement('div');
    particleContainer.classList.add('space-particle');
    document.body.appendChild(particleContainer);

    for(let i=0; i<20; i++) {
        const p = document.createElement('div');
        p.classList.add('particle');
        const size = Math.random() * 50 + 10;
        p.style.width = `${size}px`;
        p.style.height = `${size}px`;
        p.style.left = `${Math.random() * 100}vw`;
        p.style.top = `${Math.random() * 100}vh`;
        p.style.opacity = Math.random() * 0.3;
        p.dataset.speed = Math.random() * 0.5 + 0.1;
        particleContainer.appendChild(p);
    }

    // Scroll Effect for Particles
    window.addEventListener('scroll', () => {
        const scrollY = window.scrollY;
        document.querySelectorAll('.particle').forEach(p => {
            const speed = parseFloat(p.dataset.speed);
            p.style.transform = `translateY(${scrollY * speed * -1}px) rotate(${scrollY * 0.1}deg)`;
        });
    });

    // --- C. SONAR RIPPLE & 3D TILT ---
    document.addEventListener('click', (e) => {
        // Prevent ripple on lightbox close button or inside modal
        if (e.target.closest('#tactical-modal') || e.target.closest('.close-modal')) return;

        const ripple = document.createElement('div');
        ripple.classList.add('sonar-ripple');
        document.body.appendChild(ripple);
        
        const size = 50;
        ripple.style.width = `${size}px`;
        ripple.style.height = `${size}px`;
        ripple.style.left = `${e.pageX - (size/2)}px`;
        ripple.style.top = `${e.pageY - (size/2)}px`;

        ripple.addEventListener('animationend', () => ripple.remove());
    });

    // 3D Tilt Logic
    const tiltImages = document.querySelectorAll('.ECLSS-images img, .dsn-image img, .layout-images img');
    tiltImages.forEach(img => {
        img.addEventListener('mousemove', (e) => {
            const rect = img.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            const xPct = (x / rect.width) - 0.5;
            const yPct = (y / rect.height) - 0.5;
            const tiltX = yPct * -15; 
            const tiltY = xPct * 15;  
            img.style.transform = `perspective(1000px) rotateX(${tiltX}deg) rotateY(${tiltY}deg) scale(1.05)`;
        });

        img.addEventListener('mouseleave', () => {
            img.style.transform = `perspective(1000px) rotateX(0) rotateY(0) scale(1)`;
        });
    });

    // --- D. TACTICAL LIGHTBOX (FULL SCREEN) ---
    const modal = document.getElementById("tactical-modal");
    const modalImg = document.getElementById("full-screen-image");
    const closeBtn = document.querySelector(".close-modal");

    // Select all images again to be sure
    const galleryImages = document.querySelectorAll('.ECLSS-images img, .dsn-image img, .layout-images img');

    galleryImages.forEach(img => {
        img.addEventListener('click', (e) => {
            e.stopPropagation(); 
            e.preventDefault();
            
            if (modal && modalImg) {
                modal.style.display = "flex";
                modal.style.justifyContent = "center";
                modal.style.alignItems = "center";
                modalImg.src = img.src;
            }
        });
    });

    if (closeBtn) {
        closeBtn.addEventListener('click', () => {
            modal.style.display = "none";
        });
    }

    if (modal) {
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                modal.style.display = "none";
            }
        });
    }

    document.addEventListener('keydown', (e) => {
        if (e.key === "Escape" && modal && modal.style.display === "flex") {
            modal.style.display = "none";
        }
    });
});

// Get all links with the class "nav-link" inside the "navbar"
const navLinks = document.querySelectorAll('#navbar .nav-link');
const currentPath = window.location.pathname;

navLinks.forEach(link => {
    // Check if the link's href matches the current path
    if (link.getAttribute('href') === currentPath.split('/').pop()) {
        link.classList.add('active');
    }
});

// Force everything to show up regardless of errors
setTimeout(() => {
    document.body.style.opacity = "1";
    const nav = document.querySelector('.nav-bar');
    const info = document.getElementById('information-section');
    if(nav) nav.style.opacity = "1";
    if(info) info.style.opacity = "1";
    console.log("Force visibility triggered");
}, 1000);