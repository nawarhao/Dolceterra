/**
 * ==========================================
 * 🧊 DOLCETERRA: DARK MATTER ENGINE (v10.0)
 * ==========================================

 */

document.addEventListener("DOMContentLoaded", () => {
    
    // --- 1. CONFIGURATION MATRIX ---
    const CONFIG = {
        // Camera Physics
        entranceDistance: 200,
        settleDistance: 45,
        mouseSensitivity: 0.0008,
        physicsDamping: 0.05, // Lower = Heavier feel
        
        // Visuals
        colorBg: 0x050505,    // Deep space black
        colorCore: 0x00f0ff,  // Electric Blue
        colorMetal: 0x222222, // Dark Tungsten
        
        // Particles
        starCount: 6000,
        debrisCount: 200,
        
        // Warp Drive
        warpMaxSpeed: 8.0,
        warpAcceleration: 0.06 // Slightly faster acceleration for impact
    };

    // --- 2. DOM INITIALIZATION ---
    const overlay = document.getElementById('intro-overlay');
    const canvas = document.getElementById('titanium-canvas');
    const uiLayer = document.getElementById('ui-layer'); // Ensure this ID matches your HTML
    const btn = document.getElementById('initialize-btn');
    const coordX = document.getElementById('x-coord');
    const coordY = document.getElementById('y-coord');
    const mainContent = document.getElementById('main-website-content');

    if (!canvas) { console.error("CRITICAL: Canvas missing."); return; }

    // Lock Scroll
    document.body.style.overflow = 'hidden';
    window.scrollTo(0,0);

    // --- 3. THREE.JS ENGINE SETUP ---
    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(CONFIG.colorBg, 0.0015); // Volumetric Fog

    const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 4000);
    camera.position.z = CONFIG.entranceDistance;

    const renderer = new THREE.WebGLRenderer({ 
        canvas: canvas, 
        antialias: true, 
        alpha: false,
        powerPreference: "high-performance"
    });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2)); // Performance clamp
    renderer.setClearColor(CONFIG.colorBg);

    // --- 4. GEOMETRY CONSTRUCTION ---

    // GROUP: The Main Reactor
    const reactorGroup = new THREE.Group();
    scene.add(reactorGroup);

    // A. The Energy Core (Inner)
    const coreGeo = new THREE.IcosahedronGeometry(6, 4); // High detail
    const coreMat = new THREE.MeshBasicMaterial({ 
        color: CONFIG.colorCore, 
        wireframe: true, 
        transparent: true, 
        opacity: 0.3,
        blending: THREE.AdditiveBlending 
    });
    const core = new THREE.Mesh(coreGeo, coreMat);
    reactorGroup.add(core);

    // B. The Containment Shell (Glass)
    const shellGeo = new THREE.IcosahedronGeometry(7, 2);
    const shellMat = new THREE.MeshPhongMaterial({
        color: 0x000000,
        emissive: 0x001133,
        specular: 0x555555,
        shininess: 100,
        transparent: true,
        opacity: 0.5,
        side: THREE.DoubleSide
    });
    const shell = new THREE.Mesh(shellGeo, shellMat);
    reactorGroup.add(shell);

    // C. The Gyroscope Rings (Complex)
    const rings = [];
    const ringGeo = new THREE.TorusGeometry(14, 0.2, 16, 100);
    const ringMat = new THREE.MeshStandardMaterial({ 
        color: 0x444444, 
        roughness: 0.4, 
        metalness: 0.9 
    });
    
    // Create 3 offset rings
    for(let i=0; i<3; i++) {
        const ring = new THREE.Mesh(ringGeo, ringMat);
        // Initial random rotations
        ring.rotation.x = Math.random() * Math.PI;
        ring.rotation.y = Math.random() * Math.PI;
        reactorGroup.add(ring);
        rings.push(ring);
    }

    // D. The Data Cloud (Particles)
    const starGeo = new THREE.BufferGeometry();
    const starPos = new Float32Array(CONFIG.starCount * 3);
    for(let i=0; i<CONFIG.starCount * 3; i++) {
        starPos[i] = (Math.random() - 0.5) * 600; // Wide spread
    }
    starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
    const starMat = new THREE.PointsMaterial({
        size: 0.4,
        color: 0xffffff,
        transparent: true,
        opacity: 0.6,
        sizeAttenuation: true
    });
    const stars = new THREE.Points(starGeo, starMat);
    scene.add(stars); // Stars are static in scene, separate from reactor

    // --- 5. LIGHTING ARRAY ---
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.1);
    scene.add(ambientLight);

    // The Blue Core Glow
    const reactorLight = new THREE.PointLight(CONFIG.colorCore, 2, 80);
    reactorLight.position.set(0,0,0);
    reactorGroup.add(reactorLight);

    // Rim Lighting (Cinematic)
    const rimLight1 = new THREE.DirectionalLight(0xffffff, 1);
    rimLight1.position.set(20, 10, 20);
    scene.add(rimLight1);

    const rimLight2 = new THREE.DirectionalLight(CONFIG.colorCore, 0.8);
    rimLight2.position.set(-20, -10, 0);
    scene.add(rimLight2);

    // --- 6. PHYSICS & ANIMATION STATE ---
    
    // Inputs
    let mouse = { x: 0, y: 0 };
    let targetRotation = { x: 0, y: 0 };
    
    // State Flags
    let isIntro = true;
    let isExiting = false;
    let frameCount = 0;
    let warpSpeed = 0;

    // --- 7. HELPER FUNCTIONS ---
    
    // Smooth Lerp Function
    const lerp = (start, end, factor) => start + (end - start) * factor;

    // Reveal UI Sequence
    setTimeout(() => {
        if(uiLayer) uiLayer.classList.add('fade-in'); // Added check to prevent error if UI missing
    }, 1500); 

    // --- 8. THE RENDER LOOP ---
    const animate = () => {
        requestAnimationFrame(animate);
        frameCount++;

        // --- PHASE 1: MOUSE PHYSICS (Inertia) ---
        targetRotation.x = lerp(targetRotation.x, mouse.y * CONFIG.mouseSensitivity, CONFIG.physicsDamping);
        targetRotation.y = lerp(targetRotation.y, mouse.x * CONFIG.mouseSensitivity, CONFIG.physicsDamping);

        // Apply to Reactor Group (The object rotates)
        reactorGroup.rotation.x = targetRotation.x;
        reactorGroup.rotation.y = targetRotation.y;

        // Apply to Stars (Parallax background)
        stars.rotation.x = targetRotation.x * 0.2;
        stars.rotation.y = targetRotation.y * 0.2;

        // --- PHASE 2: MECHANICAL ANIMATIONS ---
        
        // Pulse the Core
        core.scale.setScalar(1 + Math.sin(frameCount * 0.05) * 0.02);
        reactorLight.intensity = 2 + Math.sin(frameCount * 0.1) * 0.5;

        // Spin the Shell
        shell.rotation.y += 0.002;

        // Spin the Rings (Gyroscope effect)
        rings[0].rotation.x += 0.005;
        rings[0].rotation.y += 0.002;
        
        rings[1].rotation.x -= 0.003;
        rings[1].rotation.z += 0.005;
        
        rings[2].rotation.y -= 0.006;
        rings[2].rotation.z -= 0.002;

        // --- PHASE 3: CINEMATIC SEQUENCES ---

        if (!isExiting) {
            // ENTRANCE SEQUENCE
            // Smoothly interpolate camera Z position to settling point
            camera.position.z = lerp(camera.position.z, CONFIG.settleDistance, 0.02);
        } 
        else {
            // EXIT SEQUENCE (WARP DRIVE)
            warpSpeed += CONFIG.warpAcceleration;
            
            // 1. Move Camera Backwards fast (Warp speed)
            camera.position.z -= warpSpeed * warpSpeed; 

            // 2. FOV Distortion (The Stretch)
            if (camera.fov < 150) {
                camera.fov += 1.5;
                camera.updateProjectionMatrix();
            }

            // 3. Chaos Rotation
            reactorGroup.rotation.z += 0.1; 
            
            // 4. Stretch Stars
            stars.scale.z = 1 + warpSpeed * 3; 

            // 5. Completion Check (DELAYED for UI Animation)
            // Was -500, now -1200 to give the text time to stretch before cutting
            if (camera.position.z < -1200) {
                finalizeExit();
            }
        }

        renderer.render(scene, camera);
    };

    // --- 9. EVENT LISTENERS ---

    // Mouse Movement
    const halfWidth = window.innerWidth / 5;
    const halfHeight = window.innerHeight / 5;

    document.addEventListener('mousemove', (e) => {
        mouse.x = e.clientX - halfWidth;
        mouse.y = e.clientY - halfHeight;

        // Update HUD Coordinates
        if (coordX) coordX.innerText = mouse.x.toFixed(0);
        if (coordY) coordY.innerText = mouse.y.toFixed(0);
    });

    // Button Click (Trigger Exit)
    if (btn) {
        btn.addEventListener('click', () => {
            isExiting = true;
            
            // 🔥 UPDATED: Trigger the Hyperspace Exit Class
            if(uiLayer) {
                uiLayer.classList.remove('fade-in'); 
                uiLayer.classList.add('fade-out-ui'); // Triggers the Warp Stretch
            }
        });
    }

    // Resize Handler
    window.addEventListener('resize', () => {
        camera.aspect = window.innerWidth / window.innerHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(window.innerWidth, window.innerHeight);
    });

    // --- 10. CLEANUP SEQUENCE ---
    const finalizeExit = () => {
        // Prevent looping
        if(overlay.style.display === 'none') return;

        // 🔥 UPDATED: Flash White Effect
        overlay.style.transition = 'background-color 0.1s ease';
        overlay.style.backgroundColor = '#ffffff';

        // Brief delay then cut
        setTimeout(() => {
            // Remove from DOM flow
            overlay.style.display = 'none';
            
            // Show Main Site
            if(mainContent) mainContent.style.display = 'block';
            
            // Restore Scrolling
            document.body.style.overflow = 'auto';
            document.documentElement.style.overflow = 'auto';
            window.scrollTo(0,0);
            
            // Pause renderer to save battery
            renderer.setAnimationLoop(null);
            
        }, 150); // Fast cut after flash
    };

    // IGNITION
    animate();

    // ==========================================
    // ➕ ADD-ON: CINEMATIC LENS PARALLAX
    // ==========================================
    
    const lens = {
        x: 0,
        y: 0,
        targetX: 0,
        targetY: 0
    };

    document.addEventListener('mousemove', (e) => {
        // Normalize mouse from -1 to 1
        lens.targetX = (e.clientX / window.innerWidth) * 2 - 1;
        lens.targetY = -(e.clientY / window.innerHeight) * 2 + 1;
    });

    // We use a self-invoking function to run alongside your main loop
    (function cinematicLoop() {
        requestAnimationFrame(cinematicLoop);
        
        // Ultra-smooth damping (Heavy feel)
        lens.x += (lens.targetX - lens.x) * 0.03;
        lens.y += (lens.targetY - lens.y) * 0.03;

        // A. Shift the Canvas (Background)
        if(canvas) {
            canvas.style.transform = `
                scale(1.05) 
                translate(${lens.x * -15}px, ${lens.y * 15}px)
            `;
        }

        // B. Shift the UI (Foreground)
        if(uiLayer) {
            uiLayer.style.transform = `
                perspective(1000px)
                rotateY(${lens.x * 5}deg)
                rotateX(${lens.y * -5}deg)
                translateZ(0px)
            `;
            
            // Subtle lighting effect on UI container based on mouse
            uiLayer.style.background = `
                radial-gradient(
                    circle at ${50 + lens.x * 30}% ${50 - lens.y * 30}%, 
                    rgba(255, 255, 255, 0.03) 0%, 
                    transparent 60%
                )
            `;
        }
    })();
});