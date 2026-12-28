
"use strict";

// ========================================
// ELEMENTOS
// ========================================

const canvas = document.getElementById("heartCanvas");
const ctx = canvas.getContext("2d");

const playButton = document.getElementById("playButton");
const startScreen = document.getElementById("startScreen");
const centerMessage = document.getElementById("centerMessage");
const typedWord = document.getElementById("typedWord");

// ========================================
// CORES
// ========================================

const colors = [
  "#ff36c7",
  "#ff8cde",
  "#d8a5ff",
  "#a855f7",
  "#38bdf8",
  "#b9ecff"
];

// ========================================
// PALAVRAS
// ========================================

const words = [
  "Linda", "Maravilhosa", "Incrível", "Encantadora",
  "Especial", "Admirável", "Radiante", "Elegante",
  "Deslumbrante", "Perfeita", "Gentil", "Doce",
  "Carismática", "Charmosa", "Única", "Brilhante",
  "Inteligente", "Graciosa", "Delicada", "Sorriso lindo",
  "Beleza única", "Luz própria", "Olhar bonito",
  "Personalidade incrível", "Jeito especial",
  "Alegria", "Simpatia", "Doçura", "Autêntica",
  "Cativante", "Fascinante", "Preciosa", "Magnífica",

  "Wonderful", "Beautiful", "Gorgeous", "Lovely",
  "Amazing", "Adorable", "Beautiful soul",
  "Shining", "Special", "Unique", "Graceful",

  "Belle", "Magnifique", "Charmante", "Merveilleuse",
  "Bella", "Bellissima", "Splendida", "Meravigliosa",
  "Hermosa", "Preciosa", "Encantadora", "Bonita",

  "Wunderschön", "Wunderbar", "Einzigartig",
  "美しい", "素敵", "綺麗",
  "아름다워", "멋져", "특별해",
  "جميلة", "رائعة", "مميزة",
  "Güzel", "Harika", "Özel",
  "Mooi", "Prachtig", "Bijzonder",

  "Uma pessoa incrível", "Cheia de encanto",
  "Um sorriso especial", "Beleza natural",
  "Uma presença marcante", "Cheia de luz",
  "Simplesmente maravilhosa", "Admirável demais",
  "Seu jeito encanta", "Você é especial",

  // Pequenas declarações escondidas
  "Quero você",
  "Minha vida",
  "Penso em você",
  "Você me encanta",
  "Meu carinho",
  "Quero te conhecer mais",
  "Meu pensamento favorito",
  "Você é meu encanto",
  "Meu segredo",
  "Meu sorriso favorito",
  "Uma vontade bonita",
  "Quero estar por perto",
  "Você faz diferença",
  "Gosto do seu jeito"
];

// ========================================
// VARIÁVEIS
// ========================================

let width = 0;
let height = 0;
let dpr = 1;

let heartPath = new Path2D();
let heartSize = 0;
let heartX = 0;
let heartY = 0;

let particles = [];
let heartWords = [];

let started = false;
let finished = false;

let animationStart = 0;
let animationFrame = null;
let typingTimer = null;

// ========================================
// REDIMENSIONAMENTO
// ========================================

function resizeCanvas() {
  dpr = Math.min(window.devicePixelRatio || 1, 2);

  width = window.innerWidth;
  height = window.innerHeight;

  canvas.width = Math.round(width * dpr);
  canvas.height = Math.round(height * dpr);

  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  createHeart();
  createParticles();

  if (started) {
    if (animationFrame) {
      cancelAnimationFrame(animationFrame);
    }

    if (typingTimer) {
      clearInterval(typingTimer);
      typingTimer = null;
    }

    finished = false;
    centerMessage.classList.remove("show");
    typedWord.textContent = "";

    createWords();

    animationStart = performance.now();
    animationFrame = requestAnimationFrame(animate);
  } else {
    drawBackground();
  }
}

// ========================================
// FORMATO DO CORAÇÃO
// ========================================

function createHeart() {
  const mobile = width < 600;

  const size = mobile
    ? Math.min(width * 0.43, height * 0.245)
    : Math.min(width * 0.40, height * 0.34);

  heartSize = size;
  heartX = width / 2;
  heartY = height * 0.47;

  const s = heartSize;

  heartPath = new Path2D();

  heartPath.moveTo(
    heartX,
    heartY + s * 0.88
  );

  heartPath.bezierCurveTo(
    heartX - s * 0.18,
    heartY + s * 0.68,
    heartX - s * 1.02,
    heartY + s * 0.05,
    heartX - s * 0.94,
    heartY - s * 0.48
  );

  heartPath.bezierCurveTo(
    heartX - s * 0.88,
    heartY - s * 1.12,
    heartX - s * 0.18,
    heartY - s * 1.10,
    heartX,
    heartY - s * 0.48
  );

  heartPath.bezierCurveTo(
    heartX + s * 0.18,
    heartY - s * 1.10,
    heartX + s * 0.88,
    heartY - s * 1.12,
    heartX + s * 0.94,
    heartY - s * 0.48
  );

  heartPath.bezierCurveTo(
    heartX + s * 1.02,
    heartY + s * 0.05,
    heartX + s * 0.18,
    heartY + s * 0.68,
    heartX,
    heartY + s * 0.88
  );

  heartPath.closePath();
}

// ========================================
// ESPAÇO LIVRE NO CENTRO
// ========================================

function isInsideCenter(x, y) {
  const dx =
    (x - heartX) / (heartSize * 0.30);

  const dy =
    (y - (heartY + heartSize * 0.03)) /
    (heartSize * 0.19);

  return dx * dx + dy * dy < 1;
}

// ========================================
// PARTÍCULAS DE FUNDO
// ========================================

function createParticles() {
  particles = [];

  for (let i = 0; i < 55; i++) {
    particles.push({
      x: Math.random() * width,
      y: Math.random() * height,
      radius: Math.random() * 1.7 + 0.4,
      alpha: Math.random() * 0.6 + 0.2,
      color: colors[
        Math.floor(Math.random() * colors.length)
      ]
    });
  }
}

// ========================================
// CRIAÇÃO DAS PALAVRAS
// ========================================

function createWords() {
  heartWords = [];

  const mobile = width < 600;

  const fontSize = mobile ? 7.5 : 10;
  const rowGap = mobile ? 12 : 17;
  const spacing = mobile ? 4 : 7;

  ctx.font = `600 ${fontSize}px Arial`;

  let wordIndex = 0;

  const top = heartY - heartSize * 0.88;
  const bottom = heartY + heartSize * 0.70;

  for (let y = top; y <= bottom; y += rowGap) {
    let segmentStart = null;
    const segments = [];

    for (
      let x = heartX - heartSize * 0.95;
      x <= heartX + heartSize * 0.95;
      x += 1
    ) {
      const inside =
        ctx.isPointInPath(heartPath, x, y) &&
        !isInsideCenter(x, y);

      if (inside && segmentStart === null) {
        segmentStart = x;
      }

      if (!inside && segmentStart !== null) {
        segments.push({
          start: segmentStart,
          end: x
        });

        segmentStart = null;
      }
    }

    if (segmentStart !== null) {
      segments.push({
        start: segmentStart,
        end: heartX + heartSize * 0.95
      });
    }

    segments.forEach(segment => {
      let x = segment.start + 3;

      while (x < segment.end - 5) {
        const word = words[wordIndex % words.length];
        const wordWidth = ctx.measureText(word).width;

        if (x + wordWidth > segment.end - 3) {
          break;
        }

        heartWords.push({
          text: word,

          // Posição inicial da animação
          x: Math.random() * width,
          y: Math.random() * height,

          // Posição final dentro do coração
          targetX: x,
          targetY: y,

          color: colors[wordIndex % colors.length],

          delay: Math.random() * 450,

          size: fontSize
        });

        x += wordWidth + spacing;
        wordIndex++;
      }
    });
  }
}

// ========================================
// FUNDO
// ========================================

function drawBackground() {
  ctx.clearRect(0, 0, width, height);

  ctx.fillStyle = "#03020a";
  ctx.fillRect(0, 0, width, height);

  const glow = ctx.createRadialGradient(
    heartX,
    heartY,
    5,
    heartX,
    heartY,
    Math.max(width, height) * 0.65
  );

  glow.addColorStop(
    0,
    "rgba(115, 35, 150, 0.10)"
  );

  glow.addColorStop(
    0.55,
    "rgba(35, 20, 75, 0.06)"
  );

  glow.addColorStop(
    1,
    "rgba(3, 2, 10, 0)"
  );

  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, width, height);

  particles.forEach(particle => {
    ctx.globalAlpha = particle.alpha;

    ctx.fillStyle = particle.color;
    ctx.shadowBlur = 10;
    ctx.shadowColor = particle.color;

    ctx.beginPath();

    ctx.arc(
      particle.x,
      particle.y,
      particle.radius,
      0,
      Math.PI * 2
    );

    ctx.fill();
  });

  ctx.globalAlpha = 1;
  ctx.shadowBlur = 0;
}

// ========================================
// BRILHO DO CORAÇÃO
// ========================================

function drawHeartGlow() {
  ctx.save();

  ctx.lineWidth = 2;
  ctx.strokeStyle = "rgba(255, 54, 199, 0.65)";
  ctx.shadowColor = "#a855f7";
  ctx.shadowBlur = 24;

  ctx.stroke(heartPath);

  ctx.lineWidth = 1;
  ctx.strokeStyle = "rgba(56, 189, 248, 0.5)";
  ctx.shadowColor = "#38bdf8";
  ctx.shadowBlur = 12;

  ctx.stroke(heartPath);

  ctx.restore();
}

// ========================================
// ANIMAÇÃO DAS PALAVRAS
// ========================================

function drawWords(progress) {
  let allArrived = true;

  ctx.save();

  // Impede que as palavras ultrapassem o coração
  ctx.clip(heartPath);

  heartWords.forEach(word => {
    const localProgress = Math.max(
      0,
      Math.min(
        1,
        (progress - word.delay / 4700) / 0.82
      )
    );

    const eased =
      1 - Math.pow(1 - localProgress, 3);

    const x =
      word.x + (word.targetX - word.x) * eased;

    const y =
      word.y + (word.targetY - word.y) * eased;

    if (localProgress < 1) {
      allArrived = false;
    }

    ctx.save();

    ctx.globalAlpha = eased;
    ctx.font = `600 ${word.size}px Arial`;
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";

    ctx.fillStyle = word.color;
    ctx.shadowColor = word.color;
    ctx.shadowBlur = 8;

    ctx.fillText(word.text, x, y);

    ctx.restore();
  });

  ctx.restore();

  return allArrived;
}

// ========================================
// MENSAGEM CENTRAL
// ========================================

function showMessage() {
  if (finished) return;

  finished = true;

  centerMessage.classList.add("show");

  const message = "Especial";
  let index = 0;

  if (typingTimer) {
    clearInterval(typingTimer);
  }

  typedWord.textContent = "";

  typingTimer = setInterval(() => {
    typedWord.textContent =
      message.slice(0, index + 1);

    index++;

    if (index >= message.length) {
      clearInterval(typingTimer);
      typingTimer = null;
    }
  }, 180);
}

// ========================================
// LOOP DA ANIMAÇÃO
// ========================================

function animate(now) {
  if (!started) return;

  drawBackground();

  const elapsed = now - animationStart;

  const progress = Math.min(
    elapsed / 4700,
    1
  );

  const allArrived = drawWords(progress);

  drawHeartGlow();

  if (progress >= 1 && allArrived) {
    showMessage();
  }

  animationFrame = requestAnimationFrame(animate);
}

// ========================================
// INICIAR PELO BOTÃO
// ========================================

function startAnimation() {
  if (started) return;

  started = true;
  finished = false;

  startScreen.classList.add("hide");

  createWords();

  animationStart = performance.now();

  if (animationFrame) {
    cancelAnimationFrame(animationFrame);
  }

  animationFrame = requestAnimationFrame(animate);
}

// Um único evento para mouse, toque e clique
playButton.addEventListener("click", (event) => {
  event.preventDefault();
  startAnimation();
});

// ========================================
// INICIALIZAÇÃO
// ========================================

window.addEventListener("resize", resizeCanvas);

resizeCanvas();
