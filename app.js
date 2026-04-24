/**
 * EDDY COUNTY DIGITAL DIG - ENHANCED MOBILE 3D ARCHAEOLOGICAL SITE
 * Progressive Web App for Android devices with touch controls
 * Simplified and robust initialization system
 */

// ========================================
// GLOBAL VARIABLES AND CONSTANTS
// ========================================

let scene, camera, renderer;
let artifacts = [];
let clickableObjects = [];
let raycaster, touchVector;
let isMoving = false;
let moveDirection = new THREE.Vector3(0, 0, 0);
let velocity = new THREE.Vector3(0, 0, 0);
let prevTime = performance.now();

// Touch control variables
let joystickActive = false;
let joystickCenter = new THREE.Vector2();
let joystickKnob, joystickBase;
let lastTouchTime = 0;
let touchStartPos = new THREE.Vector2();
let cameraEuler = new THREE.Euler(0, 0, 0, 'YXZ');
let pinchDistance = 0;
let lastPinchDistance = 0;

// Enhanced environment variables
let currentTimeOfDay = 'noon';
let directionalLight, ambientLight;
let vegetationObjects = [];
let excavationUnits = [];
let currentFOV = 75;

// Constants
const CAMERA_HEIGHT = 1.7;
const MOVEMENT_SPEED = 8.0;
const JOYSTICK_RADIUS = 60;
const TOUCH_SENSITIVITY = 0.003;
const ZOOM_SPEED = 0.1;
const MIN_FOV = 45;
const MAX_FOV = 90;

// Enhanced archaeological data
const ARTIFACT_DATA = {
    pottery_corrugated: {
        name: "Corrugated Pottery Rim",
        description: "A rim sherd from a corrugated ceramic vessel, characteristic of Pueblo III period pottery. The corrugated exterior surface was created by pinching coils during construction, providing both decorative and functional benefits for heat distribution during cooking.",
        date: "1150-1300 CE",
        location: "Unit A, Level 3",
        material: "Ceramic",
        condition: "Good"
    },
    obsidian_point: {
        name: "Obsidian Projectile Point",
        description: "A bifacially knapped arrowhead made from high-quality obsidian. The material likely originated from volcanic sources in the Jemez Mountains, indicating long-distance trade networks. Evidence of impact fracture suggests use as a hunting implement.",
        date: "1000-1400 CE",
        location: "Unit B, Level 2",
        material: "Obsidian",
        condition: "Complete with impact fracture"
    },
    mano_fragment: {
        name: "Mano (Grinding Stone)",
        description: "Fragment of a handheld grinding stone used with a metate for processing corn, beans, and wild plant resources. Wear patterns indicate extensive use, and microscopic analysis could reveal specific plants processed.",
        date: "900-1300 CE",
        location: "Unit A, Level 4",
        material: "Vesicular basalt",
        condition: "Partial, well-used"
    },
    bone_awl: {
        name: "Bone Awl",
        description: "A pointed tool made from a deer tibia, used for perforating hides and basketry materials. The polished working end shows extensive use-wear, while the proximal end retains original bone texture.",
        date: "1100-1400 CE",
        location: "Unit C, Level 2",
        material: "Deer bone (tibia)",
        condition: "Complete"
    },
    turquoise_bead: {
        name: "Turquoise Bead",
        description: "A small, cylindrical turquoise bead showing evidence of drilling and polishing. Turquoise was highly valued in prehistoric Southwest cultures and indicates participation in extensive trade networks reaching to modern-day Arizona and Nevada.",
        date: "1200-1400 CE",
        location: "Unit D, Level 1",
        material: "Turquoise",
        condition: "Complete"
    },
    chert_scraper: {
        name: "Chert End Scraper",
        description: "A unifacially modified chert tool with steep retouch along one end, used for hide processing and woodworking. The local chert material suggests use of nearby geological resources.",
        date: "1000-1300 CE",
        location: "Unit B, Level 3",
        material: "Local chert",
        condition: "Complete"
    },
    corn_kernels: {
        name: "Charred Corn Kernels",
        description: "Carbonized corn kernels preserved through accidental burning. These specimens provide direct evidence of agricultural practices and can be radiocarbon dated for precise temporal context.",
        date: "1150-1350 CE",
        location: "Unit A, Feature 1 (hearth)",
        material: "Charred Zea mays",
        condition: "Well-preserved"
    },
    shell_pendant: {
        name: "Glycymeris Shell Pendant",
        description: "A marine shell ornament from the Gulf of California, modified with a suspension hole. This artifact demonstrates extensive trade networks spanning over 500 miles from the Chihuahuan Desert to coastal regions.",
        date: "1100-1400 CE",
        location: "Unit D, Level 2",
        material: "Glycymeris shell",
        condition: "Complete with wear patterns"
    }
};

// ========================================
// MAIN INITIALIZATION FUNCTION
// ========================================

function init() {
    console.log("Starting Enhanced Mobile Archaeological Site...");
    
    try {
        // Update progress and initialize core systems
        updateProgress(10, "Initializing 3D engine...");
        setupScene();
        
        updateProgress(20, "Setting up camera...");
        setupCamera();
        
        updateProgress(30, "Configuring renderer...");
        setupRenderer();
        
        updateProgress(40, "Creating lighting...");
        setupLighting();
        
        updateProgress(50, "Building environment...");
        createEnvironment();
        
        updateProgress(70, "Adding vegetation...");
        createVegetation();
        
        updateProgress(80, "Creating excavation sites...");
        createExcavations();
        
        updateProgress(90, "Placing artifacts...");
        createArtifacts();
        
        updateProgress(95, "Setting up controls...");
        setupControls();
        
        updateProgress(100, "Finalizing...");
        
        // Start animation loop
        animate();
        
        // Complete initialization after short delay
        setTimeout(completeInitialization, 1500);
        
        console.log("Initialization successful!");
        
    } catch (error) {
        console.error("Initialization error:", error);
        showError("Failed to initialize 3D environment. Please refresh to try again.");
    }
}

function updateProgress(percent, message) {
    const progressFill = document.getElementById('progress-fill');
    const loadingContent = document.querySelector('.loading-content p');
    
    if (progressFill) {
        progressFill.style.width = `${percent}%`;
    }
    
    if (loadingContent && message) {
        loadingContent.textContent = message;
    }
    
    console.log(`Progress: ${percent}% - ${message}`);
}

function showError(message) {
    const loadingScreen = document.getElementById('loading-screen');
    if (loadingScreen) {
        loadingScreen.innerHTML = `
            <div class="loading-content">
                <h2 style="color: #ff4444; margin-bottom: 20px;">⚠️ Loading Error</h2>
                <p style="margin-bottom: 20px;">${message}</p>
                <button onclick="location.reload()" 
                        style="background: #218085; color: white; border: none; padding: 12px 24px; border-radius: 8px; cursor: pointer; font-size: 16px;">
                    🔄 Reload Application
                </button>
            </div>
        `;
    }
}

function completeInitialization() {
    // Hide loading screen
    const loadingScreen = document.getElementById('loading-screen');
    if (loadingScreen) {
        loadingScreen.style.opacity = '0';
        loadingScreen.style.transition = 'opacity 0.5s ease';
        setTimeout(() => {
            loadingScreen.style.display = 'none';
        }, 500);
    }
    
    // Show tutorial modal
    const tutorialModal = document.getElementById('tutorial-modal');
    if (tutorialModal) {
        tutorialModal.classList.remove('hidden');
    }
    
    console.log("🏛️ Enhanced Archaeological Site is ready!");
    console.log(`📊 Scene contains ${artifacts.length} artifacts and ${vegetationObjects.length} plants`);
}

// ========================================
// CORE 3D SETUP
// ========================================

function setupScene() {
    scene = new THREE.Scene();
    scene.fog = new THREE.Fog(0x87CEEB, 25, 150);
}

function setupCamera() {
    camera = new THREE.PerspectiveCamera(
        currentFOV,
        window.innerWidth / window.innerHeight,
        0.1,
        1000
    );
    
    // Start with good overview position
    camera.position.set(10, CAMERA_HEIGHT, 10);
    camera.lookAt(0, 0, 0);
    cameraEuler.setFromQuaternion(camera.quaternion);
}

function setupRenderer() {
    const canvas = document.getElementById('three-canvas');
    if (!canvas) {
        throw new Error("Canvas element not found");
    }
    
    renderer = new THREE.WebGLRenderer({ 
        canvas: canvas,
        antialias: true,
        alpha: false
    });
    
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    
    // Enable shadows and realistic rendering
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFShadowMap;
    renderer.outputEncoding = THREE.sRGBEncoding;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.0;
    
    renderer.setClearColor(0x87CEEB, 1);
}

function setupLighting() {
    // Ambient light for general illumination
    ambientLight = new THREE.AmbientLight(0x404040, 0.4);
    scene.add(ambientLight);
    
    // Strong directional sun light
    directionalLight = new THREE.DirectionalLight(0xFFFFFF, 1.0);
    directionalLight.position.set(50, 80, 30);
    directionalLight.castShadow = true;
    
    // Shadow settings
    directionalLight.shadow.mapSize.width = 2048;
    directionalLight.shadow.mapSize.height = 2048;
    directionalLight.shadow.camera.near = 0.5;
    directionalLight.shadow.camera.far = 200;
    directionalLight.shadow.camera.left = -25;
    directionalLight.shadow.camera.right = 25;
    directionalLight.shadow.camera.top = 25;
    directionalLight.shadow.camera.bottom = -25;
    directionalLight.shadow.bias = -0.0001;
    
    scene.add(directionalLight);
    
    // Add hemisphere light for realistic sky
    const hemisphereLight = new THREE.HemisphereLight(0x87CEEB, 0x8B4513, 0.3);
    scene.add(hemisphereLight);
}

// ========================================
// ENVIRONMENT CREATION
// ========================================

function createEnvironment() {
    // Create sky
    const skyGeometry = new THREE.SphereGeometry(400, 16, 16);
    const skyMaterial = new THREE.MeshBasicMaterial({ 
        color: 0x87CEEB, 
        side: THREE.BackSide,
        fog: false
    });
    const sky = new THREE.Mesh(skyGeometry, skyMaterial);
    scene.add(sky);
    
    // Create desert terrain
    const groundSize = 120;
    const groundGeometry = new THREE.PlaneGeometry(groundSize, groundSize, 20, 20);
    
    // Add terrain variation
    const vertices = groundGeometry.attributes.position.array;
    for (let i = 0; i < vertices.length; i += 3) {
        const x = vertices[i];
        const z = vertices[i + 2];
        vertices[i + 1] = Math.sin(x * 0.02) * 0.4 + Math.cos(z * 0.025) * 0.3;
    }
    
    groundGeometry.attributes.position.needsUpdate = true;
    groundGeometry.computeVertexNormals();
    
    const groundMaterial = new THREE.MeshLambertMaterial({ color: 0xC4A484 });
    const ground = new THREE.Mesh(groundGeometry, groundMaterial);
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    scene.add(ground);
    
    // Add scattered rocks
    for (let i = 0; i < 20; i++) {
        const x = (Math.random() - 0.5) * 100;
        const z = (Math.random() - 0.5) * 100;
        
        if (Math.abs(x) < 12 && Math.abs(z) < 12) continue; // Avoid excavation area
        
        const rockSize = 0.3 + Math.random() * 1.0;
        const rockGeometry = new THREE.SphereGeometry(rockSize, 8, 6);
        const rockMaterial = new THREE.MeshLambertMaterial({ 
            color: new THREE.Color().setHSL(0.08, 0.2, 0.25 + Math.random() * 0.25) 
        });
        const rock = new THREE.Mesh(rockGeometry, rockMaterial);
        rock.position.set(x, rockSize * 0.4, z);
        rock.scale.set(1, 0.6 + Math.random() * 0.4, 0.8 + Math.random() * 0.4);
        rock.rotation.y = Math.random() * Math.PI * 2;
        rock.castShadow = true;
        rock.receiveShadow = true;
        scene.add(rock);
    }
}

function createVegetation() {
    vegetationObjects = [];
    
    // Create different plant types
    const plantTypes = [
        { count: 8, create: createYucca },
        { count: 12, create: createCreosoteBush },
        { count: 6, create: createCholla },
        { count: 10, create: createPricklyPear },
        { count: 4, create: createOcotillo },
        { count: 20, create: createGrass }
    ];
    
    plantTypes.forEach(plantType => {
        for (let i = 0; i < plantType.count; i++) {
            const x = (Math.random() - 0.5) * 80;
            const z = (Math.random() - 0.5) * 80;
            
            // Keep plants away from excavation zones
            if (Math.abs(x) < 10 && Math.abs(z) < 10) continue;
            
            const plant = plantType.create(x, z);
            if (plant) {
                vegetationObjects.push(plant);
                scene.add(plant);
            }
        }
    });
}

function createYucca(x, z) {
    const group = new THREE.Group();
    
    // Trunk
    const trunkGeometry = new THREE.CylinderGeometry(0.12, 0.18, 2.5, 8);
    const trunkMaterial = new THREE.MeshLambertMaterial({ color: 0x8B7355 });
    const trunk = new THREE.Mesh(trunkGeometry, trunkMaterial);
    trunk.position.y = 1.25;
    trunk.castShadow = true;
    group.add(trunk);
    
    // Spiky leaves
    for (let i = 0; i < 16; i++) {
        const leafGeometry = new THREE.ConeGeometry(0.025, 1.6, 4);
        const leafMaterial = new THREE.MeshLambertMaterial({ color: 0x556B2F });
        const leaf = new THREE.Mesh(leafGeometry, leafMaterial);
        
        const angle = (i / 16) * Math.PI * 2;
        leaf.position.set(
            Math.cos(angle) * 0.25,
            2.4 + Math.random() * 0.3,
            Math.sin(angle) * 0.25
        );
        leaf.rotation.z = Math.cos(angle) * 0.4;
        leaf.rotation.x = Math.sin(angle) * 0.4;
        leaf.castShadow = true;
        group.add(leaf);
    }
    
    group.position.set(x, 0, z);
    return group;
}

function createCreosoteBush(x, z) {
    const bushSize = 0.7 + Math.random() * 0.5;
    const bushGeometry = new THREE.SphereGeometry(bushSize, 8, 6);
    const bushMaterial = new THREE.MeshLambertMaterial({ color: 0x2F4F2F });
    const bush = new THREE.Mesh(bushGeometry, bushMaterial);
    
    bush.position.set(x, bushSize * 0.6, z);
    bush.scale.y = 0.7;
    bush.castShadow = true;
    bush.receiveShadow = true;
    return bush;
}

function createCholla(x, z) {
    const group = new THREE.Group();
    
    for (let i = 0; i < 4; i++) {
        const segmentGeometry = new THREE.CylinderGeometry(0.08, 0.12, 0.5, 6);
        const segmentMaterial = new THREE.MeshLambertMaterial({ color: 0x9ACD32 });
        const segment = new THREE.Mesh(segmentGeometry, segmentMaterial);
        
        segment.position.y = i * 0.45 + 0.25;
        segment.castShadow = true;
        group.add(segment);
    }
    
    group.position.set(x, 0, z);
    return group;
}

function createPricklyPear(x, z) {
    const group = new THREE.Group();
    const padCount = 2 + Math.floor(Math.random() * 3);
    
    for (let i = 0; i < padCount; i++) {
        const padGeometry = new THREE.SphereGeometry(0.28, 8, 6);
        const padMaterial = new THREE.MeshLambertMaterial({ color: 0x8FBC8F });
        const pad = new THREE.Mesh(padGeometry, padMaterial);
        
        pad.scale.set(1, 0.25, 1); // Flatten for pad shape
        
        const angle = (i / padCount) * Math.PI * 2;
        pad.position.set(
            Math.cos(angle) * i * 0.15,
            0.15 + i * 0.08,
            Math.sin(angle) * i * 0.15
        );
        
        pad.castShadow = true;
        group.add(pad);
    }
    
    group.position.set(x, 0, z);
    return group;
}

function createOcotillo(x, z) {
    const group = new THREE.Group();
    
    for (let i = 0; i < 8; i++) {
        const height = 3 + Math.random() * 1.5;
        const stalkGeometry = new THREE.CylinderGeometry(0.02, 0.04, height, 6);
        const stalkMaterial = new THREE.MeshLambertMaterial({ color: 0x8B7355 });
        const stalk = new THREE.Mesh(stalkGeometry, stalkMaterial);
        
        const angle = (i / 8) * Math.PI * 2;
        stalk.position.set(
            Math.cos(angle) * 0.2,
            height / 2,
            Math.sin(angle) * 0.2
        );
        stalk.rotation.z = Math.cos(angle) * 0.15;
        stalk.castShadow = true;
        group.add(stalk);
    }
    
    group.position.set(x, 0, z);
    return group;
}

function createGrass(x, z) {
    const group = new THREE.Group();
    
    for (let i = 0; i < 10; i++) {
        const bladeGeometry = new THREE.ConeGeometry(0.008, 0.12 + Math.random() * 0.08, 3);
        const bladeMaterial = new THREE.MeshLambertMaterial({ color: 0x6B8E23 });
        const blade = new THREE.Mesh(bladeGeometry, bladeMaterial);
        
        blade.position.set(
            (Math.random() - 0.5) * 0.06,
            0.06,
            (Math.random() - 0.5) * 0.06
        );
        blade.rotation.z = (Math.random() - 0.5) * 0.3;
        group.add(blade);
    }
    
    group.position.set(x, 0, z);
    return group;
}

// ========================================
// EXCAVATION UNITS AND ARTIFACTS
// ========================================

function createExcavations() {
    excavationUnits = [];
    
    const units = [
        { id: 'A', pos: [-3, 0, -3], size: [2, 2], depth: 1.8 },
        { id: 'B', pos: [3, 0, -3], size: [2, 2], depth: 1.5 },
        { id: 'C', pos: [-3, 0, 3], size: [1, 2], depth: 1.2 },
        { id: 'D', pos: [3, 0, 3], size: [2, 1], depth: 1.0 }
    ];
    
    units.forEach(unit => {
        createExcavationUnit(unit);
        excavationUnits.push(unit);
    });
}

function createExcavationUnit(unit) {
    const group = new THREE.Group();
    const [width, length] = unit.size;
    const depth = unit.depth;
    
    // Create soil stratigraphy layers
    const layers = [
        { depth: 0.3, color: 0xD2B48C },  // Surface
        { depth: 0.4, color: 0xA0522D },  // Cultural layer
        { depth: 0.5, color: 0x8B4513 },  // Occupation
        { depth: 0.4, color: 0x654321 }   // Sterile
    ];
    
    let currentDepth = 0;
    layers.forEach(layer => {
        if (currentDepth >= depth) return;
        
        const layerDepth = Math.min(layer.depth, depth - currentDepth);
        createWalls(group, width, length, layerDepth, currentDepth, layer.color);
        currentDepth += layerDepth;
    });
    
    // Pit floor
    const floorGeometry = new THREE.PlaneGeometry(width, length);
    const floorMaterial = new THREE.MeshLambertMaterial({ color: 0x654321 });
    const floor = new THREE.Mesh(floorGeometry, floorMaterial);
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = -depth;
    floor.receiveShadow = true;
    group.add(floor);
    
    group.position.set(...unit.pos);
    scene.add(group);
}

function createWalls(parent, width, length, layerDepth, startDepth, color) {
    const material = new THREE.MeshLambertMaterial({ 
        color: color,
        side: THREE.DoubleSide 
    });
    
    // Four walls
    const wallConfigs = [
        { size: [width, layerDepth], pos: [0, 0, length/2], rot: [0, 0, 0] },
        { size: [width, layerDepth], pos: [0, 0, -length/2], rot: [0, Math.PI, 0] },
        { size: [length, layerDepth], pos: [width/2, 0, 0], rot: [0, Math.PI/2, 0] },
        { size: [length, layerDepth], pos: [-width/2, 0, 0], rot: [0, -Math.PI/2, 0] }
    ];
    
    wallConfigs.forEach(config => {
        const geometry = new THREE.PlaneGeometry(config.size[0], config.size[1]);
        const wall = new THREE.Mesh(geometry, material);
        wall.position.set(config.pos[0], -(startDepth + layerDepth/2), config.pos[2]);
        wall.rotation.set(config.rot[0], config.rot[1], config.rot[2]);
        wall.receiveShadow = true;
        parent.add(wall);
    });
}

function createArtifacts() {
    artifacts = [];
    clickableObjects = [];
    
    const artifactPlacements = [
        { type: 'pottery_corrugated', pos: [-2.5, -0.6, -2.5] },
        { type: 'obsidian_point', pos: [3.2, -0.4, -2.8] },
        { type: 'mano_fragment', pos: [-2.8, -1.0, -2.2] },
        { type: 'bone_awl', pos: [-2.7, -0.3, 3.2] },
        { type: 'turquoise_bead', pos: [3.3, -0.2, 3.3] },
        { type: 'chert_scraper', pos: [2.7, -0.8, -2.5] },
        { type: 'corn_kernels', pos: [-2.3, -0.7, -2.8] },
        { type: 'shell_pendant', pos: [3.1, -0.4, 3.1] }
    ];
    
    artifactPlacements.forEach(placement => {
        const artifact = createArtifactMesh(placement.type, placement.pos);
        if (artifact) {
            artifact.userData = ARTIFACT_DATA[placement.type];
            artifacts.push(artifact);
            clickableObjects.push(artifact);
            scene.add(artifact);
        }
    });
}

function createArtifactMesh(type, position) {
    const group = new THREE.Group();
    let mesh;
    
    switch (type) {
        case 'pottery_corrugated':
            mesh = new THREE.Mesh(
                new THREE.PlaneGeometry(0.2, 0.15),
                new THREE.MeshLambertMaterial({ color: 0x8B4513, side: THREE.DoubleSide })
            );
            break;
            
        case 'obsidian_point':
            mesh = new THREE.Mesh(
                new THREE.ConeGeometry(0.03, 0.1, 3),
                new THREE.MeshPhongMaterial({ color: 0x1C1C1C, shininess: 100 })
            );
            mesh.rotation.z = Math.PI;
            break;
            
        case 'mano_fragment':
            mesh = new THREE.Mesh(
                new THREE.SphereGeometry(0.1, 8, 6),
                new THREE.MeshLambertMaterial({ color: 0x708090 })
            );
            mesh.scale.set(1.5, 0.6, 1);
            break;
            
        case 'bone_awl':
            mesh = new THREE.Mesh(
                new THREE.CylinderGeometry(0.005, 0.015, 0.12, 6),
                new THREE.MeshLambertMaterial({ color: 0xF5DEB3 })
            );
            mesh.rotation.z = Math.PI / 3;
            break;
            
        case 'turquoise_bead':
            mesh = new THREE.Mesh(
                new THREE.CylinderGeometry(0.015, 0.015, 0.01, 8),
                new THREE.MeshPhongMaterial({ color: 0x40E0D0, shininess: 60 })
            );
            break;
            
        case 'chert_scraper':
            mesh = new THREE.Mesh(
                new THREE.BoxGeometry(0.06, 0.015, 0.04),
                new THREE.MeshLambertMaterial({ color: 0x8B7D6B })
            );
            break;
            
        case 'corn_kernels':
            for (let i = 0; i < 3; i++) {
                const kernel = new THREE.Mesh(
                    new THREE.SphereGeometry(0.006, 6, 4),
                    new THREE.MeshLambertMaterial({ color: 0x2F2F2F })
                );
                kernel.position.set(
                    (Math.random() - 0.5) * 0.03,
                    0,
                    (Math.random() - 0.5) * 0.03
                );
                group.add(kernel);
            }
            break;
            
        case 'shell_pendant':
            mesh = new THREE.Mesh(
                new THREE.SphereGeometry(0.025, 8, 6),
                new THREE.MeshPhongMaterial({ color: 0xFFF8DC, shininess: 40 })
            );
            mesh.scale.set(1, 0.3, 1);
            break;
            
        default:
            return null;
    }
    
    if (mesh) {
        mesh.castShadow = true;
        group.add(mesh);
    }
    
    // Add click detection sphere
    const clickSphere = new THREE.Mesh(
        new THREE.SphereGeometry(0.25, 8, 8),
        new THREE.MeshBasicMaterial({ visible: false })
    );
    group.add(clickSphere);
    
    group.position.set(...position);
    return group;
}

// ========================================
// CONTROLS AND INTERACTION
// ========================================

function setupControls() {
    setupTouchControls();
    setupRaycasting();
    setupEventListeners();
    setupPWA();
}

function setupTouchControls() {
    const canvas = document.getElementById('three-canvas');
    joystickKnob = document.getElementById('joystick-knob');
    joystickBase = document.querySelector('.joystick-base');
    
    if (!canvas || !joystickKnob || !joystickBase) {
        console.warn("Touch control elements not found");
        return;
    }
    
    // Main canvas touch events
    canvas.addEventListener('touchstart', onTouchStart, { passive: false });
    canvas.addEventListener('touchmove', onTouchMove, { passive: false });
    canvas.addEventListener('touchend', onTouchEnd, { passive: false });
    
    // Virtual joystick events
    joystickBase.addEventListener('touchstart', onJoystickStart, { passive: false });
    joystickBase.addEventListener('touchmove', onJoystickMove, { passive: false });
    joystickBase.addEventListener('touchend', onJoystickEnd, { passive: false });
    
    // Time of day controls
    document.querySelectorAll('.time-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const newTime = e.target.dataset.time;
            if (newTime && newTime !== currentTimeOfDay) {
                currentTimeOfDay = newTime;
                document.querySelectorAll('.time-btn').forEach(b => b.classList.remove('active'));
                e.target.classList.add('active');
                updateLighting();
            }
        });
    });
    
    console.log("Touch controls initialized");
}

function onTouchStart(event) {
    event.preventDefault();
    
    if (event.touches.length === 1) {
        const touch = event.touches[0];
        touchStartPos.set(touch.clientX, touch.clientY);
        lastTouchTime = performance.now();
    } else if (event.touches.length === 2) {
        const touch1 = event.touches[0];
        const touch2 = event.touches[1];
        pinchDistance = Math.sqrt(
            Math.pow(touch2.clientX - touch1.clientX, 2) + 
            Math.pow(touch2.clientY - touch1.clientY, 2)
        );
        lastPinchDistance = pinchDistance;
    }
}

function onTouchMove(event) {
    event.preventDefault();
    
    if (event.touches.length === 1) {
        // Camera rotation
        const touch = event.touches[0];
        const deltaX = touch.clientX - touchStartPos.x;
        const deltaY = touch.clientY - touchStartPos.y;
        
        cameraEuler.setFromQuaternion(camera.quaternion);
        cameraEuler.y -= deltaX * TOUCH_SENSITIVITY;
        cameraEuler.x -= deltaY * TOUCH_SENSITIVITY;
        
        // Limit vertical rotation
        cameraEuler.x = Math.max(-Math.PI/2 + 0.1, Math.min(Math.PI/2 - 0.1, cameraEuler.x));
        
        camera.quaternion.setFromEuler(cameraEuler);
        touchStartPos.set(touch.clientX, touch.clientY);
        
    } else if (event.touches.length === 2) {
        // Pinch zoom
        const touch1 = event.touches[0];
        const touch2 = event.touches[1];
        const currentDistance = Math.sqrt(
            Math.pow(touch2.clientX - touch1.clientX, 2) + 
            Math.pow(touch2.clientY - touch1.clientY, 2)
        );
        
        const delta = (lastPinchDistance - currentDistance) * ZOOM_SPEED;
        currentFOV = Math.max(MIN_FOV, Math.min(MAX_FOV, currentFOV + delta));
        camera.fov = currentFOV;
        camera.updateProjectionMatrix();
        
        lastPinchDistance = currentDistance;
    }
}

function onTouchEnd(event) {
    event.preventDefault();
    
    if (event.touches.length === 0) {
        const touchTime = performance.now() - lastTouchTime;
        if (touchTime < 200) {
            handleTap();
        }
    }
}

function onJoystickStart(event) {
    event.preventDefault();
    joystickActive = true;
    
    const rect = joystickBase.getBoundingClientRect();
    joystickCenter.set(
        rect.left + rect.width / 2,
        rect.top + rect.height / 2
    );
}

function onJoystickMove(event) {
    if (!joystickActive || !event.touches[0]) return;
    event.preventDefault();
    
    const touch = event.touches[0];
    const deltaX = touch.clientX - joystickCenter.x;
    const deltaY = touch.clientY - joystickCenter.y;
    const distance = Math.sqrt(deltaX * deltaX + deltaY * deltaY);
    
    if (distance <= JOYSTICK_RADIUS) {
        joystickKnob.style.transform = `translate(-50%, -50%) translate(${deltaX}px, ${deltaY}px)`;
        moveDirection.set(deltaX / JOYSTICK_RADIUS, -deltaY / JOYSTICK_RADIUS);
    } else {
        const angle = Math.atan2(deltaY, deltaX);
        const clampedX = Math.cos(angle) * JOYSTICK_RADIUS;
        const clampedY = Math.sin(angle) * JOYSTICK_RADIUS;
        
        joystickKnob.style.transform = `translate(-50%, -50%) translate(${clampedX}px, ${clampedY}px)`;
        moveDirection.set(clampedX / JOYSTICK_RADIUS, -clampedY / JOYSTICK_RADIUS);
    }
    
    isMoving = moveDirection.length() > 0.1;
}

function onJoystickEnd(event) {
    event.preventDefault();
    joystickActive = false;
    isMoving = false;
    moveDirection.set(0, 0);
    joystickKnob.style.transform = 'translate(-50%, -50%)';
}

function handleTap() {
    // Cast ray from camera center
    const direction = new THREE.Vector3(0, 0, -1);
    direction.applyQuaternion(camera.quaternion);
    raycaster.set(camera.position, direction);
    
    const intersects = raycaster.intersectObjects(clickableObjects, true);
    
    if (intersects.length > 0) {
        const intersected = intersects[0].object;
        const artifact = findArtifactParent(intersected);
        
        if (artifact && artifact.userData.name) {
            console.log("🏺 Artifact tapped:", artifact.userData.name);
            showArtifactModal(artifact.userData);
            
            // Haptic feedback
            if (navigator.vibrate) {
                navigator.vibrate(100);
            }
        }
    }
}

function findArtifactParent(object) {
    let current = object;
    while (current && current !== scene) {
        if (current.userData && current.userData.name) {
            return current;
        }
        current = current.parent;
    }
    return null;
}

function updateLighting() {
    const timeSettings = {
        morning: { color: 0xFFE4B5, intensity: 0.8, position: [30, 40, 40] },
        noon: { color: 0xFFFFFF, intensity: 1.0, position: [50, 80, 30] },
        evening: { color: 0xFF6347, intensity: 0.6, position: [-40, 30, 40] }
    };
    
    const settings = timeSettings[currentTimeOfDay] || timeSettings.noon;
    
    if (directionalLight) {
        directionalLight.color.setHex(settings.color);
        directionalLight.intensity = settings.intensity;
        directionalLight.position.set(...settings.position);
    }
}

// ========================================
// MOVEMENT AND ANIMATION
// ========================================

function updateMovement(delta) {
    if (!isMoving) return;
    
    // Get camera direction vectors
    const forward = new THREE.Vector3();
    const right = new THREE.Vector3();
    
    camera.getWorldDirection(forward);
    forward.y = 0;
    forward.normalize();
    
    right.crossVectors(forward, camera.up).normalize();
    
    // Calculate movement
    const movement = new THREE.Vector3();
    movement.addScaledVector(forward, moveDirection.y * MOVEMENT_SPEED * delta);
    movement.addScaledVector(right, moveDirection.x * MOVEMENT_SPEED * delta);
    
    // Update position with basic bounds
    const newPos = camera.position.clone().add(movement);
    
    // Check if in excavation pit
    const inPit = excavationUnits.some(unit => {
        const [ux, , uz] = unit.pos;
        const [w, l] = unit.size;
        return Math.abs(newPos.x - ux) <= w/2 && Math.abs(newPos.z - uz) <= l/2;
    });
    
    newPos.y = inPit ? -1.5 + CAMERA_HEIGHT : CAMERA_HEIGHT;
    camera.position.copy(newPos);
}

function animate() {
    requestAnimationFrame(animate);
    
    const time = performance.now();
    const delta = Math.min((time - prevTime) / 1000, 0.05);
    
    updateMovement(delta);
    
    if (renderer && scene && camera) {
        renderer.render(scene, camera);
    }
    
    prevTime = time;
}

// ========================================
// UI AND MODALS
// ========================================

function setupRaycasting() {
    raycaster = new THREE.Raycaster();
    touchVector = new THREE.Vector2();
}

function showArtifactModal(data) {
    const modal = document.getElementById('artifact-modal');
    if (!modal) return;
    
    document.getElementById('artifact-name').textContent = data.name;
    document.getElementById('artifact-location').textContent = data.location;
    document.getElementById('artifact-description').textContent = data.description;
    document.getElementById('artifact-date').textContent = data.date;
    document.getElementById('artifact-material').textContent = data.material;
    document.getElementById('artifact-condition').textContent = data.condition;
    
    modal.classList.remove('hidden');
    console.log("📋 Modal opened for:", data.name);
}

function closeModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.classList.add('hidden');
    }
}

function setupEventListeners() {
    // Modal close handlers
    const closeButtons = [
        { id: 'close-modal', modal: 'artifact-modal' },
        { id: 'close-tutorial', modal: 'tutorial-modal' },
        { id: 'close-help', modal: 'help-modal' }
    ];
    
    closeButtons.forEach(({ id, modal }) => {
        const btn = document.getElementById(id);
        if (btn) {
            btn.addEventListener('click', () => closeModal(modal));
        }
    });
    
    // Start exploration button
    const startBtn = document.getElementById('start-exploration');
    if (startBtn) {
        startBtn.addEventListener('click', () => closeModal('tutorial-modal'));
    }
    
    // FAB help button
    const fabBtn = document.getElementById('fab-help');
    if (fabBtn) {
        fabBtn.addEventListener('click', () => {
            document.getElementById('help-modal').classList.remove('hidden');
        });
    }
    
    // Tool buttons
    const measureBtn = document.getElementById('measure-btn');
    const photoBtn = document.getElementById('photo-btn');
    
    if (measureBtn) {
        measureBtn.addEventListener('click', () => {
            alert('📏 Measurement Tool: This artifact measures approximately 5.2 cm in length. In a full app, precise measurements would be displayed here.');
        });
    }
    
    if (photoBtn) {
        photoBtn.addEventListener('click', () => {
            alert('📸 Photo Mode: Documentation photo captured! In a full app, this would save the current view for archaeological records.');
        });
    }
    
    // Window resize
    window.addEventListener('resize', () => {
        if (camera && renderer) {
            camera.aspect = window.innerWidth / window.innerHeight;
            camera.updateProjectionMatrix();
            renderer.setSize(window.innerWidth, window.innerHeight);
        }
    });
}

function setupPWA() {
    // Basic PWA install prompt handling
    let installPrompt;
    
    window.addEventListener('beforeinstallprompt', (e) => {
        e.preventDefault();
        installPrompt = e;
        
        const banner = document.getElementById('install-prompt');
        if (banner) {
            banner.classList.remove('hidden');
            
            document.getElementById('install-btn')?.addEventListener('click', async () => {
                if (installPrompt) {
                    installPrompt.prompt();
                    installPrompt = null;
                    banner.classList.add('hidden');
                }
            });
            
            document.getElementById('dismiss-install')?.addEventListener('click', () => {
                banner.classList.add('hidden');
            });
        }
    });
}

// ========================================
// STARTUP
// ========================================

// Wait for DOM and Three.js to be ready
function startApp() {
    if (typeof THREE === 'undefined') {
        console.error("Three.js library not loaded");
        showError("3D graphics library failed to load. Please check your connection and refresh.");
        return;
    }
    
    console.log("🏛️ Starting Eddy County Digital Dig...");
    init();
}

// Multiple initialization paths to ensure reliability
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', startApp);
} else {
    startApp();
}

// Fallback initialization
window.addEventListener('load', () => {
    if (!scene) {
        startApp();
    }
});
