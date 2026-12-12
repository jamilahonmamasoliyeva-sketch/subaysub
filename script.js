// --- OVOZ EFFEKTLARI (Web Audio API) ---
const AudioCtx = window.AudioContext || window.webkitAudioContext;
let audioCtx = null;

function playSound(type) {
    try {
        if (!audioCtx) audioCtx = new AudioCtx();
        if (audioCtx.state === 'suspended') audioCtx.resume();

        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        const now = audioCtx.currentTime;

        if (type === 'coin') {
            osc.type = 'sine';
            osc.frequency.setValueAtTime(980, now);
            osc.frequency.exponentialRampToValueAtTime(1450, now + 0.09);
            gain.gain.setValueAtTime(0.14, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
            osc.start(now);
            osc.stop(now + 0.1);
        } else if (type === 'jump') {
            osc.type = 'triangle';
            osc.frequency.setValueAtTime(220, now);
            osc.frequency.exponentialRampToValueAtTime(520, now + 0.16);
            gain.gain.setValueAtTime(0.16, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.17);
            osc.start(now);
            osc.stop(now + 0.17);
        } else if (type === 'slide') {
            osc.type = 'sawtooth';
            osc.frequency.setValueAtTime(300, now);
            osc.frequency.exponentialRampToValueAtTime(110, now + 0.18);
            gain.gain.setValueAtTime(0.1, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.19);
            osc.start(now);
            osc.stop(now + 0.19);
        } else if (type === 'powerup') {
            osc.type = 'sine';
            osc.frequency.setValueAtTime(440, now);
            osc.frequency.setValueAtTime(660, now + 0.08);
            osc.frequency.setValueAtTime(880, now + 0.16);
            gain.gain.setValueAtTime(0.18, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
            osc.start(now);
            osc.stop(now + 0.28);
        } else if (type === 'crash') {
            osc.type = 'sawtooth';
            osc.frequency.setValueAtTime(160, now);
            osc.frequency.exponentialRampToValueAtTime(45, now + 0.35);
            gain.gain.setValueAtTime(0.25, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.36);
            osc.start(now);
            osc.stop(now + 0.36);
        }
    } catch (e) {}
}

// --- THREE.JS SAHNA SOZLAMALARI ---
const container = document.getElementById('game-container');
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x56b4e9);
scene.fog = new THREE.Fog(0x56b4e9, 35, 115);

const camera = new THREE.PerspectiveCamera(62, window.innerWidth / window.innerHeight, 0.1, 150);
camera.position.set(0, 6.2, 10.5);
camera.lookAt(0, 1.8, -12);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
container.appendChild(renderer.domElement);

// Yorug'lik
const hemiLight = new THREE.HemisphereLight(0xffffff, 0x444455, 0.85);
scene.add(hemiLight);

const dirLight = new THREE.DirectionalLight(0xfff5e4, 0.85);
dirLight.position.set(18, 32, 18);
dirLight.castShadow = true;
scene.add(dirLight);

// --- TEMIR YO'L VA MUHIT ---
const LANES = [-2.6, 0, 2.6];
const trackGroup = new THREE.Group();
scene.add(trackGroup);

// Asosiy yer tekisligi
const groundGeo = new THREE.PlaneGeometry(14, 260);
const groundMat = new THREE.MeshLambertMaterial({ color: 0x3b4252 });
const groundMesh = new THREE.Mesh(groundGeo, groundMat);
groundMesh.rotation.x = -Math.PI / 2;
groundMesh.position.z = -90;
groundMesh.receiveShadow = true;
trackGroup.add(groundMesh);

// Yon devorlar / maysazor
const sideGeo = new THREE.PlaneGeometry(40, 260);
const sideMat = new THREE.MeshLambertMaterial({ color: 0x2e7d32 });
const leftSide = new THREE.Mesh(sideGeo, sideMat);
leftSide.rotation.x = -Math.PI / 2;
leftSide.position.set(-27, -0.02, -90);
trackGroup.add(leftSide);

const rightSide = new THREE.Mesh(sideGeo, sideMat);
rightSide.rotation.x = -Math.PI / 2;
rightSide.position.set(27, -0.02, -90);
trackGroup.add(rightSide);

// 3 ta yo'lak relslari
const railMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.7, roughness: 0.3 });
LANES.forEach(laneX => {
    [-0.65, 0.65].forEach(offset => {
        const railGeo = new THREE.BoxGeometry(0.12, 0.12, 260);
        const rail = new THREE.Mesh(railGeo, railMat);
        rail.position.set(laneX + offset, 0.06, -90);
        trackGroup.add(rail);
    });
});

// Harakatlanuvchi shpallar (yog'och to'sinlar) va chetdagi binolar
const sleepers = [];
const sleeperGeo = new THREE.BoxGeometry(9.2, 0.08, 0.38);
const sleeperMat = new THREE.MeshLambertMaterial({ color: 0x5c4033 });
for (let z = 15; z > -160; z -= 2.5) {
    const s = new THREE.Mesh(sleeperGeo, sleeperMat);
    s.position.set(0, 0.04, z);
    scene.add(s);
    sleepers.push(s);
}

const buildings = [];
const buildingColors = [0xe07a5f, 0x3d405b, 0xf2cc8f, 0x81b29a, 0x577590];
for (let z = 10; z > -160; z -= 14) {
    [-11.5, 11.5].forEach(sideX => {
        const h = 8 + Math.random() * 14;
        const bGeo = new THREE.BoxGeometry(6.5, h, 9);
        const bMat = new THREE.MeshLambertMaterial({
            color: buildingColors[Math.floor(Math.random() * buildingColors.length)]
        });
        const b = new THREE.Mesh(bGeo, bMat);
        b.position.set(sideX, h / 2, z);
        scene.add(b);
        buildings.push(b);
    });
}

// --- O'YINCHI (PERSONAJ) ---
const playerGroup = new THREE.Group();
scene.add(playerGroup);

const bodyMat = new THREE.MeshLambertMaterial({ color: 0xef4444 });
const pantsMat = new THREE.MeshLambertMaterial({ color: 0x2563eb });
const skinMat = new THREE.MeshLambertMaterial({ color: 0xfcd34d });
const capMat = new THREE.MeshLambertMaterial({ color: 0xfacc15 });

const torso = new THREE.Mesh(new THREE.BoxGeometry(0.85, 1.0, 0.5), bodyMat);
torso.position.y = 1.25;
torso.castShadow = true;
playerGroup.add(torso);

const head = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.65, 0.65), skinMat);
head.position.y = 2.1;
head.castShadow = true;
playerGroup.add(head);

const cap = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.22, 0.8), capMat);
cap.position.set(0, 2.45, -0.08);
playerGroup.add(cap);

const leftLeg = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.75, 0.35), pantsMat);
leftLeg.position.set(-0.24, 0.38, 0);
playerGroup.add(leftLeg);

const rightLeg = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.75, 0.35), pantsMat);
rightLeg.position.set(0.24, 0.38, 0);
playerGroup.add(rightLeg);

const jetpackMesh = new THREE.Mesh(
    new THREE.BoxGeometry(0.7, 0.85, 0.35),
    new THREE.MeshStandardMaterial({ color: 0xf97316, metalness: 0.6 })
);
jetpackMesh.position.set(0, 1.35, 0.42);
jetpackMesh.visible = false;
playerGroup.add(jetpackMesh);

// --- O'YIN HOLATI O'ZGARUVCHILARI ---
let gameRunning = false;
let score = 0;
let coins = 0;
let bestScore = parseInt(localStorage.getItem('subway_runner_best') || '0', 10);
let gameSpeed = 24;
let runAnimTime = 0;

const playerState = {
    lane: 1, // 0: chap, 1: o'rta, 2: o'ng
    x: 0,
    y: 0,
    vy: 0,
    isJumping: false,
    isSliding: false,
    slideTimer: 0
};

const powerups = {
    magnet: 0,
    jetpack: 0,
    multiplier: 0
};
const POWERUP_DURATION = 9.0;

let obstacles = [];
let collectibles = [];
let spawnTimer = 0;

// UI elementlari
const startScreen = document.getElementById('start-screen');
const gameoverScreen = document.getElementById('gameover-screen');
const hud = document.getElementById('hud');
const scoreEl = document.getElementById('score-val');
const coinEl = document.getElementById('coin-val');
const bestStartEl = document.getElementById('best-score-start');
const bestEndEl = document.getElementById('best-score-end');
const finalScoreEl = document.getElementById('final-score');
const finalCoinsEl = document.getElementById('final-coins');

bestStartEl.textContent = bestScore;

// --- TO'SIQ VA TANGALAR YARATISH ---
const trainColors = [0xdc2626, 0x2563eb, 0x059669, 0xd97706];

function createTrain(laneIdx, zPos, moving) {
    const group = new THREE.Group();
    const length = 11;
    const height = 2.9;
    const color = trainColors[Math.floor(Math.random() * trainColors.length)];

    const body = new THREE.Mesh(
        new THREE.BoxGeometry(2.05, height, length),
        new THREE.MeshLambertMaterial({ color })
    );
    body.position.y = height / 2;
    body.castShadow = true;
    group.add(body);

    const roof = new THREE.Mesh(
        new THREE.BoxGeometry(1.9, 0.2, length - 0.2),
        new THREE.MeshLambertMaterial({ color: 0xe2e8f0 })
    );
    roof.position.y = height + 0.1;
    group.add(roof);

    // Old oyna va faralar
    const windshield = new THREE.Mesh(
        new THREE.BoxGeometry(1.6, 0.85, 0.1),
        new THREE.MeshLambertMaterial({ color: 0x0f172a })
    );
    windshield.position.set(0, 2.0, length / 2 + 0.02);
    group.add(windshield);

    [-0.6, 0.6].forEach(lx => {
        const light = new THREE.Mesh(
            new THREE.SphereGeometry(0.18, 8, 8),
            new THREE.MeshBasicMaterial({ color: moving ? 0xfef08a : 0x94a3b8 })
        );
        light.position.set(lx, 0.8, length / 2 + 0.05);
        group.add(light);
    });

    group.position.set(LANES[laneIdx], 0, zPos);
    scene.add(group);

    obstacles.push({
        mesh: group,
        type: 'train',
        lane: laneIdx,
        minY: 0,
        maxY: height,
        halfLen: length / 2,
        speedOffset: moving ? 13 : 0
    });
}

function createBarrier(laneIdx, zPos, highBarrier) {
    const group = new THREE.Group();
    const pillarMat = new THREE.MeshLambertMaterial({ color: 0x64748b });

    [-0.95, 0.95].forEach(px => {
        const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.18, 2.3, 0.18), pillarMat);
        pillar.position.set(px, 1.15, 0);
        group.add(pillar);
    });

    const boardMat = new THREE.MeshLambertMaterial({ color: highBarrier ? 0xf59e0b : 0xef4444 });
    if (highBarrier) {
        // Tepada joylashgan to'siq (ostidan sirpanib o'tiladi)
        const board = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.95, 0.25), boardMat);
        board.position.set(0, 1.85, 0);
        group.add(board);
    } else {
        // Pastki to'siq (ustidan sakrab o'tiladi)
        const board = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.95, 0.25), boardMat);
        board.position.set(0, 0.55, 0);
        group.add(board);
    }

    group.position.set(LANES[laneIdx], 0, zPos);
    scene.add(group);

    obstacles.push({
        mesh: group,
        type: highBarrier ? 'high' : 'low',
        lane: laneIdx,
        minY: highBarrier ? 1.25 : 0,
        maxY: highBarrier ? 2.4 : 1.05,
        halfLen: 0.45,
        speedOffset: 0
    });
}

const coinGeo = new THREE.CylinderGeometry(0.42, 0.42, 0.14, 16);
coinGeo.rotateX(Math.PI / 2);
const coinMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, metalness: 0.6, roughness: 0.2 });

function spawnCoinLine(laneIdx, startZ, count, yHeight = 0.85) {
    for (let i = 0; i < count; i++) {
        const mesh = new THREE.Mesh(coinGeo, coinMat);
        mesh.position.set(LANES[laneIdx], yHeight, startZ - i * 2.2);
        scene.add(mesh);
        collectibles.push({ mesh, kind: 'coin' });
    }
}

function spawnPowerup(laneIdx, zPos) {
    const kinds = ['magnet', 'jetpack', 'multiplier'];
    const kind = kinds[Math.floor(Math.random() * kinds.length)];
    const colors = { magnet: 0xec4899, jetpack: 0xf97316, multiplier: 0x38bdf8 };

    const mesh = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.55, 0),
        new THREE.MeshStandardMaterial({ color: colors[kind], emissive: colors[kind], emissiveIntensity: 0.35 })
    );
    mesh.position.set(LANES[laneIdx], 1.1, zPos);
    scene.add(mesh);
    collectibles.push({ mesh, kind });
}

function spawnWave() {
    const zBase = -115;
    const laneOrder = [0, 1, 2].sort(() => Math.random() - 0.5);

    // 1-yo'lak: poyezd
    const isMovingTrain = Math.random() < 0.45;
    createTrain(laneOrder[0], zBase - 4, isMovingTrain);

    // 2-yo'lak: to'siq yoki ikkinchi poyezd
    const r = Math.random();
    if (r < 0.4) {
        createBarrier(laneOrder[1], zBase, false);
        spawnCoinLine(laneOrder[1], zBase + 2, 4, 2.1); // Sakrash yoyida tangalar
    } else if (r < 0.75) {
        createBarrier(laneOrder[1], zBase, true);
        spawnCoinLine(laneOrder[1], zBase + 2, 4, 0.65);
    } else {
        createTrain(laneOrder[1], zBase - 6, false);
    }

    // 3-yo'lak: erkin yo'l + tangalar yoki bonus
    spawnCoinLine(laneOrder[2], zBase + 3, 5, 0.85);
    if (Math.random() < 0.18) {
        spawnPowerup(laneOrder[2], zBase - 10);
    }
}

// --- BOSHQARUV (KLAVIATURA VA TOUCH) ---
function moveLeft() {
    if (!gameRunning) return;
    if (playerState.lane > 0) playerState.lane--;
}

function moveRight() {
    if (!gameRunning) return;
    if (playerState.lane < 2) playerState.lane++;
}

function jump() {
    if (!gameRunning || powerups.jetpack > 0) return;
    if (!playerState.isJumping) {
        playerState.vy = 14.5;
        playerState.isJumping = true;
        playerState.isSliding = false;
        playSound('jump');
    }
}

function slide() {
    if (!gameRunning || powerups.jetpack > 0) return;
    if (playerState.isJumping) {
        playerState.vy = -22; // Tez yerga tushish
    }
    playerState.isSliding = true;
    playerState.slideTimer = 0.65;
    playSound('slide');
}

window.addEventListener('keydown', (e) => {
    if (e.code === 'ArrowLeft' || e.code === 'KeyA') moveLeft();
    else if (e.code === 'ArrowRight' || e.code === 'KeyD') moveRight();
    else if (e.code === 'ArrowUp' || e.code === 'KeyW' || e.code === 'Space') jump();
    else if (e.code === 'ArrowDown' || e.code === 'KeyS') slide();
});

// Mobil sensor (Swipe)
let touchStartX = 0;
let touchStartY = 0;
window.addEventListener('touchstart', (e) => {
    touchStartX = e.touches[0].clientX;
    touchStartY = e.touches[0].clientY;
}, { passive: true });

window.addEventListener('touchend', (e) => {
    if (!gameRunning) return;
    const dx = e.changedTouches[0].clientX - touchStartX;
    const dy = e.changedTouches[0].clientY - touchStartY;
    if (Math.abs(dx) < 25 && Math.abs(dy) < 25) return;

    if (Math.abs(dx) > Math.abs(dy)) {
        if (dx < 0) moveLeft();
        else moveRight();
    } else {
        if (dy < 0) jump();
        else slide();
    }
}, { passive: true });

// --- O'YINNI BOSHLASH VA TUGATISH ---
function clearWorld() {
    obstacles.forEach(o => scene.remove(o.mesh));
    collectibles.forEach(c => scene.remove(c.mesh));
    obstacles = [];
    collectibles = [];
}

function startGame() {
    clearWorld();
    score = 0;
    coins = 0;
    gameSpeed = 24;
    spawnTimer = 0;

    playerState.lane = 1;
    playerState.x = 0;
    playerState.y = 0;
    playerState.vy = 0;
    playerState.isJumping = false;
    playerState.isSliding = false;

    powerups.magnet = 0;
    powerups.jetpack = 0;
    powerups.multiplier = 0;
    jetpackMesh.visible = false;

    playerGroup.position.set(0, 0, 0);
    playerGroup.scale.set(1, 1, 1);

    startScreen.classList.add('hidden');
    gameoverScreen.classList.add('hidden');
    hud.classList.remove('hidden');

    gameRunning = true;
}

function endGame() {
    gameRunning = false;
    playSound('crash');

    const finalScoreInt = Math.floor(score);
    if (finalScoreInt > bestScore) {
        bestScore = finalScoreInt;
        localStorage.setItem('subway_runner_best', bestScore.toString());
    }

    finalScoreEl.textContent = finalScoreInt;
    finalCoinsEl.textContent = coins;
    bestEndEl.textContent = bestScore;
    bestStartEl.textContent = bestScore;

    hud.classList.add('hidden');
    gameoverScreen.classList.remove('hidden');
}

document.getElementById('start-btn').addEventListener('click', startGame);
document.getElementById('restart-btn').addEventListener('click', startGame);

// --- ASOSIY O'YIN SIKLI ---
let prevTime = performance.now();

function updatePowerupUI(id, fillId, remaining) {
    const badge = document.getElementById(id);
    const fill = document.getElementById(fillId);
    if (remaining > 0) {
        badge.classList.remove('hidden');
        fill.style.width = `${(remaining / POWERUP_DURATION) * 100}%`;
    } else {
        badge.classList.add('hidden');
    }
}

function animate(now) {
    requestAnimationFrame(animate);
    const dt = Math.min((now - prevTime) / 1000, 0.05);
    prevTime = now;

    if (gameRunning) {
        // Tezlik va ball o'sishi
        gameSpeed = Math.min(48, gameSpeed + dt * 0.45);
        const mult = powerups.multiplier > 0 ? 2 : 1;
        score += gameSpeed * dt * 0.6 * mult;

        scoreEl.textContent = Math.floor(score);
        coinEl.textContent = coins;

        // Bonuslar vaqtini kamaytirish
        if (powerups.magnet > 0) powerups.magnet = Math.max(0, powerups.magnet - dt);
        if (powerups.multiplier > 0) powerups.multiplier = Math.max(0, powerups.multiplier - dt);
        if (powerups.jetpack > 0) {
            powerups.jetpack = Math.max(0, powerups.jetpack - dt);
            jetpackMesh.visible = true;
            if (powerups.jetpack === 0) {
                jetpackMesh.visible = false;
                playerState.isJumping = true;
                playerState.vy = 0;
            }
        }

        updatePowerupUI('pu-magnet', 'pu-magnet-fill', powerups.magnet);
        updatePowerupUI('pu-jetpack', 'pu-jetpack-fill', powerups.jetpack);
        updatePowerupUI('pu-multiplier', 'pu-multiplier-fill', powerups.multiplier);

        // Yo'lak bo'ylab silliq harakat
        const targetX = LANES[playerState.lane];
        playerState.x += (targetX - playerState.x) * Math.min(1, dt * 15);
        playerGroup.position.x = playerState.x;

        // Vertikal harakat (Jetpack / Sakrash / Sirpanish)
        if (powerups.jetpack > 0) {
            playerState.y += (6.5 - playerState.y) * Math.min(1, dt * 8);
            playerState.isSliding = false;
        } else {
            if (playerState.isJumping) {
                playerState.y += playerState.vy * dt;
                playerState.vy -= 38 * dt;
                if (playerState.y <= 0) {
                    playerState.y = 0;
                    playerState.vy = 0;
                    playerState.isJumping = false;
                }
            }
            if (playerState.isSliding) {
                playerState.slideTimer -= dt;
                if (playerState.slideTimer <= 0) {
                    playerState.isSliding = false;
                }
            }
        }

        playerGroup.position.y = playerState.y;
        playerGroup.scale.y = playerState.isSliding ? 0.48 : 1.0;

        // Yugurish animatsiyasi
        runAnimTime += dt * (gameSpeed * 0.65);
        if (!playerState.isJumping && !playerState.isSliding && powerups.jetpack === 0) {
            leftLeg.rotation.x = Math.sin(runAnimTime) * 0.85;
            rightLeg.rotation.x = -Math.sin(runAnimTime) * 0.85;
        } else {
            leftLeg.rotation.x = 0.25;
            rightLeg.rotation.x = -0.25;
        }

        // Muhit harakati (shpallar va binolar)
        sleepers.forEach(s => {
            s.position.z += gameSpeed * dt;
            if (s.position.z > 18) s.position.z -= 175;
        });
        buildings.forEach(b => {
            b.position.z += gameSpeed * dt;
            if (b.position.z > 22) b.position.z -= 182;
        });

        // Yangi to'siq va tangalar generatsiyasi
        spawnTimer -= gameSpeed * dt;
        if (spawnTimer <= 0) {
            spawnWave();
            spawnTimer = 26 + Math.random() * 8;
        }

        // O'yinchi chegaralari (Hitbox)
        const pMinY = playerState.y;
        const pMaxY = playerState.y + (playerState.isSliding ? 1.15 : 2.35);

        // To'siqlarni yangilash va to'qnashuvni tekshirish
        for (let i = obstacles.length - 1; i >= 0; i--) {
            const obs = obstacles[i];
            obs.mesh.position.z += (gameSpeed + obs.speedOffset) * dt;

            const dz = Math.abs(obs.mesh.position.z - 0);
            const dx = Math.abs(obs.mesh.position.x - playerState.x);

            if (dx < 1.1 && dz < obs.halfLen + 0.35) {
                if (pMaxY > obs.minY + 0.12 && pMinY < obs.maxY - 0.12) {
                    endGame();
                    break;
                }
            }

            if (obs.mesh.position.z > 25) {
                scene.remove(obs.mesh);
                obstacles.splice(i, 1);
            }
        }

        // Tangalar va bonuslarni yangilash
        for (let i = collectibles.length - 1; i >= 0; i--) {
            const item = collectibles[i];
            item.mesh.position.z += gameSpeed * dt;
            item.mesh.rotation.y += dt * 3.5;

            // Magnit effekti
            if (item.kind === 'coin' && powerups.magnet > 0) {
                const distZ = Math.abs(item.mesh.position.z);
                if (distZ < 18) {
                    item.mesh.position.x += (playerState.x - item.mesh.position.x) * dt * 10;
                    item.mesh.position.y += (playerState.y + 1.1 - item.mesh.position.y) * dt * 10;
                }
            }

            // Jetpack paytida tangalarni tepaga ko'tarish
            if (item.kind === 'coin' && powerups.jetpack > 0 && item.mesh.position.z > -35) {
                item.mesh.position.y += (6.8 - item.mesh.position.y) * dt * 6;
            }

            const dx = Math.abs(item.mesh.position.x - playerState.x);
            const dy = Math.abs(item.mesh.position.y - (playerState.y + 1.0));
            const dz = Math.abs(item.mesh.position.z);

            if (dx < 1.15 && dy < 1.45 && dz < 1.15) {
                if (item.kind === 'coin') {
                    coins++;
                    score += 15 * mult;
                    playSound('coin');
                } else {
                    powerups[item.kind] = POWERUP_DURATION;
                    playSound('powerup');
                }
                scene.remove(item.mesh);
                collectibles.splice(i, 1);
                continue;
            }

            if (item.mesh.position.z > 18) {
                scene.remove(item.mesh);
                collectibles.splice(i, 1);
            }
        }

        // Kamera o'yinchini yumshoq kuzatadi
        camera.position.x += (playerState.x * 0.45 - camera.position.x) * dt * 8;
        camera.position.y += ((6.2 + playerState.y * 0.45) - camera.position.y) * dt * 8;
    }

    renderer.render(scene, camera);
}

window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
});

requestAnimationFrame(animate);
