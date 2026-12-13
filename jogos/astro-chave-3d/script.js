/**
     * =========================================================================
     * ASTROCHAVE 3D: FORMATO MOBILE 9:16 + TOQUE NA TELA + NAVES ESPACIAIS
     * =========================================================================
     */

    // =========================================================================
    // 1. SINTETIZADOR DE ÁUDIO (WEB AUDIO API - SEM ARQUIVOS EXTERNOS)
    // =========================================================================
    class SoundFX {
      constructor() {
        this.ctx = null;
        this.muted = false;
      }

      init() {
        if (!this.ctx) {
          const AudioCtx = window.AudioContext || window.webkitAudioContext;
          if (AudioCtx) {
            this.ctx = new AudioCtx();
          }
        }
        if (this.ctx && this.ctx.state === 'suspended') {
          this.ctx.resume();
        }
      }

      toggleMute() {
        this.muted = !this.muted;
        return this.muted;
      }

      playShoot(weaponIndex = 0) {
        if (this.muted || !this.ctx) return;
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        const freqs = [520, 640, 260, 780, 180];
        const types = ['sawtooth', 'square', 'triangle', 'sawtooth', 'sine'];
        osc.type = types[weaponIndex % types.length];
        osc.frequency.setValueAtTime(freqs[weaponIndex % freqs.length], now);
        osc.frequency.exponentialRampToValueAtTime(110, now + 0.11);

        gain.gain.setValueAtTime(0.12, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);

        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now);
        osc.stop(now + 0.13);
      }

      playHitMetal() {
        if (this.muted || !this.ctx) return;
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(880 + Math.random() * 240, now);
        osc.frequency.exponentialRampToValueAtTime(220, now + 0.08);
        gain.gain.setValueAtTime(0.11, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now);
        osc.stop(now + 0.095);
      }

      playExplosion() {
        if (this.muted || !this.ctx) return;
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(150, now);
        osc.frequency.exponentialRampToValueAtTime(32, now + 0.32);
        gain.gain.setValueAtTime(0.22, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.33);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now);
        osc.stop(now + 0.34);
      }

      playCoin() {
        if (this.muted || !this.ctx) return;
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(980, now);
        osc.frequency.setValueAtTime(1320, now + 0.06);
        gain.gain.setValueAtTime(0.12, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now);
        osc.stop(now + 0.19);
      }

      playBuy() {
        if (this.muted || !this.ctx) return;
        const now = this.ctx.currentTime;
        [523.25, 659.25, 783.99].forEach((freq, i) => {
          const osc = this.ctx.createOscillator();
          const gain = this.ctx.createGain();
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(freq, now + i * 0.07);
          gain.gain.setValueAtTime(0.15, now + i * 0.07);
          gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.07 + 0.2);
          osc.connect(gain);
          gain.connect(this.ctx.destination);
          osc.start(now + i * 0.07);
          osc.stop(now + i * 0.07 + 0.21);
        });
      }

      playPlayerHurt() {
        if (this.muted || !this.ctx) return;
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'square';
        osc.frequency.setValueAtTime(190, now);
        osc.frequency.linearRampToValueAtTime(85, now + 0.22);
        gain.gain.setValueAtTime(0.18, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now);
        osc.stop(now + 0.25);
      }

      playStageClear() {
        if (this.muted || !this.ctx) return;
        const now = this.ctx.currentTime;
        const notes = [440, 554.37, 659.25, 880];
        notes.forEach((n, i) => {
          const osc = this.ctx.createOscillator();
          const gain = this.ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(n, now + i * 0.1);
          gain.gain.setValueAtTime(0.15, now + i * 0.1);
          gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.1 + 0.35);
          osc.connect(gain);
          gain.connect(this.ctx.destination);
          osc.start(now + i * 0.1);
          osc.stop(now + i * 0.1 + 0.36);
        });
      }

      playAirstrike() {
        if (this.muted || !this.ctx) return;
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(600, now);
        osc.frequency.exponentialRampToValueAtTime(90, now + 0.55);
        gain.gain.setValueAtTime(0.24, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.55);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now);
        osc.stop(now + 0.56);
      }

      playUfoBeam() {
        if (this.muted || !this.ctx) return;
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(320, now);
        osc.frequency.linearRampToValueAtTime(640, now + 0.25);
        gain.gain.setValueAtTime(0.08, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.26);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now);
        osc.stop(now + 0.27);
      }
    }

    const sfx = new SoundFX();

    // =========================================================================
    // 2. CONFIGURAÇÕES DE ARMAS E DAS 10 FASES
    // =========================================================================
    const WEAPONS = [
      {
        id: 0,
        name: 'Pistola Laser',
        icon: '🔫',
        price: 0,
        damage: 28,
        cooldown: 0.26,
        speed: 38,
        spread: 0,
        count: 1,
        color: 0x38bdf8,
        size: 0.22,
        aoe: 0,
        desc: 'Arma padrão da frota espacial. Precisa e confiável.'
      },
      {
        id: 1,
        name: 'Rifle Duplo',
        icon: '⚡',
        price: 120,
        damage: 24,
        cooldown: 0.22,
        speed: 44,
        spread: 0.14,
        count: 2,
        color: 0x22c55e,
        size: 0.22,
        aoe: 0,
        desc: 'Dispara dois feixes de plasma simultâneos.'
      },
      {
        id: 2,
        name: 'Escopeta Sônica',
        icon: '💥',
        price: 260,
        damage: 22,
        cooldown: 0.58,
        speed: 34,
        spread: 0.42,
        count: 5,
        color: 0xf97316,
        size: 0.24,
        aoe: 0,
        desc: 'Leque devastador de 5 projéteis para curta distância.'
      },
      {
        id: 3,
        name: 'Gatling Cósmica',
        icon: '🔥',
        price: 480,
        damage: 22,
        cooldown: 0.085,
        speed: 48,
        spread: 0.12,
        count: 1,
        color: 0xfacc15,
        size: 0.2,
        aoe: 0,
        desc: 'Cadência de tiro altíssima que derrete ondas inteiras.'
      },
      {
        id: 4,
        name: 'Canhão Singularidade',
        icon: '🌌',
        price: 800,
        damage: 115,
        cooldown: 0.68,
        speed: 28,
        spread: 0,
        count: 1,
        color: 0xc084fc,
        size: 0.46,
        aoe: 4.5,
        desc: 'Orbe gravitacional que explode em área massiva!'
      }
    ];

    const STAGES = [
      { stage: 1, name: 'Setor 1: Hangar de Entrada', desc: 'Os ETs-Chave invadiram o início da nave!', enemies: ['wrench', 'wrench', 'wrench', 'wrench', 'wrench'] },
      { stage: 2, name: 'Setor 2: Baía de Carga', desc: 'Use os caixotes como cobertura contra os invasores!', enemies: ['wrench', 'wrench', 'phillips', 'phillips', 'wrench', 'phillips'] },
      { stage: 3, name: 'Setor 3: Corredor de Motores', desc: 'Chaves de Boca blindadas bloqueiam o corredor!', enemies: ['wrench', 'box', 'phillips', 'box', 'wrench', 'phillips'] },
      { stage: 4, name: 'Setor 4: Galeria Panorâmica', desc: 'Atenção aos disparos das Chaves de Fenda!', enemies: ['shooter', 'wrench', 'phillips', 'shooter', 'box', 'shooter'] },
      { stage: 5, name: 'Setor 5: Ponte Intermediária', desc: 'CHEFE: Chave Grifo Alfa protege a passagem!', enemies: ['wrench', 'phillips', 'shooter', 'boss_pipe'] },
      { stage: 6, name: 'Setor 6: Reator Auxiliar', desc: 'Esquadrão rápido avançando pelo corredor!', enemies: ['phillips', 'phillips', 'shooter', 'box', 'shooter', 'phillips', 'box'] },
      { stage: 7, name: 'Setor 7: Depósito Criogênico', desc: 'Mantenha-se atrás dos consoles de energia!', enemies: ['box', 'box', 'shooter', 'shooter', 'phillips', 'box', 'shooter'] },
      { stage: 8, name: 'Setor 8: Observatório Estelar', desc: 'OVNIs cercam as janelas laterais da nave!', enemies: ['shooter', 'shooter', 'phillips', 'phillips', 'box', 'box', 'shooter', 'phillips'] },
      { stage: 9, name: 'Setor 9: Antecâmara de Fuga', desc: 'A Porta de Emergência está logo à frente!', enemies: ['box', 'shooter', 'box', 'phillips', 'shooter', 'box', 'shooter', 'phillips', 'box', 'shooter'] },
      { stage: 10, name: 'Setor 10: Porta de Emergência', desc: 'CHEFÃO EXTREMO! Sobreviva à emboscada final!', enemies: ['box', 'shooter', 'phillips', 'box', 'shooter', 'boss_omega', 'phillips', 'shooter'] }
    ];

    // =========================================================================
    // 3. ESTADO GLOBAL DO JOGO
    // =========================================================================
    const state = {
      running: false,
      paused: false,
      autoFire: false,
      stageIndex: 0,
      coins: 0,
      totalCoinsEarned: 0,
      kills: 0,
      currentWeapon: 0,
      unlockedWeapons: [0],
      upgrades: {
        maxHpLevel: 1,
        speedLevel: 1,
        shipLevel: 1
      },
      player: {
        hp: 100,
        maxHp: 100,
        speed: 11.5,
        dashCooldown: 0,
        dashMaxCooldown: 2.2,
        dashTime: 0,
        invulnTime: 0,
        shootCooldown: 0,
        magnetRadius: 5.5,
        airstrikeCooldown: 0,
        airstrikeMaxCooldown: 12.0
      },
      spawnQueue: [],
      spawnTimer: 0,
      bossReinforceTimer: 0,
      enemies: [],
      ufos: [],
      bullets: [],
      enemyBullets: [],
      coinsList: [],
      particles: [],
      obstacles: [],
      exitDoor: null,
      exitUnlocked: false
    };

    // =========================================================================
    // 4. INICIALIZAÇÃO DO CENÁRIO 3D: INTERIOR DA NAVE ESTELAR (10 SETORES)
    // =========================================================================
    const viewportEl = document.getElementById('app-viewport');
    const container = document.getElementById('game-container');
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x030612);
    scene.fog = new THREE.FogExp2(0x030612, 0.0085);

    function getViewportSize() {
      return {
        width: viewportEl.clientWidth || window.innerWidth,
        height: viewportEl.clientHeight || window.innerHeight
      };
    }

    const initSize = getViewportSize();
    const camera = new THREE.PerspectiveCamera(54, initSize.width / initSize.height, 0.1, 320);
    camera.position.set(0, 25, 22);
    camera.lookAt(0, 0, 0);

    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(initSize.width, initSize.height);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(renderer.domElement);

    // Dimensões do Corredor da Nave (de Z = +16 até Z = -460)
    const SHIP_HALF_WIDTH = 13.5;
    const SECTOR_LENGTH = 46;
    const SHIP_START_Z = 14;
    const SHIP_END_Z = SHIP_START_Z - SECTOR_LENGTH * 10; // -446 (Porta de Emergência)

    function getSectorBounds(stageIdx) {
      const zMax = SHIP_START_Z - stageIdx * SECTOR_LENGTH + 4;
      const zMin = SHIP_START_Z - (stageIdx + 1) * SECTOR_LENGTH;
      return { zMin, zMax };
    }

    function addObstacleBox(x, z, w, h, d, style = 'crate') {
      const group = new THREE.Group();
      group.position.set(x, 0, z);

      if (style === 'crate') {
        const bodyMat = new THREE.MeshStandardMaterial({
          color: 0x334155,
          metalness: 0.65,
          roughness: 0.35
        });
        const trimMat = new THREE.MeshStandardMaterial({
          color: 0xf97316,
          emissive: 0xea580c,
          emissiveIntensity: 0.25,
          roughness: 0.4
        });

        const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), bodyMat);
        mesh.position.y = h / 2;
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        group.add(mesh);

        const stripe = new THREE.Mesh(new THREE.BoxGeometry(w + 0.08, 0.28, d + 0.08), trimMat);
        stripe.position.y = h * 0.72;
        group.add(stripe);
      } else {
        const bodyMat = new THREE.MeshStandardMaterial({
          color: 0x1e293b,
          metalness: 0.8,
          roughness: 0.25
        });
        const neonMat = new THREE.MeshBasicMaterial({ color: 0x06b6d4 });

        const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), bodyMat);
        mesh.position.y = h / 2;
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        group.add(mesh);

        const bar = new THREE.Mesh(new THREE.BoxGeometry(w * 0.85, 0.16, d + 0.06), neonMat);
        bar.position.y = h - 0.15;
        group.add(bar);
      }

      scene.add(group);
      state.obstacles.push({
        mesh: group,
        x,
        z,
        halfW: w / 2,
        halfD: d / 2
      });
    }

    function buildSpaceshipInterior() {
      // Iluminação Interna da Nave
      const ambientLight = new THREE.AmbientLight(0xb6c6e2, 1.05);
      scene.add(ambientLight);

      const dirLight = new THREE.DirectionalLight(0xffffff, 1.15);
      dirLight.position.set(14, 34, 20);
      dirLight.castShadow = true;
      dirLight.shadow.mapSize.width = 1024;
      dirLight.shadow.mapSize.height = 1024;
      scene.add(dirLight);

      const totalLen = Math.abs(SHIP_END_Z - SHIP_START_Z) + 28;
      const centerZ = (SHIP_START_Z + SHIP_END_Z) / 2;

      // Piso Metálico Principal da Nave
      const floorGeo = new THREE.BoxGeometry(SHIP_HALF_WIDTH * 2, 1.2, totalLen);
      const floorMat = new THREE.MeshStandardMaterial({
        color: 0x1b2a4a,
        roughness: 0.55,
        metalness: 0.45
      });
      const floor = new THREE.Mesh(floorGeo, floorMat);
      floor.position.set(0, -0.6, centerZ);
      floor.receiveShadow = true;
      scene.add(floor);

      // Faixa Central Iluminada Guia até a Porta de Emergência
      const pathGeo = new THREE.PlaneGeometry(2.4, totalLen - 6);
      const pathMat = new THREE.MeshBasicMaterial({
        color: 0x06b6d4,
        transparent: true,
        opacity: 0.16
      });
      const pathMesh = new THREE.Mesh(pathGeo, pathMat);
      pathMesh.rotation.x = -Math.PI / 2;
      pathMesh.position.set(0, 0.02, centerZ);
      scene.add(pathMesh);

      // Paredes Laterais com Janelas Panorâmicas para o Espaço Sideral
      const wallLowMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.75, roughness: 0.3 });
      const pillarMat = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.8, roughness: 0.25 });
      const glassMat = new THREE.MeshBasicMaterial({
        color: 0x38bdf8,
        transparent: true,
        opacity: 0.16,
        side: THREE.DoubleSide
      });
      const frameNeonMat = new THREE.MeshBasicMaterial({ color: 0x06b6d4 });

      [-SHIP_HALF_WIDTH, SHIP_HALF_WIDTH].forEach(sideX => {
        // Mureta inferior abaixo das janelas
        const baseWall = new THREE.Mesh(new THREE.BoxGeometry(0.9, 1.5, totalLen), wallLowMat);
        baseWall.position.set(sideX, 0.75, centerZ);
        baseWall.receiveShadow = true;
        scene.add(baseWall);

        // Viga superior acima das janelas
        const topBeam = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.8, totalLen), wallLowMat);
        topBeam.position.set(sideX, 5.2, centerZ);
        scene.add(topBeam);

        // Janelas panorâmicas a cada 14 unidades mostrando o espaço lá fora
        for (let z = SHIP_START_Z + 4; z >= SHIP_END_Z - 4; z -= 14) {
          const pillar = new THREE.Mesh(new THREE.BoxGeometry(1.15, 5.6, 1.4), pillarMat);
          pillar.position.set(sideX, 2.8, z);
          scene.add(pillar);

          // Luz de corredor no pilar
          const lightStrip = new THREE.Mesh(new THREE.BoxGeometry(1.22, 1.4, 0.22), frameNeonMat);
          lightStrip.position.set(sideX, 3.0, z);
          scene.add(lightStrip);

          // Vidro da janela espacial entre os pilares
          if (z - 14 >= SHIP_END_Z - 6) {
            const windowGlass = new THREE.Mesh(new THREE.PlaneGeometry(12.6, 3.3), glassMat);
            windowGlass.rotation.y = Math.PI / 2;
            windowGlass.position.set(sideX, 3.15, z - 7);
            scene.add(windowGlass);
          }
        }
      });

      // Parede Traseira (Início da Nave onde os ETs invadiram)
      const backWall = new THREE.Mesh(new THREE.BoxGeometry(SHIP_HALF_WIDTH * 2 + 1, 5.6, 1.2), wallLowMat);
      backWall.position.set(0, 2.8, SHIP_START_Z + 8);
      scene.add(backWall);

      // Divisórias de Setor (Arcos no chão marcando as 10 fases)
      for (let s = 1; s <= 10; s++) {
        const lineZ = SHIP_START_Z - s * SECTOR_LENGTH;
        const divider = new THREE.Mesh(
          new THREE.BoxGeometry(SHIP_HALF_WIDTH * 2 - 1, 0.08, 0.45),
          new THREE.MeshBasicMaterial({ color: s === 10 ? 0xef4444 : 0xf97316 })
        );
        divider.position.set(0, 0.03, lineZ);
        scene.add(divider);
      }

      // PORTA DE EMERGÊNCIA NO FINAL DA NAVE (FASE 10)
      const doorGroup = new THREE.Group();
      doorGroup.position.set(0, 0, SHIP_END_Z - 4);

      const frameMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.8, roughness: 0.25 });
      const leftPost = new THREE.Mesh(new THREE.BoxGeometry(4.5, 6.5, 2.2), frameMat);
      leftPost.position.set(-11.2, 3.25, 0);
      doorGroup.add(leftPost);

      const rightPost = new THREE.Mesh(new THREE.BoxGeometry(4.5, 6.5, 2.2), frameMat);
      rightPost.position.set(11.2, 3.25, 0);
      doorGroup.add(rightPost);

      const lintel = new THREE.Mesh(new THREE.BoxGeometry(27, 1.8, 2.2), frameMat);
      lintel.position.set(0, 6.2, 0);
      doorGroup.add(lintel);

      // Folhas deslizantes da Porta de Emergência
      const leafMat = new THREE.MeshStandardMaterial({
        color: 0xdc2626,
        emissive: 0x991b1b,
        emissiveIntensity: 0.4,
        metalness: 0.6,
        roughness: 0.3
      });
      const leftLeaf = new THREE.Mesh(new THREE.BoxGeometry(9.0, 5.4, 1.2), leafMat);
      leftLeaf.position.set(-4.5, 2.7, 0);
      doorGroup.add(leftLeaf);

      const rightLeaf = new THREE.Mesh(new THREE.BoxGeometry(9.0, 5.4, 1.2), leafMat);
      rightLeaf.position.set(4.5, 2.7, 0);
      doorGroup.add(rightLeaf);

      // Portal brilhante atrás da porta de emergência
      const portalGlow = new THREE.Mesh(
        new THREE.PlaneGeometry(17.5, 5.3),
        new THREE.MeshBasicMaterial({ color: 0x22c55e, side: THREE.DoubleSide })
      );
      portalGlow.position.set(0, 2.7, -0.8);
      doorGroup.add(portalGlow);

      scene.add(doorGroup);
      state.exitDoor = {
        group: doorGroup,
        leftLeaf,
        rightLeaf,
        leafMat,
        z: SHIP_END_Z - 4
      };

      // Obstáculos Táticos ao longo dos 10 Setores da Nave (para cobertura)
      for (let s = 0; s < 10; s++) {
        const zBase = SHIP_START_Z - s * SECTOR_LENGTH;
        addObstacleBox(-6.5, zBase - 11, 3.4, 2.1, 2.4, 'crate');
        addObstacleBox(6.5, zBase - 16, 3.4, 2.1, 2.4, 'console');
        addObstacleBox(0, zBase - 25, 4.2, 2.2, 2.2, 'crate');
        addObstacleBox(-7.2, zBase - 34, 3.2, 2.1, 2.6, 'console');
        addObstacleBox(7.2, zBase - 38, 3.2, 2.1, 2.6, 'crate');
      }

      // Espaço Sideral Fora das Janelas (Estrelas e Planetas)
      const starGeo = new THREE.BufferGeometry();
      const starCount = 1400;
      const starPos = new Float32Array(starCount * 3);
      for (let i = 0; i < starCount * 3; i += 3) {
        const side = Math.random() > 0.5 ? 1 : -1;
        starPos[i] = side * (22 + Math.random() * 95);
        starPos[i + 1] = -25 + Math.random() * 65;
        starPos[i + 2] = SHIP_START_Z + 40 - Math.random() * (totalLen + 100);
      }
      starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
      const starMat = new THREE.PointsMaterial({ color: 0xf8fafc, size: 0.55 });
      const stars = new THREE.Points(starGeo, starMat);
      scene.add(stars);

      // Planeta Gigante visível pelas janelas no meio da viagem
      const planet = new THREE.Mesh(
        new THREE.SphereGeometry(28, 32, 32),
        new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.7, metalness: 0.1 })
      );
      planet.position.set(-68, -6, -210);
      scene.add(planet);

      const planetRing = new THREE.Mesh(
        new THREE.RingGeometry(34, 46, 48),
        new THREE.MeshBasicMaterial({ color: 0x38bdf8, side: THREE.DoubleSide, transparent: true, opacity: 0.35 })
      );
      planetRing.rotation.x = Math.PI / 2.6;
      planetRing.rotation.y = 0.3;
      planetRing.position.copy(planet.position);
      scene.add(planetRing);
    }

    buildSpaceshipInterior();

    // =========================================================================
    // 4.5 NAVES ESPACIAIS 3D (NAVE DE ESCOLTA + CAÇAS ALIENÍGENAS PELAS JANELAS)
    // =========================================================================
    function createPlayerSpaceship() {
      const shipGroup = new THREE.Group();

      const hullWhite = new THREE.MeshStandardMaterial({ color: 0xf8fafc, metalness: 0.5, roughness: 0.25 });
      const hullOrange = new THREE.MeshStandardMaterial({ color: 0xf97316, metalness: 0.4, roughness: 0.35 });
      const cockpitMat = new THREE.MeshStandardMaterial({
        color: 0x06b6d4,
        emissive: 0x0891b2,
        emissiveIntensity: 0.75,
        metalness: 0.9,
        roughness: 0.1
      });
      const thrusterGlow = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });

      const body = new THREE.Mesh(new THREE.ConeGeometry(1.6, 5.2, 16), hullWhite);
      body.rotation.x = Math.PI / 2;
      body.scale.set(1.2, 1, 0.55);
      body.castShadow = true;
      shipGroup.add(body);

      const cockpit = new THREE.Mesh(new THREE.SphereGeometry(0.85, 16, 16), cockpitMat);
      cockpit.scale.set(0.9, 0.65, 1.5);
      cockpit.position.set(0, 0.45, 0.3);
      shipGroup.add(cockpit);

      const wingGeo = new THREE.BoxGeometry(5.6, 0.16, 1.8);
      const wings = new THREE.Mesh(wingGeo, hullOrange);
      wings.position.set(0, 0, -0.7);
      wings.castShadow = true;
      shipGroup.add(wings);

      [-0.75, 0.75].forEach(xOff => {
        const engine = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.45, 0.8, 12), hullOrange);
        engine.rotation.x = Math.PI / 2;
        engine.position.set(xOff, 0, -2.5);
        shipGroup.add(engine);

        const flame = new THREE.Mesh(new THREE.SphereGeometry(0.32, 10, 10), thrusterGlow);
        flame.position.set(xOff, 0, -2.9);
        shipGroup.add(flame);
      });

      // Voa ao lado de fora das janelas escoltando o astronauta!
      shipGroup.position.set(-SHIP_HALF_WIDTH - 6.5, 3.6, SHIP_START_Z);

      return {
        mesh: shipGroup,
        isAttacking: false,
        attackTimer: 0
      };
    }

    const playerShip = createPlayerSpaceship();
    scene.add(playerShip.mesh);

    // OVNI Inimigo que aparece na janela lateral e teletransporta ETs-Chave para dentro da nave
    function createEnemyUFO(spawnPos, enemyTypeToDrop) {
      const ufoGroup = new THREE.Group();

      const saucerMat = new THREE.MeshStandardMaterial({
        color: 0x334155,
        metalness: 0.85,
        roughness: 0.2
      });
      const domeMat = new THREE.MeshStandardMaterial({
        color: 0xa855f7,
        emissive: 0x7e22ce,
        emissiveIntensity: 0.65,
        transparent: true,
        opacity: 0.85
      });
      const rimLightMat = new THREE.MeshBasicMaterial({ color: 0x22c55e });

      const disc = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 2.4, 0.55, 24), saucerMat);
      ufoGroup.add(disc);

      const lowerDisc = new THREE.Mesh(new THREE.CylinderGeometry(2.4, 1.1, 0.4, 24), saucerMat);
      lowerDisc.position.y = -0.45;
      ufoGroup.add(lowerDisc);

      const dome = new THREE.Mesh(new THREE.SphereGeometry(1.15, 18, 14, 0, Math.PI * 2, 0, Math.PI / 2), domeMat);
      dome.position.y = 0.22;
      ufoGroup.add(dome);

      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.16, 8, 8), rimLightMat);
        bulb.position.set(Math.cos(a) * 2.15, -0.2, Math.sin(a) * 2.15);
        ufoGroup.add(bulb);
      }

      const beamGeo = new THREE.CylinderGeometry(0.6, 1.8, 7.5, 20, 1, true);
      const beamMat = new THREE.MeshBasicMaterial({
        color: 0x4ade80,
        transparent: true,
        opacity: 0.32,
        side: THREE.DoubleSide
      });
      const beam = new THREE.Mesh(beamGeo, beamMat);
      beam.position.y = -3.8;
      ufoGroup.add(beam);

      const sideSign = spawnPos.x >= 0 ? 1 : -1;
      ufoGroup.position.set(
        sideSign * (SHIP_HALF_WIDTH + 22),
        5.5,
        spawnPos.z - 12
      );

      scene.add(ufoGroup);

      return {
        mesh: ufoGroup,
        beam,
        hoverPos: new THREE.Vector3(sideSign * (SHIP_HALF_WIDTH + 5.5), 4.2, spawnPos.z),
        dropPos: spawnPos.clone(),
        exitPos: new THREE.Vector3(sideSign * (SHIP_HALF_WIDTH + 28), 9, spawnPos.z - 18),
        enemyType: enemyTypeToDrop,
        phase: 'entering',
        timer: 0,
        hasDropped: false
      };
    }

    // =========================================================================
    // 5. MODELO 3D DO ASTRONAUTA
    // =========================================================================
    function createAstronaut() {
      const group = new THREE.Group();

      const whiteSuit = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.35, metalness: 0.2 });
      const orangeAccent = new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.4, metalness: 0.3 });
      const darkJoint = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.6 });
      const visorMat = new THREE.MeshStandardMaterial({
        color: 0x06b6d4,
        emissive: 0x0891b2,
        emissiveIntensity: 0.65,
        roughness: 0.1,
        metalness: 0.9
      });

      const torso = new THREE.Mesh(new THREE.BoxGeometry(0.95, 1.15, 0.65), whiteSuit);
      torso.position.y = 1.25;
      torso.castShadow = true;
      group.add(torso);

      const chest = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.55, 0.7), orangeAccent);
      chest.position.set(0, 1.35, 0.02);
      group.add(chest);

      const jetpack = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.95, 0.45), darkJoint);
      jetpack.position.set(0, 1.32, -0.48);
      jetpack.castShadow = true;
      group.add(jetpack);

      const thrusterMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
      const leftThruster = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.16, 0.25, 12), thrusterMat);
      leftThruster.position.set(-0.2, 0.82, -0.48);
      group.add(leftThruster);

      const rightThruster = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.16, 0.25, 12), thrusterMat);
      rightThruster.position.set(0.2, 0.82, -0.48);
      group.add(rightThruster);

      const headGroup = new THREE.Group();
      headGroup.position.set(0, 2.18, 0);

      const helmet = new THREE.Mesh(new THREE.SphereGeometry(0.56, 20, 20), whiteSuit);
      helmet.castShadow = true;
      headGroup.add(helmet);

      const visor = new THREE.Mesh(new THREE.SphereGeometry(0.46, 20, 16, 0, Math.PI, 0, Math.PI * 0.65), visorMat);
      visor.rotation.y = -Math.PI / 2;
      visor.rotation.x = 0.2;
      visor.position.set(0, 0.02, 0.16);
      headGroup.add(visor);

      const antennaStem = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.04, 0.35), darkJoint);
      antennaStem.position.set(0.35, 0.52, -0.1);
      headGroup.add(antennaStem);

      const antennaTip = new THREE.Mesh(new THREE.SphereGeometry(0.08), new THREE.MeshBasicMaterial({ color: 0xf97316 }));
      antennaTip.position.set(0.35, 0.72, -0.1);
      headGroup.add(antennaTip);

      group.add(headGroup);

      const legGeo = new THREE.BoxGeometry(0.34, 0.75, 0.38);
      const leftLeg = new THREE.Mesh(legGeo, whiteSuit);
      leftLeg.position.set(-0.26, 0.42, 0);
      leftLeg.castShadow = true;
      group.add(leftLeg);

      const rightLeg = new THREE.Mesh(legGeo, whiteSuit);
      rightLeg.position.set(0.26, 0.42, 0);
      rightLeg.castShadow = true;
      group.add(rightLeg);

      const leftArm = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.75, 0.3), whiteSuit);
      leftArm.position.set(-0.66, 1.25, 0.15);
      leftArm.rotation.x = -0.5;
      group.add(leftArm);

      const rightArmGroup = new THREE.Group();
      rightArmGroup.position.set(0.66, 1.35, 0.1);

      const rightArm = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.72, 0.3), whiteSuit);
      rightArm.position.set(0, -0.15, 0.25);
      rightArm.rotation.x = -Math.PI / 2.2;
      rightArmGroup.add(rightArm);

      const gunBody = new THREE.Mesh(
        new THREE.BoxGeometry(0.24, 0.28, 0.95),
        new THREE.MeshStandardMaterial({ color: 0x0f172a, metalness: 0.85, roughness: 0.2 })
      );
      gunBody.position.set(0, -0.15, 0.75);
      rightArmGroup.add(gunBody);

      const gunBarrel = new THREE.Mesh(
        new THREE.CylinderGeometry(0.08, 0.08, 0.4, 12),
        new THREE.MeshBasicMaterial({ color: 0x38bdf8 })
      );
      gunBarrel.rotation.x = Math.PI / 2;
      gunBarrel.position.set(0, -0.15, 1.25);
      rightArmGroup.add(gunBarrel);

      group.add(rightArmGroup);

      return {
        mesh: group,
        leftLeg,
        rightLeg,
        headGroup,
        gunBarrel,
        thrusters: [leftThruster, rightThruster]
      };
    }

    const astronaut = createAstronaut();
    scene.add(astronaut.mesh);

    // =========================================================================
    // 6. MODELOS 3D DOS ETs-CHAVE COM ROSTO ALIENÍGENA
    // =========================================================================
    function createAlienWrench(type) {
      const configs = {
        wrench: {
          name: 'ET Chave Inglesa',
          hp: 65,
          speed: 5.2,
          damage: 12,
          coins: 18,
          scale: 1.0,
          metalColor: 0x94a3b8,
          accentColor: 0x22c55e,
          eyeColor: 0x4ade80,
          radius: 1.0,
          canShoot: false,
          isBoss: false
        },
        phillips: {
          name: 'ET Chave Philips Veloz',
          hp: 50,
          speed: 8.2,
          damage: 10,
          coins: 24,
          scale: 0.92,
          metalColor: 0x38bdf8,
          accentColor: 0xfacc15,
          eyeColor: 0xfef08a,
          radius: 0.9,
          canShoot: false,
          isBoss: false
        },
        box: {
          name: 'ET Chave de Boca Tanque',
          hp: 165,
          speed: 3.6,
          damage: 20,
          coins: 38,
          scale: 1.32,
          metalColor: 0x64748b,
          accentColor: 0xf97316,
          eyeColor: 0xfb923c,
          radius: 1.35,
          canShoot: false,
          isBoss: false
        },
        shooter: {
          name: 'ET Chave de Fenda Plasma',
          hp: 85,
          speed: 4.5,
          damage: 14,
          coins: 32,
          scale: 1.05,
          metalColor: 0xa855f7,
          accentColor: 0xe879f9,
          eyeColor: 0xf0abfc,
          radius: 1.05,
          canShoot: true,
          isBoss: false
        },
        boss_pipe: {
          name: 'CHEFE: CHAVE GRIFO ALFA',
          hp: 750,
          speed: 4.4,
          damage: 24,
          coins: 180,
          scale: 2.1,
          metalColor: 0xdc2626,
          accentColor: 0xfacc15,
          eyeColor: 0xfef08a,
          radius: 2.1,
          canShoot: true,
          isBoss: true
        },
        boss_omega: {
          name: 'IMPERADOR GRIFO ÔMEGA',
          hp: 2600,
          speed: 5.8,
          damage: 34,
          coins: 500,
          scale: 2.65,
          metalColor: 0x7c3aed,
          accentColor: 0xf43f5e,
          eyeColor: 0x38bdf8,
          radius: 2.45,
          canShoot: true,
          isBoss: true
        }
      };

      const cfg = configs[type] || configs.wrench;
      const group = new THREE.Group();

      const metalMat = new THREE.MeshStandardMaterial({
        color: cfg.metalColor,
        metalness: 0.78,
        roughness: 0.25
      });
      const accentMat = new THREE.MeshStandardMaterial({
        color: cfg.accentColor,
        emissive: cfg.accentColor,
        emissiveIntensity: 0.25,
        roughness: 0.35
      });

      // Corpo metálico da Chave
      const shaft = new THREE.Mesh(new THREE.BoxGeometry(0.42, 1.65, 0.26), metalMat);
      shaft.position.y = 1.1;
      shaft.castShadow = true;
      group.add(shaft);

      // Base/Cauda da Chave
      const tailRing = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.11, 10, 20), metalMat);
      tailRing.position.y = 0.28;
      group.add(tailRing);

      // Cabeça da Chave (Garra em U superior onde fica o rosto ET!)
      const headBase = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.85, 0.36), metalMat);
      headBase.position.y = 2.15;
      headBase.castShadow = true;
      group.add(headBase);

      // Garras laterais da chave inglesa
      const leftJaw = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.55, 0.36), accentMat);
      leftJaw.position.set(-0.42, 2.75, 0);
      leftJaw.rotation.z = -0.18;
      group.add(leftJaw);

      const rightJaw = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.55, 0.36), accentMat);
      rightJaw.position.set(0.42, 2.75, 0);
      rightJaw.rotation.z = 0.18;
      group.add(rightJaw);

      // ROSTO ALIENÍGENA EXPRESSIVO NA CABEÇA DA CHAVE
      const eyeMat = new THREE.MeshBasicMaterial({ color: cfg.eyeColor });
      const pupilMat = new THREE.MeshBasicMaterial({ color: 0x020617 });

      // Olhos ET inclinados
      const leftEye = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 12), eyeMat);
      leftEye.scale.set(1.2, 0.85, 0.6);
      leftEye.position.set(-0.24, 2.26, 0.18);
      leftEye.rotation.z = -0.25;
      group.add(leftEye);

      const rightEye = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 12), eyeMat);
      rightEye.scale.set(1.2, 0.85, 0.6);
      rightEye.position.set(0.24, 2.26, 0.18);
      rightEye.rotation.z = 0.25;
      group.add(rightEye);

      // Pupilas verticais alienígenas
      const leftPupil = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.16, 0.05), pupilMat);
      leftPupil.position.set(-0.24, 2.26, 0.26);
      group.add(leftPupil);

      const rightPupil = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.16, 0.05), pupilMat);
      rightPupil.position.set(0.24, 2.26, 0.26);
      group.add(rightPupil);

      // Sobrancelhas raivosas
      const browMat = new THREE.MeshBasicMaterial({ color: 0x0f172a });
      const leftBrow = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.07, 0.08), browMat);
      leftBrow.position.set(-0.24, 2.42, 0.22);
      leftBrow.rotation.z = -0.32;
      group.add(leftBrow);

      const rightBrow = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.07, 0.08), browMat);
      rightBrow.position.set(0.24, 2.42, 0.22);
      rightBrow.rotation.z = 0.32;
      group.add(rightBrow);

      // Boca com dentes serrilhados
      const mouth = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.18, 0.08), pupilMat);
      mouth.position.set(0, 1.94, 0.2);
      group.add(mouth);

      const toothMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
      [-0.16, 0, 0.16].forEach(tx => {
        const tooth = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.1, 4), toothMat);
        tooth.rotation.x = Math.PI;
        tooth.position.set(tx, 1.99, 0.23);
        group.add(tooth);
      });

      // Antenas alienígenas no topo
      const antMat = new THREE.MeshBasicMaterial({ color: cfg.eyeColor });
      [-0.25, 0.25].forEach(ax => {
        const ant = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.42), metalMat);
        ant.position.set(ax, 2.72, 0);
        group.add(ant);

        const tip = new THREE.Mesh(new THREE.SphereGeometry(0.07, 8, 8), antMat);
        tip.position.set(ax, 2.94, 0);
        group.add(tip);
      });

      group.scale.setScalar(cfg.scale);

      return {
        mesh: group,
        type,
        name: cfg.name,
        hp: cfg.hp,
        maxHp: cfg.hp,
        speed: cfg.speed,
        damage: cfg.damage,
        coins: cfg.coins,
        radius: cfg.radius,
        canShoot: cfg.canShoot,
        isBoss: cfg.isBoss,
        shootTimer: 1.2 + Math.random() * 1.2,
        dashTimer: 3.2,
        dashBurst: 0,
        bobOffset: Math.random() * Math.PI * 2
      };
    }

    // =========================================================================
    // 7. CONTROLES DE TECLADO, MOUSE E TOUCH MOBILE
    // =========================================================================
    const keys = {};
    const mouse = { x: 0, y: 0, isDown: false };
    const touchState = { fireDown: false };
    const raycaster = new THREE.Raycaster();
    const groundPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -1.2);
    const aimPoint = new THREE.Vector3(0, 1.2, 5);

    window.addEventListener('keydown', (e) => {
      keys[e.code] = true;

      if (!state.running) return;

      if (e.code === 'KeyB') toggleShop();
      if (e.code === 'KeyQ') cycleNextWeapon();
      if (e.code === 'KeyE') triggerAirstrike();

      if (['Digit1', 'Digit2', 'Digit3', 'Digit4', 'Digit5'].includes(e.code)) {
        const idx = parseInt(e.code.replace('Digit', ''), 10) - 1;
        if (state.unlockedWeapons.includes(idx)) {
          equipWeapon(idx);
        }
      }
      if (e.code === 'ShiftLeft' || e.code === 'ShiftRight') {
        triggerDash();
      }
    });

    window.addEventListener('keyup', (e) => {
      keys[e.code] = false;
    });

    renderer.domElement.addEventListener('mousemove', (e) => {
      const rect = renderer.domElement.getBoundingClientRect();
      mouse.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      mouse.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    });

    renderer.domElement.addEventListener('mousedown', (e) => {
      if (e.button === 0) mouse.isDown = true;
    });

    window.addEventListener('mouseup', (e) => {
      if (e.button === 0) mouse.isDown = false;
    });

    // Controles Touch (Multi-touch completo para celular e tablet)
    const touchMove = { x: 0, z: 0, active: false, touchId: null };
    const joystick = document.getElementById('touch-joystick');
    const knob = document.getElementById('joystick-knob');

    if (joystick) {
      joystick.addEventListener('touchstart', (e) => {
        e.preventDefault();
        sfx.init();
        const touch = e.changedTouches[0];
        touchMove.touchId = touch.identifier;
        touchMove.active = true;
        updateJoystickPosition(touch);
      }, { passive: false });

      joystick.addEventListener('touchmove', (e) => {
        e.preventDefault();
        for (let i = 0; i < e.changedTouches.length; i++) {
          if (e.changedTouches[i].identifier === touchMove.touchId) {
            updateJoystickPosition(e.changedTouches[i]);
            break;
          }
        }
      }, { passive: false });

      const resetJoystick = (e) => {
        for (let i = 0; i < e.changedTouches.length; i++) {
          if (e.changedTouches[i].identifier === touchMove.touchId) {
            touchMove.active = false;
            touchMove.touchId = null;
            touchMove.x = 0;
            touchMove.z = 0;
            knob.style.transform = 'translate(0px, 0px)';
            break;
          }
        }
      };
      joystick.addEventListener('touchend', resetJoystick);
      joystick.addEventListener('touchcancel', resetJoystick);
    }

    function updateJoystickPosition(touch) {
      const rect = joystick.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      let dx = touch.clientX - cx;
      let dy = touch.clientY - cy;
      const dist = Math.hypot(dx, dy);
      const maxDist = rect.width / 2 - 14;
      if (dist > maxDist) {
        dx = (dx / dist) * maxDist;
        dy = (dy / dist) * maxDist;
      }
      knob.style.transform = `translate(${dx}px, ${dy}px)`;
      touchMove.x = dx / maxDist;
      touchMove.z = dy / maxDist;
    }

    const touchFireBtn = document.getElementById('touch-fire');
    if (touchFireBtn) {
      touchFireBtn.addEventListener('touchstart', (e) => {
        e.preventDefault();
        sfx.init();
        touchState.fireDown = true;
        touchFireBtn.classList.add('touch-btn-active');
      }, { passive: false });

      const endFire = () => {
        touchState.fireDown = false;
        touchFireBtn.classList.remove('touch-btn-active');
      };
      touchFireBtn.addEventListener('touchend', endFire);
      touchFireBtn.addEventListener('touchcancel', endFire);

      touchFireBtn.addEventListener('mousedown', () => { touchState.fireDown = true; });
      touchFireBtn.addEventListener('mouseup', () => { touchState.fireDown = false; });
    }

    const touchAutoBtn = document.getElementById('touch-autofire');
    if (touchAutoBtn) {
      touchAutoBtn.addEventListener('click', () => {
        sfx.init();
        state.autoFire = !state.autoFire;
        touchAutoBtn.textContent = state.autoFire ? 'AUTO: ON' : 'AUTO: OFF';
        touchAutoBtn.classList.toggle('bg-emerald-500/30', state.autoFire);
        touchAutoBtn.classList.toggle('border-emerald-400', state.autoFire);
      });
    }

    const touchDashBtn = document.getElementById('touch-dash');
    if (touchDashBtn) {
      touchDashBtn.addEventListener('touchstart', (e) => { e.preventDefault(); sfx.init(); triggerDash(); }, { passive: false });
      touchDashBtn.addEventListener('click', () => { sfx.init(); triggerDash(); });
    }

    const touchAirstrikeBtn = document.getElementById('touch-airstrike');
    if (touchAirstrikeBtn) {
      touchAirstrikeBtn.addEventListener('touchstart', (e) => { e.preventDefault(); sfx.init(); triggerAirstrike(); }, { passive: false });
      touchAirstrikeBtn.addEventListener('click', () => { sfx.init(); triggerAirstrike(); });
    }

    const touchSwapBtn = document.getElementById('touch-swap');
    if (touchSwapBtn) {
      touchSwapBtn.addEventListener('touchstart', (e) => { e.preventDefault(); sfx.init(); cycleNextWeapon(); }, { passive: false });
      touchSwapBtn.addEventListener('click', () => { sfx.init(); cycleNextWeapon(); });
    }

    function cycleNextWeapon() {
      if (state.unlockedWeapons.length <= 1) return;
      const currentIdx = state.unlockedWeapons.indexOf(state.currentWeapon);
      const nextIdx = (currentIdx + 1) % state.unlockedWeapons.length;
      equipWeapon(state.unlockedWeapons[nextIdx]);
    }

    // =========================================================================
    // 8. FUNÇÕES DE COMBATE, NAVE ALIADA, PROJÉTEIS E MOEDAS
    // =========================================================================
    function triggerDash() {
      if (state.paused || !state.running) return;
      if (state.player.dashCooldown <= 0) {
        state.player.dashTime = 0.24;
        state.player.dashCooldown = state.player.dashMaxCooldown;
        state.player.invulnTime = 0.35;
        spawnParticles(astronaut.mesh.position, 0x38bdf8, 12, 8);
      }
    }

    function triggerAirstrike() {
      if (state.paused || !state.running) return;
      if (state.player.airstrikeCooldown > 0) return;

      state.player.airstrikeCooldown = state.player.airstrikeMaxCooldown;
      playerShip.isAttacking = true;
      playerShip.attackTimer = 1.6;
      sfx.playAirstrike();

      showBanner('SUPORTE ORBITAL', 'ATAQUE AÉREO DA NAVE!', 'Bombardeio de plasma na arena!');

      const strikeDamage = 95 + (state.upgrades.shipLevel - 1) * 45;
      for (let i = 0; i < 7; i++) {
        setTimeout(() => {
          if (!state.running) return;
          let targetPos;
          if (state.enemies.length > 0) {
            const targetEnemy = state.enemies[i % state.enemies.length];
            targetPos = targetEnemy.mesh.position.clone();
          } else {
            const a = (i / 7) * Math.PI * 2;
            targetPos = new THREE.Vector3(Math.cos(a) * 8, 0, Math.sin(a) * 8);
          }

          const laserGeo = new THREE.CylinderGeometry(0.35, 0.7, 26, 12);
          const laserMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.85 });
          const laserBeam = new THREE.Mesh(laserGeo, laserMat);
          laserBeam.position.set(targetPos.x, 13, targetPos.z);
          scene.add(laserBeam);
          setTimeout(() => scene.remove(laserBeam), 180);

          sfx.playExplosion();
          spawnParticles(targetPos, 0x38bdf8, 18, 11);
          spawnParticles(targetPos, 0xf97316, 12, 9);

          state.enemies.forEach(e => {
            if (e.mesh.position.distanceTo(targetPos) <= 5.2) {
              e.hp -= strikeDamage;
            }
          });
        }, i * 160);
      }
    }

    function shootWeapon() {
      if (state.paused || !state.running) return;
      if (state.player.shootCooldown > 0) return;

      const weapon = WEAPONS[state.currentWeapon];
      state.player.shootCooldown = weapon.cooldown;
      sfx.playShoot(weapon.id);

      const baseDir = new THREE.Vector3().subVectors(aimPoint, astronaut.mesh.position);
      baseDir.y = 0;
      if (baseDir.lengthSq() < 0.001) {
        baseDir.set(0, 0, 1);
      } else {
        baseDir.normalize();
      }

      const baseAngle = Math.atan2(baseDir.x, baseDir.z);

      for (let i = 0; i < weapon.count; i++) {
        let angleOffset = 0;
        if (weapon.count > 1) {
          const step = weapon.spread / (weapon.count - 1);
          angleOffset = -weapon.spread / 2 + i * step;
        } else if (weapon.spread > 0) {
          angleOffset = (Math.random() - 0.5) * weapon.spread;
        }

        const finalAngle = baseAngle + angleOffset;
        const dir = new THREE.Vector3(Math.sin(finalAngle), 0, Math.cos(finalAngle));

        const bulletGeo = new THREE.SphereGeometry(weapon.size, 10, 10);
        const bulletMat = new THREE.MeshBasicMaterial({ color: weapon.color });
        const bulletMesh = new THREE.Mesh(bulletGeo, bulletMat);

        bulletMesh.position.copy(astronaut.mesh.position).add(new THREE.Vector3(0, 1.25, 0)).addScaledVector(dir, 1.1);
        scene.add(bulletMesh);

        state.bullets.push({
          mesh: bulletMesh,
          dir,
          speed: weapon.speed,
          damage: weapon.damage,
          aoe: weapon.aoe,
          color: weapon.color,
          life: 1.4
        });
      }
    }

    function spawnEnemyBullet(origin, dir, damage) {
      const geo = new THREE.SphereGeometry(0.28, 10, 10);
      const mat = new THREE.MeshBasicMaterial({ color: 0xf43f5e });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.set(origin.x, 1.35, origin.z).addScaledVector(dir, 1.2);
      scene.add(mesh);

      state.enemyBullets.push({
        mesh,
        dir,
        speed: 15,
        damage,
        life: 3.0
      });
    }

    function spawnCoins(origin, totalValue) {
      const coinCount = Math.min(8, Math.max(2, Math.round(totalValue / 8)));
      const valuePerCoin = Math.max(1, Math.round(totalValue / coinCount));

      const coinGeo = new THREE.CylinderGeometry(0.32, 0.32, 0.1, 16);
      coinGeo.rotateX(Math.PI / 2);
      const coinMat = new THREE.MeshStandardMaterial({
        color: 0xfacc15,
        emissive: 0xd97706,
        emissiveIntensity: 0.45,
        metalness: 0.85,
        roughness: 0.2
      });

      for (let i = 0; i < coinCount; i++) {
        const mesh = new THREE.Mesh(coinGeo, coinMat);
        mesh.position.set(origin.x, 1.0, origin.z);
        scene.add(mesh);

        const angle = Math.random() * Math.PI * 2;
        const speed = 2.5 + Math.random() * 4.5;
        state.coinsList.push({
          mesh,
          value: valuePerCoin,
          vel: new THREE.Vector3(Math.cos(angle) * speed, 5.5 + Math.random() * 3, Math.sin(angle) * speed),
          age: 0
        });
      }
    }

    function spawnParticles(origin, colorHex, count = 8, maxSpeed = 7) {
      const geo = new THREE.BoxGeometry(0.18, 0.18, 0.18);
      const mat = new THREE.MeshBasicMaterial({ color: colorHex });

      for (let i = 0; i < count; i++) {
        const mesh = new THREE.Mesh(geo, mat);
        mesh.position.set(origin.x, Math.max(0.5, origin.y + 1.0), origin.z);
        scene.add(mesh);

        const angle = Math.random() * Math.PI * 2;
        const spd = 1.5 + Math.random() * maxSpeed;
        state.particles.push({
          mesh,
          vel: new THREE.Vector3(Math.cos(angle) * spd, 2 + Math.random() * maxSpeed, Math.sin(angle) * spd),
          life: 0.35 + Math.random() * 0.25
        });
      }
    }

    // =========================================================================
    // 9. GERENCIAMENTO DAS 10 FASES E ONDAS (COM OVNIs TELETRANSPORTADORES)
    // =========================================================================
    function showBanner(tag, title, desc) {
      const banner = document.getElementById('center-banner');
      document.getElementById('banner-tag').textContent = tag;
      document.getElementById('banner-title').textContent = title;
      document.getElementById('banner-desc').textContent = desc;

      banner.classList.remove('opacity-0', 'scale-90');
      banner.classList.add('opacity-100', 'scale-100');

      setTimeout(() => {
        banner.classList.remove('opacity-100', 'scale-100');
        banner.classList.add('opacity-0', 'scale-90');
      }, 2400);
    }

    function startStage(index) {
      state.stageIndex = index;
      const stageData = STAGES[index];

      state.spawnQueue = [...stageData.enemies];
      state.spawnTimer = 0.5;
      state.bossReinforceTimer = 7.5;

      // Recupera 25% de vida ao iniciar nova fase
      state.player.hp = Math.min(state.player.maxHp, state.player.hp + Math.round(state.player.maxHp * 0.25));

      document.getElementById('stage-title').textContent = `FASE ${stageData.stage}/10`;
      document.getElementById('stage-subtitle').textContent = stageData.name;
      document.getElementById('boss-hud').classList.add('hidden');

      showBanner(`SETOR ${stageData.stage}/10`, stageData.name.toUpperCase(), stageData.desc);
      updateHUD();
    }

    function spawnEnemyImmediate(type, position) {
      const enemy = createAlienWrench(type);
      enemy.mesh.position.set(position.x, 0, position.z);
      scene.add(enemy.mesh);
      state.enemies.push(enemy);

      if (enemy.isBoss) {
        const bossHud = document.getElementById('boss-hud');
        bossHud.classList.remove('hidden');
        document.getElementById('boss-name').textContent = `⚠️ ${enemy.name}`;
        document.getElementById('boss-hp-text').textContent = `${enemy.hp}/${enemy.maxHp}`;
        document.getElementById('boss-hp-bar').style.width = '100%';
      }

      spawnParticles(enemy.mesh.position, 0x4ade80, 14, 6);
    }

    function spawnNextEnemy() {
      if (state.spawnQueue.length === 0) return;

      const type = state.spawnQueue.shift();
      const bounds = getSectorBounds(state.stageIndex);
      const dropX = (Math.random() - 0.5) * (SHIP_HALF_WIDTH * 1.5);
      const dropZ = Math.max(
        bounds.zMin + 4,
        Math.min(bounds.zMax - 4, astronaut.mesh.position.z - (10 + Math.random() * 14))
      );
      const dropPos = new THREE.Vector3(dropX, 0, dropZ);

      const ufo = createEnemyUFO(dropPos, type);
      state.ufos.push(ufo);
    }

    // Resolve colisão de círculo contra os caixotes/consoles da nave
    function resolveObstacleCollisions(pos, radius) {
      for (let i = 0; i < state.obstacles.length; i++) {
        const obs = state.obstacles[i];
        if (Math.abs(pos.z - obs.z) > 8) continue;

        const closestX = Math.max(obs.x - obs.halfW, Math.min(pos.x, obs.x + obs.halfW));
        const closestZ = Math.max(obs.z - obs.halfD, Math.min(pos.z, obs.z + obs.halfD));
        const dx = pos.x - closestX;
        const dz = pos.z - closestZ;
        const distSq = dx * dx + dz * dz;

        if (distSq < radius * radius) {
          const dist = Math.sqrt(distSq);
          if (dist > 0.0001) {
            const overlap = radius - dist;
            pos.x += (dx / dist) * overlap;
            pos.z += (dz / dist) * overlap;
          } else {
            pos.z += radius;
          }
        }
      }
    }

    function bulletHitsObstacle(pos, radius = 0.25) {
      for (let i = 0; i < state.obstacles.length; i++) {
        const obs = state.obstacles[i];
        if (Math.abs(pos.z - obs.z) > 6) continue;
        if (
          pos.x + radius > obs.x - obs.halfW &&
          pos.x - radius < obs.x + obs.halfW &&
          pos.z + radius > obs.z - obs.halfD &&
          pos.z - radius < obs.z + obs.halfD
        ) {
          return true;
        }
      }
      return false;
    }

    // =========================================================================
    // 10. LOJA DE ARMAS E MELHORIAS (UI INTERATIVA)
    // =========================================================================
    function equipWeapon(id) {
      state.currentWeapon = id;
      const w = WEAPONS[id];
      astronaut.gunBarrel.material.color.setHex(w.color);
      renderWeaponBar();
      renderShop();
    }

    function buyWeapon(id) {
      const w = WEAPONS[id];
      if (state.unlockedWeapons.includes(id)) {
        equipWeapon(id);
        return;
      }
      if (state.coins >= w.price) {
        state.coins -= w.price;
        state.unlockedWeapons.push(id);
        equipWeapon(id);
        sfx.playBuy();
        updateHUD();
        renderShop();
      }
    }

    function buyUpgrade(type) {
      if (type === 'hp') {
        const cost = state.upgrades.maxHpLevel * 90;
        if (state.coins >= cost) {
          state.coins -= cost;
          state.upgrades.maxHpLevel++;
          state.player.maxHp += 30;
          state.player.hp = state.player.maxHp;
          sfx.playBuy();
        }
      } else if (type === 'speed') {
        const cost = state.upgrades.speedLevel * 100;
        if (state.coins >= cost && state.upgrades.speedLevel < 5) {
          state.coins -= cost;
          state.upgrades.speedLevel++;
          state.player.speed += 1.4;
          sfx.playBuy();
        }
      } else if (type === 'heal') {
        const cost = 50;
        if (state.coins >= cost && state.player.hp < state.player.maxHp) {
          state.coins -= cost;
          state.player.hp = state.player.maxHp;
          sfx.playBuy();
        }
      } else if (type === 'ship') {
        const cost = state.upgrades.shipLevel * 110;
        if (state.coins >= cost && state.upgrades.shipLevel < 5) {
          state.coins -= cost;
          state.upgrades.shipLevel++;
          state.player.airstrikeMaxCooldown = Math.max(6.0, state.player.airstrikeMaxCooldown - 1.5);
          state.player.airstrikeCooldown = 0;
          sfx.playBuy();
        }
      }
      updateHUD();
      renderShop();
    }

    function renderWeaponBar() {
      const bar = document.getElementById('weapon-bar');
      bar.innerHTML = '';

      WEAPONS.forEach((w, idx) => {
        const unlocked = state.unlockedWeapons.includes(idx);
        const active = state.currentWeapon === idx;

        const btn = document.createElement('button');
        btn.className = `h-12 rounded-xl border-2 flex flex-col items-center justify-center relative transition cursor-pointer ${
          active
            ? 'bg-orange-500/35 border-orange-400 text-white shadow-lg shadow-orange-500/25 scale-105'
            : unlocked
            ? 'bg-slate-900/85 border-cyan-500/35 text-slate-100'
            : 'bg-slate-950/75 border-slate-800 text-slate-500 opacity-55'
        }`;

        btn.innerHTML = `
          <span class="text-lg leading-none">${unlocked ? w.icon : '🔒'}</span>
          <span class="font-sci text-[8px] font-black mt-0.5 ${active ? 'text-orange-300' : 'text-amber-300'}">
            ${unlocked ? `S${idx + 1}` : `$${w.price}`}
          </span>
        `;

        if (unlocked) {
          btn.onclick = () => equipWeapon(idx);
        } else {
          btn.onclick = () => toggleShop(true);
        }
        bar.appendChild(btn);
      });
    }

    function renderShop() {
      document.getElementById('shop-coins').textContent = state.coins;
      const grid = document.getElementById('shop-weapons-grid');
      grid.innerHTML = '';

      WEAPONS.forEach((w) => {
        const unlocked = state.unlockedWeapons.includes(w.id);
        const equipped = state.currentWeapon === w.id;
        const canAfford = state.coins >= w.price;
        const powerPct = Math.min(100, Math.round(((w.damage * w.count) / 125) * 100));
        const ratePct = Math.min(100, Math.round((0.085 / w.cooldown) * 100));

        const card = document.createElement('div');
        card.className = `slot-card rounded-2xl p-3 flex flex-col items-center text-center justify-between ${
          equipped ? 'slot-equipped' : !unlocked ? 'slot-locked' : ''
        }`;

        let btnHtml = '';
        if (equipped) {
          btnHtml = `<button disabled class="w-full py-1.5 rounded-xl bg-emerald-600/35 border border-emerald-400/60 text-emerald-300 font-sci text-[10px] font-black">✔ EM USO</button>`;
        } else if (unlocked) {
          btnHtml = `<button onclick="equipWeapon(${w.id})" class="w-full py-1.5 rounded-xl btn-cyan text-white font-sci text-[10px] font-black cursor-pointer">EQUIPAR</button>`;
        } else {
          btnHtml = `<button onclick="buyWeapon(${w.id})" ${canAfford ? '' : 'disabled'} class="w-full py-1.5 rounded-xl font-sci text-[10px] font-black ${
            canAfford ? 'btn-sci text-white cursor-pointer' : 'bg-slate-800 text-slate-500 cursor-not-allowed'
          }">💰 ${w.price}</button>`;
        }

        card.innerHTML = `
          <div class="w-12 h-12 rounded-2xl bg-slate-900/90 border border-slate-700/80 flex items-center justify-center text-2xl mb-1.5 shadow-inner">
            ${w.icon}
          </div>
          <div class="font-sci text-[10px] font-black text-white truncate w-full mb-1.5">${w.name}</div>
          <div class="w-full space-y-1 mb-2.5">
            <div class="flex items-center gap-1 text-[8px] font-sci text-orange-300">
              <span>💥</span>
              <div class="flex-1 h-1.5 bg-slate-950 rounded-full overflow-hidden">
                <div class="h-full bg-orange-400" style="width:${powerPct}%"></div>
              </div>
            </div>
            <div class="flex items-center gap-1 text-[8px] font-sci text-cyan-300">
              <span>⚡</span>
              <div class="flex-1 h-1.5 bg-slate-950 rounded-full overflow-hidden">
                <div class="h-full bg-cyan-400" style="width:${ratePct}%"></div>
              </div>
            </div>
          </div>
          ${btnHtml}
        `;
        grid.appendChild(card);
      });

      const upGrid = document.getElementById('shop-upgrades-grid');
      const hpCost = state.upgrades.maxHpLevel * 90;
      const spdCost = state.upgrades.speedLevel * 100;
      const shipCost = state.upgrades.shipLevel * 110;
      const healCost = 50;

      upGrid.innerHTML = `
        <div class="slot-card rounded-2xl p-3 flex flex-col items-center text-center justify-between">
          <div class="w-11 h-11 rounded-2xl bg-slate-900/90 border border-amber-500/40 flex items-center justify-center text-2xl mb-1">🚀</div>
          <div class="font-sci text-[10px] font-black text-amber-300 mb-1">NAVE • NV.${state.upgrades.shipLevel}/5</div>
          <button onclick="buyUpgrade('ship')" ${state.coins >= shipCost && state.upgrades.shipLevel < 5 ? '' : 'disabled'} class="w-full py-1.5 rounded-xl font-sci text-[10px] font-black ${
            state.coins >= shipCost && state.upgrades.shipLevel < 5 ? 'btn-sci text-white cursor-pointer' : 'bg-slate-800 text-slate-500 cursor-not-allowed'
          }">${state.upgrades.shipLevel >= 5 ? 'MAX' : `💰 ${shipCost}`}</button>
        </div>

        <div class="slot-card rounded-2xl p-3 flex flex-col items-center text-center justify-between">
          <div class="w-11 h-11 rounded-2xl bg-slate-900/90 border border-cyan-500/40 flex items-center justify-center text-2xl mb-1">🛡️</div>
          <div class="font-sci text-[10px] font-black text-cyan-300 mb-1">TRAJE • NV.${state.upgrades.maxHpLevel}</div>
          <button onclick="buyUpgrade('hp')" ${state.coins >= hpCost ? '' : 'disabled'} class="w-full py-1.5 rounded-xl font-sci text-[10px] font-black ${
            state.coins >= hpCost ? 'btn-cyan text-white cursor-pointer' : 'bg-slate-800 text-slate-500 cursor-not-allowed'
          }">💰 ${hpCost}</button>
        </div>

        <div class="slot-card rounded-2xl p-3 flex flex-col items-center text-center justify-between">
          <div class="w-11 h-11 rounded-2xl bg-slate-900/90 border border-orange-500/40 flex items-center justify-center text-2xl mb-1">🥾</div>
          <div class="font-sci text-[10px] font-black text-orange-300 mb-1">VELOZ • NV.${state.upgrades.speedLevel}/5</div>
          <button onclick="buyUpgrade('speed')" ${state.coins >= spdCost && state.upgrades.speedLevel < 5 ? '' : 'disabled'} class="w-full py-1.5 rounded-xl font-sci text-[10px] font-black ${
            state.coins >= spdCost && state.upgrades.speedLevel < 5 ? 'btn-sci text-white cursor-pointer' : 'bg-slate-800 text-slate-500 cursor-not-allowed'
          }">${state.upgrades.speedLevel >= 5 ? 'MAX' : `💰 ${spdCost}`}</button>
        </div>

        <div class="slot-card rounded-2xl p-3 flex flex-col items-center text-center justify-between">
          <div class="w-11 h-11 rounded-2xl bg-slate-900/90 border border-emerald-500/40 flex items-center justify-center text-2xl mb-1">💊</div>
          <div class="font-sci text-[10px] font-black text-emerald-300 mb-1">REPARO 100%</div>
          <button onclick="buyUpgrade('heal')" ${state.coins >= healCost && state.player.hp < state.player.maxHp ? '' : 'disabled'} class="w-full py-1.5 rounded-xl font-sci text-[10px] font-black ${
            state.coins >= healCost && state.player.hp < state.player.maxHp ? 'btn-cyan text-white cursor-pointer' : 'bg-slate-800 text-slate-500 cursor-not-allowed'
          }">💰 ${healCost}</button>
        </div>
      `;
    }

    function toggleShop(forceOpen = null) {
      const modal = document.getElementById('shop-modal');
      const shouldOpen = forceOpen !== null ? forceOpen : modal.classList.contains('hidden');

      if (shouldOpen) {
        state.paused = true;
        mouse.isDown = false;
        renderShop();
        modal.classList.remove('hidden');
      } else {
        state.paused = false;
        modal.classList.add('hidden');
      }
    }

    window.equipWeapon = equipWeapon;
    window.buyWeapon = buyWeapon;
    window.buyUpgrade = buyUpgrade;

    // =========================================================================
    // 11. ATUALIZAÇÃO DE HUD E FLUXO DO JOGO
    // =========================================================================
    function updateHUD() {
      const hpPct = Math.max(0, (state.player.hp / state.player.maxHp) * 100);
      document.getElementById('hp-bar').style.width = `${hpPct}%`;
      document.getElementById('hp-text').textContent = `${Math.ceil(state.player.hp)}/${state.player.maxHp}`;

      const dashPct = state.player.dashCooldown <= 0
        ? 100
        : Math.max(0, (1 - state.player.dashCooldown / state.player.dashMaxCooldown) * 100);
      document.getElementById('dash-bar').style.width = `${dashPct}%`;
      document.getElementById('dash-status').textContent = state.player.dashCooldown <= 0 ? 'OK' : '...';

      const airPct = state.player.airstrikeCooldown <= 0
        ? 100
        : Math.max(0, (1 - state.player.airstrikeCooldown / state.player.airstrikeMaxCooldown) * 100);
      document.getElementById('airstrike-bar').style.width = `${airPct}%`;
      document.getElementById('airstrike-status').textContent = state.player.airstrikeCooldown <= 0
        ? 'PRONTA'
        : `${Math.ceil(state.player.airstrikeCooldown)}s`;

      const airBtn = document.getElementById('touch-airstrike');
      if (airBtn) {
        airBtn.style.opacity = state.player.airstrikeCooldown <= 0 ? '1' : '0.45';
      }

      document.getElementById('coin-count').textContent = state.coins;
      const pendingFromUfos = state.ufos.filter(u => !u.hasDropped).length;
      document.getElementById('enemies-left').textContent = state.enemies.length + state.spawnQueue.length + pendingFromUfos;
    }

    function triggerGameOver(victory) {
      state.running = false;
      state.paused = true;
      mouse.isDown = false;
      touchState.fireDown = false;

      const modal = document.getElementById('end-modal');
      document.getElementById('end-icon').textContent = victory ? '🏆' : '💥';
      document.getElementById('end-title').textContent = victory ? 'ESCAPOU DA NAVE!' : 'TRAJE DESTRUÍDO!';

      document.getElementById('end-stage').textContent = `${state.stageIndex + 1}/10`;
      document.getElementById('end-kills').textContent = state.kills;
      document.getElementById('end-coins').textContent = state.totalCoinsEarned;

      modal.classList.remove('hidden');
    }

    function resetGame() {
      state.enemies.forEach(e => scene.remove(e.mesh));
      state.ufos.forEach(u => scene.remove(u.mesh));
      state.bullets.forEach(b => scene.remove(b.mesh));
      state.enemyBullets.forEach(b => scene.remove(b.mesh));
      state.coinsList.forEach(c => scene.remove(c.mesh));
      state.particles.forEach(p => scene.remove(p.mesh));

      state.enemies = [];
      state.ufos = [];
      state.bullets = [];
      state.enemyBullets = [];
      state.coinsList = [];
      state.particles = [];

      state.stageIndex = 0;
      state.coins = 0;
      state.totalCoinsEarned = 0;
      state.kills = 0;
      state.unlockedWeapons = [0];
      state.currentWeapon = 0;
      state.upgrades = { maxHpLevel: 1, speedLevel: 1, shipLevel: 1 };

      state.player.maxHp = 100;
      state.player.hp = 100;
      state.player.speed = 11.5;
      state.player.dashCooldown = 0;
      state.player.invulnTime = 0;
      state.player.airstrikeCooldown = 0;
      state.player.airstrikeMaxCooldown = 12.0;

      state.exitUnlocked = false;
      if (state.exitDoor) {
        state.exitDoor.leftLeaf.position.x = -4.5;
        state.exitDoor.rightLeaf.position.x = 4.5;
        state.exitDoor.leafMat.color.setHex(0xdc2626);
        state.exitDoor.leafMat.emissive.setHex(0x991b1b);
      }

      astronaut.mesh.position.set(0, 0, SHIP_START_Z);
      equipWeapon(0);

      document.getElementById('end-modal').classList.add('hidden');
      document.getElementById('shop-modal').classList.add('hidden');
      document.getElementById('start-screen').classList.add('hidden');
      document.getElementById('hud').classList.remove('hidden');

      state.running = true;
      state.paused = false;
      startStage(0);
    }

    document.getElementById('btn-start-game').addEventListener('click', () => {
      sfx.init();
      resizeRenderer();
      resetGame();
    });

    document.getElementById('btn-restart-game').addEventListener('click', () => {
      sfx.init();
      resetGame();
    });

    document.getElementById('btn-open-shop').addEventListener('click', () => {
      sfx.init();
      toggleShop(true);
    });

    document.getElementById('btn-close-shop').addEventListener('click', () => {
      toggleShop(false);
    });

    document.getElementById('btn-mute').addEventListener('click', () => {
      sfx.init();
      const muted = sfx.toggleMute();
      document.getElementById('mute-icon').textContent = muted ? '🔇' : '🔊';
    });

    // =========================================================================
    // 12. LOOP PRINCIPAL DE ANIMAÇÃO E FÍSICA
    // =========================================================================
    const clock = new THREE.Clock();

    function animate() {
      requestAnimationFrame(animate);

      const dt = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.getElapsedTime();

      // Nave de Escolta acompanhando o astronauta pelo lado de fora das janelas
      if (playerShip.isAttacking) {
        playerShip.attackTimer -= dt;
        const flyZ = astronaut.mesh.position.z - Math.sin((1.6 - playerShip.attackTimer) * Math.PI) * 18;
        playerShip.mesh.position.set(-SHIP_HALF_WIDTH - 4.5, 5.2, flyZ);
        playerShip.mesh.lookAt(0, 2.0, flyZ - 8);
        if (playerShip.attackTimer <= 0) {
          playerShip.isAttacking = false;
        }
      } else {
        playerShip.mesh.position.lerp(
          new THREE.Vector3(-SHIP_HALF_WIDTH - 6.5, 3.6 + Math.sin(elapsed * 2.5) * 0.35, astronaut.mesh.position.z - 4),
          4 * dt
        );
        playerShip.mesh.lookAt(-SHIP_HALF_WIDTH - 6.5, 3.6, astronaut.mesh.position.z - 25);
      }

      if (state.running && !state.paused) {
        let moveX = 0;
        let moveZ = 0;
        if (keys['KeyW'] || keys['ArrowUp']) moveZ -= 1;
        if (keys['KeyS'] || keys['ArrowDown']) moveZ += 1;
        if (keys['KeyA'] || keys['ArrowLeft']) moveX -= 1;
        if (keys['KeyD'] || keys['ArrowRight']) moveX += 1;

        if (touchMove.active) {
          moveX = touchMove.x;
          moveZ = touchMove.z;
        }

        const moveVec = new THREE.Vector3(moveX, 0, moveZ);
        if (moveVec.lengthSq() > 0) {
          if (moveVec.lengthSq() > 1) moveVec.normalize();
          const currentSpeed = state.player.dashTime > 0 ? state.player.speed * 2.4 : state.player.speed;
          astronaut.mesh.position.addScaledVector(moveVec, currentSpeed * dt);

          astronaut.leftLeg.rotation.x = Math.sin(elapsed * 14) * 0.6;
          astronaut.rightLeg.rotation.x = -Math.sin(elapsed * 14) * 0.6;
          astronaut.mesh.position.y = Math.abs(Math.sin(elapsed * 14)) * 0.12;
        } else {
          astronaut.leftLeg.rotation.x *= 0.8;
          astronaut.rightLeg.rotation.x *= 0.8;
          astronaut.mesh.position.y *= 0.8;
        }

        // Limites laterais e do setor atual da nave
        const bounds = getSectorBounds(state.stageIndex);
        const minAllowedZ = state.exitUnlocked ? SHIP_END_Z - 5 : bounds.zMin;
        const maxAllowedZ = SHIP_START_Z + 5;

        astronaut.mesh.position.x = Math.max(-SHIP_HALF_WIDTH + 1.3, Math.min(SHIP_HALF_WIDTH - 1.3, astronaut.mesh.position.x));
        astronaut.mesh.position.z = Math.max(minAllowedZ, Math.min(maxAllowedZ, astronaut.mesh.position.z));

        // Colisão com caixotes e consoles da nave
        resolveObstacleCollisions(astronaut.mesh.position, 0.72);

        // Animação e chegada na Porta de Emergência (Fim do Jogo)
        if (state.exitUnlocked && state.exitDoor) {
          state.exitDoor.leftLeaf.position.x = THREE.MathUtils.lerp(state.exitDoor.leftLeaf.position.x, -11.5, 2.5 * dt);
          state.exitDoor.rightLeaf.position.x = THREE.MathUtils.lerp(state.exitDoor.rightLeaf.position.x, 11.5, 2.5 * dt);
          if (astronaut.mesh.position.z <= state.exitDoor.z + 1.2) {
            triggerGameOver(true);
            return;
          }
        }

        if (state.player.dashTime > 0) state.player.dashTime -= dt;
        if (state.player.dashCooldown > 0) state.player.dashCooldown -= dt;
        if (state.player.invulnTime > 0) state.player.invulnTime -= dt;
        if (state.player.shootCooldown > 0) state.player.shootCooldown -= dt;
        if (state.player.airstrikeCooldown > 0) state.player.airstrikeCooldown -= dt;

        const usingTouchOrAuto = touchMove.active || touchState.fireDown || state.autoFire;
        if (usingTouchOrAuto && state.enemies.length > 0) {
          let nearest = state.enemies[0];
          let minD = Infinity;
          state.enemies.forEach(e => {
            const d = e.mesh.position.distanceToSquared(astronaut.mesh.position);
            if (d < minD) { minD = d; nearest = e; }
          });
          aimPoint.copy(nearest.mesh.position);
        } else if (usingTouchOrAuto && moveVec.lengthSq() > 0.01) {
          aimPoint.copy(astronaut.mesh.position).addScaledVector(moveVec, 8);
        } else if (!usingTouchOrAuto) {
          raycaster.setFromCamera(mouse, camera);
          raycaster.ray.intersectPlane(groundPlane, aimPoint);
        }

        const lookTarget = new THREE.Vector3(aimPoint.x, astronaut.mesh.position.y, aimPoint.z);
        astronaut.mesh.lookAt(lookTarget);

        if (mouse.isDown || keys['Space'] || touchState.fireDown || (state.autoFire && state.enemies.length > 0)) {
          shootWeapon();
        }

        // Câmera segue o astronauta avançando pelo corredor da nave
        const desiredCamPos = new THREE.Vector3(
          astronaut.mesh.position.x * 0.55,
          24.5,
          astronaut.mesh.position.z + 19.5
        );
        camera.position.lerp(desiredCamPos, 6 * dt);
        camera.lookAt(
          astronaut.mesh.position.x * 0.5,
          0.8,
          astronaut.mesh.position.z - 4.5
        );

        const pendingUfos = state.ufos.filter(u => !u.hasDropped).length;
        const activeBoss = state.enemies.find(e => e.isBoss);

        // Chefão Final na Fase 10 convoca reforços alienígenas continuamente
        if (activeBoss && state.stageIndex === 9) {
          state.bossReinforceTimer -= dt;
          if (state.bossReinforceTimer <= 0 && state.enemies.length < 6) {
            const types = ['phillips', 'shooter', 'box'];
            state.spawnQueue.push(types[Math.floor(Math.random() * types.length)]);
            state.spawnQueue.push('phillips');
            state.bossReinforceTimer = 8.5;
          }
        }

        if (state.spawnQueue.length > 0) {
          state.spawnTimer -= dt;
          if (state.spawnTimer <= 0) {
            spawnNextEnemy();
            state.spawnTimer = Math.max(0.75, 1.55 - state.stageIndex * 0.08);
          }
        } else if (state.enemies.length === 0 && pendingUfos === 0 && !state.exitUnlocked) {
          sfx.playStageClear();
          if (state.stageIndex < STAGES.length - 1) {
            const nextIdx = state.stageIndex + 1;
            startStage(nextIdx);
            if (nextIdx % 2 === 0) {
              toggleShop(true);
            }
          } else {
            // Fase 10 limpa: Abre a Porta de Emergência no final da nave!
            state.exitUnlocked = true;
            if (state.exitDoor) {
              state.exitDoor.leafMat.color.setHex(0x22c55e);
              state.exitDoor.leafMat.emissive.setHex(0x16a34a);
            }
            showBanner('SAÍDA LIBERADA!', 'PORTA DE EMERGÊNCIA', 'Corra até a porta verde no final!');
          }
        }

        for (let i = state.ufos.length - 1; i >= 0; i--) {
          const u = state.ufos[i];
          u.mesh.rotation.y += 3.2 * dt;

          if (u.phase === 'entering') {
            u.beam.visible = false;
            u.mesh.position.lerp(u.hoverPos, 4.5 * dt);
            if (u.mesh.position.distanceTo(u.hoverPos) < 0.8) {
              u.phase = 'beaming';
              u.timer = 0.7;
              u.beam.visible = true;
              sfx.playUfoBeam();
            }
          } else if (u.phase === 'beaming') {
            u.timer -= dt;
            u.beam.material.opacity = 0.22 + Math.sin(elapsed * 20) * 0.12;
            if (u.timer <= 0 && !u.hasDropped) {
              u.hasDropped = true;
              spawnEnemyImmediate(u.enemyType, u.dropPos);
              u.phase = 'leaving';
              u.beam.visible = false;
            }
          } else if (u.phase === 'leaving') {
            u.mesh.position.lerp(u.exitPos, 2.2 * dt);
            if (u.mesh.position.distanceTo(u.exitPos) < 2.0) {
              scene.remove(u.mesh);
              state.ufos.splice(i, 1);
            }
          }
        }

        for (let i = state.bullets.length - 1; i >= 0; i--) {
          const b = state.bullets[i];
          b.mesh.position.addScaledVector(b.dir, b.speed * dt);
          b.life -= dt;

          if (bulletHitsObstacle(b.mesh.position, 0.25)) {
            spawnParticles(b.mesh.position, b.color, 4, 4);
            scene.remove(b.mesh);
            state.bullets.splice(i, 1);
            continue;
          }

          let hit = false;
          for (let j = state.enemies.length - 1; j >= 0; j--) {
            const e = state.enemies[j];
            const dist = Math.hypot(b.mesh.position.x - e.mesh.position.x, b.mesh.position.z - e.mesh.position.z);

            if (dist < e.radius + 0.4) {
              hit = true;
              sfx.playHitMetal();

              if (b.aoe > 0) {
                spawnParticles(b.mesh.position, 0xc084fc, 22, 12);
                state.enemies.forEach(other => {
                  const aoeDist = other.mesh.position.distanceTo(b.mesh.position);
                  if (aoeDist <= b.aoe) {
                    other.hp -= b.damage;
                  }
                });
              } else {
                e.hp -= b.damage;
                spawnParticles(b.mesh.position, b.color, 5, 5);
              }
              break;
            }
          }

          if (hit || b.life <= 0) {
            scene.remove(b.mesh);
            state.bullets.splice(i, 1);
          }
        }

        for (let i = state.enemies.length - 1; i >= 0; i--) {
          const e = state.enemies[i];

          if (e.hp <= 0) {
            sfx.playExplosion();
            spawnParticles(e.mesh.position, 0xf97316, e.isBoss ? 35 : 14, e.isBoss ? 14 : 8);
            spawnCoins(e.mesh.position, e.coins);
            state.kills++;

            if (e.isBoss) {
              document.getElementById('boss-hud').classList.add('hidden');
            }

            scene.remove(e.mesh);
            state.enemies.splice(i, 1);
            continue;
          }

          if (e.isBoss) {
            document.getElementById('boss-hp-text').textContent = `${Math.max(0, e.hp)} / ${e.maxHp}`;
            document.getElementById('boss-hp-bar').style.width = `${Math.max(0, (e.hp / e.maxHp) * 100)}%`;
          }

          const toPlayer = new THREE.Vector3().subVectors(astronaut.mesh.position, e.mesh.position);
          toPlayer.y = 0;
          const distToPlayer = toPlayer.length();
          if (distToPlayer > 0.01) toPlayer.normalize();

          // Investida veloz do Chefão Final (Fase 10)
          if (e.type === 'boss_omega') {
            e.dashTimer -= dt;
            if (e.dashTimer <= 0) {
              e.dashBurst = 0.45;
              e.dashTimer = 3.8;
              spawnParticles(e.mesh.position, 0xf43f5e, 12, 8);
            }
            if (e.dashBurst > 0) e.dashBurst -= dt;
          }

          const moveSpeed = e.dashBurst > 0 ? e.speed * 2.5 : e.speed;
          if (e.canShoot && !e.isBoss && distToPlayer < 9.5) {
            e.mesh.position.addScaledVector(toPlayer, -moveSpeed * 0.4 * dt);
          } else {
            e.mesh.position.addScaledVector(toPlayer, moveSpeed * dt);
          }

          e.mesh.position.x = Math.max(-SHIP_HALF_WIDTH + 1.4, Math.min(SHIP_HALF_WIDTH - 1.4, e.mesh.position.x));
          resolveObstacleCollisions(e.mesh.position, e.radius * 0.85);

          e.mesh.position.y = Math.abs(Math.sin(elapsed * 6 + e.bobOffset)) * 0.35;
          e.mesh.rotation.z = Math.sin(elapsed * 7 + e.bobOffset) * 0.14;
          e.mesh.lookAt(astronaut.mesh.position.x, e.mesh.position.y, astronaut.mesh.position.z);

          if (e.canShoot) {
            e.shootTimer -= dt;
            if (e.shootTimer <= 0) {
              if (e.type === 'boss_omega') {
                const baseAng = Math.atan2(toPlayer.x, toPlayer.z);
                [-0.45, -0.22, 0, 0.22, 0.45].forEach(offset => {
                  const d = new THREE.Vector3(Math.sin(baseAng + offset), 0, Math.cos(baseAng + offset));
                  spawnEnemyBullet(e.mesh.position, d, Math.round(e.damage * 0.65));
                });
                e.shootTimer = 1.45;
              } else if (e.isBoss) {
                const baseAng = Math.atan2(toPlayer.x, toPlayer.z);
                [-0.28, 0, 0.28].forEach(offset => {
                  const d = new THREE.Vector3(Math.sin(baseAng + offset), 0, Math.cos(baseAng + offset));
                  spawnEnemyBullet(e.mesh.position, d, Math.round(e.damage * 0.65));
                });
                e.shootTimer = 1.8;
              } else {
                spawnEnemyBullet(e.mesh.position, toPlayer.clone(), e.damage);
                e.shootTimer = 2.4;
              }
            }
          }

          if (distToPlayer < e.radius + 0.65 && state.player.invulnTime <= 0) {
            state.player.hp -= e.damage;
            state.player.invulnTime = 0.75;
            sfx.playPlayerHurt();
            spawnParticles(astronaut.mesh.position, 0xef4444, 10, 6);

            astronaut.mesh.position.addScaledVector(toPlayer, -1.2);
            resolveObstacleCollisions(astronaut.mesh.position, 0.72);

            if (state.player.hp <= 0) {
              state.player.hp = 0;
              updateHUD();
              triggerGameOver(false);
              return;
            }
          }
        }

        for (let i = state.enemyBullets.length - 1; i >= 0; i--) {
          const eb = state.enemyBullets[i];
          eb.mesh.position.addScaledVector(eb.dir, eb.speed * dt);
          eb.life -= dt;

          // Obstáculos bloqueiam os tiros dos ETs-Chave!
          if (bulletHitsObstacle(eb.mesh.position, 0.25)) {
            spawnParticles(eb.mesh.position, 0xf43f5e, 5, 4);
            scene.remove(eb.mesh);
            state.enemyBullets.splice(i, 1);
            continue;
          }

          const dist = Math.hypot(eb.mesh.position.x - astronaut.mesh.position.x, eb.mesh.position.z - astronaut.mesh.position.z);
          if (dist < 0.8 && state.player.invulnTime <= 0) {
            state.player.hp -= eb.damage;
            state.player.invulnTime = 0.65;
            sfx.playPlayerHurt();
            spawnParticles(astronaut.mesh.position, 0xf43f5e, 8, 5);
            scene.remove(eb.mesh);
            state.enemyBullets.splice(i, 1);

            if (state.player.hp <= 0) {
              state.player.hp = 0;
              updateHUD();
              triggerGameOver(false);
              return;
            }
            continue;
          }

          if (eb.life <= 0) {
            scene.remove(eb.mesh);
            state.enemyBullets.splice(i, 1);
          }
        }

        for (let i = state.coinsList.length - 1; i >= 0; i--) {
          const c = state.coinsList[i];
          c.age += dt;
          c.mesh.rotation.z += 4.5 * dt;

          if (c.mesh.position.y > 0.45) {
            c.vel.y -= 14 * dt;
            c.mesh.position.addScaledVector(c.vel, dt);
          } else {
            c.mesh.position.y = 0.45 + Math.sin(elapsed * 5 + i) * 0.1;
          }

          const toPlayer = new THREE.Vector3().subVectors(astronaut.mesh.position, c.mesh.position);
          toPlayer.y = 0;
          const dist = toPlayer.length();

          if (dist < state.player.magnetRadius) {
            toPlayer.normalize();
            c.mesh.position.addScaledVector(toPlayer, 16 * dt);
          }

          if (dist < 1.05) {
            state.coins += c.value;
            state.totalCoinsEarned += c.value;
            sfx.playCoin();
            scene.remove(c.mesh);
            state.coinsList.splice(i, 1);
          }
        }

        for (let i = state.particles.length - 1; i >= 0; i--) {
          const p = state.particles[i];
          p.life -= dt;
          p.vel.y -= 15 * dt;
          p.mesh.position.addScaledVector(p.vel, dt);
          p.mesh.scale.setScalar(Math.max(0.01, p.life * 1.8));
          if (p.life <= 0) {
            scene.remove(p.mesh);
            state.particles.splice(i, 1);
          }
        }

        updateHUD();
      } else if (!state.running) {
        camera.position.x = Math.sin(elapsed * 0.35) * 8;
        camera.position.z = SHIP_START_Z + 18;
        camera.position.y = 14;
        camera.lookAt(0, 2, SHIP_START_Z - 25);
      }

      renderer.render(scene, camera);
    }

    function resizeRenderer() {
      const size = getViewportSize();
      if (!size.width || !size.height) return;
      camera.aspect = size.width / size.height;
      camera.updateProjectionMatrix();
      renderer.setSize(size.width, size.height);
    }
    window.addEventListener('resize', resizeRenderer);
    window.addEventListener('orientationchange', () => setTimeout(resizeRenderer, 250));

    // Gerador de pacote .ZIP contendo index.html, style.css e script.js separados
    async function downloadProjectZip() {
      if (typeof JSZip === 'undefined') return;
      const zip = new JSZip();

      const cssEl = document.getElementById('game-styles');
      const jsEl = document.getElementById('game-script');
      const cssContent = cssEl ? cssEl.textContent.trim() : '';
      const jsContent = jsEl ? jsEl.textContent.trim() : '';

      const cloneDoc = document.documentElement.cloneNode(true);
      const cloneStyle = cloneDoc.querySelector('#game-styles');
      if (cloneStyle) {
        const linkEl = document.createElement('link');
        linkEl.rel = 'stylesheet';
        linkEl.href = 'style.css';
        cloneStyle.replaceWith(linkEl);
      }

      const cloneScript = cloneDoc.querySelector('#game-script');
      if (cloneScript) {
        const scriptEl = document.createElement('script');
        scriptEl.src = 'script.js';
        cloneScript.replaceWith(scriptEl);
      }

      // Remove botões de exportação ZIP na versão empacotada limpa
      cloneDoc.querySelectorAll('#btn-download-zip, #btn-download-zip-end, script[src*="jszip"]').forEach(el => el.remove());

      const htmlContent = '<!DOCTYPE html>\n' + cloneDoc.outerHTML;

      zip.file('index.html', htmlContent);
      zip.file('style.css', cssContent);
      zip.file('script.js', jsContent);

      const blob = await zip.generateAsync({ type: 'blob' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'AstroChave3D.zip';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    }

    document.getElementById('btn-download-zip')?.addEventListener('click', downloadProjectZip);
    document.getElementById('btn-download-zip-end')?.addEventListener('click', downloadProjectZip);

    // Inicia já (script no fim do body = DOM pronto). NÃO esperar window.onload:
    // fontes/CDN lentos atrasavam o load e o canvas ficava preto com o HUD aparecendo.
    renderWeaponBar();
    resizeRenderer();
    animate();
    setTimeout(resizeRenderer, 300);
    window.addEventListener('load', resizeRenderer);