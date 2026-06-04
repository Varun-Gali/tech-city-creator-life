/* ═══════════════════════════════════════════════
   Tech City: Creator Life — Three.js 3D City
═══════════════════════════════════════════════ */
'use strict';

class City3D {
  constructor(canvasId) {
    this.canvas       = document.getElementById(canvasId);
    this.clock        = { t: 0 };
    this.markerGroups = [];
    this.mouse        = new THREE.Vector2(-999, -999);
    this.raycaster    = new THREE.Raycaster();
    this.orb          = { theta: 0.6, phi: 0.55, r: 140 };
    this.drag         = { active: false, x: 0, y: 0 };
    this.targetOrb    = { theta: 0.6, phi: 0.55, r: 140 };
    this.isNight      = false;
    this._build();
  }

  /* ─── Initialise ──────────────────────────────── */
  _build() {
    this._initRenderer();
    this._initScene();
    this._initCamera();
    this._initLights();
    this._buildCity();
    this._buildMarkers();
    this._bindInputs();
    this._resize();
    window.addEventListener('resize', () => this._resize());
    this._loop();
  }

  /* ─── Renderer ────────────────────────────────── */
  _initRenderer() {
    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvas, antialias: true, alpha: true
    });
    this.renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type    = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.1;
  }

  /* ─── Scene ───────────────────────────────────── */
  _initScene() {
    this.scene = new THREE.Scene();
    this.scene.fog = new THREE.FogExp2(0xC5D8F0, 0.007);
  }

  /* ─── Camera ──────────────────────────────────── */
  _initCamera() {
    const w = this.canvas.clientWidth  || 600;
    const h = this.canvas.clientHeight || 450;
    this.camera = new THREE.PerspectiveCamera(42, w / h, 1, 800);
    this._applyCameraPos();
  }

  _applyCameraPos() {
    const { theta, phi, r } = this.orb;
    this.camera.position.set(
      r * Math.sin(phi) * Math.cos(theta),
      r * Math.cos(phi),
      r * Math.sin(phi) * Math.sin(theta)
    );
    this.camera.lookAt(0, 4, 0);
  }

  /* ─── Lights ──────────────────────────────────── */
  _initLights() {
    // Ambient
    this.ambientLight = new THREE.AmbientLight(0xDDE8F5, 1.0);
    this.scene.add(this.ambientLight);

    // Sun (key light)
    this.sunLight = new THREE.DirectionalLight(0xFFF5E0, 1.6);
    this.sunLight.position.set(60, 110, 50);
    this.sunLight.castShadow = true;
    const sc = this.sunLight.shadow.camera;
    sc.near = 1; sc.far = 400;
    sc.left = -90; sc.right = 90; sc.top = 90; sc.bottom = -90;
    this.sunLight.shadow.mapSize.setScalar(2048);
    this.sunLight.shadow.bias = -0.0005;
    this.scene.add(this.sunLight);

    // Fill
    this.fillLight = new THREE.DirectionalLight(0xB0C8FF, 0.4);
    this.fillLight.position.set(-50, 30, -60);
    this.scene.add(this.fillLight);

    // Sky hemisphere
    this.hemi = new THREE.HemisphereLight(0xC8E0FF, 0x80A060, 0.5);
    this.scene.add(this.hemi);
  }

  /* ─── City Build ──────────────────────────────── */
  _buildCity() {
    this._makePlatform();
    this._makeRoads();
    this._makeBuildings();
    this._makePark();
    this._makeLamps();
  }

  /* Helpers */
  _mat(opts) {
    return new THREE.MeshStandardMaterial(opts);
  }
  _physMat(opts) {
    return new THREE.MeshPhysicalMaterial(opts);
  }
  _addMesh(geo, mat, x, y, z, shadow = true) {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x, y, z);
    if (shadow) { m.castShadow = true; m.receiveShadow = true; }
    this.scene.add(m);
    return m;
  }

  /* Platform */
  _makePlatform() {
    const top  = this._mat({ color:0xDEE8F2, roughness:0.75, metalness:0.02 });
    const side = this._mat({ color:0xC8D5E5, roughness:0.85 });
    this._addMesh(new THREE.BoxGeometry(140, 6, 110), top,  0, -3, 0, false);
    this._addMesh(new THREE.BoxGeometry(146, 3, 116), side, 0, -7, 0, false);

    // Grid lines on surface
    const gridMat = new THREE.LineBasicMaterial({ color:0xC0CCD8, transparent:true, opacity:0.5 });
    for (let x = -65; x <= 65; x += 10) {
      const pts = [new THREE.Vector3(x, 0.05, -52), new THREE.Vector3(x, 0.05, 52)];
      this.scene.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), gridMat));
    }
    for (let z = -52; z <= 52; z += 10) {
      const pts = [new THREE.Vector3(-65, 0.05, z), new THREE.Vector3(65, 0.05, z)];
      this.scene.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), gridMat));
    }
  }

  /* Roads */
  _makeRoads() {
    const road = this._mat({ color:0xB2BCC8, roughness:0.95 });
    // H road
    this._addMesh(new THREE.BoxGeometry(140, 0.15, 10), road, 0, 0.1, 0, false);
    // V road
    this._addMesh(new THREE.BoxGeometry(10, 0.15, 110), road, 0, 0.1, 0, false);

    // Dashes
    const dash = new THREE.MeshBasicMaterial({ color:0xFFFFFF });
    for (let x = -60; x <= 60; x += 9) {
      this._addMesh(new THREE.BoxGeometry(4, 0.18, 0.5), dash, x, 0.12, 0, false);
    }
    for (let z = -50; z <= 50; z += 9) {
      this._addMesh(new THREE.BoxGeometry(0.5, 0.18, 4), dash, 0, 0.12, z, false);
    }

    // Intersection markings
    const cross = new THREE.MeshBasicMaterial({ color:0xFFFFEE, transparent:true, opacity:0.7 });
    for (let cx of [-5,5]) {
      for (let cz of [-4,4]) {
        this._addMesh(new THREE.BoxGeometry(2, 0.18, 1), cross, cx, 0.12, cz, false);
      }
    }
  }

  /* Buildings */
  _makeBuildings() {
    const matGlassBlue  = this._physMat({ color:0x8AB8D8, roughness:0.08, metalness:0.15, transparent:true, opacity:0.92 });
    const matGlassWhite = this._physMat({ color:0xDDE8F5, roughness:0.1,  metalness:0.08, transparent:true, opacity:0.95 });
    const matMetalGray  = this._mat({ color:0x7A8A9A, roughness:0.35, metalness:0.6 });
    const matWhite      = this._mat({ color:0xEEF2F8, roughness:0.65, metalness:0.05 });
    const matDark       = this._mat({ color:0x1A2035, roughness:0.4,  metalness:0.35 });
    const matGold       = this._mat({ color:0xD4A847, roughness:0.3,  metalness:0.7  });

    // [x, z, w, h, d, mat]
    const bldgs = [
      // North cluster (Company HQ / Convention)
      [-6,  -38, 14, 68, 12, matGlassBlue ],  // tallest — central HQ
      [ 8,  -36, 10, 52,  9, matGlassWhite],
      [ 22, -36, 11, 58, 10, matGlassBlue ],
      [-20, -36,  9, 44,  9, matGlassWhite],
      [-34, -34,  8, 38,  8, matGlassBlue ],

      // NE cluster (Airport / News HQ)
      [ 38, -32,  9, 48,  9, matMetalGray ],
      [ 48, -28,  8, 36,  8, matGlassBlue ],
      [ 40, -20,  7, 26,  7, matWhite     ],

      // E cluster (Tech Stores)
      [ 50,  -8, 10, 32, 10, matGlassWhite],
      [ 50,   8,  8, 24,  8, matWhite     ],
      [ 48,  22,  9, 20,  9, matMetalGray ],

      // SE cluster (Gaming Arena)
      [ 34,  30, 12, 26, 11, matDark      ],
      [ 22,  34,  8, 18,  7, matDark      ],
      [ 36,  38,  6, 14,  6, matMetalGray ],

      // South cluster (Studio / Ecommerce)
      [  6,  38, 10, 22, 10, matGlassWhite],
      [ -8,  40, 12, 28, 10, matGlassBlue ],
      [-22,  36,  8, 18,  8, matWhite     ],

      // SW cluster (Houses / Luxury)
      [-36,  32,  9, 22,  8, matWhite     ],
      [-46,  26,  7, 18,  7, matWhite     ],
      [-50,  12, 10, 28,  9, matGlassWhite],

      // W cluster (Car dealership)
      [-52,  -2, 10, 16, 10, matMetalGray ],
      [-50, -16,  8, 22,  8, matWhite     ],
      [-44, -30,  7, 30,  7, matGlassBlue ],

      // Mid fill
      [-16,   6,  7, 16,  7, matWhite     ],
      [ 16,   8,  6, 14,  6, matGlassBlue ],
      [  2,  18,  5, 10,  5, matWhite     ],
      [-24,  18,  6, 12,  6, matGlassBlue ],
      [ 28,  16,  5,  8,  5, matWhite     ],
    ];

    bldgs.forEach(([x, z, w, h, d, mat]) => {
      const mesh = this._addMesh(new THREE.BoxGeometry(w, h, d), mat, x, h / 2, z);

      // Window strips (emissive horizontal bands)
      const winMat = new THREE.MeshBasicMaterial({
        color: 0x88AAEE, transparent: true, opacity: 0.28
      });
      for (let yi = 3; yi < h - 2; yi += 5) {
        const wGeo = new THREE.PlaneGeometry(w - 0.8, 1.8);
        // front
        const wf = new THREE.Mesh(wGeo, winMat);
        wf.position.set(x, yi, z + d / 2 + 0.05);
        this.scene.add(wf);
        // back
        const wb = new THREE.Mesh(wGeo, winMat);
        wb.position.set(x, yi, z - d / 2 - 0.05);
        wb.rotation.y = Math.PI;
        this.scene.add(wb);
      }

      // Roof details for tall buildings
      if (h > 40) {
        // Antenna
        const antMat = this._mat({ color:0x8899AA, metalness:0.8, roughness:0.2 });
        this._addMesh(new THREE.CylinderGeometry(0.12, 0.18, 8, 8), antMat, x, h + 4, z, false);
        // Red light
        const rl = new THREE.Mesh(
          new THREE.SphereGeometry(0.28, 8, 8),
          new THREE.MeshBasicMaterial({ color:0xFF2222 })
        );
        rl.position.set(x, h + 8.5, z);
        rl.userData.blink = true;
        this.scene.add(rl);
        this.markerGroups.push(rl); // reuse array for blink updates

        // Roof terrace band
        const topMat = this._mat({ color:0x6688AA, roughness:0.5, metalness:0.4 });
        this._addMesh(new THREE.BoxGeometry(w + 0.4, 0.8, d + 0.4), topMat, x, h + 0.4, z, false);
      }
    });
  }

  /* Park & nature */
  _makePark() {
    const grass = this._mat({ color:0x5CB87A, roughness:0.95 });
    this._addMesh(new THREE.BoxGeometry(32, 0.35, 24), grass, 0, 0.18, 6, false);

    // Pond
    const pondGeo = new THREE.CircleGeometry(6.5, 32);
    this.pondMat  = this._physMat({ color:0x4EA8DC, roughness:0.04, metalness:0.12, transparent:true, opacity:0.88 });
    const pond = new THREE.Mesh(pondGeo, this.pondMat);
    pond.rotation.x = -Math.PI / 2;
    pond.position.set(0, 0.35, 6);
    this.scene.add(pond);
    this.pond = pond;

    // Fountain
    const fMat = this._mat({ color:0xAABBCC, metalness:0.5, roughness:0.3 });
    this._addMesh(new THREE.CylinderGeometry(0.8, 1, 1.5, 16), fMat, 0, 0.76, 6, false);
    this._addMesh(new THREE.CylinderGeometry(0.15, 0.15, 3, 8), fMat, 0, 2.3, 6, false);

    // Trees
    const treePts = [
      [-12,4],[-12,10],[-10,16],[12,3],[12,10],[10,16],
      [-5,2],[5,2],[-5,17],[5,17],[-14,8],[14,8],
      [-8,19],[8,19]
    ];
    treePts.forEach(([x, z]) => this._makeTree(x, z));

    // Park benches
    [[6,2],[6,10],[-4,6],[4,6]].forEach(([x,z]) => this._makeBench(x, z));
  }

  _makeTree(x, z) {
    const trunk  = this._mat({ color:0x7A5020, roughness:0.9 });
    const foliage = this._mat({ color:0x3A9A5A, roughness:0.95 });
    const h  = 2.5 + Math.random() * 1.5;
    const fr = 2.0 + Math.random() * 0.8;
    this._addMesh(new THREE.CylinderGeometry(0.22, 0.30, h, 7), trunk,   x, h / 2,     z);
    this._addMesh(new THREE.SphereGeometry(fr, 9, 8),            foliage, x, h + fr - 0.4, z);
  }

  _makeBench(x, z) {
    const bm = this._mat({ color:0xA07040, roughness:0.8 });
    this._addMesh(new THREE.BoxGeometry(2, 0.2, 0.6), bm, x, 0.6, z, false);
    this._addMesh(new THREE.BoxGeometry(0.15, 0.5, 0.6), bm, x - 0.8, 0.35, z, false);
    this._addMesh(new THREE.BoxGeometry(0.15, 0.5, 0.6), bm, x + 0.8, 0.35, z, false);
  }

  /* Street lamps */
  _makeLamps() {
    const pts = [
      [-12,-2],[ 12,-2],[-2,-12],[2,-12],[-2,12],[2,12],
      [-20,15],[20,15],[-20,-15],[20,-15],
    ];
    pts.forEach(([x, z]) => {
      const poleMat = this._mat({ color:0x8899AA, metalness:0.7, roughness:0.3 });
      this._addMesh(new THREE.CylinderGeometry(0.14,0.14,9,6), poleMat, x, 4.5, z, false);
      const head = new THREE.Mesh(new THREE.SphereGeometry(0.45,8,8), new THREE.MeshBasicMaterial({ color:0xFFEEAA }));
      head.position.set(x, 9.5, z);
      this.scene.add(head);
      const pl = new THREE.PointLight(0xFFEEAA, 0.6, 20);
      pl.position.set(x, 9, z);
      this.scene.add(pl);
    });
  }

  /* ─── Location Markers ────────────────────────── */
  _buildMarkers() {
    // 3D positions for each location
    const pos3D = {
      player_house:   { x:-38, z: 32 },
      creator_studio: { x: -8, z: 40 },
      carter_house:   { x:-26, z: 30 },
      tech_store:     { x: 50, z: -8 },
      pc_store:       { x: 50, z:  8 },
      android_store:  { x: 48, z: 22 },
      news_hq:        { x:  8, z:-36 },
      ecommerce:      { x:  6, z: 38 },
      gaming_arena:   { x: 34, z: 30 },
      convention:     { x: -6, z:-38 },
      airport:        { x: 48, z:-28 },
      luxury_hood:    { x:-50, z: 12 },
      car_dealership: { x:-52, z: -2 },
      company_hq:     { x: 22, z:-36 },
      downtown:       { x:  0, z:  0 },
    };

    LOCATIONS.forEach((loc, i) => {
      const p = pos3D[loc.id];
      if (!p) return;

      const hexColor = parseInt(loc.color.replace('#', ''), 16);
      const group = new THREE.Group();

      // Outer ring
      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(2.8, 0.45, 8, 32),
        new THREE.MeshBasicMaterial({ color: hexColor, transparent:true, opacity:0.9 })
      );
      ring.rotation.x = Math.PI / 2;
      group.add(ring);

      // Inner glow sphere
      const sphere = new THREE.Mesh(
        new THREE.SphereGeometry(1.8, 14, 14),
        new THREE.MeshBasicMaterial({ color: hexColor, transparent:true, opacity:0.55 })
      );
      group.add(sphere);

      // Point light glow
      const glow = new THREE.PointLight(hexColor, 0.8, 16);
      group.add(glow);

      // Estimate height above buildings
      const estH = this._groundHeight(p.x, p.z);
      group.position.set(p.x, estH + 7, p.z);
      group.userData.locationId = loc.id;
      group.userData.baseY      = estH + 7;
      group.userData.idx        = i;

      this.scene.add(group);
      // Only push group children for raycasting (not the blink lights in markerGroups)
      this.markerGroups.push(group);
    });
  }

  _groundHeight(x, z) {
    // Rough height lookup
    if (Math.abs(z) > 32 && Math.abs(x) > 32) return 30;
    if (Math.abs(z) > 32) return 24;
    if (Math.abs(x) > 42) return 14;
    return 8;
  }

  /* ─── Input Handling ──────────────────────────── */
  _bindInputs() {
    const c = this.canvas;

    // Mouse drag
    c.addEventListener('mousedown', e => {
      this.drag.active = true;
      this.drag.x = e.clientX;
      this.drag.y = e.clientY;
    });
    window.addEventListener('mouseup', () => { this.drag.active = false; });
    window.addEventListener('mousemove', e => {
      if (this.drag.active) {
        const dx = e.clientX - this.drag.x;
        const dy = e.clientY - this.drag.y;
        this.targetOrb.theta -= dx * 0.007;
        this.targetOrb.phi    = Math.max(0.15, Math.min(1.4, this.targetOrb.phi + dy * 0.004));
        this.drag.x = e.clientX; this.drag.y = e.clientY;
      }
      // Track for hover
      const r = c.getBoundingClientRect();
      this.mouse.x =  ((e.clientX - r.left) / r.width)  * 2 - 1;
      this.mouse.y = -((e.clientY - r.top)  / r.height) * 2 + 1;
    });

    // Zoom
    c.addEventListener('wheel', e => {
      e.preventDefault();
      this.targetOrb.r = Math.max(55, Math.min(260, this.targetOrb.r + e.deltaY * 0.14));
    }, { passive:false });

    // Click
    c.addEventListener('click', e => {
      if (Math.abs(e.clientX - this.drag.x) < 4 && Math.abs(e.clientY - this.drag.y) < 4) {
        this._handleClick();
      }
    });

    // Touch
    let tx = 0, ty = 0;
    c.addEventListener('touchstart', e => {
      this.drag.active = true;
      tx = e.touches[0].clientX; ty = e.touches[0].clientY;
      this.drag.x = tx; this.drag.y = ty;
    }, { passive:true });
    c.addEventListener('touchend', () => { this.drag.active = false; });
    c.addEventListener('touchmove', e => {
      e.preventDefault();
      const t = e.touches[0];
      const dx = t.clientX - this.drag.x;
      const dy = t.clientY - this.drag.y;
      this.targetOrb.theta -= dx * 0.007;
      this.targetOrb.phi    = Math.max(0.15, Math.min(1.4, this.targetOrb.phi + dy * 0.004));
      this.drag.x = t.clientX; this.drag.y = t.clientY;
    }, { passive:false });
  }

  _handleClick() {
    this.raycaster.setFromCamera(this.mouse, this.camera);
    const objs = this.markerGroups.filter(g => g.userData.locationId);
    const hits  = this.raycaster.intersectObjects(objs, true);
    if (hits.length) {
      let obj = hits[0].object;
      while (obj && !obj.userData.locationId) obj = obj.parent;
      if (obj?.userData.locationId && window.Game) {
        window.Game.visitLocation(obj.userData.locationId);
      }
    }
  }

  /* ─── Render Loop ─────────────────────────────── */
  _loop() {
    requestAnimationFrame(() => this._loop());
    this.clock.t = Date.now() * 0.001;
    const t = this.clock.t;

    // Smooth camera follow
    this.orb.theta += (this.targetOrb.theta - this.orb.theta) * 0.08;
    this.orb.phi   += (this.targetOrb.phi   - this.orb.phi)   * 0.08;
    this.orb.r     += (this.targetOrb.r     - this.orb.r)     * 0.08;
    this._applyCameraPos();

    // Hover detection
    this.raycaster.setFromCamera(this.mouse, this.camera);
    const markerObjs = this.markerGroups.filter(g => g.userData?.locationId);
    const hits = this.raycaster.intersectObjects(markerObjs, true);
    const tooltip = document.getElementById('loc-tooltip');

    if (hits.length) {
      let obj = hits[0].object;
      while (obj && !obj.userData.locationId) obj = obj.parent;
      if (obj?.userData.locationId) {
        const loc = LOCATIONS.find(l => l.id === obj.userData.locationId);
        if (loc && tooltip) {
          tooltip.classList.remove('hidden');
          document.getElementById('lt-icon').textContent = loc.icon;
          document.getElementById('lt-name').textContent = loc.name;
        }
        this.canvas.style.cursor = 'pointer';
      }
    } else {
      tooltip?.classList.add('hidden');
      this.canvas.style.cursor = this.drag.active ? 'grabbing' : 'grab';
    }

    // Animate markers
    markerObjs.forEach((g, i) => {
      g.position.y = g.userData.baseY + Math.sin(t * 1.6 + i * 0.7) * 1.3;
      g.rotation.y = t * 0.5 + i * 0.25;
      // Scale pulse
      const sc = 1 + Math.sin(t * 2 + i) * 0.08;
      g.scale.setScalar(sc);
      // Glow intensity
      const light = g.children.find(c => c.isLight);
      if (light) light.intensity = 0.6 + Math.sin(t * 2 + i) * 0.3;
    });

    // Blink antenna lights
    this.markerGroups.forEach(m => {
      if (m.userData?.blink) {
        m.material.opacity = 0.4 + 0.6 * Math.abs(Math.sin(t * 2.5));
      }
    });

    // Animate pond colour
    if (this.pondMat) {
      const h = 0.58 + Math.sin(t * 0.4) * 0.02;
      this.pondMat.color.setHSL(h, 0.65, 0.44);
    }

    // Day/Night lighting
    if (window.Game) {
      const night = window.Game.state.isNight;
      const ambTarget  = night ? 0.22 : 1.0;
      const sunTarget  = night ? 0.12 : 1.6;
      this.ambientLight.intensity += (ambTarget - this.ambientLight.intensity) * 0.03;
      this.sunLight.intensity     += (sunTarget - this.sunLight.intensity) * 0.03;
      const fogTarget = night ? 0x0D1525 : 0xC5D8F0;
      this.scene.fog.color.lerp(new THREE.Color(fogTarget), 0.02);
      // Window glow at night
      if (night) {
        this.ambientLight.color.lerp(new THREE.Color(0x102040), 0.02);
      } else {
        this.ambientLight.color.lerp(new THREE.Color(0xDDE8F5), 0.02);
      }
    }

    this.renderer.render(this.scene, this.camera);
  }

  /* ─── Resize ──────────────────────────────────── */
  _resize() {
    const w = this.canvas.clientWidth;
    const h = this.canvas.clientHeight;
    if (!w || !h) return;
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
  }

  /* ─── Public Controls ─────────────────────────── */
  zoomIn()      { this.targetOrb.r = Math.max(55,  this.targetOrb.r - 22); }
  zoomOut()     { this.targetOrb.r = Math.min(260, this.targetOrb.r + 22); }
  resetView()   { this.targetOrb = { theta:0.6, phi:0.55, r:140 }; }
  setNight(v)   {
    this.isNight = v;
    this.scene.background = new THREE.Color(v ? 0x050D1A : 0xC5D8F0);
  }
}
