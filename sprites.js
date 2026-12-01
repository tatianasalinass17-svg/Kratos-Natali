// Pixel-Art Procedural Renderer for Furia del Olimpo
const Sprites = (() => {
  // Helper for crisp pixel rectangles
  function px(ctx, x, y, w, h, color) {
    ctx.fillStyle = color;
    ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
  }

  // Draw the Spartan Hero (used in game, preview, and victory)
  function drawSpartan(ctx, x, y, opts = {}) {
    const {
      facing = 1,
      scale = 2,
      capeColor = '#8b0000',
      tattooColor = '#d32f2f',
      walkPhase = 0,
      isDashing = false,
      isAttacking = false,
      attackType = 'chains',
      weaponPct = 0,
      isBlocking = false,
      isRage = false,
      element = null,
      hurtFlash = false,
      slowed = false
    } = opts;

    ctx.save();
    ctx.translate(Math.round(x), Math.round(y));
    ctx.scale(facing * scale, scale);

    if (isRage) {
      ctx.shadowColor = '#ff6d00';
      ctx.shadowBlur = 14;
    } else if (element === 'ares') {
      ctx.shadowColor = '#ff5722';
      ctx.shadowBlur = 6;
    } else if (element === 'zeus') {
      ctx.shadowColor = '#40c4ff';
      ctx.shadowBlur = 6;
    } else if (element === 'poseidon') {
      ctx.shadowColor = '#00e5ff';
      ctx.shadowBlur = 6;
    }

    const skin = hurtFlash ? '#ffffff' : (slowed ? '#80cbc4' : '#e0c6b0');
    const skinShadow = hurtFlash ? '#ffffff' : '#b89b84';
    const legSwing = Math.sin(walkPhase) * 3;
    const capeWave = isDashing ? -6 : Math.sin(walkPhase * 1.2) * 2;

    // Flowing Battle Cape (behind)
    px(ctx, -11, -16, 7, 18, capeColor);
    px(ctx, -13 + capeWave * 0.4, -8, 5, 13, capeColor);
    px(ctx, -10, -17, 6, 2, '#d4af37'); // gold clasp

    // Legs & Greaves
    px(ctx, -4 + legSwing, 2, 3, 7, skinShadow);
    px(ctx, -4 + legSwing, 7, 3, 5, '#6d4c41'); // boot
    px(ctx, 2 - legSwing, 2, 3, 7, skin);
    px(ctx, 2 - legSwing, 7, 3, 5, '#6d4c41');

    // Battle Kilt (Faldón de batalla)
    px(ctx, -6, -2, 12, 6, '#3e2723');
    px(ctx, -5, -1, 2, 5, '#5d4037');
    px(ctx, -1, -1, 2, 5, '#5d4037');
    px(ctx, 3, -1, 2, 5, '#5d4037');
    px(ctx, -6, -3, 12, 2, '#d4af37'); // bronze/gold belt

    // Muscular Torso
    px(ctx, -6, -15, 12, 12, skin);
    px(ctx, -6, -15, 2, 12, skinShadow);
    // Spartan Body Markings (Tattoos)
    px(ctx, -5, -15, 3, 4, tattooColor);
    px(ctx, -3, -12, 4, 2, tattooColor);
    px(ctx, 0, -10, 3, 5, tattooColor);
    px(ctx, -4, -9, 2, 4, tattooColor);

    // Bald Head & Beard
    px(ctx, -4, -24, 9, 9, skin);
    px(ctx, -4, -23, 3, 2, tattooColor); // head/brow tattoo
    px(ctx, 2, -21, 2, 1, isRage ? '#ffeb3b' : '#212121'); // eye
    // Thick Beard
    px(ctx, -2, -18, 7, 4, '#211a18');
    px(ctx, 0, -15, 5, 2, '#211a18');

    // Front Arm & Bracer
    const armX = isAttacking ? 5 : (isBlocking ? 4 : 3);
    const armY = isAttacking ? -14 : (isBlocking ? -15 : -13);
    px(ctx, armX, armY, 4, 7, skin);
    px(ctx, armX, armY + 4, 4, 3, '#8d6e63'); // bracer
    px(ctx, armX + 1, armY + 1, 2, 2, tattooColor);

    // Weapon in hand
    const fireLevel = Math.floor(weaponPct / 20); // 0 to 5
    const fireColor = element === 'zeus' ? '#40c4ff' : (element === 'poseidon' ? '#00e5ff' : '#ff6d00');

    if (attackType === 'chains') {
      // Cadenas del Caos
      px(ctx, armX + 3, armY + 3, 5, 2, '#90a4ae');
      px(ctx, armX + 7, armY + 1, 5, 4, '#cfd8dc');
      if (fireLevel > 0 || isRage) {
        px(ctx, armX + 8, armY, 5, 2, fireColor);
      }
    } else if (attackType === 'sword') {
      // Espada Espartana
      if (isBlocking) {
        // Shield / Defensive stance
        px(ctx, armX + 3, armY - 6, 3, 14, '#b8860b');
        px(ctx, armX + 4, armY - 4, 1, 10, '#ffd54f');
      } else {
        px(ctx, armX + 3, armY - 8, 2, 11, '#cfd8dc');
        px(ctx, armX + 2, armY + 2, 4, 2, '#d4af37');
        if (fireLevel > 0 || isRage) {
          px(ctx, armX + 3, armY - 9 - fireLevel, 2, 3 + fireLevel, fireColor);
        }
      }
    } else if (attackType === 'destiny') {
      // Cuchilla del Destino (heavy glowing blade)
      px(ctx, armX + 3, armY - 12, 3, 16, '#ffd54f');
      px(ctx, armX + 4, armY - 13, 1, 14, '#ffffff');
      px(ctx, armX + 1, armY + 2, 6, 2, '#b71c1c');
      if (fireLevel > 0 || isRage) {
        px(ctx, armX + 2, armY - 14 - fireLevel, 4, 5 + fireLevel, fireColor);
      }
    }

    ctx.restore();
  }

  function drawSkeleton(ctx, e) {
    ctx.save();
    ctx.translate(Math.round(e.x), Math.round(e.y));
    ctx.scale(e.facing * 2, 2);
    const hurt = e.hurtTimer > 0;
    const bone = hurt ? '#ffffff' : (e.frozenTimer > 0 ? '#80deea' : '#e0e0d0');
    const dark = hurt ? '#ffffff' : '#9e9e90';

    // Legs
    const sw = Math.sin(e.animTime * 8) * 2;
    px(ctx, -4 + sw, 3, 2, 7, bone);
    px(ctx, 2 - sw, 3, 2, 7, bone);
    // Pelvis & Ribcage
    px(ctx, -4, 0, 8, 3, dark);
    px(ctx, -4, -10, 8, 9, bone);
    px(ctx, -2, -8, 4, 2, '#1a1215');
    px(ctx, -2, -5, 4, 2, '#1a1215');
    // Skull
    px(ctx, -4, -18, 8, 7, bone);
    px(ctx, 0, -16, 2, 2, '#d32f2f'); // glowing red eye
    // Sword & Shield
    px(ctx, 4, -12, 2, 10, '#90a4ae');
    px(ctx, -7, -10, 3, 9, '#8d6e63');
    ctx.restore();
  }

  function drawHarpy(ctx, e) {
    ctx.save();
    ctx.translate(Math.round(e.x), Math.round(e.y));
    ctx.scale(e.facing * 2, 2);
    const hurt = e.hurtTimer > 0;
    const body = hurt ? '#ffffff' : (e.frozenTimer > 0 ? '#80deea' : '#7b1fa2');
    const wing = hurt ? '#ffffff' : '#4a148c';
    const flap = Math.sin(e.animTime * 14) * 5;

    // Wings
    px(ctx, -12, -10 + flap, 8, 5, wing);
    px(ctx, 4, -10 + flap, 8, 5, wing);
    // Body
    px(ctx, -4, -8, 8, 11, body);
    px(ctx, -3, -15, 6, 6, '#e1bee7'); // head
    px(ctx, 1, -13, 2, 2, '#ffeb3b'); // eye
    // Talons
    px(ctx, -3, 3, 2, 4, '#ffb300');
    px(ctx, 2, 3, 2, 4, '#ffb300');
    ctx.restore();
  }

  function drawDarkGuardian(ctx, e) {
    ctx.save();
    ctx.translate(Math.round(e.x), Math.round(e.y));
    ctx.scale(e.facing * 2.2, 2.2);
    const hurt = e.hurtTimer > 0;
    const armor = hurt ? '#ffffff' : (e.frozenTimer > 0 ? '#80deea' : '#263238');
    const trim = hurt ? '#ffffff' : '#b71c1c';

    // Heavy armor
    px(ctx, -6, 2, 4, 9, '#1c1f24');
    px(ctx, 2, 2, 4, 9, '#1c1f24');
    px(ctx, -7, -13, 14, 15, armor);
    px(ctx, -7, -13, 14, 3, trim);
    // Helmet
    px(ctx, -5, -21, 10, 8, armor);
    px(ctx, 0, -18, 4, 2, '#ff1744'); // glowing visor
    // Halberd
    px(ctx, 7, -22, 2, 28, '#78909c');
    px(ctx, 6, -24, 5, 6, '#cfd8dc');
    ctx.restore();
  }

  function drawEliteSentinel(ctx, e) {
    ctx.save();
    ctx.translate(Math.round(e.x), Math.round(e.y));
    ctx.scale(e.facing * 2.3, 2.3);
    const hurt = e.hurtTimer > 0;
    const gold = hurt ? '#ffffff' : (e.frozenTimer > 0 ? '#80deea' : '#fbc02d');
    const white = hurt ? '#ffffff' : '#eceff1';

    // Plume
    px(ctx, -3, -27, 6, 5, '#d32f2f');
    // Legs
    px(ctx, -5, 2, 4, 9, gold);
    px(ctx, 1, 2, 4, 9, gold);
    // Torso
    px(ctx, -7, -13, 14, 15, white);
    px(ctx, -6, -12, 12, 4, gold);
    // Helmet
    px(ctx, -4, -22, 8, 9, gold);
    px(ctx, 0, -19, 3, 2, '#29b6f6');
    // Spear
    px(ctx, 7, -24, 2, 30, '#d4af37');
    px(ctx, 6, -27, 4, 5, '#ffffff');
    ctx.restore();
  }

  function drawHydra(ctx, boss) {
    ctx.save();
    ctx.translate(Math.round(boss.x), Math.round(boss.y));
    const hurt = boss.hurtTimer > 0;
    const bodyCol = hurt ? '#ffffff' : '#1b5e20';
    const scaleCol = hurt ? '#ffffff' : '#2e7d32';
    const bellyCol = hurt ? '#ffffff' : '#81c784';

    // Massive Hydra Body
    px(ctx, -55, -35, 110, 65, bodyCol);
    px(ctx, -45, -25, 90, 45, scaleCol);
    px(ctx, -35, -10, 70, 35, bellyCol);

    // 3 Undulating Necks & Heads
    const headOffsets = [
      { ox: -38, oy: -80, phase: 0 },
      { ox: 0, oy: -102, phase: 2.1 },
      { ox: 36, oy: -78, phase: 4.2 }
    ];

    headOffsets.forEach((h, idx) => {
      const swayX = Math.sin(boss.animTime * 3 + h.phase) * 12;
      const swayY = Math.cos(boss.animTime * 2.5 + h.phase) * 8;
      const hx = h.ox + swayX;
      const hy = h.oy + swayY;

      // Neck segments
      for (let i = 0; i < 6; i++) {
        const t = i / 6;
        const nx = (hx * t) - 8;
        const ny = (-30 + (hy + 30) * t);
        px(ctx, nx, ny, 16, 16, i % 2 === 0 ? bodyCol : scaleCol);
      }

      // Dragon/Hydra Head
      px(ctx, hx - 14, hy - 14, 28, 22, scaleCol);
      px(ctx, hx - 22, hy - 8, 16, 12, bodyCol); // snout facing left
      px(ctx, hx - 18, hy - 12, 4, 4, '#ffeb3b'); // glowing eye
      // Horns
      px(ctx, hx + 4, hy - 22, 5, 10, '#fdd835');
      // Open jaw when attacking
      if (boss.attackHead === idx && boss.attackTimer > 0) {
        px(ctx, hx - 24, hy + 2, 16, 6, '#b71c1c');
      }
    });

    ctx.restore();
  }

  function drawMedusa(ctx, boss) {
    ctx.save();
    ctx.translate(Math.round(boss.x), Math.round(boss.y));
    ctx.scale(boss.facing, 1);
    const hurt = boss.hurtTimer > 0;
    const tailCol = hurt ? '#ffffff' : '#2e7d32';
    const skinCol = hurt ? '#ffffff' : '#a5d6a7';

    // Coiled Serpentine Tail
    px(ctx, -28, 10, 56, 18, tailCol);
    px(ctx, -20, -5, 40, 18, '#1b5e20');
    px(ctx, -12, -16, 24, 14, tailCol);

    // Torso
    px(ctx, -12, -40, 24, 26, skinCol);
    px(ctx, -12, -38, 24, 8, '#d4af37'); // golden armor bra

    // Head & Writhing Snake Hair
    px(ctx, -10, -58, 20, 18, skinCol);
    for (let i = -2; i <= 2; i++) {
      const wiggle = Math.sin(boss.animTime * 8 + i) * 3;
      px(ctx, i * 6 - 2 + wiggle, -70, 5, 13, '#388e3c');
      px(ctx, i * 6 - 3 + wiggle, -73, 6, 4, '#76ff03');
    }
    // Glowing Petrifying Eyes
    px(ctx, 2, -52, 5, 4, '#76ff03');
    px(ctx, -6, -52, 5, 4, '#76ff03');

    ctx.restore();
  }

  function drawChest(ctx, c) {
    ctx.save();
    ctx.translate(Math.round(c.x), Math.round(c.y));
    const isDestiny = c.type === 'destiny';
    const base = isDestiny ? '#ffb300' : '#6d4c41';
    const trim = isDestiny ? '#fff59d' : '#d4af37';

    px(ctx, -18, -22, 36, 22, base);
    px(ctx, -18, -22, 36, 5, trim);
    px(ctx, -4, -14, 8, 8, '#ffd54f'); // lock
    if (c.opened) {
      px(ctx, -16, -20, 32, 8, '#1a1215');
    } else if (isDestiny) {
      // Divine glow
      ctx.fillStyle = 'rgba(255, 213, 79, 0.25)';
      ctx.fillRect(-24, -34, 48, 38);
    }
    ctx.restore();
  }

  function drawAltar(ctx, a, time) {
    ctx.save();
    ctx.translate(Math.round(a.x), Math.round(a.y));
    // Stone Pedestal
    px(ctx, -24, -10, 48, 10, '#616161');
    px(ctx, -18, -34, 36, 24, '#757575');
    px(ctx, -22, -40, 44, 8, '#9e9e9e');

    if (!a.used) {
      const floatY = Math.sin(time * 4) * 4;
      // Floating Divine Orb of 3 colors
      px(ctx, -10, -64 + floatY, 20, 20, '#ff5722');
      px(ctx, -6, -60 + floatY, 12, 12, '#40c4ff');
      px(ctx, -3, -57 + floatY, 6, 6, '#fff59d');
    }
    ctx.restore();
  }

  function drawThrone(ctx, x, y) {
    ctx.save();
    ctx.translate(Math.round(x), Math.round(y));
    // Marble steps
    px(ctx, -46, -12, 92, 12, '#cfd8dc');
    px(ctx, -36, -24, 72, 12, '#eceff1');
    // Golden Throne
    px(ctx, -22, -78, 44, 54, '#b8860b');
    px(ctx, -16, -72, 32, 42, '#8b0000');
    px(ctx, -26, -44, 8, 20, '#ffd54f');
    px(ctx, 18, -44, 8, 20, '#ffd54f');
    px(ctx, -10, -90, 20, 12, '#ffd54f'); // crown crest
    ctx.restore();
  }

  return {
    drawSpartan,
    drawSkeleton,
    drawHarpy,
    drawDarkGuardian,
    drawEliteSentinel,
    drawHydra,
    drawMedusa,
    drawChest,
    drawAltar,
    drawThrone
  };
})();
