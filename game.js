// Canvas va Context
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

// Canvas o'lchami
canvas.width = window.innerWidth;
canvas.height = window.innerHeight;

// O'yin holati
let gameState = 'menu'; // menu, playing, gameOver
let score = 0;
let level = 1;
let hp = 100;
let maxHp = 100;

// Qahramon ob'jekti
const player = {
    x: canvas.width / 2,
    y: canvas.height / 2,
    width: 30,
    height: 30,
    speed: 5,
    dx: 0,
    dy: 0,
    color: '#0099ff'
};

// Massivlar
let enemies = [];
let treasures = [];
let particles = [];

// Tugmalar holati
const keys = {
    ArrowUp: false,
    ArrowDown: false,
    ArrowLeft: false,
    ArrowRight: false,
    w: false,
    a: false,
    s: false,
    d: false
};

// ===== EVENT LISTENERS =====
document.addEventListener('keydown', (e) => {
    const key = e.key.toLowerCase();
    if (key === 'arrowup') keys.ArrowUp = true;
    if (key === 'arrowdown') keys.ArrowDown = true;
    if (key === 'arrowleft') keys.ArrowLeft = true;
    if (key === 'arrowright') keys.ArrowRight = true;
    if (key === 'w') keys.w = true;
    if (key === 'a') keys.a = true;
    if (key === 's') keys.s = true;
    if (key === 'd') keys.d = true;
});

document.addEventListener('keyup', (e) => {
    const key = e.key.toLowerCase();
    if (key === 'arrowup') keys.ArrowUp = false;
    if (key === 'arrowdown') keys.ArrowDown = false;
    if (key === 'arrowleft') keys.ArrowLeft = false;
    if (key === 'arrowright') keys.ArrowRight = false;
    if (key === 'w') keys.w = false;
    if (key === 'a') keys.a = false;
    if (key === 's') keys.s = false;
    if (key === 'd') keys.d = false;
});

window.addEventListener('resize', () => {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
});

// Tugmalar
document.getElementById('start-btn').addEventListener('click', startGame);
document.getElementById('restart-btn').addEventListener('click', restartGame);

// ===== O'YIN FUNKTSIYALARI =====

function startGame() {
    gameState = 'playing';
    document.getElementById('start-menu').classList.add('hidden');
    document.getElementById('hud').classList.remove('hidden');
    
    score = 0;
    level = 1;
    hp = maxHp;
    enemies = [];
    treasures = [];
    particles = [];
    
    player.x = canvas.width / 2;
    player.y = canvas.height / 2;
    
    // Dastlabki dushmanlar
    for (let i = 0; i < 3; i++) {
        spawnEnemy();
    }
    
    // Dastlabki tangalar
    for (let i = 0; i < 5; i++) {
        spawnTreasure();
    }
    
    gameLoop();
}

function restartGame() {
    gameState = 'menu';
    document.getElementById('game-over-screen').classList.add('hidden');
    document.getElementById('start-menu').classList.remove('hidden');
    document.getElementById('hud').classList.add('hidden');
}

function spawnEnemy() {
    const side = Math.random();
    let x, y;
    
    if (side < 0.25) {
        x = Math.random() * canvas.width;
        y = -50;
    } else if (side < 0.5) {
        x = Math.random() * canvas.width;
        y = canvas.height + 50;
    } else if (side < 0.75) {
        x = -50;
        y = Math.random() * canvas.height;
    } else {
        x = canvas.width + 50;
        y = Math.random() * canvas.height;
    }
    
    const enemy = {
        x: x,
        y: y,
        width: 25,
        height: 25,
        speed: 2 + level * 0.5,
        color: '#ff3333',
        health: 1
    };
    
    enemies.push(enemy);
}

function spawnTreasure() {
    const treasure = {
        x: Math.random() * (canvas.width - 30),
        y: Math.random() * (canvas.height - 30),
        width: 20,
        height: 20,
        color: '#ffff00',
        value: 10 + level * 5
    };
    
    treasures.push(treasure);
}

function updatePlayer() {
    player.dx = 0;
    player.dy = 0;
    
    // Harakat
    if (keys.ArrowUp || keys.w) player.dy = -player.speed;
    if (keys.ArrowDown || keys.s) player.dy = player.speed;
    if (keys.ArrowLeft || keys.a) player.dx = -player.speed;
    if (keys.ArrowRight || keys.d) player.dx = player.speed;
    
    player.x += player.dx;
    player.y += player.dy;
    
    // Chegaradan chiqmaslik
    if (player.x < 0) player.x = 0;
    if (player.x + player.width > canvas.width) player.x = canvas.width - player.width;
    if (player.y < 0) player.y = 0;
    if (player.y + player.height > canvas.height) player.y = canvas.height - player.height;
}

function updateEnemies() {
    for (let i = 0; i < enemies.length; i++) {
        const enemy = enemies[i];
        
        // Qahramonga qarab harakat
        const dx = player.x - enemy.x;
        const dy = player.y - enemy.y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        
        if (distance > 0) {
            enemy.x += (dx / distance) * enemy.speed;
            enemy.y += (dy / distance) * enemy.speed;
        }
        
        // Qahramonga tegish
        if (isColliding(player, enemy)) {
            hp -= 0.5;
            createParticles(enemy.x, enemy.y, '#ff0000');
            
            if (hp <= 0) {
                gameOver();
                return;
            }
        }
        
        // Ekrandan chiqsayu oynaganda o'chirish yoki yangi joy
        if (enemy.x < -100 || enemy.x > canvas.width + 100 ||
            enemy.y < -100 || enemy.y > canvas.height + 100) {
            enemies.splice(i, 1);
            i--;
        }
    }
    
    // Level o'zgarsa dushman qo'shish
    if (enemies.length < 3 + level) {
        spawnEnemy();
    }
}

function updateTreasures() {
    for (let i = 0; i < treasures.length; i++) {
        const treasure = treasures[i];
        
        // Qahramonga tegish
        if (isColliding(player, treasure)) {
            score += treasure.value;
            createParticles(treasure.x, treasure.y, '#ffff00');
            treasures.splice(i, 1);
            i--;
            
            // Yangi tangan qo'shish
            spawnTreasure();
            
            // Level o'zgarish
            const newLevel = Math.floor(score / 500) + 1;
            if (newLevel > level) {
                level = newLevel;
                hp = Math.min(hp + 20, maxHp);
            }
        }
    }
    
    // Tanga yo'q bo'lsa qo'shish
    if (treasures.length < 5) {
        spawnTreasure();
    }
}

function updateParticles() {
    for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.alpha -= 0.02;
        
        if (p.alpha <= 0) {
            particles.splice(i, 1);
            i--;
        }
    }
}

function createParticles(x, y, color) {
    for (let i = 0; i < 5; i++) {
        const angle = (Math.PI * 2 * i) / 5;
        const speed = 3;
        particles.push({
            x: x,
            y: y,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            color: color,
            alpha: 1
        });
    }
}

function isColliding(rect1, rect2) {
    return rect1.x < rect2.x + rect2.width &&
           rect1.x + rect1.width > rect2.x &&
           rect1.y < rect2.y + rect2.height &&
           rect1.y + rect1.height > rect2.y;
}

function gameOver() {
    gameState = 'gameOver';
    document.getElementById('final-score').textContent = score;
    document.getElementById('game-over-screen').classList.remove('hidden');
    document.getElementById('hud').classList.add('hidden');
}

// ===== CHIZISH FUNKTSIYALARI =====

function drawPlayer() {
    // Badan
    ctx.fillStyle = player.color;
    ctx.fillRect(player.x, player.y, player.width, player.height);
    
    // Ko'z
    ctx.fillStyle = '#fff';
    ctx.fillRect(player.x + 5, player.y + 5, 8, 8);
    ctx.fillRect(player.x + 17, player.y + 5, 8, 8);
    
    // Ko'zning qora qismi
    ctx.fillStyle = '#000';
    ctx.fillRect(player.x + 7, player.y + 7, 4, 4);
    ctx.fillRect(player.x + 19, player.y + 7, 4, 4);
}

function drawEnemies() {
    for (let enemy of enemies) {
        // Badan
        ctx.fillStyle = enemy.color;
        ctx.fillRect(enemy.x, enemy.y, enemy.width, enemy.height);
        
        // Ko'z
        ctx.fillStyle = '#fff';
        ctx.fillRect(enemy.x + 3, enemy.y + 3, 6, 6);
        ctx.fillRect(enemy.x + 16, enemy.y + 3, 6, 6);
        
        // Ko'zning qora qismi
        ctx.fillStyle = '#000';
        ctx.fillRect(enemy.x + 5, enemy.y + 5, 2, 2);
        ctx.fillRect(enemy.x + 18, enemy.y + 5, 2, 2);
    }
}

function drawTreasures() {
    for (let treasure of treasures) {
        // Tangan asosiy rang
        ctx.fillStyle = treasure.color;
        ctx.fillRect(treasure.x, treasure.y, treasure.width, treasure.height);
        
        // Tangan chiroyi (border)
        ctx.strokeStyle = '#ff8800';
        ctx.lineWidth = 2;
        ctx.strokeRect(treasure.x, treasure.y, treasure.width, treasure.height);
        
        // Yulduzcha
        ctx.fillStyle = '#ff8800';
        ctx.beginPath();
        ctx.arc(treasure.x + treasure.width / 2, treasure.y + treasure.height / 2, 3, 0, Math.PI * 2);
        ctx.fill();
    }
}

function drawParticles() {
    for (let p of particles) {
        ctx.fillStyle = p.color;
        ctx.globalAlpha = p.alpha;
        ctx.fillRect(p.x - 2, p.y - 2, 4, 4);
    }
    ctx.globalAlpha = 1;
}

function updateUI() {
    document.getElementById('score-val').textContent = score;
    document.getElementById('level-val').textContent = level;
    
    const hpPercent = (hp / maxHp) * 100;
    document.getElementById('hp-bar').style.width = hpPercent + '%';
}

// ===== ASOSIY O'YIN LOOP =====

function gameLoop() {
    // Canvas tozalash
    ctx.fillStyle = 'rgba(135, 206, 235, 0.9)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    if (gameState === 'playing') {
        // Yangilash
        updatePlayer();
        updateEnemies();
        updateTreasures();
        updateParticles();
        updateUI();
        
        // Chizish
        drawTreasures();
        drawEnemies();
        drawParticles();
        drawPlayer();
    }
    
    requestAnimationFrame(gameLoop);
}

// O'yinni boshlash
gameLoop();
