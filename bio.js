document.addEventListener('DOMContentLoaded', () => {
    
    // 1. Create the Tooltip Box dynamically
    const tooltip = document.createElement('div');
    tooltip.id = 'magic-tooltip';
    document.body.appendChild(tooltip);

    // 2. Define the words you want to explain
    const dictionary = {
        "osmosis": "The movement of water through a filter to balance concentration.",
        "ISRU": "In-Situ Resource Utilization: Using materials found on the planet instead of bringing them from Earth.",
        "anaerobic": "A biological process where bacteria break down waste without using oxygen.",
        "hydroponics": "Growing plants without soil, using mineral nutrient solutions in water.",
        "Sabatier": "A reaction that turns Hydrogen and CO2 into Water and Methane fuel.",
        "bioreactor": "A vessel in which a chemical process is carried out which involves organisms.",
        "Abiotic": "Non-living physical and chemical elements in the ecosystem.",
        "Biotic": "Living or once-living components of a community.",
        "distillation": "Purifying a liquid by a process of heating and cooling."
    };

    // 3. The Function to scan and wrap words
    function highlightWords(element) {
        if (element.hasChildNodes()) {
            element.childNodes.forEach(highlightWords);
        } else if (element.nodeType === Text.NODE) {
            let text = element.textContent;
            let replaced = false;

            // Check if any dictionary word exists in this text node
            Object.keys(dictionary).forEach(word => {
                const regex = new RegExp(`\\b(${word})\\b`, 'gi'); // Case-insensitive, whole word
                if (regex.test(text)) {
                    // Create a temporary placeholder so we don't double-replace
                    text = text.replace(regex, (match) => {
                        return `<span class="interactive-word" data-desc="${dictionary[word]}">${match}</span>`;
                    });
                    replaced = true;
                }
            });

            if (replaced) {
                const newSpan = document.createElement('span');
                newSpan.innerHTML = text;
                element.parentNode.replaceChild(newSpan, element);
            }
        }
    }

    // Run the highlighter on your paragraph containers
    const contentSections = document.querySelectorAll('.paragraphs, .mechanisms-ecology-explanation');
    contentSections.forEach(section => highlightWords(section));

    // 4. Add Mouse Events for the Tooltip
    document.body.addEventListener('mouseover', (e) => {
        if (e.target.classList.contains('interactive-word')) {
            tooltip.textContent = e.target.getAttribute('data-desc');
            tooltip.style.display = 'block';
            tooltip.style.opacity = '1';
        }
    });

    document.body.addEventListener('mousemove', (e) => {
        if (tooltip.style.display === 'block') {
            tooltip.style.left = e.pageX + 15 + 'px';
            tooltip.style.top = e.pageY + 15 + 'px';
        }
    });

    document.body.addEventListener('mouseout', (e) => {
        if (e.target.classList.contains('interactive-word')) {
            tooltip.style.display = 'none';
        }
    });
});

// =========================================
    // ☣️ BIO-SECURITY LOADING SEQUENCE ☣️
    // =========================================
    
    const overlay = document.getElementById('bio-lock-overlay');
    const statusText = document.getElementById('bio-status-text');
    const progressBar = document.querySelector('.bio-progress-bar');
    
    if (overlay) {
        // Prevent scrolling while loading
        document.body.style.overflow = 'hidden';

        // Stage 1: Initial Scan (0ms)
        setTimeout(() => {
            progressBar.style.width = "30%";
        }, 500);

        // Stage 2: Decontamination (1500ms)
        setTimeout(() => {
            statusText.innerText = "STERILIZING ENVIRONMENT...";
            statusText.style.color = "#ff3333"; // Flash red
            progressBar.style.width = "70%";
        }, 1500);

        // Stage 3: Access Granted (3000ms)
        setTimeout(() => {
            statusText.innerText = "ACCESS GRANTED.";
            statusText.style.color = "#00ff9d"; // Back to green
            progressBar.style.width = "100%";
        }, 3000);

        // Stage 4: Remove Overlay (3500ms)
        setTimeout(() => {
            overlay.classList.add('access-granted'); // Triggers CSS fade out
            document.body.style.overflow = 'auto'; // Re-enable scrolling
        }, 3500);
    }