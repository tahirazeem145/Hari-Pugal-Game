import * as THREE from 'https://unpkg.com/three@0.160.0/build/three.module.js';

(() => {
  const DEFAULT_PHOTO = 'assets/hari-pugal.jpg?v=2';
  const STORAGE_BEST = 'hari_pugal_3d_best_v1';
  const STORAGE_PHOTO = 'hari_pugal_runner_photo_v1';
  const STORAGE_GOOGLY = 'hari_pugal_runner_googly_v1';

  const audio = new window.FunnyAudioEngine();

  // DOM Elements
  const canvas = document.getElementById('gameCanvas');
  const scoreEl = document.getElementById('scoreVal');
  const comboEl = document.getElementById('comboVal');
  const livesEl = document.getElementById('livesVal');
  const chaosEl = document.getElementById('chaosVal');
  const bestStartEl = document.getElementById('bestScoreStart');
  const bestEndEl = document.getElementById('bestScoreEnd');
  const finalScoreEl = document.getElementById('finalScore');
  const demiseQuipEl = document.getElementById('demiseQuip');
  const subtitleBox = document.getElementById('subtitleBox');
  let subtitleTimer = null;

  const TANGLISH_START = [
    'Odu Hari odu! Hangover-la irundhu Pugal sema fast-ah varaan da!',
    'Hari! Nillu da! Night full-ah suthittu ippo Pugal unna pudikka poraan!'
  ];
  const TANGLISH_BANANA = [
    'Hari mass-u! Indha pazham saaptu hangover ellam clear aagiduchu da!',
    'Avalo veri mappilai! Pugal-ku sema burn-u, speed-ah parandhu po!',
    'Juice adikka ready ah Hari? Pugal-ah vittu romba dhooram poitta da!'
  ];
  const TANGLISH_HIT = [
    'Ayyo Hari! Are you serious right now bro?! Pugal kitta vanthuttaan da!',
    'Innum enna enna kodumai da! Pugal pinnadi ninnu sema sirikkiraan!',
    'Dei Hari! Kannu enga da vechirukka, train-la poi modhura da!'
  ];
  const TANGLISH_OUT = [
    'Marupadiyum mudhala irundhaa?! Pugal pudichittaan Hari-ya, game over da!',
    'Soli mudinchu! Hangover-la Hari out-u, Pugal darling win-u!'
  ];

  function pick(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
  }

  function showSubtitle(text, ms = 4200) {
    if (!subtitleBox) return;
    subtitleBox.textContent = text;
    subtitleBox.classList.remove('hidden');
    clearTimeout(subtitleTimer);
    subtitleTimer = setTimeout(() => subtitleBox.classList.add('hidden'), ms);
  }

  function speakTanglish(text, clipKey) {
    showSubtitle(`💬 "${text}"`, 4200);
    if (clipKey) audio.playMemeClip(clipKey);
  }

  const startOverlay = document.getElementById('startOverlay');
  const gameOverOverlay = document.getElementById('gameOverOverlay');
  const startBtn = document.getElementById('startBtn');
  const restartBtn = document.getElementById('restartBtn');
  const muteBtn = document.getElementById('muteBtn');
  const musicBtn = document.getElementById('musicBtn');

  const leftBtn = document.getElementById('leftBtn');
  const rightBtn = document.getElementById('rightBtn');
  const jumpBtn = document.getElementById('jumpBtn');
  const duckBtn = document.getElementById('duckBtn');

  // Three.js Scene Setup
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x7dd3fc);
  scene.fog = new THREE.Fog(0x7dd3fc, 28, 115);

  const camera = new THREE.PerspectiveCamera(58, 16 / 9, 0.1, 160);
  camera.position.set(0, 13.0, 12.8);
  camera.lookAt(0, 0.5, -9);

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  // Lighting
  const hemiLight = new THREE.HemisphereLight(0xffffff, 0x334155, 0.85);
  scene.add(hemiLight);

  const dirLight = new THREE.DirectionalLight(0xfffbeb, 1.15);
  dirLight.position.set(12, 24, 14);
  dirLight.castShadow = true;
  dirLight.shadow.mapSize.width = 1024;
  dirLight.shadow.mapSize.height = 1024;
  dirLight.shadow.camera.near = 1;
  dirLight.shadow.camera.far = 80;
  dirLight.shadow.camera.left = -18;
  dirLight.shadow.camera.right = 18;
  dirLight.shadow.camera.top = 18;
  dirLight.shadow.camera.bottom = -18;
  scene.add(dirLight);

  // Ground & 3 Subway Tracks
  const LANE_X = [-2.6, 0, 2.6];

  const groundGeo = new THREE.PlaneGeometry(50, 160);
  const groundMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.9 });
  const ground = new THREE.Mesh(groundGeo, groundMat);
  ground.rotation.x = -Math.PI / 2;
  ground.position.set(0, 0, -55);
  ground.receiveShadow = true;
  scene.add(ground);

  // Track beds & steel rails
  const railMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, metalness: 0.6, roughness: 0.3 });
  const bedMat = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.95 });
  LANE_X.forEach((lx) => {
    const bed = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.06, 150), bedMat);
    bed.position.set(lx, 0.02, -55);
    bed.receiveShadow = true;
    scene.add(bed);

    [-0.78, 0.78].forEach((rx) => {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.12, 150), railMat);
      rail.position.set(lx + rx, 0.08, -55);
      scene.add(rail);
    });
  });

  // Scrolling Railroad Ties
  const ties = [];
  const tieGeo = new THREE.BoxGeometry(8.2, 0.07, 0.32);
  const tieMat = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.9 });
  for (let i = 0; i < 42; i++) {
    const tie = new THREE.Mesh(tieGeo, tieMat);
    tie.position.set(0, 0.04, 10 - i * 3.0);
    tie.receiveShadow = true;
    scene.add(tie);
    ties.push(tie);
  }

  // 3D City & Gym Buildings along both sides
  const buildings = [];
  const buildingColors = [0x475569, 0x3b82f6, 0xb91c1c, 0x0f766e, 0x6d28d9, 0xd97706];
  const winMat = new THREE.MeshBasicMaterial({ color: 0xfef08a });

  function createBuilding(side, zPos) {
    const bw = 4.2 + Math.random() * 2.2;
    const bh = 7 + Math.random() * 13;
    const bd = 6.5;
    const group = new THREE.Group();

    const color = buildingColors[Math.floor(Math.random() * buildingColors.length)];
    const body = new THREE.Mesh(
      new THREE.BoxGeometry(bw, bh, bd),
      new THREE.MeshStandardMaterial({ color, roughness: 0.8 })
    );
    body.position.y = bh / 2;
    body.castShadow = true;
    body.receiveShadow = true;
    group.add(body);

    // Rooftop trim
    const roof = new THREE.Mesh(
      new THREE.BoxGeometry(bw + 0.3, 0.45, bd + 0.3),
      new THREE.MeshStandardMaterial({ color: 0x1e293b })
    );
    roof.position.y = bh + 0.2;
    group.add(roof);

    // 3D Glowing Windows on street-facing side
    const faceX = side < 0 ? bw / 2 + 0.05 : -bw / 2 - 0.05;
    const rows = Math.floor(bh / 2.2);
    for (let r = 1; r < rows; r++) {
      for (let c = -1; c <= 1; c++) {
        if (Math.random() < 0.25) continue;
        const win = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.9, 0.9), winMat);
        win.position.set(faceX, r * 2.0, c * 1.8);
        group.add(win);
      }
    }

    group.position.set(side * (7.8 + bw / 2), 0, zPos);
    scene.add(group);
    return group;
  }

  for (let i = 0; i < 16; i++) {
    buildings.push(createBuilding(-1, 10 - i * 8.5));
    buildings.push(createBuilding(1, 10 - i * 8.5));
  }

  // Build Realistic 3D Character (Hari Pugal)
  let faceTexture = null;
  const faceCanvas = document.createElement('canvas');
  faceCanvas.width = 512;
  faceCanvas.height = 512;
  const fCtx = faceCanvas.getContext('2d');

  function updateFaceTexture(img) {
    const iw = img.naturalWidth || 100;
    const ih = img.naturalHeight || 100;
    const side = Math.min(iw, ih) * 0.18;
    const sx = iw * 0.515 - side / 2;
    const sy = ih * 0.23 - side / 2;
    fCtx.clearRect(0, 0, 512, 512);
    fCtx.drawImage(img, sx, sy, side, side, 0, 0, 512, 512);
    if (faceTexture) faceTexture.needsUpdate = true;
  }

  faceTexture = new THREE.CanvasTexture(faceCanvas);
  faceTexture.colorSpace = THREE.SRGBColorSpace;
  const avatarImg = new Image();
  avatarImg.onload = () => updateFaceTexture(avatarImg);
  const savedPhoto = localStorage.getItem(STORAGE_PHOTO);
  avatarImg.src = savedPhoto || DEFAULT_PHOTO;

  const hariGroup = new THREE.Group();
  const skinMat = new THREE.MeshStandardMaterial({ color: 0xb57952, roughness: 0.65, metalness: 0.04 });
  const shortsMat = new THREE.MeshStandardMaterial({ color: 0xc2410c, roughness: 0.72 });
  const bandMat = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.8 });
  const hairMat = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.92 });
  const facePhotoMat = new THREE.MeshBasicMaterial({ map: faceTexture });

  // Sculpted Torso (capsule + chest)
  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.36, 0.56, 8, 16), skinMat);
  torso.scale.set(1.12, 1.0, 0.72);
  torso.position.y = 1.52;
  torso.castShadow = true;
  hariGroup.add(torso);

  // Neck
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 0.24, 12), skinMat);
  neck.position.y = 2.04;
  hariGroup.add(neck);

  // Silver chain
  const chain = new THREE.Mesh(
    new THREE.TorusGeometry(0.19, 0.02, 8, 24),
    new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.85, roughness: 0.18 })
  );
  chain.rotation.x = Math.PI / 2.2;
  chain.position.set(0, 1.97, 0.03);
  hariGroup.add(chain);

  // Orange Shorts + Black Waistband (matches photo!)
  const waistband = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.39, 0.11, 16), bandMat);
  waistband.scale.set(1.08, 1, 0.74);
  waistband.position.y = 1.12;
  hariGroup.add(waistband);

  const shorts = new THREE.Mesh(new THREE.CylinderGeometry(0.39, 0.41, 0.36, 16), shortsMat);
  shorts.scale.set(1.08, 1, 0.75);
  shorts.position.y = 0.9;
  shorts.castShadow = true;
  hariGroup.add(shorts);

  // Articulated Limbs (capsules + hands/feet)
  function makeArm(isLeft) {
    const pivot = new THREE.Group();
    const upper = new THREE.Mesh(new THREE.CapsuleGeometry(0.11, 0.48, 6, 12), skinMat);
    upper.position.y = -0.32;
    upper.castShadow = true;
    pivot.add(upper);

    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.1, 10, 10), skinMat);
    hand.position.y = -0.64;
    pivot.add(hand);

    if (isLeft) {
      const bracelet = new THREE.Mesh(
        new THREE.TorusGeometry(0.11, 0.015, 6, 16),
        new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.85, roughness: 0.2 })
      );
      bracelet.rotation.x = Math.PI / 2;
      bracelet.position.y = -0.54;
      pivot.add(bracelet);
    }
    return pivot;
  }

  function makeLeg() {
    const pivot = new THREE.Group();
    const leg = new THREE.Mesh(new THREE.CapsuleGeometry(0.14, 0.56, 6, 12), skinMat);
    leg.position.y = -0.38;
    leg.castShadow = true;
    pivot.add(leg);

    const foot = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.12, 0.34), skinMat);
    foot.position.set(0, -0.74, -0.06);
    foot.castShadow = true;
    pivot.add(foot);
    return pivot;
  }

  const leftLeg = makeLeg();
  leftLeg.position.set(-0.21, 0.8, 0);
  hariGroup.add(leftLeg);

  const rightLeg = makeLeg();
  rightLeg.position.set(0.21, 0.8, 0);
  hariGroup.add(rightLeg);

  const leftArm = makeArm(true);
  leftArm.position.set(-0.48, 1.88, 0);
  hariGroup.add(leftArm);

  const rightArm = makeArm(false);
  rightArm.position.set(0.48, 1.88, 0);
  hariGroup.add(rightArm);

  // Sculpted 3D Head with Crisp Face Photo Plate + Curly Hair
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 2.45, 0);

  const headGeo = new THREE.SphereGeometry(0.36, 24, 24);
  const headMesh = new THREE.Mesh(headGeo, skinMat);
  headMesh.scale.set(0.92, 1.02, 0.85);
  headMesh.position.z = -0.08;
  headMesh.castShadow = true;
  headGroup.add(headMesh);

  // Crisp circular face photo tilted up toward the top-angle camera (no clipping)
  const facePlate = new THREE.Mesh(new THREE.CircleGeometry(0.42, 32), facePhotoMat);
  facePlate.position.set(0, 0.22, 0.42);
  facePlate.rotation.x = -0.58;
  headGroup.add(facePlate);

  // Curly hair cap behind/above
  const hairCap = new THREE.Mesh(
    new THREE.SphereGeometry(0.41, 18, 14, 0, Math.PI * 2, 0, Math.PI * 0.48),
    hairMat
  );
  hairCap.scale.set(0.94, 1.04, 0.94);
  hairCap.position.set(0, 0.06, -0.04);
  hairCap.rotation.x = -0.3;
  headGroup.add(hairCap);

  // 3D Googly Eyes
  const googlyGroup = new THREE.Group();
  const eyeWhiteGeo = new THREE.SphereGeometry(0.085, 12, 12);
  const eyePupilGeo = new THREE.SphereGeometry(0.042, 10, 10);
  const eyeWhiteMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const eyePupilMat = new THREE.MeshBasicMaterial({ color: 0x111827 });
  const pupils = [];
  [-0.12, 0.12].forEach((ex) => {
    const ew = new THREE.Mesh(eyeWhiteGeo, eyeWhiteMat);
    ew.position.set(ex, 0.05, 0.32);
    googlyGroup.add(ew);

    const ep = new THREE.Mesh(eyePupilGeo, eyePupilMat);
    ep.position.set(ex, 0.05, 0.39);
    googlyGroup.add(ep);
    pupils.push({ mesh: ep, baseX: ex });
  });
  headGroup.add(googlyGroup);
  hariGroup.add(headGroup);

  scene.add(hariGroup);

  // Build 3D Chaser (Beige Jersey Guy from assets/chaser.jpg)
  const chaserCanvas = document.createElement('canvas');
  chaserCanvas.width = 512;
  chaserCanvas.height = 512;
  const cCtx = chaserCanvas.getContext('2d');
  const chaserFaceTex = new THREE.CanvasTexture(chaserCanvas);
  chaserFaceTex.colorSpace = THREE.SRGBColorSpace;

  const chaserImg = new Image();
  chaserImg.onload = () => {
    const iw = chaserImg.naturalWidth || 100;
    const ih = chaserImg.naturalHeight || 100;
    const side = Math.min(iw, ih) * 0.22;
    const sx = iw * 0.365 - side / 2;
    const sy = ih * 0.165 - side / 2;
    cCtx.clearRect(0, 0, 512, 512);
    cCtx.drawImage(chaserImg, sx, sy, side, side, 0, 0, 512, 512);
    chaserFaceTex.needsUpdate = true;
  };
  chaserImg.src = 'assets/chaser.jpg';

  const chaserGroup = new THREE.Group();
  const jerseyMat = new THREE.MeshStandardMaterial({ color: 0xe5d3a6, roughness: 0.7 });
  const pantsMat = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.85 });
  const cTorso = new THREE.Mesh(new THREE.CapsuleGeometry(0.36, 0.56, 8, 16), jerseyMat);
  cTorso.scale.set(1.12, 1.0, 0.72);
  cTorso.position.y = 1.52;
  cTorso.castShadow = true;
  chaserGroup.add(cTorso);

  const cShorts = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.4, 0.36, 16), pantsMat);
  cShorts.scale.set(1.08, 1, 0.75);
  cShorts.position.y = 0.92;
  chaserGroup.add(cShorts);

  const cLeftLeg = makeLeg();
  cLeftLeg.position.set(-0.21, 0.8, 0);
  chaserGroup.add(cLeftLeg);

  const cRightLeg = makeLeg();
  cRightLeg.position.set(0.21, 0.8, 0);
  chaserGroup.add(cRightLeg);

  const cLeftArm = makeArm(false);
  cLeftArm.position.set(-0.48, 1.88, 0);
  chaserGroup.add(cLeftArm);

  const cRightArm = makeArm(false);
  cRightArm.position.set(0.48, 1.88, 0);
  chaserGroup.add(cRightArm);

  const cHeadGroup = new THREE.Group();
  cHeadGroup.position.set(0, 2.45, 0);
  const cHeadSphere = new THREE.Mesh(new THREE.SphereGeometry(0.36, 24, 24), skinMat);
  cHeadSphere.scale.set(0.92, 1.02, 0.85);
  cHeadSphere.position.z = -0.08;
  cHeadGroup.add(cHeadSphere);

  // Crisp chaser face photo plate tilted up toward the top-angle camera (no clipping)
  const cFacePlate = new THREE.Mesh(
    new THREE.CircleGeometry(0.42, 32),
    new THREE.MeshBasicMaterial({ map: chaserFaceTex, side: THREE.DoubleSide })
  );
  cFacePlate.position.set(0, 0.22, 0.42);
  cFacePlate.rotation.x = -0.58;
  cHeadGroup.add(cFacePlate);

  // Long dark hair for the chaser
  const cLongHair = new THREE.Mesh(
    new THREE.BoxGeometry(0.88, 0.78, 0.36),
    hairMat
  );
  cLongHair.position.set(0, -0.04, -0.26);
  cHeadGroup.add(cLongHair);

  chaserGroup.add(cHeadGroup);
  chaserGroup.position.set(0, 0, 3.2);
  scene.add(chaserGroup);

  // Game State
  let running = false;
  let lastTime = 0;
  let score = 0;
  let combo = 1;
  let comboTimer = 0;
  let lives = 3;
  let chaosLevel = 1;
  let worldSpeed = 15;
  let shakeTime = 0;
  let shakeMag = 0;

  let highScore = Number(localStorage.getItem(STORAGE_BEST) || 0);
  bestStartEl.textContent = highScore;

  let useGoogly = localStorage.getItem(STORAGE_GOOGLY) === 'true';
  googlyGroup.visible = useGoogly;

  const player = {
    lane: 0,
    x: 0,
    y: 0,
    vy: 0,
    rollTimer: 0,
    invulnTimer: 0,
    stumbleTimer: 0,
    runCycle: 0
  };

  let chaserX = 0;
  let chaserZ = 3.2;

  let entities = [];
  let spawnTimer = 0.4;
  let chaosTimer = 16;
  let activeChaosEvent = null;

  const DEMISE_QUIPS = {
    train: ['Flattened by the 6:15 3D Gym Express!', 'The Chappal Line train stops for no one.'],
    hurdle: ['Tripped over a 3D barrier in full HD!'],
    overhead: ['Clotheslined by an overhead flying slipper!'],
    banana: ['Slipped on a 3D banana peel!'],
    fartcloud: ['KO’d by a volumetric green fart cloud.']
  };

  // Resize
  function resize() {
    const rect = canvas.getBoundingClientRect();
    const w = Math.max(320, Math.floor(rect.width));
    const h = Math.max(280, Math.floor(rect.height));
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  window.addEventListener('resize', resize);
  resize();

  // UI & Audio Bindings
  muteBtn.addEventListener('click', () => {
    audio.unlock();
    const next = !audio.muted;
    audio.setMuted(next);
    muteBtn.classList.toggle('off', next);
    muteBtn.querySelector('span').textContent = next ? '🔇' : '🔊';
  });

  musicBtn.addEventListener('click', () => {
    audio.unlock();
    const next = !audio.musicEnabled;
    audio.setMusicEnabled(next);
    musicBtn.classList.toggle('off', !next);
    if (next && running) audio.startMusic();
  });

  function clearEntities() {
    entities.forEach((e) => scene.remove(e.mesh));
    entities = [];
  }

  function resetGame() {
    clearEntities();
    score = 0;
    combo = 1;
    comboTimer = 0;
    lives = 3;
    chaosLevel = 1;
    worldSpeed = 15;
    shakeTime = 0;
    spawnTimer = 0.4;
    chaosTimer = 16;
    activeChaosEvent = null;

    player.lane = 0;
    player.x = 0;
    player.y = 0;
    player.vy = 0;
    player.rollTimer = 0;
    player.invulnTimer = 0;
    player.stumbleTimer = 0;
    chaserX = 0;
    chaserZ = 3.2;
    chaserGroup.position.set(0, 0, 3.2);
    hariGroup.position.set(0, 0, 0);
    hariGroup.rotation.set(0, 0, 0);
    hariGroup.scale.set(1, 1, 1);
    updateHud();
  }

  function startGame() {
    audio.unlock();
    resetGame();
    startOverlay.classList.add('hidden');
    gameOverOverlay.classList.add('hidden');
    running = true;
    audio.setBpm(130);
    audio.startMusic();
    speakTanglish(pick(TANGLISH_START), 'start');
    lastTime = performance.now();
    requestAnimationFrame(loop);
  }

  startBtn.addEventListener('click', startGame);
  restartBtn.addEventListener('click', startGame);

  // Controls
  function switchLane(dir) {
    if (!running) return;
    const next = Math.max(-1, Math.min(1, player.lane + dir));
    if (next !== player.lane) {
      player.lane = next;
      audio.playSlideWhistle(dir > 0 ? 'up' : 'down');
    }
  }

  function doJump() {
    if (!running) return;
    if (player.y <= 0.05) {
      player.rollTimer = 0;
      player.vy = 13.5;
      audio.playBoing();
    }
  }

  function doRoll() {
    if (!running) return;
    player.rollTimer = 0.65;
    if (player.y > 0) player.vy = Math.min(player.vy, -18);
    audio.playSlideWhistle('down');
  }

  window.addEventListener('keydown', (e) => {
    if (!running) return;
    if (e.code === 'ArrowLeft' || e.code === 'KeyA') { e.preventDefault(); if (!e.repeat) switchLane(-1); }
    else if (e.code === 'ArrowRight' || e.code === 'KeyD') { e.preventDefault(); if (!e.repeat) switchLane(1); }
    else if (e.code === 'ArrowUp' || e.code === 'KeyW' || e.code === 'Space') { e.preventDefault(); if (!e.repeat) doJump(); }
    else if (e.code === 'ArrowDown' || e.code === 'KeyS') { e.preventDefault(); if (!e.repeat) doRoll(); }
  });

  let swipeStart = null;
  canvas.addEventListener('pointerdown', (e) => { if (running) swipeStart = { x: e.clientX, y: e.clientY }; });
  canvas.addEventListener('pointerup', (e) => {
    if (!running || !swipeStart) return;
    const dx = e.clientX - swipeStart.x;
    const dy = e.clientY - swipeStart.y;
    swipeStart = null;
    if (Math.abs(dx) < 22 && Math.abs(dy) < 22) { doJump(); return; }
    if (Math.abs(dx) > Math.abs(dy)) switchLane(dx > 0 ? 1 : -1);
    else if (dy < 0) doJump();
    else doRoll();
  });

  leftBtn.addEventListener('pointerdown', (e) => { e.preventDefault(); switchLane(-1); });
  rightBtn.addEventListener('pointerdown', (e) => { e.preventDefault(); switchLane(1); });
  jumpBtn.addEventListener('pointerdown', (e) => { e.preventDefault(); doJump(); });
  duckBtn.addEventListener('pointerdown', (e) => { e.preventDefault(); doRoll(); });

  // 3D Entity Builders
  function createTrainMesh() {
    const g = new THREE.Group();
    const body = new THREE.Mesh(
      new THREE.BoxGeometry(2.05, 2.75, 7.2),
      new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.4 })
    );
    body.position.y = 1.45;
    body.castShadow = true;
    g.add(body);

    const glass = new THREE.Mesh(
      new THREE.BoxGeometry(1.65, 0.95, 0.1),
      new THREE.MeshStandardMaterial({ color: 0xbae6fd, metalness: 0.3 })
    );
    glass.position.set(0, 2.0, 3.62);
    g.add(glass);

    const lightMat = new THREE.MeshBasicMaterial({ color: 0xfef08a });
    [-0.62, 0.62].forEach((lx) => {
      const hl = new THREE.Mesh(new THREE.SphereGeometry(0.18, 8, 8), lightMat);
      hl.position.set(lx, 0.85, 3.62);
      g.add(hl);
    });
    return g;
  }

  // Realistic Banana Skin Texture + Tapered 5-Ridged Geometry
  const bananaCanvas = document.createElement('canvas');
  bananaCanvas.width = 128;
  bananaCanvas.height = 128;
  const bCtx = bananaCanvas.getContext('2d');
  const bGrad = bCtx.createLinearGradient(0, 0, 128, 0);
  bGrad.addColorStop(0, '#84cc16');
  bGrad.addColorStop(0.15, '#facc15');
  bGrad.addColorStop(0.85, '#fde047');
  bGrad.addColorStop(1, '#ca8a04');
  bCtx.fillStyle = bGrad;
  bCtx.fillRect(0, 0, 128, 128);
  // Subtle realistic brown sugar spots
  bCtx.fillStyle = 'rgba(92, 48, 12, 0.45)';
  for (let i = 0; i < 28; i++) {
    bCtx.beginPath();
    bCtx.arc(16 + Math.random() * 96, Math.random() * 128, 1 + Math.random() * 2.2, 0, Math.PI * 2);
    bCtx.fill();
  }
  const bananaTex = new THREE.CanvasTexture(bananaCanvas);
  bananaTex.colorSpace = THREE.SRGBColorSpace;
  const bananaPeelMat = new THREE.MeshStandardMaterial({
    map: bananaTex,
    roughness: 0.35,
    metalness: 0.04
  });
  const bananaTipMat = new THREE.MeshStandardMaterial({ color: 0x3b1f0b, roughness: 0.9 });

  function createRealBananaGeometry() {
    const segs = 22;
    const radSegs = 10;
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.42, -0.22, 0),
      new THREE.Vector3(-0.16, 0.16, 0),
      new THREE.Vector3(0.18, 0.22, 0),
      new THREE.Vector3(0.42, -0.04, 0)
    ]);
    const frames = curve.computeFrenetFrames(segs, false);
    const positions = [];
    const uvs = [];
    const indices = [];

    for (let i = 0; i <= segs; i++) {
      const t = i / segs;
      const pt = curve.getPointAt(t);
      const N = frames.normals[i];
      const B = frames.binormals[i];
      // Tapered banana profile: thick middle, narrow ends
      const radius = 0.032 + Math.sin(t * Math.PI) * 0.135;

      for (let j = 0; j <= radSegs; j++) {
        const u = j / radSegs;
        const theta = u * Math.PI * 2;
        // 5 subtle longitudinal banana ridges
        const ridge = 1 + 0.06 * Math.cos(theta * 5);
        const r = radius * ridge;
        const sin = Math.sin(theta);
        const cos = Math.cos(theta);
        const vx = pt.x + r * (cos * N.x + sin * B.x);
        const vy = pt.y + r * (cos * N.y + sin * B.y);
        const vz = pt.z + r * (cos * N.z + sin * B.z);
        positions.push(vx, vy, vz);
        uvs.push(t, u);
      }
    }

    for (let i = 0; i < segs; i++) {
      for (let j = 0; j < radSegs; j++) {
        const a = i * (radSegs + 1) + j;
        const b = (i + 1) * (radSegs + 1) + j;
        const c = (i + 1) * (radSegs + 1) + (j + 1);
        const d = i * (radSegs + 1) + (j + 1);
        indices.push(a, b, d, b, c, d);
      }
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    geo.setIndex(indices);
    geo.computeVertexNormals();
    return geo;
  }

  const realBananaGeo = createRealBananaGeometry();

  function spawnEntity(isGoodie, kind, lane, z, y) {
    let mesh;
    if (kind === 'train') {
      mesh = createTrainMesh();
    } else if (kind === 'hurdle') {
      mesh = new THREE.Mesh(
        new THREE.BoxGeometry(2.0, 0.95, 0.45),
        new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.5 })
      );
      mesh.position.y = 0.48;
      mesh.castShadow = true;
    } else if (kind === 'overhead') {
      mesh = new THREE.Mesh(
        new THREE.BoxGeometry(2.15, 0.9, 0.55),
        new THREE.MeshStandardMaterial({ color: 0xff3b5c, roughness: 0.5 })
      );
      mesh.position.y = 2.05;
      mesh.castShadow = true;
    } else if (kind === 'banana') {
      mesh = new THREE.Group();
      const body = new THREE.Mesh(realBananaGeo, bananaPeelMat);
      body.castShadow = true;
      mesh.add(body);

      // Brown fibrous stem at top-right end
      const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.045, 0.14, 8), bananaTipMat);
      stem.position.set(0.45, -0.08, 0);
      stem.rotation.z = -0.75;
      mesh.add(stem);

      // Dark blossom tip at bottom-left end
      const tip = new THREE.Mesh(new THREE.SphereGeometry(0.036, 8, 8), bananaTipMat);
      tip.position.set(-0.42, -0.23, 0);
      mesh.add(tip);

      mesh.position.y = y + 0.78;
    } else if (kind === 'fartcloud') {
      mesh = new THREE.Group();
      const fMat = new THREE.MeshStandardMaterial({ color: 0x4ade80, transparent: true, opacity: 0.8 });
      [[-0.3, 0.9, 0], [0.3, 1.1, 0.2], [0, 1.3, -0.2]].forEach(([fx, fy, fz]) => {
        const s = new THREE.Mesh(new THREE.SphereGeometry(0.52, 10, 10), fMat);
        s.position.set(fx, fy, fz);
        mesh.add(s);
      });
    } else if (kind === 'samosa') {
      mesh = new THREE.Mesh(
        new THREE.ConeGeometry(0.42, 0.65, 3),
        new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.3 })
      );
      mesh.position.y = y + 0.7;
    } else if (kind === 'shake') {
      mesh = new THREE.Mesh(
        new THREE.CylinderGeometry(0.24, 0.2, 0.75, 10),
        new THREE.MeshStandardMaterial({ color: 0x38bdf8 })
      );
      mesh.position.y = y + 0.75;
    } else if (kind === 'jetpack') {
      mesh = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.48),
        new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0x991b1b })
      );
      mesh.position.y = y + 0.85;
    } else {
      mesh = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.45),
        new THREE.MeshStandardMaterial({ color: 0xa855f7, emissive: 0x581c87 })
      );
      mesh.position.y = y + 0.85;
    }

    mesh.position.x = LANE_X[lane + 1];
    mesh.position.z = z;
    scene.add(mesh);

    entities.push({
      isGoodie,
      kind,
      lane,
      z,
      y,
      speedMult: kind === 'train' ? 1.35 : 1.0,
      mesh
    });
  }

  function spawnWave() {
    const lane = Math.floor(Math.random() * 3) - 1;
    const eventType = activeChaosEvent?.type;

    if (Math.random() < 0.65) {
      const cLane = Math.floor(Math.random() * 3) - 1;
      for (let i = 0; i < 4; i++) {
        spawnEntity(true, 'banana', cLane, -78 - i * 4.5, 0.2);
      }
    }

    let kind;
    if (eventType === 'train') kind = 'train';
    else if (eventType === 'fart') kind = 'fartcloud';
    else {
      const r = Math.random();
      if (r < 0.36) kind = 'train';
      else if (r < 0.62) kind = 'hurdle';
      else if (r < 0.84) kind = 'overhead';
      else kind = 'fartcloud';
    }

    if (kind === 'train') {
      spawnEntity(false, 'train', lane, -88, 0);
      if (Math.random() < 0.35) {
        const others = [-1, 0, 1].filter((l) => l !== lane);
        spawnEntity(false, 'train', others[Math.floor(Math.random() * others.length)], -88, 0);
      }
    } else {
      spawnEntity(false, kind, lane, -85, 0);
    }
  }

  function triggerChaosEvent() {
    const events = [
      { type: 'train', name: '🚇 RUSH HOUR!' },
      { type: 'fart', name: '💨 FART FOG!' },
      { type: 'speed', name: '⚡ 2X SPEED!' }
    ];
    activeChaosEvent = { ...events[Math.floor(Math.random() * events.length)], timer: 8.5 };
    chaosLevel += 1;
    audio.playAirhorn();
    audio.setBpm(130 + Math.min(80, (chaosLevel - 1) * 14));
    updateHud();
  }

  function updateHud() {
    scoreEl.textContent = Math.floor(score);
    comboEl.textContent = `x${combo}`;
    livesEl.textContent = lives > 0 ? '🌶️'.repeat(lives) : '💀';
    chaosEl.textContent = `LVL ${chaosLevel}`;
  }

  function endGame(causeKind) {
    running = false;
    audio.stopMusic();
    speakTanglish(pick(TANGLISH_OUT), 'out');
    setTimeout(() => audio.playSadTrombone(), 1400);

    const final = Math.floor(score);
    if (final > highScore) {
      highScore = final;
      localStorage.setItem(STORAGE_BEST, String(highScore));
    }
    bestStartEl.textContent = highScore;
    bestEndEl.textContent = highScore;
    finalScoreEl.textContent = final;

    const quips = DEMISE_QUIPS[causeKind] || ['Total 3D wipeout!'];
    demiseQuipEl.textContent = quips[Math.floor(Math.random() * quips.length)];
    gameOverOverlay.classList.remove('hidden');
  }

  function loop(now) {
    if (!running) return;
    const dt = Math.min(0.05, (now - lastTime) / 1000);
    lastTime = now;
    update(dt);
    renderer.render(scene, camera);
    requestAnimationFrame(loop);
  }

  function update(dt) {
    if (player.rollTimer > 0) player.rollTimer -= dt;
    if (player.invulnTimer > 0) player.invulnTimer -= dt;
    if (player.stumbleTimer > 0) player.stumbleTimer -= dt;
    if (shakeTime > 0) shakeTime -= dt;

    if (comboTimer > 0) {
      comboTimer -= dt;
      if (comboTimer <= 0) combo = 1;
    }

    if (activeChaosEvent) {
      activeChaosEvent.timer -= dt;
      if (activeChaosEvent.timer <= 0) activeChaosEvent = null;
    }

    chaosTimer -= dt;
    if (chaosTimer <= 0) {
      chaosTimer = 16;
      triggerChaosEvent();
    }

    const mult = activeChaosEvent?.type === 'speed' ? 1.25 : 1;
    worldSpeed = (15 + (chaosLevel - 1) * 2.2 + Math.min(10, score * 0.003)) * mult;
    score += dt * 16 * combo;

    // Scroll 3D ties & buildings
    ties.forEach((t) => {
      t.position.z += worldSpeed * dt;
      if (t.position.z > 12) t.position.z -= 126;
    });

    buildings.forEach((b) => {
      b.position.z += worldSpeed * dt;
      if (b.position.z > 16) b.position.z -= 136;
    });

    // Player 3D movement & animations
    const targetX = LANE_X[player.lane + 1];
    player.x += (targetX - player.x) * Math.min(1, dt * 14);
    player.runCycle += dt * (11 + worldSpeed * 0.22);

    player.vy -= 38 * dt;
    player.y += player.vy * dt;
    if (player.y < 0) {
      player.y = 0;
      player.vy = 0;
    }

    hariGroup.position.set(player.x, player.y, 0);
    hariGroup.rotation.z = (player.x - targetX) * 0.08;
    if (player.rollTimer > 0) {
      hariGroup.scale.set(1.15, 0.55, 1.15);
    } else {
      hariGroup.scale.set(1, 1, 1);
    }

    const swing = Math.sin(player.runCycle) * 0.75;
    leftLeg.rotation.x = swing;
    rightLeg.rotation.x = -swing;
    leftArm.rotation.x = -swing * 0.8;
    rightArm.rotation.x = swing * 0.8;

    pupils.forEach((p) => {
      p.mesh.position.x = p.baseX + Math.cos(player.runCycle * 0.5) * 0.03;
    });

    hariGroup.visible = !(player.invulnTimer > 0 && Math.floor(player.invulnTimer * 16) % 2 === 0);

    // Update 3D Chaser always visible on screen with a clean gap behind Hari Pugal
    const targetChaserZ = player.stumbleTimer > 0 ? 1.9 : 3.2;
    chaserX += (player.x - chaserX) * Math.min(1, dt * 6);
    chaserZ += (targetChaserZ - chaserZ) * Math.min(1, dt * 4);
    chaserGroup.position.set(chaserX, Math.abs(Math.sin(player.runCycle * 1.05)) * 0.12, chaserZ);
    const cSwing = Math.sin(player.runCycle * 1.05) * 0.82;
    cLeftLeg.rotation.x = cSwing;
    cRightLeg.rotation.x = -cSwing;
    cLeftArm.rotation.x = -cSwing * 0.85;
    cRightArm.rotation.x = cSwing * 0.85;

    // Top-angle camera follow & shake (keeps both runner, gap & chaser in view)
    const sx = shakeTime > 0 ? (Math.random() - 0.5) * shakeMag : 0;
    const sy = shakeTime > 0 ? (Math.random() - 0.5) * shakeMag : 0;
    camera.position.set(player.x * 0.45 + sx, 13.0 + player.y * 0.4 + sy, 12.8);
    camera.lookAt(player.x * 0.35, 0.5 + player.y * 0.3, -9);

    // Spawn & Update Entities
    spawnTimer -= dt;
    if (spawnTimer <= 0) {
      spawnWave();
      spawnTimer = Math.max(0.65, 1.2 - chaosLevel * 0.06) + Math.random() * 0.4;
    }

    for (let i = entities.length - 1; i >= 0; i--) {
      const e = entities[i];
      e.z += worldSpeed * e.speedMult * dt;
      e.mesh.position.z = e.z;
      if (e.isGoodie) e.mesh.rotation.y += dt * 3.5;

      const dz = e.kind === 'train' ? 3.8 : 0.95;
      if (Math.abs(e.z) < dz && Math.abs(e.mesh.position.x - player.x) < 1.1) {
        if (e.isGoodie) {
          if (Math.abs(player.y - e.y) < 2.2) {
            combo = Math.min(8, combo + 1);
            comboTimer = 3.0;
            score += 15 * combo;
            audio.playGulp();
            if (combo % 3 === 0) speakTanglish(pick(TANGLISH_BANANA), 'good');
            scene.remove(e.mesh);
            entities.splice(i, 1);
            continue;
          }
        } else if (player.invulnTimer <= 0) {
          let hit = false;
          if (e.kind === 'train') hit = player.y < 2.6;
          else if (e.kind === 'hurdle') hit = player.y < 0.9;
          else if (e.kind === 'overhead') hit = player.rollTimer <= 0 && player.y < 2.2;
          else if (e.kind === 'banana') hit = player.y < 0.6;
          else if (e.kind === 'fartcloud') hit = player.y < 1.8;

          if (hit) {
            lives -= 1;
            combo = 1;
            player.invulnTimer = 1.3;
            player.stumbleTimer = 2.8;
            shakeTime = 0.35;
            speakTanglish(pick(TANGLISH_HIT), 'hit');
            shakeMag = e.kind === 'train' ? 0.65 : 0.35;

            if (e.kind === 'train') { audio.playVineBoom(); audio.playScream(); }
            else if (e.kind === 'banana') audio.playSlideWhistle('down');
            else if (e.kind === 'fartcloud') audio.playFart();
            else audio.playBonk();

            scene.remove(e.mesh);
            entities.splice(i, 1);
            if (lives <= 0) {
              updateHud();
              endGame(e.kind);
              return;
            }
            continue;
          }
        }
      }

      if (e.z > 12) {
        scene.remove(e.mesh);
        entities.splice(i, 1);
      }
    }

    updateHud();
  }

  // Initial preview render
  renderer.render(scene, camera);
})();
