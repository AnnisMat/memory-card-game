// ========================================
// 1. Config & Symbol Themes
// ========================================
const SYMBOL_THEMES = {
    emojis: [
        '<i class="fa-solid fa-laptop"></i>',
        '<i class="fa-solid fa-code"></i>',
        '<i class="fa-solid fa-database"></i>',
        '<i class="fa-solid fa-server"></i>',
        '<i class="fa-solid fa-shield-halved"></i>',
        '<i class="fa-solid fa-chart-pie"></i>',
        '<i class="fa-solid fa-globe"></i>',
        '<i class="fa-solid fa-terminal"></i>',
        '<i class="fa-solid fa-key"></i>',
        '<i class="fa-solid fa-microchip"></i>'
    ],
    animals: [
        '<i class="fa-solid fa-dog"></i>',
        '<i class="fa-solid fa-cat"></i>',
        '<i class="fa-solid fa-fish"></i>',
        '<i class="fa-solid fa-hippo"></i>',
        '<i class="fa-solid fa-frog"></i>',
        '<i class="fa-solid fa-horse"></i>',
        '<i class="fa-solid fa-crow"></i>',
        '<i class="fa-solid fa-spider"></i>',
        '<i class="fa-solid fa-otter"></i>',
        '<i class="fa-solid fa-feather"></i>'
    ],
    food: [
        '<i class="fa-solid fa-burger"></i>',
        '<i class="fa-solid fa-pizza-slice"></i>',
        '<i class="fa-solid fa-apple-whole"></i>',
        '<i class="fa-solid fa-mug-hot"></i>',
        '<i class="fa-solid fa-ice-cream"></i>',
        '<i class="fa-solid fa-cake-candles"></i>',
        '<i class="fa-solid fa-utensils"></i>',
        '<i class="fa-solid fa-lemon"></i>',
        '<i class="fa-solid fa-cheese"></i>',
        '<i class="fa-solid fa-carrot"></i>'
    ],
    sports: [
        '<i class="fa-solid fa-football"></i>',
        '<i class="fa-solid fa-basketball"></i>',
        '<i class="fa-solid fa-baseball-bat-ball"></i>',
        '<i class="fa-solid fa-bowling-ball"></i>',
        '<i class="fa-solid fa-volleyball"></i>',
        '<i class="fa-solid fa-trophy"></i>',
        '<i class="fa-solid fa-medal"></i>',
        '<i class="fa-solid fa-table-tennis-paddle-ball"></i>',
        '<i class="fa-solid fa-flag-checkered"></i>',
        '<i class="fa-solid fa-person-swimming"></i>'
    ]
};

const DIFFICULTY_CONFIG = {
    easy: { pairs: 6, gridClass: 'grid-12' },
    medium: { pairs: 8, gridClass: 'grid-16' },
    hard: { pairs: 10, gridClass: 'grid-20' }
};

// ========================================
// 2. Global Game State
// ========================================
let cards = [];
let flippedCards = [];
let matchedPairs = 0;
let moves = 0;
let score = 0;
let combo = 1;
let maxCombo = 1;
let hintsRemaining = 3;
let startTime = null;
let elapsedTime = 0;
let timerInterval = null;
let gameStarted = false;
let isPaused = false;
let isMuted = false;
let isCheckingMatch = false;
let isHintActive = false;

// Web Audio API Context
let audioCtx = null;

// ========================================
// 3. Audio Synthesizer (Web Audio API)
// ========================================
function initAudio() {
    if (!audioCtx) {
        audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    }
}

function playSound(type) {
    if (isMuted) return;
    try {
        initAudio();
        if (audioCtx.state === 'suspended') {
            audioCtx.resume();
        }

        const now = audioCtx.currentTime;
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.connect(gain);
        gain.connect(audioCtx.destination);

        if (type === 'flip') {
            osc.type = 'sine';
            osc.frequency.setValueAtTime(400, now);
            osc.frequency.exponentialRampToValueAtTime(800, now + 0.08);
            gain.gain.setValueAtTime(0.2, now);
            gain.gain.linearRampToValueAtTime(0.01, now + 0.08);
            osc.start(now);
            osc.stop(now + 0.08);
        } else if (type === 'match') {
            // Chime Chord
            [523.25, 659.25, 783.99].forEach((freq, i) => {
                const o = audioCtx.createOscillator();
                const g = audioCtx.createGain();
                o.type = 'triangle';
                o.frequency.setValueAtTime(freq, now + i * 0.06);
                g.gain.setValueAtTime(0.2, now + i * 0.06);
                g.gain.exponentialRampToValueAtTime(0.001, now + i * 0.06 + 0.3);
                o.connect(g);
                g.connect(audioCtx.destination);
                o.start(now + i * 0.06);
                o.stop(now + i * 0.06 + 0.3);
            });
        } else if (type === 'mismatch') {
            osc.type = 'sawtooth';
            osc.frequency.setValueAtTime(220, now);
            osc.frequency.linearRampToValueAtTime(150, now + 0.15);
            gain.gain.setValueAtTime(0.15, now);
            gain.gain.linearRampToValueAtTime(0.01, now + 0.15);
            osc.start(now);
            osc.stop(now + 0.15);
        } else if (type === 'win') {
            const notes = [523.25, 659.25, 783.99, 1046.50];
            notes.forEach((freq, i) => {
                const o = audioCtx.createOscillator();
                const g = audioCtx.createGain();
                o.type = 'sine';
                o.frequency.setValueAtTime(freq, now + i * 0.12);
                g.gain.setValueAtTime(0.25, now + i * 0.12);
                g.gain.exponentialRampToValueAtTime(0.001, now + i * 0.12 + 0.4);
                o.connect(g);
                g.connect(audioCtx.destination);
                o.start(now + i * 0.12);
                o.stop(now + i * 0.12 + 0.4);
            });
        }
    } catch (e) {
        console.log('Audio not supported or blocked', e);
    }
}

function toggleSound() {
    isMuted = !isMuted;
    document.getElementById('soundBtn').innerHTML = isMuted ? '<i class="fa-solid fa-volume-xmark"></i>' : '<i class="fa-solid fa-volume-high"></i>';
}

// ========================================
// 4. Game Initialization & Cards Setup
// ========================================
function createCards() {
    const gameContainer = document.getElementById('gameContainer');
    gameContainer.innerHTML = '';
    cards = [];

    const difficulty = document.getElementById('difficultySelect').value;
    const theme = document.getElementById('themeSelect').value;
    
    const config = DIFFICULTY_CONFIG[difficulty];
    const themeSymbols = SYMBOL_THEMES[theme];

    // Select required pairs
    const selectedSymbols = themeSymbols.slice(0, config.pairs);
    const cardPairs = [...selectedSymbols, ...selectedSymbols];
    const shuffled = shuffleArray(cardPairs);

    // Apply grid column layout class
    gameContainer.className = `game-container ${config.gridClass}`;

    shuffled.forEach((symbol, index) => {
        const card = document.createElement('div');
        card.className = 'card';
        card.setAttribute('tabindex', '0');
        card.setAttribute('role', 'button');
        card.setAttribute('aria-label', `Card ${index + 1}`);
        card.innerHTML = `
            <div class="card-inner">
                <div class="card-back"></div>
                <div class="card-front">${symbol}</div>
            </div>
        `;
        card.addEventListener('click', () => flipCard(index));
        card.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                flipCard(index);
            }
        });
        gameContainer.appendChild(card);

        cards.push({
            element: card,
            symbol: symbol,
            isFlipped: false,
            isMatched: false
        });
    });

    updateBestScoreDisplay();
}

function shuffleArray(array) {
    const arr = [...array];
    for (let i = arr.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
}

// ========================================
// 5. Gameplay Mechanics
// ========================================
function flipCard(index) {
    const card = cards[index];

    if (isPaused || isCheckingMatch || isHintActive || card.isFlipped || card.isMatched || flippedCards.length >= 2) {
        return;
    }

    if (!gameStarted) {
        startTimer();
        gameStarted = true;
    }

    playSound('flip');
    card.isFlipped = true;
    card.element.classList.add('flipped');
    flippedCards.push(index);

    if (flippedCards.length === 2) {
        moves++;
        isCheckingMatch = true;
        updateDisplay();
        setTimeout(checkForMatch, 600);
    }
}

function checkForMatch() {
    const [firstIdx, secondIdx] = flippedCards;
    const firstCard = cards[firstIdx];
    const secondCard = cards[secondIdx];
    const difficulty = document.getElementById('difficultySelect').value;
    const totalPairs = DIFFICULTY_CONFIG[difficulty].pairs;

    if (firstCard.symbol === secondCard.symbol) {
        playSound('match');
        firstCard.isMatched = true;
        secondCard.isMatched = true;
        firstCard.element.classList.add('matched');
        secondCard.element.classList.add('matched');

        matchedPairs++;
        score += 100 * combo;
        combo++;
        if (combo > maxCombo) maxCombo = combo;

        if (matchedPairs === totalPairs) {
            endGame();
        }
    } else {
        playSound('mismatch');
        firstCard.element.classList.add('mismatch');
        secondCard.element.classList.add('mismatch');

        combo = 1; // Reset combo on mistake
        score = Math.max(0, score - 10);

        setTimeout(() => {
            firstCard.isFlipped = false;
            secondCard.isFlipped = false;
            firstCard.element.classList.remove('flipped', 'mismatch');
            secondCard.element.classList.remove('flipped', 'mismatch');
        }, 500);
    }

    flippedCards = [];
    isCheckingMatch = false;
    updateDisplay();
}

// ========================================
// 6. Hint & Pause System
// ========================================
function useHint() {
    if (hintsRemaining <= 0 || !gameStarted || isPaused || isCheckingMatch || isHintActive) return;

    isHintActive = true;
    hintsRemaining--;
    document.getElementById('hintCount').textContent = hintsRemaining;
    if (hintsRemaining === 0) {
        document.getElementById('hintBtn').style.opacity = '0.5';
    }

    // Flash unmatched cards for 1 second
    cards.forEach(card => {
        if (!card.isMatched && !card.isFlipped) {
            card.element.classList.add('flipped');
        }
    });

    setTimeout(() => {
        cards.forEach(card => {
            if (!card.isMatched && !card.isFlipped) {
                card.element.classList.remove('flipped');
            }
        });
        isHintActive = false;
    }, 1000);
}

function togglePause() {
    if (!gameStarted) return;
    isPaused = !isPaused;
    const overlay = document.getElementById('pauseOverlay');
    const pauseBtn = document.getElementById('pauseBtn');

    if (isPaused) {
        if (timerInterval) clearInterval(timerInterval);
        overlay.classList.add('show');
        pauseBtn.innerHTML = '<i class="fa-solid fa-play"></i> เล่นต่อ';
    } else {
        startTimer();
        overlay.classList.remove('show');
        pauseBtn.innerHTML = '<i class="fa-solid fa-pause"></i> พัก';
    }
}

// ========================================
// 7. Timer & Display Management
// ========================================
function startTimer() {
    if (timerInterval) clearInterval(timerInterval);
    startTime = Date.now() - elapsedTime * 1000;
    timerInterval = setInterval(updateTimer, 1000);
}

function updateTimer() {
    elapsedTime = Math.floor((Date.now() - startTime) / 1000);
    const minutes = Math.floor(elapsedTime / 60);
    const seconds = elapsedTime % 60;
    document.getElementById('time').textContent = 
        `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
}

function updateDisplay() {
    document.getElementById('score').textContent = score;
    document.getElementById('moves').textContent = moves;
    document.getElementById('combo').innerHTML = `x${combo} <i class="fa-solid fa-fire combo-icon"></i>`;
}

// ========================================
// 8. High Score & LocalStorage
// ========================================
function getBestScoreKey() {
    const diff = document.getElementById('difficultySelect').value;
    return `memory_game_best_${diff}`;
}

function updateBestScoreDisplay() {
    const best = localStorage.getItem(getBestScoreKey()) || 0;
    document.getElementById('bestScore').textContent = best;
}

function saveBestScore() {
    const key = getBestScoreKey();
    const currentBest = parseInt(localStorage.getItem(key) || 0);
    if (score > currentBest) {
        localStorage.setItem(key, score);
        updateBestScoreDisplay();
    }
}

// ========================================
// 9. End Game & Confetti
// ========================================
function endGame() {
    clearInterval(timerInterval);
    playSound('win');

    // Time Bonus calculation
    const timeBonus = Math.max(0, 600 - elapsedTime * 5);
    score += timeBonus;
    saveBestScore();

    // Rating (Stars)
    let stars = '<i class="fa-solid fa-star"></i><i class="fa-solid fa-star"></i><i class="fa-solid fa-star"></i>';
    if (moves > cards.length * 1.5) stars = '<i class="fa-solid fa-star"></i><i class="fa-solid fa-star"></i><i class="fa-regular fa-star"></i>';
    if (moves > cards.length * 2.2) stars = '<i class="fa-solid fa-star"></i><i class="fa-regular fa-star"></i><i class="fa-regular fa-star"></i>';

    document.getElementById('starRating').innerHTML = stars;
    document.getElementById('finalScore').textContent = score;
    document.getElementById('finalTime').textContent = document.getElementById('time').textContent;
    document.getElementById('finalMoves').textContent = moves;
    document.getElementById('maxCombo').textContent = `x${maxCombo}`;

    document.getElementById('gameOver').classList.add('show');
    triggerConfetti();
}

function triggerConfetti() {
    const canvas = document.getElementById('confettiCanvas');
    const ctx = canvas.getContext('2d');
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const particles = Array.from({ length: 90 }, () => ({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height - canvas.height,
        color: ['#ef4444', '#3b82f6', '#10b981', '#f59e0b', '#ec4899'][Math.floor(Math.random() * 5)],
        size: Math.random() * 8 + 4,
        speedY: Math.random() * 4 + 2,
        speedX: Math.random() * 2 - 1
    }));

    let frame = 0;
    function animate() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        particles.forEach(p => {
            p.y += p.speedY;
            p.x += p.speedX;
            ctx.fillStyle = p.color;
            ctx.fillRect(p.x, p.y, p.size, p.size);
        });

        frame++;
        if (frame < 180) requestAnimationFrame(animate);
        else ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
    animate();
}

// ========================================
// 10. Restart & Settings Change
// ========================================
function restartGame() {
    if (timerInterval) clearInterval(timerInterval);

    flippedCards = [];
    matchedPairs = 0;
    moves = 0;
    score = 0;
    combo = 1;
    maxCombo = 1;
    hintsRemaining = 3;
    startTime = null;
    elapsedTime = 0;
    gameStarted = false;
    isPaused = false;
    isCheckingMatch = false;
    isHintActive = false;

    document.getElementById('hintCount').textContent = '3';
    document.getElementById('hintBtn').style.opacity = '1';
    document.getElementById('pauseBtn').innerHTML = '<i class="fa-solid fa-pause"></i> พัก';
    document.getElementById('pauseOverlay').classList.remove('show');
    document.getElementById('gameOver').classList.remove('show');
    document.getElementById('time').textContent = '00:00';

    updateDisplay();
    createCards();
}

function changeSettings() {
    restartGame();
}

window.onload = function() {
    createCards();
};