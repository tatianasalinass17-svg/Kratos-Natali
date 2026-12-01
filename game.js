// Main Game Engine & UI Controller for Furia del Olimpo
(() => {
  const canvas = document.getElementById('game-canvas');
  const ctx = canvas.getContext('2d');
  ctx.imageSmoothingEnabled = false;

  // Preview Canvas on Start Screen
  const previewCanvas = document.getElementById('preview-canvas');
  const previewCtx = previewCanvas.getContext('2d');
  previewCtx.imageSmoothingEnabled = false;

  // Victory Canvas
  const victoryCanvas = document.getElementById('victory-canvas');
  const victoryCtx = victoryCanvas.getContext('2d');
  victoryCtx.imageSmoothingEnabled = false;

  const config = {
    tattooColor: '#d32f2f',
    capeColor: '#8b0000'
  };

  // Render Spartan Preview
  function renderPreview() {
    previewCtx.clearRect(0, 0, previewCanvas.width, previewCanvas.height);
    previewCtx.fillStyle = '#181016';
    previewCtx.fillRect(0, 0, 160, 160);
    previewCtx.fillStyle = '#3e2723';
    previewCtx.fillRect(0, 130, 160, 30);
    Sprites.drawSpartan(previewCtx, 80, 96, {
      facing: 1,
      scale: 3.2,
      capeColor: config.capeColor,
      tattooColor: config.tattooColor,
      attackType: 'chains',
      weaponPct: 40
    });
  }

  // Swatch Listeners
  document.querySelectorAll('#tattoo-swatches .swatch').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('#tattoo-swatches .swatch').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      config.tattooColor = btn.dataset.color;
      renderPreview();
    });
  });

  document.querySelectorAll('#cape-swatches .swatch').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('#cape-swatches .swatch').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      config.capeColor = btn.dataset.color;
      renderPreview();
    });
  });

  renderPreview();

  // Game State
  const keys = {};
  const game = {
    state: 'START', // START, PLAYING, ALTAR, SHOP, PAUSED, GAMEOVER, VICTORY
    levelIndex: 0,
    level: null,
    player: null,
    enemies: [],
    boss: null,
    bossSpawned: false,
    chests: [],
    altars: [],
    orbs: [],
    projectiles: [],
    particles: [],
    floatingTexts: [],
    lightningArcs: [],
    cameraX: 0,
    shake: 0,
    time: 0,
    kills: 0,
    throneReady: false,
    activeAltar: null,

    showToast(msg) {
      const el = document.getElementById('toast-banner');
      el.textContent = msg;
      el.classList.remove('hidden');
      clearTimeout(this._toastTimer);
      this._toastTimer = setTimeout(() => el.classList.add('hidden'), 2500);
    },

    startNewGame() {
      this.levelIndex = 0;
      this.kills = 0;
      this.player = new Player(90, 400, config);
      this.loadLevel(0);
      document.getElementById('start-screen').classList.add('hidden');
      document.getElementById('victory-screen').classList.add('hidden');
      document.getElementById('gameover-screen').classList.add('hidden');
      document.getElementById('hud').classList.remove('hidden');
      this.state = 'PLAYING';
    },

    loadLevel(idx) {
      this.levelIndex = idx;
      this.level = LEVELS[idx];
      this.player.x = this.level.spawnX;
      this.player.y = this.level.spawnY;
      this.player.vx = 0;
      this.player.vy = 0;
      this.enemies = this.level.enemies.map(e => new Enemy(e.type, e.x, e.y));
      this.chests = this.level.chests.map(c => ({ ...c, opened: false }));
      this.altars = this.level.altars.map(a => ({ ...a, used: false }));
      this.boss = null;
      this.bossSpawned = false;
      this.throneReady = false;
      this.orbs = [];
      this.projectiles = [];
      this.particles = [];
      this.floatingTexts = [];
      this.lightningArcs = [];
      this.cameraX = 0;

      document.getElementById('level-title').textContent = this.level.name;
      document.getElementById('boss-hud').classList.add('hidden');
      this.showToast(this.level.name);
    },

    onBossDefeated(bossType) {
      document.getElementById('boss-hud').classList.add('hidden');
      if (bossType === 'medusa') {
        this.player.hasMedusaHead = true;
        this.showToast('¡CABEZA DE MEDUSA OBTENIDA! Pulsa [L] para petrificar');
      } else if (bossType === 'hydra') {
        this.showToast('¡HIDRA DERROTADA! Avanza hacia la Forja');
      } else {
        this.throneReady = true;
        this.showToast('¡CAMPEÓN DERROTADO! Reclama el Trono del Olimpo [E]');
        return;
      }

      // Open Shop between Level 1->2 and Level 2->3 after a short beat
      setTimeout(() => {
        if (this.state === 'PLAYING') {
          this.openShop();
        }
      }, 1500);
    },

    openAltar(altar) {
      this.activeAltar = altar;
      this.state = 'ALTAR';
      document.getElementById('altar-screen').classList.remove('hidden');
    },

    openShop() {
      this.state = 'SHOP';
      this.refreshShopUI();
      document.getElementById('shop-screen').classList.remove('hidden');
    },

    refreshShopUI() {
      const p = this.player;
      document.getElementById('shop-orbs-val').textContent = p.orbs;
      document.getElementById('shop-hp-val').textContent = p.maxHp;
      document.getElementById('shop-w1-val').textContent = `${p.weapons.chains.pct}%`;
      document.getElementById('shop-w2-val').textContent = `${p.weapons.sword.pct}%`;
      document.getElementById('shop-w3-val').textContent = p.weapons.destiny.unlocked ? `${p.weapons.destiny.pct}%` : 'BLOQUEADA';

      const hpCost = 40;
      const w1Cost = 35;
      const w2Cost = 35;
      const w3Cost = 50;

      document.getElementById('buy-hp-btn').disabled = p.orbs < hpCost;
      document.getElementById('buy-w1-btn').disabled = p.orbs < w1Cost || p.weapons.chains.pct >= 100;
      document.getElementById('buy-w2-btn').disabled = p.orbs < w2Cost || p.weapons.sword.pct >= 100;
      document.getElementById('buy-w3-btn').disabled = !p.weapons.destiny.unlocked || p.orbs < w3Cost || p.weapons.destiny.pct >= 100;
    },

    triggerGameOver() {
      this.state = 'GAMEOVER';
      document.getElementById('gameover-screen').classList.remove('hidden');
    },

    triggerVictory() {
      this.state = 'VICTORY';
      AudioFX.victory();
      document.getElementById('hud').classList.add('hidden');
      document.getElementById('victory-screen').classList.remove('hidden');

      // Draw Epic Throne Scene on victory-canvas
      victoryCtx.fillStyle = '#182442';
      victoryCtx.fillRect(0, 0, 240, 160);
      victoryCtx.fillStyle = '#cfd8dc';
      victoryCtx.fillRect(0, 130, 240, 30);
      Sprites.drawThrone(victoryCtx, 120, 130);
      Sprites.drawSpartan(victoryCtx, 120, 96, {
        facing: 1,
        scale: 2.2,
        capeColor: this.player.capeColor,
        tattooColor: this.player.tattooColor,
        attackType: this.player.weapon,
        weaponPct: this.player.getWeaponPower(),
        isRage: true
      });

      const elemName = this.player.element ? this.player.element.toUpperCase() : 'NINGUNO';
      document.getElementById('victory-stats').innerHTML = `
        <span>Enemigos Derrotados: <b>${this.kills}</b></span>
        <span>Orbes Totales: <b>${this.player.orbs}</b></span>
        <span>Poder Robado: <b>${elemName}</b></span>
      `;
    }
  };

  // Input Handling
  window.addEventListener('keydown', (e) => {
    if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) {
      e.preventDefault();
    }
    const wasDown = keys[e.code];
    keys[e.code] = true;

    if (e.code === 'Escape' || e.code === 'KeyP') {
      if (game.state === 'PLAYING') {
        game.state = 'PAUSED';
        document.getElementById('pause-screen').classList.remove('hidden');
      } else if (game.state === 'PAUSED') {
        game.state = 'PLAYING';
        document.getElementById('pause-screen').classList.add('hidden');
      }
      return;
    }

    if (game.state !== 'PLAYING' || wasDown) return;
    const p = game.player;

    if (e.code === 'ShiftLeft' || e.code === 'ShiftRight' || e.code === 'KeyU') {
      p.triggerDash();
    } else if (e.code === 'KeyF' || e.code === 'KeyR') {
      p.triggerRage(game);
    } else if (e.code === 'KeyL' || e.code === 'KeyC') {
      p.triggerMedusaHead(game);
    } else if (e.code === 'KeyJ' || e.code === 'KeyZ') {
      if (p.weapon !== 'destiny') p.performAttack(game, 'primary');
    } else if (e.code === 'KeyK' || e.code === 'KeyX') {
      if (p.weapon === 'chains') p.performAttack(game, 'secondary');
      else if (p.weapon === 'destiny') p.performAttack(game, 'execute');
    } else if (e.code === 'Digit1') {
      p.weapon = 'chains';
    } else if (e.code === 'Digit2') {
      p.weapon = 'sword';
    } else if (e.code === 'Digit3' && p.weapons.destiny.unlocked) {
      p.weapon = 'destiny';
    } else if (e.code === 'KeyQ') {
      const order = p.weapons.destiny.unlocked ? ['chains', 'sword', 'destiny'] : ['chains', 'sword'];
      p.weapon = order[(order.indexOf(p.weapon) + 1) % order.length];
    } else if (e.code === 'KeyE') {
      handleInteract();
    }
  });

  window.addEventListener('keyup', (e) => {
    keys[e.code] = false;
  });

  function handleInteract() {
    const p = game.player;
    // Check Chests
    for (const c of game.chests) {
      if (!c.opened && Math.abs(p.x - c.x) < 48 && Math.abs(p.y - c.y) < 55) {
        c.opened = true;
        AudioFX.orb();
        for (let i = 0; i < 6; i++) {
          game.orbs.push(new Orb(c.x, c.y - 18, Math.ceil(c.amount / 6)));
        }
        if (c.type === 'destiny' && !p.weapons.destiny.unlocked) {
          p.weapons.destiny.unlocked = true;
          p.weapon = 'destiny';
          game.showToast('¡CUCHILLA DEL DESTINO OBTENIDA! (Mantén [J] para cargar ejecución)');
        } else {
          game.showToast(`¡Cofre abierto! +${c.amount} Orbes Rojos`);
        }
        return;
      }
    }

    // Check Altars
    for (const a of game.altars) {
      if (!a.used && Math.abs(p.x - a.x) < 55 && Math.abs(p.y - a.y) < 60) {
        game.openAltar(a);
        return;
      }
    }

    // Check Olympus Throne
    if (game.level.throneX && game.throneReady && Math.abs(p.x - game.level.throneX) < 75) {
      game.triggerVictory();
    }
  }

  // UI Buttons
  document.getElementById('start-btn').addEventListener('click', () => game.startNewGame());
  document.getElementById('mute-btn').addEventListener('click', () => {
    const m = AudioFX.toggleMute();
    document.getElementById('mute-btn').textContent = m ? '🔇' : '🔊';
  });

  document.querySelectorAll('.altar-card').forEach(card => {
    card.addEventListener('click', () => {
      const god = card.dataset.god;
      game.player.element = god;
      if (game.activeAltar) game.activeAltar.used = true;
      AudioFX.altar();
      document.getElementById('altar-screen').classList.add('hidden');
      game.state = 'PLAYING';
      const labels = { ares: 'FUEGO DE ARES', zeus: 'RAYO DE ZEUS', poseidon: 'HIELO DE POSEIDÓN' };
      game.showToast(`¡PODER ROBADO: ${labels[god]}!`);
    });
  });

  document.getElementById('buy-hp-btn').addEventListener('click', () => {
    if (game.player.orbs >= 40) {
      game.player.orbs -= 40;
      game.player.maxHp += 25;
      game.player.hp = game.player.maxHp;
      AudioFX.orb();
      game.refreshShopUI();
    }
  });

  function upgradeWeapon(key, cost) {
    const w = game.player.weapons[key];
    if (game.player.orbs >= cost && w.unlocked && w.pct < 100) {
      game.player.orbs -= cost;
      w.pct = Math.min(100, w.pct + 20);
      AudioFX.altar();
      game.refreshShopUI();
    }
  }

  document.getElementById('buy-w1-btn').addEventListener('click', () => upgradeWeapon('chains', 35));
  document.getElementById('buy-w2-btn').addEventListener('click', () => upgradeWeapon('sword', 35));
  document.getElementById('buy-w3-btn').addEventListener('click', () => upgradeWeapon('destiny', 50));

  document.getElementById('next-level-btn').addEventListener('click', () => {
    document.getElementById('shop-screen').classList.add('hidden');
    game.player.hp = game.player.maxHp;
    game.loadLevel(game.levelIndex + 1);
    game.state = 'PLAYING';
  });

  document.getElementById('resume-btn').addEventListener('click', () => {
    document.getElementById('pause-screen').classList.add('hidden');
    game.state = 'PLAYING';
  });

  document.getElementById('restart-pause-btn').addEventListener('click', () => {
    document.getElementById('pause-screen').classList.add('hidden');
    game.startNewGame();
  });

  document.getElementById('retry-level-btn').addEventListener('click', () => {
    document.getElementById('gameover-screen').classList.add('hidden');
    game.player.hp = game.player.maxHp;
    game.player.rage = 0;
    game.player.rageActive = false;
    game.loadLevel(game.levelIndex);
    game.state = 'PLAYING';
  });

  document.getElementById('restart-full-btn').addEventListener('click', () => {
    document.getElementById('gameover-screen').classList.add('hidden');
    document.getElementById('hud').classList.add('hidden');
    document.getElementById('start-screen').classList.remove('hidden');
    game.state = 'START';
  });

  document.getElementById('play-again-btn').addEventListener('click', () => {
    document.getElementById('victory-screen').classList.add('hidden');
    document.getElementById('start-screen').classList.remove('hidden');
    game.state = 'START';
  });

  // Update HUD DOM
  function updateHUD() {
    const p = game.player;
    document.getElementById('hp-text').textContent = `${Math.ceil(p.hp)}/${p.maxHp}`;
    document.getElementById('hp-bar').style.width = `${(p.hp / p.maxHp) * 100}%`;

    const ragePct = Math.round(p.rage);
    document.getElementById('rage-text').textContent = p.rageActive ? '¡ACTIVA!' : `${ragePct}%`;
    const rageBar = document.getElementById('rage-bar');
    rageBar.style.width = `${ragePct}%`;
    if (ragePct >= 100 || p.rageActive) rageBar.classList.add('rage-ready');
    else rageBar.classList.remove('rage-ready');

    document.getElementById('orbs-text').textContent = p.orbs;

    // Weapons
    document.getElementById('wep-1').classList.toggle('active', p.weapon === 'chains');
    document.getElementById('wep-2').classList.toggle('active', p.weapon === 'sword');
    document.getElementById('wep-3').classList.toggle('active', p.weapon === 'destiny');
    document.getElementById('wep-3').classList.toggle('locked', !p.weapons.destiny.unlocked);

    document.getElementById('wep-1-pct').textContent = `${p.weapons.chains.pct}%`;
    document.getElementById('wep-2-pct').textContent = `${p.weapons.sword.pct}%`;
    document.getElementById('wep-3-pct').textContent = p.weapons.destiny.unlocked ? `${p.weapons.destiny.pct}%` : 'BLOQ';

    // Element Badge
    const elemEl = document.getElementById('element-badge');
    elemEl.className = 'badge';
    if (p.element === 'ares') { elemEl.classList.add('badge-ares'); elemEl.textContent = '🔥 Ares (Fuego)'; }
    else if (p.element === 'zeus') { elemEl.classList.add('badge-zeus'); elemEl.textContent = '⚡ Zeus (Rayo)'; }
    else if (p.element === 'poseidon') { elemEl.classList.add('badge-poseidon'); elemEl.textContent = '❄️ Poseidón (Hielo)'; }
    else { elemEl.textContent = 'Sin Elemento'; }

    // Medusa Head Badge
    const medEl = document.getElementById('medusa-badge');
    if (p.hasMedusaHead) {
      medEl.classList.remove('hidden', 'badge-locked');
      medEl.classList.add('badge-medusa');
      medEl.textContent = p.medusaCooldown > 0 ? `Medusa (${Math.ceil(p.medusaCooldown)}s)` : '🐍 Medusa [L] LISTA';
    } else {
      medEl.classList.add('hidden');
    }

    // Charge Bar
    const chargeCont = document.getElementById('charge-bar-container');
    if (p.isCharging) {
      chargeCont.classList.remove('hidden');
      document.getElementById('charge-bar').style.width = `${Math.min(100, (p.chargeTime / 0.75) * 100)}%`;
    } else {
      chargeCont.classList.add('hidden');
    }

    // Boss Bar
    if (game.boss && !game.boss.dead) {
      document.getElementById('boss-hud').classList.remove('hidden');
      document.getElementById('boss-name').textContent = game.level.bossName;
      document.getElementById('boss-bar').style.width = `${(game.boss.hp / game.boss.maxHp) * 100}%`;
    }

    // Interaction Prompt
    let promptText = '';
    for (const c of game.chests) {
      if (!c.opened && Math.abs(p.x - c.x) < 48 && Math.abs(p.y - c.y) < 55) {
        promptText = c.type === 'destiny' ? 'Pulsa [E] para abrir Cofre Divino' : 'Pulsa [E] para abrir Cofre';
      }
    }
    for (const a of game.altars) {
      if (!a.used && Math.abs(p.x - a.x) < 55 && Math.abs(p.y - a.y) < 60) {
        promptText = 'Pulsa [E] para usar Altar de Poder Robado';
      }
    }
    if (game.level.throneX && game.throneReady && Math.abs(p.x - game.level.throneX) < 75) {
      promptText = 'Pulsa [E] para Reclamar el Trono del Olimpo';
    }
    const promptEl = document.getElementById('prompt-banner');
    if (promptText) {
      promptEl.textContent = promptText;
      promptEl.classList.remove('hidden');
    } else {
      promptEl.classList.add('hidden');
    }
  }

  // Screen-space Sky & Parallax Renderer
  function drawSkyAndParallax(ctx, level, camX) {
    const grad = ctx.createLinearGradient(0, 0, 0, canvas.height);
    grad.addColorStop(0, level.bgTop);
    grad.addColorStop(1, level.bgBottom);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Distant Greek Columns / Mountains (Parallax 0.3x in screen space)
    ctx.fillStyle = level.theme === 'olympus' ? 'rgba(255,255,255,0.12)' : 'rgba(0,0,0,0.28)';
    for (let i = 0; i < 8; i++) {
      const px = ((i * 220) - camX * 0.3) % 1760;
      const drawX = Math.round(px < -100 ? px + 1760 : px);
      ctx.fillRect(drawX, 150, 34, 310);
      ctx.fillRect(drawX - 6, 140, 46, 14);
    }
  }

  // World-space Platforms & Traps Renderer
  function drawLevelGeometry(ctx, level) {
    // Platforms
    for (const p of level.platforms) {
      ctx.fillStyle = level.platformColor;
      ctx.fillRect(Math.round(p.x), Math.round(p.y), p.w, p.h);
      ctx.fillStyle = level.platformTop;
      ctx.fillRect(Math.round(p.x), Math.round(p.y), p.w, 6);
    }

    // Traps (Spikes)
    for (const t of level.traps) {
      ctx.fillStyle = '#cfd8dc';
      for (let sx = t.x; sx < t.x + t.w; sx += 12) {
        ctx.beginPath();
        ctx.moveTo(sx, t.y + t.h);
        ctx.lineTo(sx + 6, t.y);
        ctx.lineTo(sx + 12, t.y + t.h);
        ctx.fill();
      }
    }
  }

  // Main Loop
  let lastTime = performance.now();
  function loop(now) {
    const dt = Math.min(0.04, (now - lastTime) / 1000);
    lastTime = now;
    game.time += dt;

    if (game.state === 'PLAYING') {
      const p = game.player;
      p.update(dt, keys, game.level, game);

      // Boss Trigger
      if (!game.bossSpawned && p.x >= game.level.bossTriggerX) {
        game.bossSpawned = true;
        game.boss = new Boss(game.level.bossType, game.level.bossTriggerX + 380, game.level.groundY);
        AudioFX.bossRoar();
        game.showToast(`¡JEFE: ${game.level.bossName}!`);
      }

      // Update Enemies
      for (const e of game.enemies) {
        e.update(dt, p, game.level, game);
      }

      // Update Boss
      if (game.boss && !game.boss.dead) {
        game.boss.update(dt, p, game.level, game);
      }

      // Update Projectiles
      for (let i = game.projectiles.length - 1; i >= 0; i--) {
        const pr = game.projectiles[i];
        pr.update(dt);
        if (Math.hypot(pr.x - p.x, pr.y - (p.y - 26)) < pr.radius + 16) {
          if (pr.kind === 'medusa_ray' && !p.isBlocking && !p.rageActive && p.dashTimer <= 0) {
            p.slowTimer = 2.6;
            game.floatingTexts.push(new FloatingText(p.x, p.y - 68, '¡RALENTIZADO!', '#76ff03'));
          }
          p.takeDamage(pr.damage, game);
          game.projectiles.splice(i, 1);
          continue;
        }
        if (pr.life <= 0) game.projectiles.splice(i, 1);
      }

      // Update Orbs
      for (let i = game.orbs.length - 1; i >= 0; i--) {
        const collected = game.orbs[i].update(dt, p, game.level.groundY);
        if (collected) {
          p.orbs += game.orbs[i].value;
          AudioFX.orb();
          game.orbs.splice(i, 1);
        } else if (game.orbs[i].life <= 0) {
          game.orbs.splice(i, 1);
        }
      }

      // Particles & Floating Texts
      for (let i = game.particles.length - 1; i >= 0; i--) {
        game.particles[i].update(dt);
        if (game.particles[i].life <= 0) game.particles.splice(i, 1);
      }
      for (let i = game.floatingTexts.length - 1; i >= 0; i--) {
        game.floatingTexts[i].update(dt);
        if (game.floatingTexts[i].life <= 0) game.floatingTexts.splice(i, 1);
      }
      for (let i = game.lightningArcs.length - 1; i >= 0; i--) {
        game.lightningArcs[i].life -= dt;
        if (game.lightningArcs[i].life <= 0) game.lightningArcs.splice(i, 1);
      }

      // Camera Follow
      const targetCam = Math.max(0, Math.min(game.level.width - 960, p.x - 380));
      game.cameraX += (targetCam - game.cameraX) * 0.12;
      if (game.shake > 0) game.shake = Math.max(0, game.shake - 30 * dt);

      updateHUD();
    }

    // Render
    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    if (game.level && game.state !== 'START') {
      const camX = Math.round(game.cameraX);
      const sx = game.shake > 0 ? Math.round((Math.random() - 0.5) * game.shake) : 0;
      const sy = game.shake > 0 ? Math.round((Math.random() - 0.5) * game.shake) : 0;

      // Screen-space background (always covers 100% of canvas)
      drawSkyAndParallax(ctx, game.level, camX);

      ctx.save();
      ctx.translate(-camX + sx, sy);

      drawLevelGeometry(ctx, game.level);

      // Throne in Level 3
      if (game.level.throneX) {
        Sprites.drawThrone(ctx, game.level.throneX, game.level.throneY);
      }

      // Chests & Altars
      for (const c of game.chests) Sprites.drawChest(ctx, c);
      for (const a of game.altars) Sprites.drawAltar(ctx, a, game.time);

      // Entities
      for (const e of game.enemies) e.draw(ctx);
      if (game.boss) game.boss.draw(ctx);
      game.player.draw(ctx);

      // Orbs, Projectiles, Particles, Lightning, Floating Texts
      for (const o of game.orbs) o.draw(ctx);
      for (const pr of game.projectiles) pr.draw(ctx);
      for (const pt of game.particles) pt.draw(ctx);

      ctx.strokeStyle = '#80d8ff';
      ctx.lineWidth = 3;
      for (const arc of game.lightningArcs) {
        ctx.beginPath();
        ctx.moveTo(arc.x1, arc.y1);
        ctx.lineTo((arc.x1 + arc.x2) / 2, (arc.y1 + arc.y2) / 2 - 14);
        ctx.lineTo(arc.x2, arc.y2);
        ctx.stroke();
      }

      for (const ft of game.floatingTexts) ft.draw(ctx);
      ctx.restore();
    }

    requestAnimationFrame(loop);
  }

  requestAnimationFrame(loop);
})();
