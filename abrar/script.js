let animationFrameId = null;

function goToStep(stepNumber) {
  const steps = document.querySelectorAll(".step");
  steps.forEach((step) => step.classList.remove("active"));

  const target = document.getElementById(`step${stepNumber}`);
  if (target) {
    target.classList.add("active");
  }
}

function moveNoButton() {
  const noBtn = document.getElementById("noBtn");
  const area = document.getElementById("actionsArea");
  if (!noBtn || !area) return;

  const areaRect = area.getBoundingClientRect();
  const btnRect = noBtn.getBoundingClientRect();

  const maxX = Math.max(0, areaRect.width - btnRect.width - 10);
  const maxY = Math.max(0, areaRect.height - btnRect.height - 10);

  const randomX = Math.floor(Math.random() * maxX) - maxX / 2;
  const randomY = Math.floor(Math.random() * maxY) - maxY / 2;

  noBtn.style.transform = `translate(${randomX}px, ${randomY}px)`;
}

function forgiveMe() {
  goToStep(4);
  startHeartExplosionSequence();
}

function restartExperience() {
  if (animationFrameId) {
    cancelAnimationFrame(animationFrameId);
  }
  const reveal = document.getElementById("finaleReveal");
  const note = document.getElementById("finalNote");
  if (reveal) reveal.classList.remove("show");
  if (note) note.classList.remove("show");
  goToStep(1);
}

// رسم القلب بكلمة I love you ثم انفجاره وظهور ABRAR وتحتها I love you
function startHeartExplosionSequence() {
  const canvas = document.getElementById("finaleCanvas");
  const reveal = document.getElementById("finaleReveal");
  const note = document.getElementById("finalNote");
  if (!canvas) return;

  const ctx = canvas.getContext("2d");
  const dpr = window.devicePixelRatio || 1;
  const rect = canvas.getBoundingClientRect();

  canvas.width = rect.width * dpr;
  canvas.height = rect.height * dpr;
  ctx.scale(dpr, dpr);

  const width = rect.width;
  const height = rect.height;
  const centerX = width / 2;
  const centerY = height / 2 + 10;

  reveal.classList.remove("show");
  note.classList.remove("show");

  // توليد نقاط القلب المكونة من كلمة I love you
  const heartPoints = [];
  const scales = [5.5, 7.2, 9.0, 10.8];
  const pointsPerRing = 48;

  scales.forEach((scale) => {
    for (let i = 0; i < pointsPerRing; i++) {
      const angle = (i * Math.PI * 2) / pointsPerRing;
      const hx = 16 * Math.pow(Math.sin(angle), 3);
      const hy = -(
        13 * Math.cos(angle) -
        5 * Math.cos(2 * angle) -
        2 * Math.cos(3 * angle) -
        Math.cos(4 * angle)
      );

      const targetX = centerX + hx * scale;
      const targetY = centerY + hy * scale;

      const spreadAngle = Math.atan2(targetY - centerY, targetX - centerX) + (Math.random() - 0.5) * 0.6;
      const speed = 2.5 + Math.random() * 5.5;

      heartPoints.push({
        x: targetX,
        y: targetY,
        vx: Math.cos(spreadAngle) * speed,
        vy: Math.sin(spreadAngle) * speed,
        alpha: 1,
        rotation: (Math.random() - 0.5) * 0.3,
        vRot: (Math.random() - 0.5) * 0.08
      });
    }
  });

  // شرارات الانفجار
  const sparks = [];
  for (let i = 0; i < 65; i++) {
    const angle = Math.random() * Math.PI * 2;
    const speed = 1.5 + Math.random() * 6;
    sparks.push({
      x: centerX,
      y: centerY,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      size: 2 + Math.random() * 3.5,
      alpha: 1,
      color: Math.random() > 0.4 ? "#fb7185" : "#ffffff"
    });
  }

  let drawnCount = 0;
  let phase = "drawing"; // drawing -> hold -> exploding
  let holdCounter = 0;

  function animate() {
    ctx.clearRect(0, 0, width, height);

    if (phase === "drawing") {
      drawnCount += 6;
      if (drawnCount >= heartPoints.length) {
        drawnCount = heartPoints.length;
        phase = "hold";
      }

      ctx.font = "bold 9px Arial";
      ctx.textAlign = "center";

      for (let i = 0; i < drawnCount; i++) {
        const p = heartPoints[i];
        ctx.fillStyle = "rgba(255, 165, 185, 0.85)";
        ctx.fillText("I love you", p.x, p.y);
      }
    } else if (phase === "hold") {
      holdCounter++;
      const pulseScale = 1 + Math.sin(holdCounter * 0.25) * 0.04;

      ctx.save();
      ctx.translate(centerX, centerY);
      ctx.scale(pulseScale, pulseScale);
      ctx.translate(-centerX, -centerY);

      ctx.font = "bold 9px Arial";
      ctx.textAlign = "center";
      heartPoints.forEach((p) => {
        ctx.fillStyle = "rgba(255, 180, 200, 0.95)";
        ctx.fillText("I love you", p.x, p.y);
      });
      ctx.restore();

      if (holdCounter > 38) {
        phase = "exploding";
        setTimeout(() => {
          reveal.classList.add("show");
          note.classList.add("show");
        }, 280);
      }
    } else if (phase === "exploding") {
      let activeParticles = 0;

      // تطاير كلمات I love you
      ctx.font = "bold 9px Arial";
      ctx.textAlign = "center";
      heartPoints.forEach((p) => {
        if (p.alpha > 0.02) {
          activeParticles++;
          p.x += p.vx;
          p.y += p.vy;
          p.vy += 0.04;
          p.alpha *= 0.955;
          p.rotation += p.vRot;

          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rotation);
          ctx.fillStyle = `rgba(255, 160, 185, ${p.alpha})`;
          ctx.fillText("I love you", 0, 0);
          ctx.restore();
        }
      });

      // تطاير الشرارات المضيئة
      sparks.forEach((s) => {
        if (s.alpha > 0.02) {
          activeParticles++;
          s.x += s.vx;
          s.y += s.vy;
          s.alpha *= 0.95;

          ctx.beginPath();
          ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2);
          ctx.fillStyle = s.color;
          ctx.globalAlpha = s.alpha;
          ctx.fill();
          ctx.globalAlpha = 1;
        }
      });

      if (activeParticles === 0) {
        return;
      }
    }

    animationFrameId = requestAnimationFrame(animate);
  }

  if (animationFrameId) cancelAnimationFrame(animationFrameId);
  animate();
}

// قلوب خفيفة في الخلفية
function spawnBgHeart() {
  const heartsBg = document.getElementById("heartsBg");
  if (!heartsBg) return;

  const heart = document.createElement("span");
  heart.className = "floating-heart";
  heart.textContent = "🤍";
  heart.style.left = `${Math.random() * 100}%`;
  heart.style.fontSize = `${14 + Math.random() * 16}px`;

  const duration = 6 + Math.random() * 5;
  heart.style.animationDuration = `${duration}s`;

  heartsBg.appendChild(heart);
  setTimeout(() => heart.remove(), duration * 1000);
}

setInterval(spawnBgHeart, 950);
