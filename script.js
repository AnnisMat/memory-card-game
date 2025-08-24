// ========================================
// ตัวแปรสำหรับเก็บสถานะของเกม
// ========================================

// อาร์เรย์เก็บการ์ดทั้งหมด
let cards = [];

// การ์ดที่กำลังพลิกอยู่ (สูงสุด 2 ใบ)
let flippedCards = [];

// จำนวนคู่ที่จับคู่ได้แล้ว
let matchedPairs = 0;

// จำนวนครั้งที่พลิกการ์ด
let moves = 0;

// คะแนนของผู้เล่น
let score = 0;

// เวลาเริ่มเกม
let startTime = null;

// ตัวจับเวลา
let timerInterval = null;

// สถานะว่าเกมเริ่มแล้วหรือยัง
let gameStarted = false;

// สัญลักษณ์สำหรับการ์ด (8 คู่ = 16 ใบ)
const cardSymbols = ['🎈', '🎯', '🎪', '🎨', '🎭', '🎹', '🎸', '🎤'];

// ========================================
// ฟังก์ชันสำหรับสร้างการ์ดใหม่
// ========================================
function createCards() {
    const gameContainer = document.getElementById('gameContainer');
    gameContainer.innerHTML = ''; // ล้างการ์ดเก่า
    cards = [];

    // สร้างคู่การ์ด (แต่ละสัญลักษณ์ 2 ใบ)
    const cardPairs = [...cardSymbols, ...cardSymbols];
    
    // สลับตำแหน่งการ์ดแบบสุ่ม
    const shuffledCards = shuffleArray(cardPairs);

    // สร้าง HTML สำหรับการ์ดแต่ละใบ
    shuffledCards.forEach((symbol, index) => {
        const card = document.createElement('div');
        card.className = 'card';
        card.innerHTML = `<div class="card-content">${symbol}</div>`;
        card.addEventListener('click', () => flipCard(index));
        
        gameContainer.appendChild(card);
        cards.push({
            element: card,
            symbol: symbol,
            isFlipped: false,
            isMatched: false
        });
    });
}

// ========================================
// ฟังก์ชันสำหรับสลับตำแหน่งอาร์เรย์แบบสุ่ม
// ========================================
function shuffleArray(array) {
    const shuffled = [...array];
    for (let i = shuffled.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
}

// ========================================
// ฟังก์ชันสำหรับพลิกการ์ด
// ========================================
function flipCard(index) {
    const card = cards[index];
    
    // ตรวจสอบว่าสามารถพลิกการ์ดได้หรือไม่
    // - การ์ดยังไม่ได้พลิก
    // - การ์ดยังไม่ได้จับคู่
    // - มีการ์ดที่พลิกอยู่น้อยกว่า 2 ใบ
    if (card.isFlipped || card.isMatched || flippedCards.length >= 2) {
        return;
    }

    // เริ่มจับเวลาเมื่อพลิกการ์ดใบแรก
    if (!gameStarted) {
        startTimer();
        gameStarted = true;
    }

    // พลิกการ์ด
    card.isFlipped = true;
    card.element.classList.add('flipped');
    flippedCards.push(index);

    // ตรวจสอบเมื่อพลิกการ์ด 2 ใบ
    if (flippedCards.length === 2) {
        moves++; // เพิ่มจำนวนครั้งที่พลิก
        updateDisplay();
        
        // รอ 1 วินาทีก่อนตรวจสอบการจับคู่
        setTimeout(() => {
            checkForMatch();
        }, 1000);
    }
}

// ========================================
// ฟังก์ชันตรวจสอบการ์ดคู่กัน
// ========================================
function checkForMatch() {
    const [firstIndex, secondIndex] = flippedCards;
    const firstCard = cards[firstIndex];
    const secondCard = cards[secondIndex];

    if (firstCard.symbol === secondCard.symbol) {
        // การ์ดเหมือนกัน - จับคู่สำเร็จ
        firstCard.isMatched = true;
        secondCard.isMatched = true;
        firstCard.element.classList.add('matched');
        secondCard.element.classList.add('matched');
        
        matchedPairs++;
        score += 100; // ได้ 100 คะแนนต่อคู่
        
        // ตรวจสอบว่าเกมจบหรือยัง (จับคู่ครบทุกคู่)
        if (matchedPairs === cardSymbols.length) {
            endGame();
        }
    } else {
        // การ์ดไม่เหมือนกัน - พลิกกลับ
        firstCard.isFlipped = false;
        secondCard.isFlipped = false;
        firstCard.element.classList.remove('flipped');
        secondCard.element.classList.remove('flipped');
        
        // ลดคะแนน 10 แต่ไม่ให้ติดลบ
        score = Math.max(0, score - 10);
    }

    // ล้างรายการการ์ดที่พลิก
    flippedCards = [];
    updateDisplay();
}

// ========================================
// ฟังก์ชันเริ่มจับเวลา
// ========================================
function startTimer() {
    startTime = Date.now();
    timerInterval = setInterval(updateTimer, 1000);
}

// ========================================
// ฟังก์ชันอัปเดตตัวจับเวลา
// ========================================
function updateTimer() {
    if (startTime) {
        const elapsed = Math.floor((Date.now() - startTime) / 1000);
        const minutes = Math.floor(elapsed / 60);
        const seconds = elapsed % 60;
        
        // แสดงเวลาในรูปแบบ MM:SS
        document.getElementById('time').textContent = 
            `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
    }
}

// ========================================
// ฟังก์ชันอัปเดตการแสดงผล
// ========================================
function updateDisplay() {
    document.getElementById('score').textContent = score;
    document.getElementById('moves').textContent = moves;
}

// ========================================
// ฟังก์ชันจบเกม
// ========================================
function endGame() {
    // หยุดตัวจับเวลา
    if (timerInterval) {
        clearInterval(timerInterval);
    }

    // คำนวณเวลาที่ใช้
    const elapsed = Math.floor((Date.now() - startTime) / 1000);
    const minutes = Math.floor(elapsed / 60);
    const seconds = elapsed % 60;
    const timeText = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;

    // คำนวณคะแนนโบนัสจากเวลา (เร็วกว่า = คะแนนมากกว่า)
    const timeBonus = Math.max(0, 500 - elapsed * 5);
    score += timeBonus;

    // แสดงหน้าต่างผลลัพธ์
    document.getElementById('finalStats').textContent = 
        `คะแนนรวม: ${score} | เวลา: ${timeText} | ครั้งที่พลิก: ${moves}`;
    document.getElementById('gameOver').classList.add('show');
    
    // อัปเดตการแสดงผลครั้งสุดท้าย
    updateDisplay();
}

// ========================================
// ฟังก์ชันเริ่มเกมใหม่
// ========================================
function restartGame() {
    // รีเซ็ตตัวแปรทั้งหมด
    cards = [];
    flippedCards = [];
    matchedPairs = 0;
    moves = 0;
    score = 0;
    startTime = null;
    gameStarted = false;

    // หยุดตัวจับเวลา
    if (timerInterval) {
        clearInterval(timerInterval);
        timerInterval = null;
    }

    // ซ่อนหน้าต่างผลลัพธ์
    document.getElementById('gameOver').classList.remove('show');
    
    // รีเซ็ตการแสดงผล
    document.getElementById('time').textContent = '00:00';
    updateDisplay();
    
    // สร้างการ์ดใหม่
    createCards();
}

// ========================================
// เริ่มเกมครั้งแรกเมื่อโหลดหน้าเว็บ
// ========================================
window.onload = function() {
    console.log('🎮 เกมจับคู่การ์ดพร้อมเล่นแล้ว!');
    createCards();
};