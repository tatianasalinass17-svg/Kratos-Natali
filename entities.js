// Entities: Player, Enemies, Bosses, Projectiles, Orbs, Particles
class Particle {
  constructor(x, y, vx, vy, color, size = 4, life = 0.4) {
    this.x = x;
    this.y = y;
    this.vx = vx;
    this.vy = vy;
    this.color = color;
    this.size = size;
    this.life = life;
    this.maxLife = life;
  }
  update(dt) {
    this.x += this.vx * dt;
    this.y += this.vy * dt;
    this.vy += 220 * dt;
    this.life -= dt;
  }
  draw(ctx) {
    ctx.globalAlpha = Math.max(0, this.life / this.maxLife);
    ctx.fillStyle = this.color;
    ctx.fillRect(Math.round(this.x), Math.round(this.y), this.size, this.size);
    ctx.globalAlpha = 1;
  }
}

class FloatingText {
  constructor(x, y, text, color = '#fff') {
    this.x = x;
    this.y = y;
    this.text = text;
    this.color = color;
    this.life = 0.75;
    this.vy = -45;
  }
  update(dt) {
    this.y += this.vy * dt;
    this.life -= dt;
  }
  draw(ctx) {
    ctx.globalAlpha = Math.max(0, this.life / 0.75);
    ctx.font = 'bold 13px Courier New';
    ctx.fillStyle = '#000';
    ctx.fillText(this.text, Math.round(this.x) + 1, Math.round(this.y) + 1);
    ctx.fillStyle = this.color;
    ctx.fillText(this.text, Math.round(this.x), Math.round(this.y));
    ctx.globalAlpha = 1;
  }
}

class Orb {
  constructor(x, y, value = 5) {
    this.x = x;
    this.y = y;
    this.vx = (Math.random() - 0.5) * 180;
    this.vy = -180 - Math.random() * 120;
    this.value = value;
    this.life = 14;
  }
  update(dt, player, groundY) {
    this.life -= dt;
    this.vy += 650 * dt;
    this.x += this.vx * dt;
    this.y += this.vy * dt;
    if (this.y > groundY - 8) {
      this.y = groundY - 8;
      this.vy *= -0.4;
      this.vx *= 0.8;
    }
    // Magnetize toward player
    const dx = player.x - this.x;
    const dy = (player.y - 20) - this.y;
    const dist = Math.hypot(dx, dy);
    if (dist < 130) {
      this.x += (dx / Math.max(1, dist)) * 340 * dt;
      this.y += (dy / Math.max(1, dist)) * 340 * dt;
    }
    return dist < 24;
  }
  draw(ctx) {
    ctx.fillStyle = '#b71c1c';
    ctx.fillRect(Math.round(this.x - 5), Math.round(this.y - 5), 10, 10);
    ctx.fillStyle = '#ff8a80';
    ctx.fillRect(Math.round(this.x - 3), Math.round(this.y - 3), 4, 4);
  }
}

class Projectile {
  constructor(x, y, vx, vy, radius, damage, color, kind = 'fire', owner = 'enemy') {
    this.x = x;
    this.y = y;
    this.vx = vx;
    this.vy = vy;
    this.radius = radius;
    this.damage = damage;
    this.color = color;
    this.kind = kind; // 'fire', 'medusa_ray', 'spear'
    this.owner = owner;
    this.life = 4;
  }
  update(dt) {
    this.x += this.vx * dt;
    this.y += this.vy * dt;
    this.life -= dt;
  }
  draw(ctx) {
    ctx.save();
    ctx.fillStyle = this.color;
    if (this.kind === 'medusa_ray') {
      ctx.fillRect(Math.round(this.x - 14), Math.round(this.y - 4), 28, 8);
      ctx.fillStyle = '#ccff90';
      ctx.fillRect(Math.round(this.x - 10), Math.round(this.y - 2), 20, 4);
    } else {
      ctx.fillRect(Math.round(this.x - this.radius), Math.round(this.y - this.radius), this.radius * 2, this.radius * 2);
      ctx.fillStyle = '#fff59d';
      ctx.fillRect(Math.round(this.x - this.radius * 0.4), Math.round(this.y - this.radius * 0.4), this.radius * 0.8, this.radius * 0.8);
    }
    ctx.restore();
  }
}

class Player {
  constructor(x, y, config) {
    this.x = x;
    this.y = y;
    this.vx = 0;
    this.vy = 0;
    this.w = 28;
    this.h = 52;
    this.facing = 1;
    this.grounded = false;
    this.coyoteTimer = 0;

    // Customization
    this.capeColor = config.capeColor || '#8b0000';
    this.tattooColor = config.tattooColor || '#d32f2f';

    // Stats & Progression
    this.maxHp = 100;
    this.hp = 100;
    this.orbs = 0;
    this.rage = 0;
    this.rageActive = false;
    this.rageTimer = 0;

    // Weapons: 0..100%
    this.weapon = 'chains'; // 'chains' | 'sword' | 'destiny'
    this.weapons = {
      chains: { unlocked: true, pct: 0 },
      sword: { unlocked: true, pct: 0 },
      destiny: { unlocked: false, pct: 0 }
    };

    // Unique Mechanic: Stolen Power & Medusa Head
    this.element = null; // 'ares' | 'zeus' | 'poseidon'
    this.hasMedusaHead = false;
    this.medusaCooldown = 0;

    // Combat States
    this.dashTimer = 0;
    this.dashCooldown = 0;
    this.attackTimer = 0;
    this.attackCooldown = 0;
    this.comboStep = 0;
    this.comboResetTimer = 0;
    this.isBlocking = false;
    this.chargeTime = 0;
    this.isCharging = false;
    this.invulnTimer = 0;
    this.hurtTimer = 0;
    this.slowTimer = 0;
    this.walkPhase = 0;
    this.afterimages = [];
    this.hitTargetsThisSwing = new Set();
    this.currentSwing = null;
  }

  getWeaponPower(key = this.weapon) {
    return this.weapons[key].pct;
  }

  update(dt, keys, level, game) {
    // Cooldowns
    if (this.dashCooldown > 0) this.dashCooldown -= dt;
    if (this.attackCooldown > 0) this.attackCooldown -= dt;
    if (this.invulnTimer > 0) this.invulnTimer -= dt;
    if (this.hurtTimer > 0) this.hurtTimer -= dt;
    if (this.slowTimer > 0) this.slowTimer -= dt;
    if (this.medusaCooldown > 0) this.medusaCooldown -= dt;
    if (this.comboResetTimer > 0) {
      this.comboResetTimer -= dt;
      if (this.comboResetTimer <= 0) this.comboStep = 0;
    }

    if (this.rageActive) {
      this.rageTimer -= dt;
      this.rage = Math.max(0, (this.rageTimer / 7) * 100);
      if (Math.random() < 0.5) {
        game.particles.push(new Particle(
          this.x + (Math.random() - 0.5) * 26,
          this.y - Math.random() * 48,
          (Math.random() - 0.5) * 40,
          -60 - Math.random() * 60,
          Math.random() < 0.5 ? '#ff5722' : '#ffeb3b',
          5,
          0.35
        ));
      }
      if (this.rageTimer <= 0) {
        this.rageActive = false;
        this.rage = 0;
      }
    }

    // Blocking with Espada Espartana
    this.isBlocking = (this.weapon === 'sword' && (keys['KeyK'] || keys['KeyX']) && this.dashTimer <= 0 && this.attackTimer <= 0);

    // Movement speed
    let speed = 265;
    if (this.rageActive) speed *= 1.28;
    if (this.slowTimer > 0 && !this.rageActive) speed *= 0.48;
    if (this.isBlocking) speed *= 0.45;

    // Horizontal Input
    if (this.dashTimer > 0) {
      this.dashTimer -= dt;
      this.vx = this.facing * 590;
      this.vy = 0;
      if (Math.random() < 0.7) {
        this.afterimages.push({ x: this.x, y: this.y, facing: this.facing, life: 0.16 });
      }
    } else {
      let move = 0;
      if (keys['KeyA'] || keys['ArrowLeft']) move -= 1;
      if (keys['KeyD'] || keys['ArrowRight']) move += 1;

      if (move !== 0) {
        this.facing = move;
        this.vx = move * speed;
        if (this.grounded) this.walkPhase += dt * 13;
      } else {
        this.vx *= 0.72;
        if (Math.abs(this.vx) < 8) this.vx = 0;
      }

      // Gravity
      this.vy += 1450 * dt;
      if (this.vy > 820) this.vy = 820;
    }

    // Coyote time & Jump
    if (this.grounded) this.coyoteTimer = 0.1;
    else this.coyoteTimer -= dt;

    if ((keys['KeyW'] || keys['ArrowUp'] || keys['Space']) && this.coyoteTimer > 0 && this.dashTimer <= 0) {
      this.vy = -565;
      this.grounded = false;
      this.coyoteTimer = 0;
      AudioFX.jump();
    }

    // Apply Movement & Platform Collisions
    this.x += this.vx * dt;
    this.x = Math.max(20, Math.min(level.width - 20, this.x));

    const prevY = this.y;
    this.y += this.vy * dt;
    this.grounded = false;

    for (const p of level.platforms) {
      if (this.x + 12 > p.x && this.x - 12 < p.x + p.w) {
        if (this.vy >= 0 && prevY <= p.y + 6 && this.y >= p.y) {
          this.y = p.y;
          this.vy = 0;
          this.grounded = true;
        }
      }
    }

    // Traps collision
    if (this.invulnTimer <= 0 && !this.rageActive && this.dashTimer <= 0) {
      for (const t of level.traps) {
        if (this.x + 10 > t.x && this.x - 10 < t.x + t.w && this.y > t.y && this.y - this.h < t.y + t.h) {
          this.takeDamage(14, game, '¡Cuidado con las trampas!');
          this.vy = -340;
          break;
        }
      }
    }

    // Update attack timer
    if (this.attackTimer > 0) {
      this.attackTimer -= dt;
      if (this.currentSwing) {
        this.resolveSwingHits(game);
      }
      if (this.attackTimer <= 0) {
        this.currentSwing = null;
      }
    }

    // Charge Cuchilla del Destino
    if (this.weapon === 'destiny' && (keys['KeyJ'] || keys['KeyZ']) && this.attackCooldown <= 0) {
      this.isCharging = true;
      this.chargeTime = Math.min(1.1, this.chargeTime + dt);
    } else if (this.isCharging) {
      // Release charged attack!
      this.isCharging = false;
      this.performAttack(game, this.chargeTime >= 0.75 ? 'execute' : 'primary');
      this.chargeTime = 0;
    }

    // Afterimages
    for (let i = this.afterimages.length - 1; i >= 0; i--) {
      this.afterimages[i].life -= dt;
      if (this.afterimages[i].life <= 0) this.afterimages.splice(i, 1);
    }
  }

  triggerDash() {
    if (this.dashCooldown <= 0 && this.dashTimer <= 0) {
      this.dashTimer = 0.16;
      this.dashCooldown = 0.45;
      this.invulnTimer = Math.max(this.invulnTimer, 0.22);
      AudioFX.dash();
    }
  }

  triggerRage(game) {
    if (this.rage >= 100 && !this.rageActive) {
      this.rageActive = true;
      this.rageTimer = 7.0;
      this.invulnTimer = 0.5;
      game.shake = 10;
      game.showToast('¡FURIA ESPARTANA DESATADA!');
      AudioFX.rage();
    }
  }

  performAttack(game, mode = 'primary') {
    if (this.attackCooldown > 0 || this.dashTimer > 0) return;

    const pct = this.getWeaponPower();
    const scaleDmg = 1 + (pct / 100) * 1.35; // up to 2.35x damage at 100%
    const scaleReach = 1 + (pct / 100) * 0.45; // up to +45% reach at 100%
    const rageMult = this.rageActive ? 1.75 : 1.0;

    this.comboStep = (this.comboStep + 1) % 3;
    this.comboResetTimer = 0.75;
    this.hitTargetsThisSwing.clear();

    if (this.weapon === 'chains') {
      if (mode === 'secondary') {
        // Circular Spin + Pull
        this.attackTimer = 0.24;
        this.attackCooldown = 0.36;
        this.currentSwing = {
          type: 'chains_spin',
          reach: 115 * scaleReach,
          backReach: 95 * scaleReach,
          damage: Math.round(24 * scaleDmg * rageMult),
          pull: true,
          execute: false
        };
      } else {
        this.attackTimer = 0.18;
        this.attackCooldown = 0.24;
        this.currentSwing = {
          type: 'chains',
          reach: (92 + this.comboStep * 12) * scaleReach,
          backReach: 18,
          damage: Math.round((18 + this.comboStep * 5) * scaleDmg * rageMult),
          pull: false,
          execute: false
        };
      }
      AudioFX.slash('chains');
    } else if (this.weapon === 'sword') {
      this.attackTimer = 0.14;
      this.attackCooldown = 0.19;
      this.currentSwing = {
        type: 'sword',
        reach: (66 + this.comboStep * 8) * scaleReach,
        backReach: 14,
        damage: Math.round((22 + this.comboStep * 6) * scaleDmg * rageMult),
        pull: false,
        execute: false
      };
      AudioFX.slash('sword');
    } else if (this.weapon === 'destiny') {
      const isExec = mode === 'execute';
      this.attackTimer = 0.26;
      this.attackCooldown = 0.4;
      this.currentSwing = {
        type: isExec ? 'destiny_exec' : 'destiny',
        reach: (isExec ? 145 : 88) * scaleReach,
        backReach: 24,
        damage: Math.round((isExec ? 75 : 34) * scaleDmg * rageMult),
        pull: false,
        execute: isExec
      };
      if (isExec) {
        game.shake = 11;
        AudioFX.execute();
      } else {
        AudioFX.slash('destiny');
      }
    }

    // Fire particles scaling with weapon %
    const fireCount = 2 + Math.floor(pct / 20) * 2;
    for (let i = 0; i < fireCount; i++) {
      game.particles.push(new Particle(
        this.x + this.facing * (25 + Math.random() * 40),
        this.y - 26 + (Math.random() - 0.5) * 20,
        this.facing * (60 + Math.random() * 90),
        (Math.random() - 0.5) * 60,
        pct >= 60 ? '#ffeb3b' : '#ff6d00',
        4,
        0.28
      ));
    }
  }

  triggerMedusaHead(game) {
    if (!this.hasMedusaHead || this.medusaCooldown > 0) return;
    this.medusaCooldown = 6.0;
    AudioFX.medusa();
    game.shake = 6;
    game.showToast('¡MIRADA DE MEDUSA!');

    // Petrify enemies in front cone
    const range = 260;
    for (const e of game.enemies) {
      if (e.dead) continue;
      const dx = e.x - this.x;
      if (Math.sign(dx) === this.facing && Math.abs(dx) < range && Math.abs(e.y - this.y) < 120) {
        e.frozenTimer = 3.5;
        e.petrified = true;
        game.floatingTexts.push(new FloatingText(e.x, e.y - 45, '¡PETRIFICADO!', '#76ff03'));
      }
    }
    // Visual green wave
    for (let i = 0; i < 20; i++) {
      game.particles.push(new Particle(
        this.x + this.facing * 20,
        this.y - 32,
        this.facing * (180 + Math.random() * 220),
        (Math.random() - 0.5) * 140,
        '#76ff03',
        6,
        0.45
      ));
    }
  }

  resolveSwingHits(game) {
    const sw = this.currentSwing;
    const minX = this.facing === 1 ? this.x - sw.backReach : this.x - sw.reach;
    const maxX = this.facing === 1 ? this.x + sw.reach : this.x + sw.backReach;
    const minY = this.y - 68;
    const maxY = this.y + 10;

    const allTargets = [...game.enemies];
    if (game.boss && !game.boss.dead) allTargets.push(game.boss);

    for (const t of allTargets) {
      if (t.dead || this.hitTargetsThisSwing.has(t)) continue;
      if (t.x + t.w / 2 >= minX && t.x - t.w / 2 <= maxX && t.y >= minY && t.y - t.h <= maxY) {
        this.hitTargetsThisSwing.add(t);

        let dmg = sw.damage;
        if (t.petrified) dmg = Math.round(dmg * 1.4);

        // Execute common enemies in 1 hit with charged Cuchilla del Destino!
        if (sw.execute && !t.isBoss) {
          dmg = t.hp + 999;
          game.floatingTexts.push(new FloatingText(t.x, t.y - 55, '¡EJECUCIÓN!', '#ffd54f'));
        }

        t.takeDamage(dmg, this.facing, game);
        if (!this.rageActive) {
          this.rage = Math.min(100, this.rage + 7);
        }

        // Pull effect for Cadenas del Caos secondary
        if (sw.pull && !t.isBoss) {
          t.vx = -this.facing * 260;
        }

        // Elemental Imbue from Altar of Stolen Power
        if (this.element === 'ares') {
          // Explosive Fire AoE
          for (const other of allTargets) {
            if (!other.dead && other !== t && Math.hypot(other.x - t.x, other.y - t.y) < 95) {
              other.takeDamage(Math.round(dmg * 0.45), this.facing, game);
            }
          }
          for (let i = 0; i < 10; i++) {
            game.particles.push(new Particle(t.x, t.y - 25, (Math.random() - 0.5) * 180, -Math.random() * 160, '#ff5722', 6, 0.35));
          }
        } else if (this.element === 'zeus') {
          // Chain Lightning
          let chained = 0;
          for (const other of allTargets) {
            if (!other.dead && other !== t && Math.hypot(other.x - t.x, other.y - t.y) < 170 && chained < 2) {
              other.takeDamage(Math.round(dmg * 0.55), this.facing, game);
              game.lightningArcs.push({ x1: t.x, y1: t.y - 28, x2: other.x, y2: other.y - 28, life: 0.16 });
              chained++;
            }
          }
        } else if (this.element === 'poseidon') {
          // Freezing Ice
          t.frozenTimer = Math.max(t.frozenTimer, t.isBoss ? 0.6 : 1.8);
          for (let i = 0; i < 8; i++) {
            game.particles.push(new Particle(t.x, t.y - 25, (Math.random() - 0.5) * 120, -Math.random() * 100, '#00e5ff', 5, 0.35));
          }
        }
      }
    }
  }

  takeDamage(amount, game, customMsg = null) {
    if (this.invulnTimer > 0 || this.rageActive) return;

    if (this.isBlocking) {
      const reduced = Math.max(1, Math.floor(amount * 0.1));
      this.hp -= reduced;
      this.invulnTimer = 0.25;
      AudioFX.block();
      game.floatingTexts.push(new FloatingText(this.x, this.y - 58, 'BLOQUEO', '#ffd54f'));
      return;
    }

    this.hp = Math.max(0, this.hp - amount);
    this.invulnTimer = 0.7;
    this.hurtTimer = 0.25;
    this.rage = Math.min(100, this.rage + 10);
    game.shake = 8;
    AudioFX.hurt();
    game.floatingTexts.push(new FloatingText(this.x, this.y - 56, customMsg || `-${amount}`, '#ff5252'));

    if (this.hp <= 0) {
      game.triggerGameOver();
    }
  }

  draw(ctx) {
    const drawX = Math.round(this.x);
    const drawY = Math.round(this.y);

    // Draw dash afterimages
    for (const a of this.afterimages) {
      ctx.globalAlpha = a.life * 2.5;
      Sprites.drawSpartan(ctx, Math.round(a.x), Math.round(a.y) - 24, {
        facing: a.facing,
        capeColor: this.capeColor,
        tattooColor: this.tattooColor,
        isDashing: true
      });
      ctx.globalAlpha = 1;
    }

    // Draw Spartan
    Sprites.drawSpartan(ctx, drawX, drawY - 24, {
      facing: this.facing,
      capeColor: this.capeColor,
      tattooColor: this.tattooColor,
      walkPhase: this.walkPhase,
      isDashing: this.dashTimer > 0,
      isAttacking: this.attackTimer > 0,
      attackType: this.weapon,
      weaponPct: this.getWeaponPower(),
      isBlocking: this.isBlocking,
      isRage: this.rageActive,
      element: this.element,
      hurtFlash: this.hurtTimer > 0,
      slowed: this.slowTimer > 0
    });

    // Draw active swing arc VFX
    if (this.attackTimer > 0 && this.currentSwing) {
      const sw = this.currentSwing;
      ctx.save();
      const pct = this.getWeaponPower();
      let color = '#ff8a65';
      if (this.element === 'zeus') color = '#40c4ff';
      else if (this.element === 'poseidon') color = '#00e5ff';
      else if (sw.execute) color = '#ffd54f';
      else if (pct >= 60) color = '#ffeb3b';

      ctx.strokeStyle = color;
      ctx.lineWidth = sw.execute ? 8 : (3 + Math.floor(pct / 33));
      ctx.globalAlpha = 0.8;

      if (sw.type === 'chains_spin') {
        ctx.beginPath();
        ctx.arc(this.x, this.y - 28, sw.reach * 0.85, 0, Math.PI * 2);
        ctx.stroke();
      } else {
        const startA = this.facing === 1 ? -0.9 : Math.PI - 0.9;
        const endA = this.facing === 1 ? 0.7 : Math.PI + 0.7;
        ctx.beginPath();
        ctx.arc(this.x + this.facing * 14, this.y - 28, sw.reach * 0.8, startA, endA);
        ctx.stroke();
      }
      ctx.restore();
    }
  }
}

class Enemy {
  constructor(type, x, y) {
    this.type = type;
    this.x = x;
    this.y = y;
    this.vx = 0;
    this.vy = 0;
    this.facing = -1;
    this.isBoss = false;
    this.dead = false;
    this.hurtTimer = 0;
    this.frozenTimer = 0;
    this.petrified = false;
    this.animTime = Math.random() * 5;
    this.attackCooldown = 0.8;

    if (type === 'skeleton') {
      this.w = 28; this.h = 44; this.maxHp = 50; this.speed = 95; this.damage = 12; this.orbs = 12;
    } else if (type === 'harpy') {
      this.w = 32; this.h = 34; this.maxHp = 40; this.speed = 125; this.damage = 10; this.orbs = 14;
      this.baseY = y;
    } else if (type === 'guardian') {
      this.w = 36; this.h = 54; this.maxHp = 110; this.speed = 72; this.damage = 18; this.orbs = 22;
    } else { // elite
      this.w = 38; this.h = 58; this.maxHp = 145; this.speed = 105; this.damage = 22; this.orbs = 30;
    }
    this.hp = this.maxHp;
  }

  update(dt, player, level, game) {
    if (this.dead) return;
    this.animTime += dt;
    if (this.hurtTimer > 0) this.hurtTimer -= dt;
    if (this.attackCooldown > 0) this.attackCooldown -= dt;

    if (this.frozenTimer > 0) {
      this.frozenTimer -= dt;
      if (this.frozenTimer <= 0) this.petrified = false;
      return;
    }

    const dx = player.x - this.x;
    const dist = Math.abs(dx);
    this.facing = dx >= 0 ? 1 : -1;

    if (this.type === 'harpy') {
      if (dist < 420) {
        this.x += Math.sign(dx) * this.speed * dt;
        const targetY = player.y - 28 + Math.sin(this.animTime * 4) * 28;
        this.y += (targetY - this.y) * 2.2 * dt;
      }
    } else {
      if (dist < 440 && dist > 32) {
        this.vx = Math.sign(dx) * this.speed;
      } else {
        this.vx *= 0.8;
      }
      this.x += this.vx * dt;
      this.vy += 1200 * dt;
      this.y += this.vy * dt;
      if (this.y > level.groundY) {
        this.y = level.groundY;
        this.vy = 0;
      }
    }

    // Melee Attack on Player (no stomping mechanic; enemy attacks horizontally/close)
    if (dist < 40 && Math.abs(player.y - this.y) < 42 && this.attackCooldown <= 0) {
      this.attackCooldown = 1.15;
      player.takeDamage(this.damage, game);
    }
  }

  takeDamage(amount, dir, game) {
    this.hp -= amount;
    this.hurtTimer = 0.16;
    this.vx = dir * 130;
    AudioFX.hit();
    game.floatingTexts.push(new FloatingText(this.x, this.y - this.h - 8, `${amount}`, '#fff'));

    for (let i = 0; i < 5; i++) {
      game.particles.push(new Particle(this.x, this.y - 24, (Math.random() - 0.5) * 140, -Math.random() * 110, '#e53935', 4, 0.3));
    }

    if (this.hp <= 0) {
      this.dead = true;
      game.kills++;
      const count = 3;
      const val = Math.ceil(this.orbs / count);
      for (let i = 0; i < count; i++) {
        game.orbs.push(new Orb(this.x, this.y - 20, val));
      }
    }
  }

  draw(ctx) {
    if (this.dead) return;
    const drawY = this.type === 'harpy' ? this.y - 14 : this.y - 22;
    if (this.type === 'skeleton') Sprites.drawSkeleton(ctx, { ...this, y: drawY });
    else if (this.type === 'harpy') Sprites.drawHarpy(ctx, { ...this, y: drawY });
    else if (this.type === 'guardian') Sprites.drawDarkGuardian(ctx, { ...this, y: drawY });
    else Sprites.drawEliteSentinel(ctx, { ...this, y: drawY });

    // Small HP bar above damaged enemy
    if (this.hp < this.maxHp) {
      const bw = 34;
      ctx.fillStyle = '#000';
      ctx.fillRect(Math.round(this.x - bw / 2), Math.round(this.y - this.h - 10), bw, 4);
      ctx.fillStyle = '#ef5350';
      ctx.fillRect(Math.round(this.x - bw / 2), Math.round(this.y - this.h - 10), Math.round(bw * (this.hp / this.maxHp)), 4);
    }
  }
}

class Boss {
  constructor(type, x, y) {
    this.type = type;
    this.x = x;
    this.y = y;
    this.w = type === 'hydra' ? 110 : 52;
    this.h = type === 'hydra' ? 120 : 80;
    this.facing = -1;
    this.isBoss = true;
    this.dead = false;
    this.hurtTimer = 0;
    this.frozenTimer = 0;
    this.animTime = 0;
    this.attackTimer = 0;
    this.attackHead = 0;
    this.cooldown = 1.6;
    this.vx = 0;
    this.vy = 0;

    if (type === 'hydra') {
      this.maxHp = 480;
      this.orbs = 90;
    } else if (type === 'medusa') {
      this.maxHp = 620;
      this.orbs = 120;
    } else {
      this.maxHp = 820;
      this.orbs = 160;
    }
    this.hp = this.maxHp;
  }

  update(dt, player, level, game) {
    if (this.dead) return;
    this.animTime += dt;
    if (this.hurtTimer > 0) this.hurtTimer -= dt;
    if (this.attackTimer > 0) this.attackTimer -= dt;
    if (this.frozenTimer > 0) {
      this.frozenTimer -= dt;
      return;
    }

    this.facing = player.x < this.x ? -1 : 1;
    this.cooldown -= dt;

    if (this.type === 'hydra') {
      // 3-Headed Hydra fires triple/alternating fireballs
      if (this.cooldown <= 0) {
        this.cooldown = 1.45;
        this.attackTimer = 0.4;
        this.attackHead = (this.attackHead + 1) % 3;
        const headX = this.x - 20 + (this.attackHead - 1) * 34;
        const headY = this.y - 90;
        const angle = Math.atan2((player.y - 26) - headY, player.x - headX);
        const speed = 290;
        game.projectiles.push(new Projectile(headX, headY, Math.cos(angle) * speed, Math.sin(angle) * speed, 8, 16, '#ff5722', 'fire'));
        AudioFX.bossRoar();
      }
      if (Math.abs(player.x - this.x) < 62 && Math.abs(player.y - this.y) < 60) {
        player.takeDamage(18, game);
      }
    } else if (this.type === 'medusa') {
      // Medusa glides and fires slowing/petrifying eye-beams
      const dist = Math.abs(player.x - this.x);
      if (dist > 140) {
        this.x += this.facing * 95 * dt;
      }
      if (this.cooldown <= 0) {
        this.cooldown = 1.65;
        const beamVx = this.facing * 360;
        game.projectiles.push(new Projectile(this.x + this.facing * 20, this.y - 52, beamVx, 0, 10, 14, '#76ff03', 'medusa_ray'));
        AudioFX.medusa();
      }
      if (dist < 42 && Math.abs(player.y - this.y) < 60) {
        player.takeDamage(18, game);
      }
    } else {
      // Olympian Champion: agile lunges & spear throws
      const dist = Math.abs(player.x - this.x);
      if (dist > 48) {
        this.x += this.facing * 135 * dt;
      }
      if (this.cooldown <= 0) {
        this.cooldown = 1.35;
        if (dist > 150) {
          game.projectiles.push(new Projectile(this.x, this.y - 36, this.facing * 390, -20, 7, 20, '#ffd54f', 'spear'));
        } else if (dist < 75) {
          player.takeDamage(24, game);
        }
      }
    }
  }

  takeDamage(amount, dir, game) {
    this.hp -= amount;
    this.hurtTimer = 0.14;
    AudioFX.hit();
    game.floatingTexts.push(new FloatingText(this.x, this.y - this.h - 10, `${amount}`, '#ffd54f'));

    if (this.hp <= 0) {
      this.hp = 0;
      this.dead = true;
      game.shake = 14;
      AudioFX.bossRoar();
      for (let i = 0; i < 12; i++) {
        game.orbs.push(new Orb(this.x + (Math.random() - 0.5) * 50, this.y - 40, Math.ceil(this.orbs / 12)));
      }
      game.onBossDefeated(this.type);
    }
  }

  draw(ctx) {
    if (this.dead) return;
    if (this.type === 'hydra') {
      Sprites.drawHydra(ctx, { ...this, y: this.y - 26 });
    } else if (this.type === 'medusa') {
      Sprites.drawMedusa(ctx, { ...this, y: this.y - 26 });
    } else {
      Sprites.drawEliteSentinel(ctx, { ...this, y: this.y - 28 });
    }
  }
}
