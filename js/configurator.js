/**
 * configurator.js — Three.js 3D scene for the car configurator page.
 * Renders a geometric car model with customizable paint color, wheels,
 * glass tint, liveries, environments, lighting presets, and camera views.
 *
 * Exports:
 *   initConfigurator()
 *   setBodyColor(hex)
 *   setWheelsOption(opt)
 *   setGlassTint(opt)
 *   setLivery(opt)
 *   setEnvironment(opt)
 *   setLighting(opt)
 *   setCameraPreset(opt)
 *   resetConfigurator()
 */

import * as THREE from '../vendor/three/three.module.js';
import { OrbitControls } from '../vendor/three/addons/controls/OrbitControls.js';
import { GLTFLoader } from '../vendor/three/addons/loaders/GLTFLoader.js';

/* ---------- Module-level state ---------- */
let renderer, scene, camera, controls;
let bodyMaterial, cabinMaterial, glassMaterial, rimMaterial, stripesMesh;
let ambientLight, hemiLight, dirLight, spotRed, spotBlue;
let groundMaterial;

const DEFAULT_COLOR = '#F20E4B';

/* ---------- Scene Builder ---------- */

function createScene() {
  scene = new THREE.Scene();
  scene.background = new THREE.Color('#090909');
  scene.fog = new THREE.Fog('#090909', 14, 22);
}

function createCamera(canvas) {
  const aspect = canvas.clientWidth / canvas.clientHeight;
  camera = new THREE.PerspectiveCamera(40, aspect, 0.1, 100);
  camera.position.set(5, 3.2, 7);
  camera.lookAt(0, 0.6, 0);
}

function createRenderer(canvas) {
  renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    preserveDrawingBuffer: true, // needed for screenshot
  });
  renderer.setSize(canvas.clientWidth, canvas.clientHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.1;
}

function createControls(canvas) {
  controls = new OrbitControls(camera, canvas);
  controls.enableDamping = true;
  controls.dampingFactor = 0.06;
  controls.autoRotate = true;
  controls.autoRotateSpeed = 0.8;
  controls.target.set(0, 0.5, 0);
  controls.minDistance = 4;
  controls.maxDistance = 16;
  controls.maxPolarAngle = Math.PI / 2.1; // prevent going under the ground
  controls.minPolarAngle = 0.3;
}

/* ---------- Car Model ---------- */

function buildCarModel(carId = 'toyota-innova-zenix') {
  const carGroup = new THREE.Group();
  carGroup.name = 'car';

  const proceduralGroup = new THREE.Group();
  proceduralGroup.name = 'procedural';

  // Body material (paintable)
  bodyMaterial = new THREE.MeshStandardMaterial({
    color: DEFAULT_COLOR,
    metalness: 0.7,
    roughness: 0.25,
  });

  // Cabin material (slightly transparent, darker)
  cabinMaterial = new THREE.MeshStandardMaterial({
    color: DEFAULT_COLOR,
    metalness: 0.6,
    roughness: 0.3,
  });

  // Wheel material (dark rubber)
  const wheelMaterial = new THREE.MeshStandardMaterial({
    color: '#1a1a1a',
    metalness: 0.15,
    roughness: 0.9,
  });

  // Glass material (module level)
  glassMaterial = new THREE.MeshStandardMaterial({
    color: '#1a2a3a',
    metalness: 0.9,
    roughness: 0.05,
    transparent: true,
    opacity: 0.35,
  });

  // Wheel rim material (module level)
  rimMaterial = new THREE.MeshStandardMaterial({
    color: '#888888',
    metalness: 0.9,
    roughness: 0.15,
  });

  // --- Dimension Parameters Based on Car Model ---
  let bodyW = 2.1, bodyH = 0.7, bodyL = 4.5, bodyY = 0.58;
  let cabinW = 1.8, cabinH = 0.6, cabinL = 2.6, cabinY = 1.18, cabinZ = -0.2;
  let windW = 1.7, windH = 0.55, windY = 1.1, windZ = 1.1, windRot = -0.4;
  let rearW = 1.7, rearH = 0.52, rearY = 1.1, rearZ = -1.4, rearRot = 0.2;
  let wheelR = 0.38, wheelW = 0.25, rimR = 0.22, wheelY = 0.38;
  let wheelPositions = [
    { x: -0.98, y: 0.38, z: 1.45 },
    { x: 0.98, y: 0.38, z: 1.45 },
    { x: -0.98, y: 0.38, z: -1.45 },
    { x: 0.98, y: 0.38, z: -1.45 },
  ];
  let splitterW = 2.2, splitterH = 0.08, splitterL = 0.6, splitterZ = 2.45;
  let isSUV = false;
  let isEV = false;

  if (carId === 'honda-brio') {
    // Compact hatchback
    bodyW = 2.0; bodyH = 0.58; bodyL = 3.8; bodyY = 0.49;
    cabinW = 1.7; cabinH = 0.54; cabinL = 2.0; cabinY = 1.02; cabinZ = -0.25;
    windW = 1.6; windH = 0.5; windY = 0.98; windZ = 0.7; windRot = -0.42;
    rearW = 1.6; rearH = 0.45; rearY = 0.98; rearZ = -1.2; rearRot = 0.08;
    wheelR = 0.32; wheelW = 0.22; rimR = 0.18; wheelY = 0.32;
    wheelPositions = [
      { x: -0.9, y: 0.32, z: 1.15 },
      { x: 0.9, y: 0.32, z: 1.15 },
      { x: -0.9, y: 0.32, z: -1.15 },
      { x: 0.9, y: 0.32, z: -1.15 },
    ];
    splitterW = 2.0; splitterZ = 2.0;
  } else if (carId === 'toyota-innova-zenix') {
    // Spacious family MPV
    bodyW = 2.1; bodyH = 0.72; bodyL = 4.6; bodyY = 0.58;
    cabinW = 1.8; cabinH = 0.62; cabinL = 3.0; cabinY = 1.2; cabinZ = -0.3;
    windW = 1.7; windH = 0.6; windY = 1.15; windZ = 1.15; windRot = -0.45;
    rearW = 1.7; rearH = 0.55; rearY = 1.15; rearZ = -1.75; rearRot = 0.1;
    wheelR = 0.38; wheelW = 0.25; rimR = 0.22; wheelY = 0.38;
    wheelPositions = [
      { x: -0.98, y: 0.38, z: 1.5 },
      { x: 0.98, y: 0.38, z: 1.5 },
      { x: -0.98, y: 0.38, z: -1.5 },
      { x: 0.98, y: 0.38, z: -1.5 },
    ];
    splitterW = 2.2; splitterZ = 2.35;
  } else if (carId === 'mitsubishi-pajero-sport') {
    // Rugged tall SUV
    isSUV = true;
    bodyW = 2.15; bodyH = 0.8; bodyL = 4.7; bodyY = 0.72;
    cabinW = 1.82; cabinH = 0.65; cabinL = 2.9; cabinY = 1.4; cabinZ = -0.35;
    windW = 1.72; windH = 0.65; windY = 1.35; windZ = 1.05; windRot = -0.45;
    rearW = 1.72; rearH = 0.6; rearY = 1.35; rearZ = -1.75; rearRot = 0.05;
    wheelR = 0.48; wheelW = 0.3; rimR = 0.28; wheelY = 0.48;
    wheelPositions = [
      { x: -1.02, y: 0.48, z: 1.55 },
      { x: 1.02, y: 0.48, z: 1.55 },
      { x: -1.02, y: 0.48, z: -1.55 },
      { x: 1.02, y: 0.48, z: -1.55 },
    ];
    splitterW = 2.25; splitterH = 0.15; splitterL = 0.5; splitterZ = 2.45;
  } else if (carId === 'byd-atto-3') {
    // Futuristic EV crossover (aerodynamic fastback)
    isEV = true;
    bodyW = 2.1; bodyH = 0.66; bodyL = 4.4; bodyY = 0.58;
    cabinW = 1.8; cabinH = 0.58; cabinL = 2.5; cabinY = 1.18; cabinZ = -0.2;
    windW = 1.7; windH = 0.58; windY = 1.12; windZ = 1.0; windRot = -0.55;
    rearW = 1.7; rearH = 0.55; rearY = 1.12; rearZ = -1.35; rearRot = 0.35;
    wheelR = 0.38; wheelW = 0.25; rimR = 0.24; wheelY = 0.38;
    wheelPositions = [
      { x: -0.98, y: 0.38, z: 1.4 },
      { x: 0.98, y: 0.38, z: 1.4 },
      { x: -0.98, y: 0.38, z: -1.4 },
      { x: 0.98, y: 0.38, z: -1.4 },
    ];
    splitterW = 2.2; splitterZ = 2.25;
  }

  // --- Main body ---
  const bodyGeom = new THREE.BoxGeometry(bodyW, bodyH, bodyL, 2, 2, 2);
  const body = new THREE.Mesh(bodyGeom, bodyMaterial);
  body.position.y = bodyY;
  body.castShadow = true;
  body.receiveShadow = true;
  proceduralGroup.add(body);

  // --- Cabin / Roof ---
  const cabinGeom = new THREE.BoxGeometry(cabinW, cabinH, cabinL, 2, 2, 2);
  const cabin = new THREE.Mesh(cabinGeom, cabinMaterial);
  cabin.position.set(0, cabinY, cabinZ);
  cabin.castShadow = true;
  proceduralGroup.add(cabin);

  // --- Windshield (front glass) ---
  const windshieldGeom = new THREE.BoxGeometry(windW, windH, 0.05);
  const windshield = new THREE.Mesh(windshieldGeom, glassMaterial);
  windshield.position.set(0, windY, windZ);
  windshield.rotation.x = windRot;
  proceduralGroup.add(windshield);

  // --- Rear glass ---
  const rearGlassGeom = new THREE.BoxGeometry(rearW, rearH, 0.05);
  const rearGlass = new THREE.Mesh(rearGlassGeom, glassMaterial);
  rearGlass.position.set(0, rearY, rearZ);
  rearGlass.rotation.x = rearRot;
  proceduralGroup.add(rearGlass);

  // --- Extra Accessories based on type ---
  if (isSUV) {
    // SUV Roof rails
    const railMat = new THREE.MeshStandardMaterial({ color: '#111111', roughness: 0.8 });
    const railGeom = new THREE.BoxGeometry(0.06, 0.08, cabinL * 0.8);
    const railL = new THREE.Mesh(railGeom, railMat);
    railL.position.set(-cabinW * 0.45, cabinY + cabinH / 2 + 0.04, cabinZ);
    proceduralGroup.add(railL);

    const railR = railL.clone();
    railR.position.x = cabinW * 0.45;
    proceduralGroup.add(railR);
  }

  if (isEV) {
    // EV Aero Rear Spoiler
    const spoilerMat = new THREE.MeshStandardMaterial({ color: '#111111', roughness: 0.7 });
    const spoilerGeom = new THREE.BoxGeometry(bodyW * 0.8, 0.06, 0.4);
    const spoiler = new THREE.Mesh(spoilerGeom, spoilerMat);
    spoiler.position.set(0, cabinY + cabinH / 2 + 0.02, cabinZ - cabinL / 2);
    proceduralGroup.add(spoiler);
  }

  // --- Front splitter ---
  const splitterGeom = new THREE.BoxGeometry(splitterW, splitterH, splitterL);
  const splitterMat = new THREE.MeshStandardMaterial({
    color: '#111111',
    roughness: 0.8,
  });
  const frontSplitter = new THREE.Mesh(splitterGeom, splitterMat);
  frontSplitter.position.set(0, wheelY - wheelR + splitterH / 2, splitterZ);
  frontSplitter.castShadow = true;
  proceduralGroup.add(frontSplitter);

  // --- Rear diffuser ---
  const rearDiffuser = new THREE.Mesh(splitterGeom, splitterMat);
  rearDiffuser.position.set(0, wheelY - wheelR + splitterH / 2, -splitterZ);
  proceduralGroup.add(rearDiffuser);

  // --- Headlights ---
  const headlightGeom = new THREE.BoxGeometry(0.3, 0.12, 0.06);
  const headlightMat = new THREE.MeshStandardMaterial({
    color: '#ffffff',
    emissive: '#ffffff',
    emissiveIntensity: 0.6,
  });
  const headlightL = new THREE.Mesh(headlightGeom, headlightMat);
  headlightL.position.set(-bodyW * 0.35, bodyY + bodyH * 0.1, bodyL / 2 + 0.01);
  proceduralGroup.add(headlightL);
  const headlightR = headlightL.clone();
  headlightR.position.x = bodyW * 0.35;
  proceduralGroup.add(headlightR);

  // --- Taillights ---
  const taillightMat = new THREE.MeshStandardMaterial({
    color: '#ff1111',
    emissive: '#ff0000',
    emissiveIntensity: 0.5,
  });
  const taillightL = new THREE.Mesh(headlightGeom, taillightMat);
  taillightL.position.set(-bodyW * 0.35, bodyY + bodyH * 0.1, -bodyL / 2 - 0.01);
  proceduralGroup.add(taillightL);
  const taillightR = taillightL.clone();
  taillightR.position.x = bodyW * 0.35;
  proceduralGroup.add(taillightR);

  // --- Wheels ---
  const wheelGeom = new THREE.CylinderGeometry(wheelR, wheelR, wheelW, 24);
  const rimGeom = new THREE.CylinderGeometry(rimR, rimR, wheelW + 0.02, 8);

  wheelPositions.forEach(({ x, y, z }) => {
    const wheel = new THREE.Mesh(wheelGeom, wheelMaterial);
    wheel.rotation.z = Math.PI / 2;
    wheel.position.set(x, y, z);
    wheel.castShadow = true;
    proceduralGroup.add(wheel);

    const rim = new THREE.Mesh(rimGeom, rimMaterial);
    rim.rotation.z = Math.PI / 2;
    rim.position.set(x, y, z);
    proceduralGroup.add(rim);
  });

  carGroup.add(proceduralGroup);

  // --- Livery Stripes (module level) ---
  const stripeGeom = new THREE.BoxGeometry(0.48, 0.02, 1.25);
  const stripeMat = new THREE.MeshStandardMaterial({
    color: '#ffffff',
    roughness: 0.3,
  });
  stripesMesh = new THREE.Group();
  stripesMesh.name = 'livery';

  const stripeL = new THREE.Mesh(stripeGeom, stripeMat);
  stripeL.position.set(-bodyW * 0.15, bodyY + bodyH / 2 + 0.01, bodyL * 0.35);
  stripesMesh.add(stripeL);

  const stripeR = stripeL.clone();
  stripeR.position.x = bodyW * 0.15;
  stripesMesh.add(stripeR);

  stripesMesh.visible = false;
  carGroup.add(stripesMesh);

  // --- Load imported Blender glb model as premium visual overlay ---
  const gltfLoader = new GLTFLoader();
  const loadingIndicator = document.getElementById('stagePlaceholder');
  if (loadingIndicator) {
    loadingIndicator.classList.remove('is-hidden');
    const loadingText = loadingIndicator.querySelector('p');
    if (loadingText) loadingText.textContent = 'Memuat model mobil 3D premium...';
  }

  const modelPath = `models/${carId}.glb`;

  const loadGLB = (path, isFallback = false) => {
    gltfLoader.load(
      path,
      (gltf) => {
        // Clear procedural group
        const proc = carGroup.getObjectByName('procedural');
        if (proc) {
          carGroup.remove(proc);
        }

        // Remove any previous GLTF model to avoid duplicate rendering
        const prevModel = carGroup.getObjectByName('glbModel');
        if (prevModel) {
          carGroup.remove(prevModel);
        }

        const model = gltf.scene;
        model.name = 'glbModel';

        // Fit and scale imported model to stage
        model.scale.set(0.9, 0.9, 0.9);
        model.position.set(0, 0, 0);

        // Traversal to bind and map custom materials dynamically
        model.traverse((node) => {
          if (node.name === 'Plane' || node.name === 'Plane.001' || node.name === 'Cube.001') {
            node.visible = false;
            return;
          }

          if (node.isMesh) {
            node.castShadow = true;
            node.receiveShadow = true;

            // Process multi-material groupings
            if (Array.isArray(node.material)) {
              node.material = node.material.map((mat) => {
                const matName = mat.name.toUpperCase();
                if (matName.includes('CARR')) return bodyMaterial;
                if (matName.includes('VD')) return glassMaterial;
                if (matName.includes('ALLOY')) return rimMaterial;
                if (matName.toLowerCase().includes('rubber') || matName.toLowerCase().includes('pneu')) {
                  return new THREE.MeshStandardMaterial({ color: '#181818', roughness: 0.9 });
                }
                return mat;
              });
            } else {
              const matName = node.material.name.toUpperCase();
              const nodeName = node.name.toLowerCase();

              if (matName.includes('CARR') || nodeName.includes('carr') || nodeName.includes('body')) {
                node.material = bodyMaterial;
              } else if (matName.includes('VD') || nodeName.includes('glass') || nodeName.includes('kaca')) {
                node.material = glassMaterial;
              } else if (matName.includes('ALLOY') || nodeName.includes('rim') || nodeName.includes('velg')) {
                node.material = rimMaterial;
              } else if (nodeName.includes('roda') || nodeName.includes('wheel') || nodeName.includes('pneu')) {
                node.material = new THREE.MeshStandardMaterial({ color: '#181818', roughness: 0.9 });
              }
            }
          }
        });

        carGroup.add(model);

        // Re-adjust livery coordinates slightly to sit on top of the imported model hood
        if (stripesMesh) {
          stripesMesh.position.set(0, bodyY + 0.15, bodyL * 0.1);
        }

        if (loadingIndicator) {
          loadingIndicator.classList.add('is-hidden');
        }
      },
      (xhr) => {
        // Dynamic loading log
        const pct = Math.round((xhr.loaded / (xhr.total || 1451660)) * 100);
        const loadingText = loadingIndicator?.querySelector('p');
        if (loadingText) {
          loadingText.textContent = `Mengunduh data 3D: ${pct}%...`;
        }
      },
      (error) => {
        if (!isFallback) {
          console.log(`Model ${path} tidak ditemukan, mencoba models/mobil.glb...`);
          loadGLB('models/mobil.glb', true);
        } else {
          console.warn('Gagal memuat models/mobil.glb, menggunakan fallback geometri 3D kustom.', error);
          if (loadingIndicator) {
            loadingIndicator.classList.add('is-hidden');
          }
        }
      }
    );
  };

  loadGLB(modelPath);

  scene.add(carGroup);
}

/* ---------- Ground Plane ---------- */

function buildGround() {
  const groundGeom = new THREE.CircleGeometry(14, 64);
  groundMaterial = new THREE.MeshStandardMaterial({
    color: '#111111',
    metalness: 0.3,
    roughness: 0.65,
  });
  const ground = new THREE.Mesh(groundGeom, groundMaterial);
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = 0;
  ground.receiveShadow = true;
  scene.add(ground);
}

/* ---------- Lighting ---------- */

function buildLighting() {
  // Soft ambient fill
  ambientLight = new THREE.AmbientLight(0xffffff, 0.4);
  scene.add(ambientLight);

  // Hemisphere light for natural sky/ground split
  hemiLight = new THREE.HemisphereLight(0x4488cc, 0x222222, 0.5);
  scene.add(hemiLight);

  // Key light — directional from front-above
  dirLight = new THREE.DirectionalLight(0xffffff, 1.2);
  dirLight.position.set(4, 8, 6);
  dirLight.castShadow = true;
  dirLight.shadow.mapSize.width = 1024;
  dirLight.shadow.mapSize.height = 1024;
  dirLight.shadow.camera.near = 1;
  dirLight.shadow.camera.far = 25;
  dirLight.shadow.camera.left = -8;
  dirLight.shadow.camera.right = 8;
  dirLight.shadow.camera.top = 8;
  dirLight.shadow.camera.bottom = -8;
  scene.add(dirLight);

  // Dramatic side spot (red tint, matching brand)
  spotRed = new THREE.SpotLight(0xff4444, 1.0, 20, Math.PI / 6, 0.5);
  spotRed.position.set(-6, 5, 2);
  spotRed.target.position.set(0, 0.5, 0);
  scene.add(spotRed);
  scene.add(spotRed.target);

  // Cool-toned fill from the other side
  spotBlue = new THREE.SpotLight(0x4488ff, 0.6, 20, Math.PI / 6, 0.5);
  spotBlue.position.set(6, 4, -3);
  spotBlue.target.position.set(0, 0.5, 0);
  scene.add(spotBlue);
  scene.add(spotBlue.target);
}

/* ---------- Resize Handler ---------- */

function onResize() {
  const canvas = renderer.domElement;
  const parent = canvas.parentElement;
  const width = parent.clientWidth;
  const height = parent.clientHeight;

  camera.aspect = width / height;
  camera.updateProjectionMatrix();
  renderer.setSize(width, height);
}

/* ---------- Animation Loop ---------- */

function animate() {
  requestAnimationFrame(animate);
  controls.update();
  renderer.render(scene, camera);
}

/* ---------- Public API ---------- */

export function initConfigurator() {
  const canvas = document.getElementById('carCanvas');
  if (!canvas) return;

  const carUrlId = new URLSearchParams(window.location.search).get('car') || 'toyota-innova-zenix';

  createScene();
  createCamera(canvas);
  createRenderer(canvas);
  createControls(canvas);
  buildCarModel(carUrlId);
  buildGround();
  buildLighting();

  window.addEventListener('resize', onResize);
  onResize(); // match initial container size

  animate();
}

export function setBodyColor(hex) {
  const color = new THREE.Color(hex);
  if (bodyMaterial) bodyMaterial.color.copy(color);
  if (cabinMaterial) cabinMaterial.color.copy(color);
}

export function setWheelsOption(opt) {
  if (!rimMaterial) return;
  if (opt === 'wheels-forged') {
    rimMaterial.color.set('#888888'); // Silver
    rimMaterial.roughness = 0.15;
  } else if (opt === 'wheels-carbon') {
    rimMaterial.color.set('#1c1c1c'); // Dark carbon
    rimMaterial.roughness = 0.8;
  } else if (opt === 'wheels-polished') {
    rimMaterial.color.set('#ddaa55'); // Gold/bronze
    rimMaterial.roughness = 0.2;
  }
}

export function setGlassTint(opt) {
  if (!glassMaterial) return;
  if (opt === 'glass-clear') {
    glassMaterial.color.set('#1a2a3a');
    glassMaterial.opacity = 0.25;
  } else if (opt === 'glass-smoke') {
    glassMaterial.color.set('#0a0a0d');
    glassMaterial.opacity = 0.65;
  } else if (opt === 'glass-midnight') {
    glassMaterial.color.set('#020202');
    glassMaterial.opacity = 0.92;
  }
}

export function setLivery(opt) {
  if (!stripesMesh) return;
  if (opt === 'livery-clean') {
    stripesMesh.visible = false;
  } else if (opt === 'livery-stripes') {
    stripesMesh.visible = true;
    stripesMesh.children.forEach((mesh) => {
      mesh.material.color.set('#ffffff'); // White stripes
    });
  } else if (opt === 'livery-stealth') {
    stripesMesh.visible = true;
    stripesMesh.children.forEach((mesh) => {
      mesh.material.color.set('#ffc107'); // Amber Gold stripes
    });
  }
}

export function setEnvironment(opt) {
  if (!scene || !groundMaterial) return;
  if (opt === 'env-dark') {
    scene.background.set('#090909');
    scene.fog.color.set('#090909');
    groundMaterial.color.set('#111111');
    groundMaterial.roughness = 0.65;
  } else if (opt === 'env-neon') {
    scene.background.set('#0c0312');
    scene.fog.color.set('#0c0312');
    groundMaterial.color.set('#100718');
    groundMaterial.roughness = 0.22; // reflective wet look
  } else if (opt === 'env-white') {
    scene.background.set('#f0eff2');
    scene.fog.color.set('#f0eff2');
    groundMaterial.color.set('#ffffff');
    groundMaterial.roughness = 0.85;
  }
}

export function setLighting(opt) {
  if (!ambientLight || !dirLight || !spotRed || !spotBlue) return;
  if (opt === 'light-dramatic') {
    ambientLight.intensity = 0.4;
    dirLight.intensity = 1.2;
    spotRed.color.set('#ff4444');
    spotRed.intensity = 1.0;
    spotBlue.color.set('#4488ff');
    spotBlue.intensity = 0.6;
  } else if (opt === 'light-soft') {
    ambientLight.intensity = 0.9;
    dirLight.intensity = 0.6;
    spotRed.intensity = 0.1;
    spotBlue.intensity = 0.1;
  } else if (opt === 'light-cyber') {
    ambientLight.intensity = 0.2;
    dirLight.intensity = 0.5;
    spotRed.color.set('#ff00cc'); // hot pink
    spotRed.intensity = 2.2;
    spotBlue.color.set('#00ffff'); // cyan
    spotBlue.intensity = 1.8;
  }
}

export function setCameraPreset(opt) {
  if (!camera || !controls) return;
  if (opt === 'cam-default') {
    controls.autoRotate = true;
    camera.position.set(5, 3.2, 7);
    controls.target.set(0, 0.5, 0);
  } else if (opt === 'cam-side') {
    controls.autoRotate = false;
    camera.position.set(6.8, 1.0, 0);
    controls.target.set(0, 0.5, 0);
  } else if (opt === 'cam-overhead') {
    controls.autoRotate = false;
    camera.position.set(0.01, 7.2, 0.01);
    controls.target.set(0, 0.5, 0);
  }
}

export function resetConfigurator() {
  setBodyColor(DEFAULT_COLOR);
  setWheelsOption('wheels-forged');
  setGlassTint('glass-clear');
  setLivery('livery-clean');
  setEnvironment('env-dark');
  setLighting('light-dramatic');
  setCameraPreset('cam-default');
  if (controls) {
    controls.reset();
  }
}
