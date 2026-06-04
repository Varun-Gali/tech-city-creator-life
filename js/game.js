/* ═══════════════════════════════════════════════════════
   Tech City: Creator Life — Game Engine v2
   Full Feature Set: Hype Meter · Carter Challenges ·
   Livestream · Affiliate · Merch · Deliveries · Rivals
═══════════════════════════════════════════════════════ */
'use strict';

/* ═══════════════════
   DEFAULT STATE
═══════════════════ */
const defaultState = () => ({
  playerName:        'Creator',
  subs:              0,
  money:             200,
  xp:                0,
  level:             1,
  rep:               50,
  energy:            100,
  hype:              0,
  maxHypeReached:    0,
  totalViews:        0,
  totalVideos:       0,
  totalEarned:       0,
  totalPurchases:    0,
  breakingCount:     0,
  perfectQuizzes:    0,
  sponsorships:      0,
  conventions:       0,
  tournaments:       0,
  travels:           0,
  livestreams:       0,
  day:               1,
  hour:              9,
  minute:            0,
  isNight:           false,
  currentStory:      null,
  quizScore:         0,
  owned:             { pc:0, camera:0, mic:0, lighting:0, studio:0, phone:0 },
  boughtItems:       [],
  unlockedAchs:      [],
  visited:           [],
  studioTheme:       'dark',
  lastSave:          null,
  gameStarted:       false,
  dailyDay:          0,
  claimedDays:       [],

  // Income tracking
  affiliateTotal:    0,
  liveEarnings:      0,
  sponsorTotal:      0,
  merchRevenue:      0,
  adTotal:           0,

  // Carter challenges
  activeChallenge:      null,
  challengesCompleted:  0,
  challengeProgress:    0,

  // Orders & Deliveries
  pendingDeliveries: [],   // { id, name, icon, arrivesDay }
  deliveredProducts: [],   // ready to review
  reviewedProducts:  [],   // already reviewed

  // Merch
  merchUnlocked:     false,
  activeMerch:       [],   // ids of launched merch items

  // Session stats (for challenge tracking)
  todayVideos:       0,
  todayLivestreams:  0,
  reviewsCount:      0,
  tournamentsWon:    0,

  // House level
  houseLevel:        0,    // 0=Bedroom, 1=Apartment, 2=House, 3=Mansion

  // Viral tracking
  viralCount:        0,
});

/* ═══════════════════
   GAME OBJECT
═══════════════════ */
window.Game = {
  state:      null,
  city:       null,
  rivals:     [],
  tickerIdx:  0,
  _timerId:   null,
  _chatTimer: null,
  _hypeTimer: null,
  _rivalTimer:null,
  _eventTimer:null,
  _quotes: [
    "Bro, just keep uploading — consistency is everything.",
    "Cover the GPU leak before TechWithMatt does!",
    "Your rep matters. Don't post inaccurate stuff.",
    "Hype's high right now — upload something quick!",
    "That convention footage could go crazy viral.",
    "Order a product, review it — affiliate money slaps.",
    "10K subs and we can actually collab fr.",
    "Get a better mic. Viewers really do notice.",
    "Livestream tonight — donations add up fast.",
    "You're close to my level. Don't stop grinding.",
  ],

  /* ────────────────────────────────────────────────
     INIT
  ──────────────────────────────────────────────── */
  init() {
    // \u2500\u2500 Start video intro first \u2500\u2500
    this._initVideoIntro();

    const saved = localStorage.getItem('techcity_save');
    const name  = localStorage.getItem('techcity_name');

    if (saved) {
      try {
        this.state  = JSON.parse(saved);
        this.rivals = this.state.savedRivals || JSON.parse(JSON.stringify(RIVALS));
        // Migrate old saves
        if (!this.state.hype)              this.state.hype = 0;
        if (!this.state.pendingDeliveries) this.state.pendingDeliveries = [];
        if (!this.state.deliveredProducts) this.state.deliveredProducts = [];
        if (!this.state.reviewedProducts)  this.state.reviewedProducts  = [];
        if (!this.state.activeMerch)       this.state.activeMerch = [];
        if (!this.state.affiliateTotal)    this.state.affiliateTotal = 0;
        if (!this.state.liveEarnings)      this.state.liveEarnings = 0;
        if (!this.state.sponsorTotal)      this.state.sponsorTotal = 0;
        if (!this.state.houseLevel)        this.state.houseLevel = 0;
        if (!this.state.challengesCompleted) this.state.challengesCompleted = 0;
        if (!Array.isArray(this.state.visited)) this.state.visited = [];
        if (!Array.isArray(this.state.boughtItems)) this.state.boughtItems = [];
        if (!Array.isArray(this.state.unlockedAchs)) this.state.unlockedAchs = [];
      } catch(e) {
        this.state  = defaultState();
        this.rivals = JSON.parse(JSON.stringify(RIVALS));
      }
    } else {
      this.state  = defaultState();
      this.rivals = JSON.parse(JSON.stringify(RIVALS));
    }

    if (name) document.getElementById('name-input').value = name;

    // Bind name screen
    document.getElementById('btn-enter-city').addEventListener('click', () => {
      const n = document.getElementById('name-input').value.trim();
      if (n.length < 2 || n.length > 20) {
        document.getElementById('name-error').classList.remove('hidden');
        return;
      }
      document.getElementById('name-error').classList.add('hidden');
      localStorage.setItem('techcity_name', n);
      this.state.playerName = n;
      this._showMenu();
    });
    document.getElementById('name-input').addEventListener('keydown', e => {
      if (e.key === 'Enter') document.getElementById('btn-enter-city').click();
    });

    // Menu buttons
    document.getElementById('btn-play').addEventListener('click', () => {
      const n = localStorage.getItem('techcity_name') || 'Creator';
      this.state  = defaultState();
      this.state.playerName = n;
      this.rivals = JSON.parse(JSON.stringify(RIVALS));
      this.startGame(true); // true = new game, show tutorial
    });
    document.getElementById('btn-continue').addEventListener('click', () => {
      if (this.state) this.startGame(false);
    });
    document.getElementById('btn-leaderboard-menu').addEventListener('click', () => this._showLeaderboardModal());
    document.getElementById('btn-achievements-menu').addEventListener('click', () => this._showAllAchievements());

    // Nav
    document.querySelectorAll('.nav-btn').forEach(btn => {
      btn.addEventListener('click', () => this.switchTab(btn.dataset.tab));
    });

    // Studio
    document.getElementById('btn-record').addEventListener('click', () => this._onRecord());
    document.getElementById('btn-go-news').addEventListener('click', () => this.switchTab('news'));
    document.getElementById('btn-livestream').addEventListener('click', () => this._startLivestream());
    document.getElementById('btn-order-products').addEventListener('click', () => this._showOrderProducts());
    document.getElementById('btn-header-ach').addEventListener('click', () => this._showAllAchievements());

    // Map controls
    document.getElementById('btn-zoom-in').addEventListener('click',    () => this.city?.zoomIn());
    document.getElementById('btn-zoom-out').addEventListener('click',   () => this.city?.zoomOut());
    document.getElementById('btn-reset-cam').addEventListener('click',  () => this.city?.resetView());
    document.getElementById('btn-toggle-night').addEventListener('click', () => {
      this.state.isNight = !this.state.isNight;
      this.city?.setNight(this.state.isNight);
      document.getElementById('btn-toggle-night').textContent = this.state.isNight ? '☀️' : '🌙';
    });

    // Store cats
    document.querySelectorAll('.sc-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.sc-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        this._renderStore(btn.dataset.cat);
      });
    });

    // Social
    document.getElementById('btn-all-ach').addEventListener('click', () => this._showAllAchievements());

    // Victory
    document.getElementById('btn-play-again').addEventListener('click', () => location.reload());

    // Particles
    this._startParticles('name-bg-canvas');
    this._startParticles('menu-bg-canvas');

    // Routing is handled by _skipIntro() after the video plays
  },

  /* ────────────────────────────────────────────────
     VIDEO INTRO
  ──────────────────────────────────────────────── */
  _initVideoIntro() {
    const introEl = document.getElementById('screen-video-intro');
    const video   = document.getElementById('intro-video');
    const progBar = document.getElementById('intro-progress-bar');
    if (!introEl || !video) return;

    // Progress bar update while playing
    video.addEventListener('timeupdate', () => {
      if (video.duration && progBar) {
        progBar.style.width = ((video.currentTime / video.duration) * 100) + '%';
      }
    });

    // Auto-advance when done
    video.addEventListener('ended', () => this._skipIntro());
    video.addEventListener('error',  () => setTimeout(() => this._skipIntro(), 800));

    // Video is paused — waiting for user to hit the play button
  },

  _playIntro() {
    const video   = document.getElementById('intro-video');
    const playBtn = document.getElementById('intro-play-btn');
    const skipBtn = document.getElementById('btn-skip-intro');
    if (!video) return;

    // User gesture → browser allows full audio
    video.muted = false;
    video.play().catch(() => {
      // Fallback: play muted if still blocked
      video.muted = true;
      video.play().catch(() => this._skipIntro());
    });

    // Hide play button, show skip
    if (playBtn) playBtn.classList.add('hidden');
    if (skipBtn) skipBtn.classList.remove('hidden');
  },

  _toggleMute() {}, // legacy stub — no longer used


  _skipIntro() {
    const introEl = document.getElementById('screen-video-intro');
    if (!introEl || introEl.classList.contains('fade-out')) return;

    // Stop video
    const video = document.getElementById('intro-video');
    if (video) { video.pause(); video.src = ''; }

    // Fade out then remove
    introEl.classList.add('fade-out');
    setTimeout(() => {
      introEl.remove();
      // Route to correct screen
      const hasName = !!localStorage.getItem('techcity_name');
      if (hasName) this._showMenu();
      else         this._showScreen('screen-name');
    }, 800);
  },

  /* ────────────────────────────────────────────────
     SCREENS
  ──────────────────────────────────────────────── */
  _showScreen(id) {
    document.querySelectorAll('.screen').forEach(s => {
      s.classList.add('hidden');
      s.classList.remove('active');
    });
    document.getElementById(id).classList.remove('hidden');
    document.getElementById(id).classList.add('active');
  },

  _showMenu() {
    this._showScreen('screen-menu');
    const name = this.state?.playerName || localStorage.getItem('techcity_name') || 'Creator';
    document.getElementById('menu-player-name').textContent = name;
    const lvl = this.state?.level || 1;
    document.getElementById('menu-player-level').textContent = `Level ${lvl} · ${this._levelTitle(lvl)}`;
    const hasSave = !!localStorage.getItem('techcity_save');
    document.getElementById('btn-continue').classList.toggle('hidden', !hasSave);
  },

  /* ────────────────────────────────────────────────
     START GAME
  ──────────────────────────────────────────────── */
  startGame(isNewGame = false) {
    this.state.gameStarted = true;
    this._showScreen('screen-game');
    this.switchTab('map', true);

    // Init 3D city once
    if (!this.city) {
      setTimeout(() => {
        this.city = new City3D('city-canvas');
        this._populateLocBar();
      }, 60);
    }

    this._buildTicker();
    this._renderNews();
    this._renderStore('all');
    this._renderStudio();
    this._renderSocial();
    this._renderDailyRewards();
    this._updateHeader();
    this._updateHypeUI();
    this._initChallenge();
    this._updateChallengeCard();
    this._checkDeliveries();

    // Loops
    this._startGameLoop();
    this._startHypeDecay();
    this._startRivalGrowth();
    this._startLiveChat();
    this._startRandomEvents();

    // Show how-to-play tutorial for new games only
    if (isNewGame && !localStorage.getItem('techcity_tutorial_seen')) {
      setTimeout(() => this._showHowToPlay(), 800);
    }
  },

  /* ────────────────────────────────────────────────
     HOW TO PLAY TUTORIAL
  ──────────────────────────────────────────────── */
  _showHowToPlay() {
    const name = this.state.playerName;
    const content = `
      <div style="text-align:center;margin-bottom:1rem">
        <div style="font-size:2.5rem;margin-bottom:0.5rem">🏙️</div>
        <div class="modal-title">Welcome to Tech City, ${name}!</div>
        <div class="modal-subtitle">Here's how to become the #1 creator</div>
      </div>

      <div style="display:flex;flex-direction:column;gap:0.6rem;margin-bottom:1rem">

        <div class="htp-step">
          <div class="htp-num">1</div>
          <div>
            <div class="htp-title">📡 Find Breaking News</div>
            <div class="htp-desc">Go to the <strong>News tab</strong> or visit <strong>News HQ</strong> on the map. Pick a hot story and do the research quiz — higher score = more views.</div>
          </div>
        </div>

        <div class="htp-step">
          <div class="htp-num">2</div>
          <div>
            <div class="htp-title">🎬 Record Your Video</div>
            <div class="htp-desc">Go to the <strong>Studio tab</strong> and hit <strong>Record Video</strong>. Write a title, upload — and watch the subs roll in!</div>
          </div>
        </div>

        <div class="htp-step">
          <div class="htp-num">3</div>
          <div>
            <div class="htp-title">💰 Earn Money Multiple Ways</div>
            <div class="htp-desc"><strong>Ad revenue</strong> every day · <strong>Affiliate</strong> by reviewing products · <strong>Livestream</strong> donations · <strong>Sponsorships</strong> at 10K+ subs · <strong>Merch</strong> passive income at 1K.</div>
          </div>
        </div>

        <div class="htp-step">
          <div class="htp-num">4</div>
          <div>
            <div class="htp-title">🛒 Upgrade Your Gear</div>
            <div class="htp-desc">Visit the <strong>Store tab</strong>. Better PC = faster renders. Better camera = more views per video. Better mic = more subs.</div>
          </div>
        </div>

        <div class="htp-step">
          <div class="htp-num">5</div>
          <div>
            <div class="htp-title">🏡 Complete Carter's Challenges</div>
            <div class="htp-desc">The orange card on the map is Carter. He gives you challenges — complete them for big cash, XP and subscriber boosts. Visit his house too!</div>
          </div>
        </div>

        <div class="htp-step">
          <div class="htp-num">6</div>
          <div>
            <div class="htp-title">🔥 Keep Your Hype Up</div>
            <div class="htp-desc">The <strong>Hype bar</strong> at the top decays over time. Cover trending stories fast, livestream, and attend conventions to keep it high — max hype = <strong>2.5× views!</strong></div>
          </div>
        </div>

      </div>

      <div style="background:linear-gradient(135deg,rgba(124,58,237,0.08),rgba(6,182,212,0.05));border:1.5px solid rgba(124,58,237,0.2);border-radius:12px;padding:0.75rem;font-size:0.78rem;text-align:center;margin-bottom:1rem">
        💡 <strong>Pro tip:</strong> Use <strong>⏭ Skip Day</strong> (top-left) to fast-forward time and collect passive income & deliveries instantly!
      </div>

      <div class="modal-actions">
        <button class="m-btn m-btn-primary" onclick="Game._closeTutorial();closeModal()">Let's Go! 🚀</button>
      </div>`;

    showModal(content);
  },

  _closeTutorial() {
    localStorage.setItem('techcity_tutorial_seen', '1');
  },

  /* ────────────────────────────────────────────────
     TAB SWITCHING
  ──────────────────────────────────────────────── */
  switchTab(tab, noSave) {
    document.querySelectorAll('.tab-panel').forEach(p => {
      p.classList.add('hidden');
      p.classList.remove('active');
    });
    document.getElementById(`tab-${tab}`).classList.remove('hidden');
    document.getElementById(`tab-${tab}`).classList.add('active');
    document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
    const nb = document.getElementById(`nav-${tab}`);
    if (nb) nb.classList.add('active');

    if (tab === 'studio') this._renderStudio();
    if (tab === 'news')   this._renderNews();
    if (tab === 'store')  this._renderStore('all');
    if (tab === 'social') this._renderSocial();
    if (tab === 'map')    setTimeout(() => this.city?._resize(), 60);
    if (!noSave)          this._save();
  },

  /* ════════════════════════════════════════════════
     GAME LOOP (time tick)
  ════════════════════════════════════════════════ */
  _startGameLoop() {
    if (this._timerId) clearInterval(this._timerId);
    this._timerId = setInterval(() => {
      const s = this.state;
      s.minute += 10;
      if (s.minute >= 60) {
        s.minute = 0;
        s.hour++;
        if (s.hour >= 24) {
          s.hour = 0;
          s.day++;
          this._onNewDay();
        }
      }
      s.isNight = s.hour < 6 || s.hour >= 21;
      this._updateTime();
      this._updateHeader();
      this._checkDeliveries();
    }, 3500);
  },

  _onNewDay() {
    const s = this.state;

    // Ad revenue
    const adRev = Math.floor(s.subs * 0.002 * (1 + s.level * 0.05));
    s.money      += adRev;
    s.totalEarned+= adRev;
    s.adTotal     = (s.adTotal || 0) + adRev;

    // Merch passive income
    const merchInc = this._calcMerchIncome();
    if (merchInc > 0) {
      s.money       += merchInc;
      s.totalEarned += merchInc;
      s.merchRevenue = (s.merchRevenue || 0) + merchInc;
    }

    // Energy reset
    s.energy = 100;
    s.todayVideos = 0;
    s.todayLivestreams = 0;

    // Rival grow
    this._growRivals();
    this._checkAchievements();
    this._updateChallengeProgress();
    this._save();

    let msg = `🌅 Day ${s.day} — Ads: +$${this._fmt(adRev)}`;
    if (merchInc > 0) msg += ` · Merch: +$${this._fmt(merchInc)}`;
    toast(msg, 'info');
    if (adRev > 0) this._showMoneyPop(adRev);
  },

  /* Skip Day — jump to next day instantly */
  _skipDay() {
    const s = this.state;
    s.minute = 0;
    s.hour   = 9;
    s.day++;
    s.isNight = false;
    this._onNewDay();
    this._checkDeliveries();
    this._updateTime();
    this._updateHeader();
    this._renderStudio();
    // Flash the button
    const btn = document.getElementById('btn-skip-day');
    if (btn) {
      btn.textContent = '✔ Day Skipped!';
      btn.style.color = '#10B981';
      btn.style.borderColor = 'rgba(16,185,129,0.4)';
      setTimeout(() => {
        btn.textContent = '⏭ Skip Day';
        btn.style.color = '';
        btn.style.borderColor = '';
      }, 1200);
    }
  },

  _updateTime() {
    const s = this.state;
    const h    = s.hour;
    const m    = String(s.minute).padStart(2, '0');
    const ampm = h < 12 ? 'AM' : 'PM';
    const hh   = h === 0 ? 12 : h > 12 ? h - 12 : h;
    const icon = h < 6 ? '🌙' : h < 8 ? '🌅' : h < 18 ? '☀️' : h < 21 ? '🌆' : '🌙';
    const setT = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
    setT('game-time', `${hh}:${m} ${ampm}`);
    setT('time-icon', icon);
    setT('game-day',  `Day ${s.day}`);
  },

  /* ════════════════════════════════════════════════
     HYPE METER
  ════════════════════════════════════════════════ */
  _startHypeDecay() {
    if (this._hypeTimer) clearInterval(this._hypeTimer);
    this._hypeTimer = setInterval(() => {
      if (this.state.hype > 0) {
        this.state.hype = Math.max(0, this.state.hype - 2);
        this._updateHypeUI();
      }
    }, 8000);
  },

  _boostHype(amount) {
    this.state.hype = Math.min(100, this.state.hype + amount);
    if (this.state.hype > (this.state.maxHypeReached || 0)) {
      this.state.maxHypeReached = this.state.hype;
    }
    this._updateHypeUI();
    this._checkAchievements();
  },

  _updateHypeUI() {
    const h = this.state.hype;
    const bar = document.getElementById('hype-bar-fill');
    const miniBar = document.getElementById('h-hype-bar');
    const hypeVal = document.getElementById('h-hype');
    if (bar)     bar.style.width    = h + '%';
    if (miniBar) miniBar.style.width = h + '%';
    if (hypeVal) hypeVal.textContent = h;
  },

  _hypeMultiplier() {
    const h = this.state.hype;
    if (h >= 90) return 2.5;
    if (h >= 70) return 1.8;
    if (h >= 50) return 1.4;
    if (h >= 30) return 1.15;
    return 1.0;
  },

  /* ════════════════════════════════════════════════
     HEADER
  ════════════════════════════════════════════════ */
  _updateHeader() {
    const s = this.state;
    const setT = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
    setT('h-subs',   this._fmt(s.subs));
    setT('h-money',  '$' + this._fmt(s.money));
    setT('h-xp',     this._fmt(s.xp) + ' XP');
    setT('h-rep',    s.rep + ' Rep');
    setT('h-hype',   Math.round(s.hype));
    setT('header-player-name', s.playerName);

    // Delivery dot
    const dot = document.getElementById('header-delivery-dot');
    if (dot) {
      const hasDel = s.deliveredProducts && s.deliveredProducts.length > 0;
      dot.classList.toggle('hidden', !hasDel);
    }

    // Hype full bar
    const hypeBar = document.getElementById('hype-bar-fill');
    const miniBar = document.getElementById('h-hype-bar');
    if (hypeBar) hypeBar.style.width = s.hype + '%';
    if (miniBar) miniBar.style.width = s.hype + '%';
  },

  /* ════════════════════════════════════════════════
     3D MAP / LOCATION BAR
  ════════════════════════════════════════════════ */
  _populateLocBar() {
    const bar = document.getElementById('loc-bar-scroll');
    if (!bar) return;
    bar.innerHTML = '';
    LOCATIONS.forEach(loc => {
      const p = document.createElement('div');
      p.className = 'loc-pill';
      p.style.background  = loc.color + '18';
      p.style.color       = loc.color;
      p.style.borderColor = loc.color + '44';
      p.innerHTML = `<span>${loc.icon}</span><span>${loc.name}</span>`;
      p.addEventListener('click', () => this.visitLocation(loc.id));
      bar.appendChild(p);
    });
  },

  /* ════════════════════════════════════════════════
     CARTER CHALLENGES
  ════════════════════════════════════════════════ */
  _initChallenge() {
    if (this.state.activeChallenge) return; // Already has one
    this._assignNextChallenge();
  },

  _assignNextChallenge() {
    const done       = this.state.challengesCompleted || 0;
    const available  = CARTER_CHALLENGES.filter((c, i) => i >= done && i < done + 3);
    if (!available.length) return;
    const ch = available[0];
    this.state.activeChallenge    = ch.id;
    this.state.challengeProgress  = 0;
    this._updateChallengeCard();
  },

  _updateChallengeCard() {
    const card = document.getElementById('carter-challenge-card');
    if (!card) return;
    const chId = this.state.activeChallenge;
    if (!chId) { card.classList.add('hidden'); return; }
    const ch = CARTER_CHALLENGES.find(c => c.id === chId);
    if (!ch)  { card.classList.add('hidden'); return; }
    card.classList.remove('hidden');

    const progress = this.state.challengeProgress || 0;
    const pct      = Math.min(100, Math.round((progress / ch.target) * 100));
    const quoteIdx = (this.state.challengesCompleted || 0) % this._quotes.length;

    const setT = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
    setT('ccc-quote',       this._quotes[quoteIdx]);
    setT('ccc-icon',        ch.icon);
    setT('ccc-title',       ch.title);
    setT('ccc-desc',        ch.desc);
    setT('ccc-prog-text',   `${progress}/${ch.target}`);
    const pb = document.getElementById('ccc-prog-bar');
    if (pb) pb.style.width = pct + '%';

    const rb = document.getElementById('ccc-reward-badge');
    if (rb) {
      const r = ch.reward;
      rb.textContent = [
        r.money ? '$' + this._fmt(r.money) : '',
        r.xp    ? '+' + r.xp + ' XP'     : '',
        r.subs  ? '+' + this._fmt(r.subs) + ' subs' : '',
      ].filter(Boolean).join(' · ');
    }
  },

  _updateChallengeProgress() {
    if (!this.state.activeChallenge) return;
    const ch = CARTER_CHALLENGES.find(c => c.id === this.state.activeChallenge);
    if (!ch) return;
    const s  = this.state;
    let prog = 0;

    switch (ch.type) {
      case 'videos':     prog = s.totalVideos;      break;
      case 'quiz':       prog = s.perfectQuizzes;   break;
      case 'hype':       prog = s.maxHypeReached||0; break;
      case 'earned':     prog = s.totalEarned;       break;
      case 'livestream': prog = s.livestreams;       break;
      case 'reviews':    prog = (s.reviewedProducts||[]).length; break;
      case 'sponsor':    prog = s.sponsorships;      break;
      case 'tournament': prog = s.tournamentsWon||0; break;
      case 'merch':      prog = s.merchUnlocked ? 1 : 0; break;
      case 'travel':     prog = s.travels||0;        break;
      case 'subs':       prog = s.subs;              break;
      case 'gear':       prog = Math.min(...['pc','camera','mic','lighting'].map(k => s.owned[k]||0)); break;
    }

    this.state.challengeProgress = prog;

    if (prog >= ch.target) {
      this._completeChallenge(ch);
    } else {
      this._updateChallengeCard();
    }
  },

  _completeChallenge(ch) {
    const r = ch.reward;
    this.state.money           += r.money || 0;
    this.state.totalEarned     += r.money || 0;
    this.state.subs            += r.subs  || 0;
    this.state.challengesCompleted++;
    this.state.activeChallenge  = null;
    this.state.challengeProgress= 0;
    this._giveXP(r.xp || 0);
    this._updateHeader();
    this._showAchPopup({ icon:'🏡', title:`Challenge: ${ch.title}!` });
    toast(`🏡 CarterPCs: Challenge complete! ${r.money ? '+$'+this._fmt(r.money) : ''} ${r.subs ? '+'+this._fmt(r.subs)+' subs' : ''}`, 'success');
    this._checkAchievements();
    setTimeout(() => this._assignNextChallenge(), 2000);
  },

  /* ════════════════════════════════════════════════
     VISIT LOCATIONS
  ════════════════════════════════════════════════ */
  visitLocation(id) {
    const loc = LOCATIONS.find(l => l.id === id);
    if (!loc) return;
    if (!this.state.visited.includes(id)) this.state.visited.push(id);

    switch (id) {
      case 'player_house':   this._visitHouse();       break;
      case 'creator_studio': this.switchTab('studio'); break;
      case 'carter_house':   this._visitCarter();      break;
      case 'tech_store':
      case 'pc_store':
      case 'android_store':  this.switchTab('store');  break;
      case 'news_hq':        this.switchTab('news');   break;
      case 'ecommerce':      this._showOrderProducts(); break;
      case 'gaming_arena':   this._visitGaming();      break;
      case 'convention':     this._visitConvention();  break;
      case 'airport':        this._visitAirport();     break;
      case 'luxury_hood':    this._visitLuxury();      break;
      case 'car_dealership': this._visitCars();        break;
      case 'company_hq':     this._visitHQ();          break;
      case 'downtown':       this._visitDowntown();    break;
      default:               this._visitGeneric(loc);  break;
    }
    this._checkAchievements();
    this._updateChallengeProgress();
    this._save();
  },

  _visitHouse() {
    const s = this.state;
    const houses = [
      { name:'Starter Bedroom',  icon:'🛏️', desc:'Basic bedroom setup. Getting started.' },
      { name:'Studio Apartment', icon:'🏠', desc:'Your own place. Small but dedicated.' },
      { name:'Creator House',    icon:'🏡', desc:'Full house with dedicated studio room.' },
      { name:'Creator Mansion',  icon:'🏰', desc:'Luxury mansion with private studio wing.' },
    ];
    const house     = houses[Math.min(s.houseLevel||0, houses.length-1)];
    const nextHouse = houses[Math.min((s.houseLevel||0)+1, houses.length-1)];
    const upgradeCosts = [0, 5000, 25000, 100000];
    const nextCost  = upgradeCosts[Math.min((s.houseLevel||0)+1, upgradeCosts.length-1)];
    const canUpgrade = s.houseLevel < 3 && s.money >= nextCost;

    const content = `
      <div class="lv-header">
        <div class="lv-icon">${house.icon}</div>
        <div class="modal-title">${house.name}</div>
        <div class="modal-subtitle">Day ${s.day} · ${s.playerName}'s Home</div>
      </div>
      <div style="display:flex;flex-direction:column;gap:0.6rem;margin:0.75rem 0">
        <div style="background:linear-gradient(135deg,rgba(16,185,129,0.08),rgba(6,182,212,0.05));border:1px solid rgba(16,185,129,0.2);border-radius:10px;padding:0.65rem 0.85rem;font-size:0.85rem">
          💰 Daily ad revenue: <strong>+$${this._fmt(Math.floor(s.subs*0.002))}</strong>
        </div>
        <div style="background:rgba(124,58,237,0.07);border:1px solid rgba(124,58,237,0.15);border-radius:10px;padding:0.65rem 0.85rem;font-size:0.85rem">
          ⚡ Energy: <strong>${s.energy}/100</strong>
        </div>
        <div style="background:rgba(249,115,22,0.07);border:1px solid rgba(249,115,22,0.15);border-radius:10px;padding:0.65rem 0.85rem;font-size:0.85rem">
          📦 Deliveries waiting: <strong>${s.deliveredProducts?.length || 0}</strong>
        </div>
        ${s.houseLevel < 3 ? `<div style="background:rgba(245,158,11,0.07);border:1px solid rgba(245,158,11,0.2);border-radius:10px;padding:0.65rem 0.85rem;font-size:0.82rem">
          🏡 Upgrade to <strong>${nextHouse.name}</strong> for <strong>$${this._fmt(nextCost)}</strong>
        </div>` : '<div style="background:rgba(16,185,129,0.08);border:1px solid rgba(16,185,129,0.2);border-radius:10px;padding:0.65rem;font-size:0.82rem;text-align:center">🏰 MAX HOUSE — You made it!</div>'}
      </div>
      <div class="modal-actions">
        <button class="m-btn m-btn-primary" onclick="Game._restEnergy();closeModal()">😴 Rest (+30 Energy)</button>
        ${canUpgrade ? `<button class="m-btn m-btn-green" onclick="Game._upgradeHouse(${nextCost});closeModal()">🏡 Upgrade ($${this._fmt(nextCost)})</button>` : ''}
        <button class="m-btn m-btn-secondary" onclick="closeModal()">Close</button>
      </div>`;
    showModal(content);
  },

  _restEnergy() {
    const gain = Math.min(30, 100 - this.state.energy);
    this.state.energy = Math.min(100, this.state.energy + 30);
    this._giveXP(5);
    toast(`😴 Rested! +${gain} energy`, 'success');
  },

  _upgradeHouse(cost) {
    if (this.state.money < cost) { toast('Not enough money!', 'error'); return; }
    this.state.money -= cost;
    this.state.houseLevel = Math.min(3, (this.state.houseLevel||0) + 1);
    this._giveXP(100);
    this._updateHeader();
    const names = ['Starter Bedroom','Studio Apartment','Creator House','Creator Mansion'];
    toast(`🏡 Upgraded to ${names[this.state.houseLevel]}!`, 'success');
  },

  _visitCarter() {
    const s   = this.state;
    const ch  = CARTER_CHALLENGES.find(c => c.id === s.activeChallenge);
    const done = s.challengesCompleted || 0;

    const content = `
      <div class="lv-header">
        <div class="lv-icon">🏡</div>
        <div class="modal-title">Carter's House</div>
        <div class="modal-subtitle">CarterPCs — ${s.subs >= 10000 ? 'Your mentor' : 'The creator you look up to'}</div>
      </div>

      <!-- Carter quote -->
      <div style="background:linear-gradient(135deg,#1A0A00,#2A1800);border-radius:14px;padding:1rem;color:#fff;margin:0.75rem 0">
        <div style="display:flex;align-items:center;gap:0.6rem;margin-bottom:0.5rem">
          <div style="width:36px;height:36px;border-radius:50%;background:linear-gradient(135deg,#F59E0B,#EF4444);display:flex;align-items:center;justify-content:center;font-size:1.1rem">🏡</div>
          <div style="font-size:0.75rem;font-weight:800;color:#F59E0B">CarterPCs</div>
        </div>
        <p style="font-size:0.88rem;line-height:1.5;font-style:italic">"${this._quotes[done % this._quotes.length]}"</p>
      </div>

      <!-- Active challenge -->
      ${ch ? `
      <div style="background:rgba(245,158,11,0.07);border:1.5px solid rgba(245,158,11,0.25);border-radius:12px;padding:0.75rem;margin-bottom:0.75rem">
        <div style="font-size:0.65rem;font-weight:800;color:#D97706;letter-spacing:0.1em;margin-bottom:0.35rem">ACTIVE CHALLENGE</div>
        <div style="font-weight:700;font-size:0.9rem">${ch.icon} ${ch.title}</div>
        <div style="font-size:0.75rem;color:var(--text2);margin-top:0.2rem">${ch.desc}</div>
        <div style="display:flex;align-items:center;gap:0.5rem;margin-top:0.5rem">
          <div style="flex:1;height:6px;background:rgba(0,0,0,0.1);border-radius:3px;overflow:hidden">
            <div style="height:100%;width:${Math.min(100,Math.round((s.challengeProgress||0)/ch.target*100))}%;background:linear-gradient(90deg,#F59E0B,#EF4444);border-radius:3px"></div>
          </div>
          <span style="font-size:0.7rem;font-weight:700;color:#D97706">${s.challengeProgress||0}/${ch.target}</span>
        </div>
      </div>` : `<div style="background:rgba(16,185,129,0.07);border:1px solid rgba(16,185,129,0.2);border-radius:10px;padding:0.65rem;margin-bottom:0.75rem;font-size:0.82rem;text-align:center">✅ ${done} challenges completed!</div>`}

      <!-- Collab button -->
      <div class="modal-actions">
        ${s.subs >= 10000 ? `<button class="m-btn m-btn-green" onclick="Game._doCarterCollab();closeModal()">🤝 Collab (+25K Subs)</button>` : `<div style="font-size:0.78rem;color:var(--text3);text-align:center;margin-top:0.25rem">🔒 Collab unlocks at 10,000 subscribers</div>`}
        <button class="m-btn m-btn-secondary" onclick="closeModal()">Leave</button>
      </div>`;
    showModal(content);
  },

  _doCarterCollab() {
    if (this.state.subs < 10000) { toast('Need 10K subs first!', 'warning'); return; }
    this.state.subs      += 25000;
    this.state.xp        += 500;
    this.state.sponsorships++;
    this._boostHype(40);
    this._checkAchievements();
    this._updateHeader();
    toast('🔥 Carter collab dropped! +25,000 subs!', 'success');
    this._showXPPop(500);
  },

  _visitConvention() {
    this.state.conventions++;
    const gain = 8000 + Math.floor(Math.random() * 15000);
    const content = `
      <div class="lv-header">
        <div class="lv-icon">🎪</div>
        <div class="modal-title">Tech Convention</div>
        <div class="modal-subtitle">Live keynote happening right now!</div>
      </div>
      <div style="background:linear-gradient(135deg,rgba(236,72,153,0.08),rgba(124,58,237,0.06));border:1.5px solid rgba(236,72,153,0.2);border-radius:12px;padding:0.85rem;margin:0.75rem 0;font-size:0.85rem;line-height:1.5">
        📸 A major tech company is revealing their next product live on stage.<br/>
        🔥 Hype Boost: Cover it and the algorithm goes crazy!
      </div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:0.5rem;margin-bottom:0.75rem">
        <div style="background:var(--bg);border-radius:10px;padding:0.6rem;text-align:center;font-size:0.82rem">
          <div style="font-weight:800">+${this._fmt(gain)}</div><div style="color:var(--text3);font-size:0.68rem">Views</div>
        </div>
        <div style="background:var(--bg);border-radius:10px;padding:0.6rem;text-align:center;font-size:0.82rem">
          <div style="font-weight:800;color:var(--red)">+50 🔥</div><div style="color:var(--text3);font-size:0.68rem">Hype</div>
        </div>
      </div>
      <div class="modal-actions">
        <button class="m-btn m-btn-primary" onclick="Game._coverConvention(${gain});closeModal()">🎥 Cover Live!</button>
        <button class="m-btn m-btn-secondary" onclick="closeModal()">Just watch</button>
      </div>`;
    showModal(content);
  },

  _coverConvention(gain) {
    const subsGain  = Math.floor(gain * 0.04 * (1 + this.state.rep * 0.003));
    const moneyGain = Math.floor(gain * 0.003);
    this.state.totalViews  += gain;
    this.state.subs        += subsGain;
    this.state.money       += moneyGain;
    this.state.totalEarned += moneyGain;
    this.state.totalVideos++;
    this.state.todayVideos = (this.state.todayVideos||0) + 1;
    this._boostHype(50);
    this._giveXP(80);
    this._updateHeader();
    this._updateChallengeProgress();
    toast(`🎪 Convention coverage! +${this._fmt(subsGain)} subs, +$${this._fmt(moneyGain)}`, 'success');
  },

  _visitGaming() {
    const content = `
      <div class="lv-header">
        <div class="lv-icon">🎮</div>
        <div class="modal-title">Gaming Arena</div>
        <div class="modal-subtitle">Weekly creator tournament — win big!</div>
      </div>
      <div style="display:flex;flex-direction:column;gap:0.5rem;margin:0.75rem 0;font-size:0.85rem">
        <div style="background:linear-gradient(135deg,rgba(139,92,246,0.1),rgba(59,130,246,0.07));border:1px solid rgba(139,92,246,0.2);border-radius:10px;padding:0.65rem">
          🏆 <strong>Prize Pool:</strong> $200–$800 + 1,000–5,000 subs
        </div>
        <div style="background:var(--bg);border-radius:10px;padding:0.65rem">
          💸 Entry fee: $50 · Win chance: ~55%
        </div>
      </div>
      <div class="modal-actions">
        <button class="m-btn m-btn-primary" onclick="Game._doTournament();closeModal()">🏆 Enter ($50)</button>
        <button class="m-btn m-btn-secondary" onclick="closeModal()">Skip</button>
      </div>`;
    showModal(content);
  },

  _doTournament() {
    if (this.state.money < 50) { toast('Not enough money!', 'error'); return; }
    this.state.money -= 50;
    const win = Math.random() < 0.55;
    if (win) {
      const prize    = 200 + Math.floor(Math.random() * 600);
      const subsGain = 1000 + Math.floor(Math.random() * 4000);
      this.state.money       += prize;
      this.state.totalEarned += prize;
      this.state.subs        += subsGain;
      this.state.tournamentsWon = (this.state.tournamentsWon||0) + 1;
      this._giveXP(80);
      this._boostHype(25);
      toast(`🏆 Tournament WIN! +$${prize} +${this._fmt(subsGain)} subs!`, 'success');
    } else {
      const subsGain = 100 + Math.floor(Math.random() * 400);
      this.state.subs += subsGain;
      this._giveXP(20);
      toast(`😅 Close match! +${subsGain} subs from content.`, 'info');
    }
    this.state.tournaments = (this.state.tournaments||0) + 1;
    this._updateHeader();
    this._updateChallengeProgress();
    this._checkAchievements();
  },

  _visitAirport() {
    const destinations = [
      { name:'CES Las Vegas',    icon:'🎰', subs:8000,  money:1000, cost:1500 },
      { name:'Tokyo Tech Expo',  icon:'🗾', subs:12000, money:1500, cost:2000 },
      { name:'Berlin IFA',       icon:'🇩🇪', subs:9000,  money:1200, cost:1800 },
      { name:'MWC Barcelona',    icon:'🇪🇸', subs:15000, money:2000, cost:2500 },
      { name:'COMPUTEX Taipei',  icon:'🇹🇼', subs:10000, money:1300, cost:1600 },
    ];
    const dest = destinations[Math.floor(Math.random() * destinations.length)];
    const content = `
      <div class="lv-header">
        <div class="lv-icon">✈️</div>
        <div class="modal-title">Airport</div>
        <div class="modal-subtitle">Travel to global tech events</div>
      </div>
      <div style="background:linear-gradient(135deg,#0F172A,#1E2A40);border-radius:14px;padding:1rem;color:#fff;margin:0.75rem 0">
        <div style="font-size:1.8rem;margin-bottom:0.35rem">${dest.icon}</div>
        <div style="font-weight:800;font-size:1rem">${dest.name}</div>
        <div style="display:flex;gap:1rem;margin-top:0.5rem;font-size:0.78rem;color:rgba(255,255,255,0.65)">
          <span>✈️ Cost: $${this._fmt(dest.cost)}</span>
          <span>👥 +${this._fmt(dest.subs)} subs</span>
          <span>💰 +$${this._fmt(dest.money)}</span>
          <span>🔥 +30 Hype</span>
        </div>
      </div>
      <div class="modal-actions">
        <button class="m-btn m-btn-primary" onclick="Game._doTravel(${dest.cost},${dest.subs},${dest.money},'${dest.name}');closeModal()">
          ✈️ Fly! (-$${this._fmt(dest.cost)})
        </button>
        <button class="m-btn m-btn-secondary" onclick="closeModal()">Not now</button>
      </div>`;
    showModal(content);
  },

  _doTravel(cost, subs, money, name) {
    if (this.state.money < cost) { toast('Not enough money!', 'error'); return; }
    this.state.money       -= cost;
    this.state.subs        += subs;
    this.state.money       += money;
    this.state.totalEarned += money;
    this.state.travels      = (this.state.travels||0) + 1;
    this._boostHype(30);
    this._giveXP(120);
    this._updateHeader();
    this._updateChallengeProgress();
    toast(`✈️ ${name} trip! +${this._fmt(subs)} subs, +$${this._fmt(money)}!`, 'success');
    this._checkAchievements();
  },

  _visitLuxury() {
    const s = this.state;
    const mansionCost = 100000;
    const content = `
      <div class="lv-header">
        <div class="lv-icon">🏘️</div>
        <div class="modal-title">Luxury Neighborhood</div>
        <div class="modal-subtitle">The endgame destination</div>
      </div>
      <div style="font-size:0.85rem;color:var(--text2);margin:0.75rem 0;line-height:1.55">
        Top creators live here. Massive studios, private screening rooms, and rooftop setups.
        Reach 1M subscribers and this could be yours.
      </div>
      <div style="background:var(--bg);border-radius:10px;padding:0.7rem;margin-bottom:0.75rem;font-size:0.82rem">
        🏰 Creator Mansion: <strong>$${this._fmt(mansionCost)}</strong>
        <div style="font-size:0.72rem;color:var(--text3);margin-top:0.2rem">Your budget: $${this._fmt(s.money)}</div>
      </div>
      <div class="modal-actions">
        ${s.money >= mansionCost ? `<button class="m-btn m-btn-green" onclick="Game._upgradeHouse(${mansionCost});closeModal()">🏰 Buy Mansion!</button>` : '<div style="font-size:0.78rem;color:var(--text3);text-align:center">Keep growing your channel to afford this</div>'}
        <button class="m-btn m-btn-secondary" onclick="closeModal()">Leave</button>
      </div>`;
    showModal(content);
  },

  _visitCars() {
    const cars = [
      { name:'Creator Van',      icon:'🚐', price:15000,  repBonus:5,  xp:100 },
      { name:'Tesla Model S',    icon:'🚗', price:60000,  repBonus:12, xp:200 },
      { name:'Lamborghini Urus', icon:'🏎️', price:200000, repBonus:25, xp:500 },
      { name:'Custom G-Wagon',   icon:'🚙', price:150000, repBonus:20, xp:400 },
    ];
    let html = `<div class="lv-header"><div class="lv-icon">🚗</div><div class="modal-title">Car Dealership</div><div class="modal-subtitle">Budget: $${this._fmt(this.state.money)}</div></div>`;
    html += `<div style="display:flex;flex-direction:column;gap:0.5rem;margin:0.75rem 0">`;
    cars.forEach(car => {
      const canBuy = this.state.money >= car.price;
      html += `
        <div style="display:flex;align-items:center;gap:0.75rem;background:var(--bg);border-radius:12px;padding:0.7rem;border:1px solid var(--border)">
          <span style="font-size:1.8rem">${car.icon}</span>
          <div style="flex:1">
            <div style="font-weight:700;font-size:0.88rem">${car.name}</div>
            <div style="font-size:0.7rem;color:var(--text3)">+${car.repBonus} Rep · $${this._fmt(car.price)}</div>
          </div>
          <button class="m-btn ${canBuy ? 'm-btn-primary' : 'm-btn-secondary'}" style="flex:0;min-width:65px;padding:0.35rem 0.65rem;font-size:0.72rem"
            onclick="Game._buyCar('${car.name}',${car.price},${car.repBonus},${car.xp});closeModal()"
            ${canBuy ? '' : 'disabled'}>
            ${canBuy ? 'Buy' : '💸'}
          </button>
        </div>`;
    });
    html += `</div><div class="modal-actions"><button class="m-btn m-btn-secondary" onclick="closeModal()">Leave</button></div>`;
    showModal(html);
  },

  _buyCar(name, price, repBonus, xp) {
    if (this.state.money < price) { toast('Not enough money!', 'error'); return; }
    this.state.money -= price;
    this.state.rep    = Math.min(100, this.state.rep + repBonus);
    this._giveXP(xp);
    this._updateHeader();
    toast(`🚗 You bought a ${name}! +${repBonus} rep!`, 'success');
  },

  _visitHQ() {
    const s   = this.state;
    const req  = 10000;
    const deal = Math.floor(2000 + s.subs * 0.015);
    const content = `
      <div class="lv-header">
        <div class="lv-icon">🏢</div>
        <div class="modal-title">Company HQ</div>
        <div class="modal-subtitle">Brand deals &amp; sponsorships</div>
      </div>
      <div style="display:flex;flex-direction:column;gap:0.5rem;margin:0.75rem 0">
        <div style="background:linear-gradient(135deg,rgba(59,130,246,0.08),rgba(99,102,241,0.06));border:1px solid rgba(59,130,246,0.2);border-radius:12px;padding:0.85rem;font-size:0.85rem">
          ${s.subs >= req
            ? `💼 <strong>TechBrand Co.</strong> offers a sponsorship deal worth <strong>$${this._fmt(deal)}</strong> for your next video.`
            : `🔒 Sponsorships require <strong>${this._fmt(req)} subscribers</strong>. You have <strong>${this._fmt(s.subs)}</strong>.`}
        </div>
        ${s.subs >= req * 5 ? `
        <div style="background:rgba(16,185,129,0.07);border:1px solid rgba(16,185,129,0.2);border-radius:12px;padding:0.85rem;font-size:0.85rem">
          🤝 <strong>Affiliate Program:</strong> Earn ${Math.round(4+s.level*0.3)}% on every product your viewers buy.
        </div>` : ''}
      </div>
      <div class="modal-actions">
        ${s.subs >= req ? `<button class="m-btn m-btn-primary" onclick="Game._doSponsor(${deal});closeModal()">✅ Accept Deal (+$${this._fmt(deal)})</button>` : ''}
        <button class="m-btn m-btn-secondary" onclick="closeModal()">Leave</button>
      </div>`;
    showModal(content);
  },


  _doSponsor(deal) {
    this.state.money       += deal;
    this.state.totalEarned += deal;
    this.state.sponsorTotal = (this.state.sponsorTotal||0) + deal;
    this.state.sponsorships++;
    this._giveXP(150);
    this._updateHeader();
    this._updateChallengeProgress();
    toast(`💼 Sponsorship: +$${this._fmt(deal)}!`, 'success');
    this._checkAchievements();
  },

  _visitDowntown() {
    const s   = this.state;
    const day = s.day || 1;
    if (!s._downtownCooldowns) s._downtownCooldowns = {};

    const activities = [
      { id:'coffee',       icon:'☕', title:'Coffee Meetup',    desc:'Pay for coffee and talk to local creators. Networking costs time and money.', cost:50,  energy:15, rewardText:'+2 Rep · +8 Hype', cooldown:1 },
      { id:'street',       icon:'🎤', title:'Street Interview',  desc:'Interview people about tech on the street. Makes a quick clip but drains energy.', cost:0, energy:25, rewardText:'~5K views · ~80 subs', cooldown:2 },
      { id:'collab',       icon:'🤝', title:'Pop-up Collab',     desc:'Pay a local creator to collab. Costs money but reaches their audience.', cost:150, energy:30, rewardText:'+500 subs · +3 Rep', cooldown:3, minSubs:1000 },
    ];

    const rows = activities.map(a => {
      const lastUsed   = s._downtownCooldowns[a.id] || 0;
      const daysLeft   = Math.max(0, (lastUsed + a.cooldown) - day);
      const onCooldown = daysLeft > 0;
      const noEnergy   = s.energy < a.energy;
      const noMoney    = s.money  < a.cost;
      const locked     = a.minSubs && s.subs < a.minSubs;
      const disabled   = onCooldown || noEnergy || noMoney || locked;

      let status = a.rewardText;
      if (locked)       status = `🔒 Need ${this._fmt(a.minSubs)} subs`;
      else if (onCooldown)  status = `⏳ Back in ${daysLeft} day${daysLeft>1?'s':''} — use Skip Day`;
      else if (noEnergy)    status = `😴 Need ${a.energy} energy — rest at home`;
      else if (noMoney)     status = `💸 Need $${a.cost}`;

      return `
        <div style="display:flex;align-items:center;gap:0.75rem;background:var(--bg);border:1px solid var(--border);border-radius:12px;padding:0.7rem 0.85rem;${disabled?'opacity:0.5':''}">
          <div style="font-size:1.5rem;flex-shrink:0">${a.icon}</div>
          <div style="flex:1;min-width:0">
            <div style="font-weight:800;font-size:0.85rem">${a.title}</div>
            <div style="font-size:0.7rem;color:var(--text2);margin:0.1rem 0 0.2rem">${a.desc}</div>
            <div style="font-size:0.68rem;font-weight:700;color:${disabled?'var(--text3)':'var(--teal)'}">${status}</div>
          </div>
          <div style="text-align:right;flex-shrink:0">
            <div style="font-size:0.65rem;color:var(--text3)">${a.cost>0?`-$${a.cost} `:''}${a.energy}⚡ cost</div>
            <button class="m-btn m-btn-primary" style="margin-top:0.3rem;padding:0.28rem 0.65rem;font-size:0.72rem"
              onclick="Game._doDowntown('${a.id}');closeModal()"
              ${disabled?'disabled':''}>
              Go
            </button>
          </div>
        </div>`;
    }).join('');

    showModal(`
      <div class="lv-header">
        <div class="lv-icon">🏙️</div>
        <div class="modal-title">Downtown Plaza</div>
        <div class="modal-subtitle">⚡ ${s.energy}/100 energy · $${this._fmt(s.money)}</div>
      </div>
      <div style="font-size:0.75rem;color:var(--text2);margin:0.4rem 0 0.85rem;line-height:1.5">
        Activities cost <strong>energy &amp; money</strong> and have <strong>cooldowns</strong>. No free rides here.
      </div>
      <div style="display:flex;flex-direction:column;gap:0.45rem;margin-bottom:0.75rem">${rows}</div>
      <div class="modal-actions">
        <button class="m-btn m-btn-secondary" onclick="closeModal()">Leave</button>
      </div>`);
  },

  _doDowntown(id) {
    const s   = this.state;
    const day = s.day || 1;
    if (!s._downtownCooldowns) s._downtownCooldowns = {};

    const defs = {
      coffee: { cost:50,  energy:15, cooldown:1, reward:{ rep:2, hype:8 } },
      street: { cost:0,   energy:25, cooldown:2, reward:{ views:5000, subs:80 } },
      collab: { cost:150, energy:30, cooldown:3, reward:{ subs:500, rep:3 }, minSubs:1000 },
    };
    const a = defs[id];
    if (!a) return;

    const daysLeft   = Math.max(0, ((s._downtownCooldowns[id]||0) + a.cooldown) - day);
    if (daysLeft > 0)         { toast(`⏳ Cooldown! Come back in ${daysLeft} day(s).`, 'warning'); return; }
    if (s.energy < a.energy)  { toast(`😴 Need ${a.energy} energy! Rest at your house.`, 'warning'); return; }
    if (s.money  < a.cost)    { toast(`💸 Need $${a.cost}!`, 'error'); return; }
    if (a.minSubs && s.subs < a.minSubs) { toast(`🔒 Need ${this._fmt(a.minSubs)} subs first!`, 'warning'); return; }

    s.money  -= a.cost;
    s.energy -= a.energy;
    s._downtownCooldowns[id] = day;

    const r = a.reward;
    const parts = [];
    if (r.rep)   { s.rep = Math.min(100, s.rep + r.rep);     parts.push(`+${r.rep} Rep`); }
    if (r.hype)  { this._boostHype(r.hype);                   parts.push(`+${r.hype} Hype`); }
    if (r.views) { s.totalViews += r.views;                   parts.push(`+${this._fmt(r.views)} views`); }
    if (r.subs)  { s.subs       += r.subs;                    parts.push(`+${this._fmt(r.subs)} subs`); }
    if (r.money) { s.money += r.money; s.totalEarned += r.money; parts.push(`+$${r.money}`); }

    this._giveXP(10);  // small XP — not a level-up machine
    this._updateHeader();
    this._updateChallengeProgress();
    this._checkMilestones();
    toast(`🏙️ ${parts.join(' · ')}`, 'success');
  },

  _visitGeneric(loc) {
    showModal(`
      <div class="lv-header">
        <div class="lv-icon">${loc.icon}</div>
        <div class="modal-title">${loc.name}</div>
        <div class="modal-subtitle">${loc.desc}</div>
      </div>
      <div class="modal-actions">
        <button class="m-btn m-btn-secondary" onclick="closeModal()">Leave</button>
      </div>`);
  },

  /* ════════════════════════════════════════════════
     LIVESTREAM
  ════════════════════════════════════════════════ */
  _startLivestream() {
    const s = this.state;
    if (s.energy < 20) { toast('Too tired to stream! Rest first.', 'warning'); return; }
    const micBonus  = [1, 1.1, 1.2, 1.5][s.owned.mic||0];
    const stBonus   = [1, 1.2, 1.5, 2.0][s.owned.studio||0];
    const baseEarn  = Math.floor(s.subs * 0.0015 * micBonus * stBonus);
    const subsGain  = Math.floor(s.subs * 0.005 * stBonus);
    const hypeBonus = 1 + s.hype * 0.01;

    const content = `
      <div class="modal-title">📺 Livestream Studio</div>
      <div class="modal-subtitle">Go live to earn donations and grow your audience</div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:0.5rem;margin:0.75rem 0">
        <div style="background:var(--bg);border-radius:10px;padding:0.65rem;text-align:center">
          <div style="font-size:0.7rem;color:var(--text3)">Estimated Donations</div>
          <div style="font-weight:800;font-size:1rem;color:var(--green)">~$${this._fmt(Math.floor(baseEarn * hypeBonus))}</div>
        </div>
        <div style="background:var(--bg);border-radius:10px;padding:0.65rem;text-align:center">
          <div style="font-size:0.7rem;color:var(--text3)">Expected New Subs</div>
          <div style="font-weight:800;font-size:1rem;color:var(--teal)">~${this._fmt(Math.floor(subsGain * hypeBonus))}</div>
        </div>
      </div>
      ${s.hype >= 50 ? `<div style="background:rgba(239,68,68,0.08);border:1px solid rgba(239,68,68,0.2);border-radius:10px;padding:0.6rem;font-size:0.8rem;margin-bottom:0.75rem">
        🔥 HIGH HYPE (${Math.round(s.hype)}) — bonus multiplier active!
      </div>` : ''}
      <div style="margin-bottom:0.75rem">
        <div style="font-size:0.75rem;font-weight:700;color:var(--text2);margin-bottom:0.35rem">STREAM DURATION</div>
        <div style="display:flex;gap:0.5rem">
          ${[30,60,120].map(min => `<button class="m-btn m-btn-secondary" style="flex:1;padding:0.5rem" onclick="Game._doLivestream(${min});closeModal()">${min}min</button>`).join('')}
        </div>
      </div>`;
    showModal(content);
  },

  _doLivestream(minutes) {
    const s = this.state;
    const micBonus  = [1, 1.1, 1.2, 1.5][s.owned.mic||0];
    const stBonus   = [1, 1.2, 1.5, 2.0][s.owned.studio||0];
    const hypeBonus = 1 + s.hype * 0.01;
    const durationMult = minutes / 60;

    const donations  = Math.floor(s.subs * 0.0015 * micBonus * stBonus * hypeBonus * durationMult * (0.7 + Math.random() * 0.6));
    const subsGain   = Math.floor(s.subs * 0.005 * stBonus * hypeBonus * durationMult * (0.7 + Math.random() * 0.6));

    s.money          += donations;
    s.totalEarned    += donations;
    s.liveEarnings    = (s.liveEarnings||0) + donations;
    s.subs           += subsGain;
    s.livestreams     = (s.livestreams||0) + 1;
    s.todayLivestreams= (s.todayLivestreams||0) + 1;
    s.energy          = Math.max(0, s.energy - 20);

    this._giveXP(60 * durationMult);
    this._boostHype(15);
    this._updateHeader();
    this._updateChallengeProgress();
    this._checkAchievements();

    // Show live feed effect
    document.getElementById('ss-live-badge')?.classList.remove('hidden');
    setTimeout(() => document.getElementById('ss-live-badge')?.classList.add('hidden'), 5000);

    toast(`📺 Stream ended! +$${this._fmt(donations)} donations, +${this._fmt(subsGain)} subs!`, 'success');
    this._showMoneyPop(donations);
    this._showXPPop(Math.round(60 * durationMult));
  },

  /* ════════════════════════════════════════════════
     PRODUCT ORDERS & DELIVERIES
  ════════════════════════════════════════════════ */
  _showOrderProducts() {
    const s = this.state;
    const reviewedIds = (s.reviewedProducts||[]);
    const pendingIds  = (s.pendingDeliveries||[]).map(d => d.id);
    const deliveredIds = (s.deliveredProducts||[]).map(d => d.id);

    let html = `<div class="modal-title">📦 Order Products to Review</div>
      <div class="modal-subtitle">Budget: $${this._fmt(s.money)} · Earn affiliate on every order</div>
      <div style="display:flex;flex-direction:column;gap:0.5rem;margin:0.75rem 0">`;

    ORDERABLE_PRODUCTS.forEach(p => {
      const isReviewed  = reviewedIds.includes(p.id);
      const isPending   = pendingIds.includes(p.id);
      const isDelivered = deliveredIds.includes(p.id);
      const canBuy      = !isReviewed && !isPending && !isDelivered && s.money >= p.price;

      const statusTag = isReviewed ? '<span style="font-size:0.68rem;color:var(--green);font-weight:700">✓ Reviewed</span>'
        : isDelivered ? '<span style="font-size:0.68rem;color:var(--orange);font-weight:700">📬 Arrived</span>'
        : isPending   ? '<span style="font-size:0.68rem;color:var(--teal);font-weight:700">📦 On Way</span>'
        : '';

      html += `
        <div style="display:flex;align-items:center;gap:0.65rem;background:var(--bg);border-radius:12px;padding:0.65rem;border:1px solid var(--border)">
          <span style="font-size:1.5rem">${p.icon}</span>
          <div style="flex:1">
            <div style="font-weight:700;font-size:0.85rem">${p.name}</div>
            <div style="font-size:0.68rem;color:var(--text3)">${p.cat.toUpperCase()} · $${this._fmt(p.price)} · ${Math.round(p.commission*100)}% affiliate · ${p.deliveryDays}d delivery</div>
            ${statusTag}
          </div>
          <button class="m-btn m-btn-primary" style="flex:0;min-width:65px;padding:0.35rem 0.65rem;font-size:0.72rem"
            onclick="Game._orderProduct('${p.id}');closeModal()"
            ${canBuy ? '' : 'disabled'}>
            ${isReviewed ? 'Done' : isPending || isDelivered ? 'Ordered' : canBuy ? 'Order' : '💸'}
          </button>
        </div>`;
    });

    html += `</div><div class="modal-actions"><button class="m-btn m-btn-secondary" onclick="closeModal()">Close</button></div>`;
    showModal(html);
  },

  _orderProduct(productId) {
    const p = ORDERABLE_PRODUCTS.find(x => x.id === productId);
    if (!p) return;
    if (this.state.money < p.price) { toast('Not enough money!', 'error'); return; }
    this.state.money -= p.price;
    const arrivesDay = this.state.day + p.deliveryDays;
    this.state.pendingDeliveries = this.state.pendingDeliveries || [];
    this.state.pendingDeliveries.push({ id:p.id, name:p.name, icon:p.icon, arrivesDay });
    this._updateHeader();
    this._save();
    toast(`📦 ${p.name} ordered! Arrives Day ${arrivesDay}`, 'info');
  },

  _checkDeliveries() {
    if (!this.state.pendingDeliveries?.length) return;
    const arrived = this.state.pendingDeliveries.filter(d => d.arrivesDay <= this.state.day);
    if (!arrived.length) return;

    this.state.pendingDeliveries = this.state.pendingDeliveries.filter(d => d.arrivesDay > this.state.day);
    this.state.deliveredProducts = this.state.deliveredProducts || [];
    arrived.forEach(d => {
      if (!this.state.deliveredProducts.find(x => x.id === d.id)) {
        this.state.deliveredProducts.push(d);
        toast(`📬 ${d.name} has arrived! Review it in your Studio.`, 'success');
      }
    });

    const dot = document.getElementById('header-delivery-dot');
    if (dot && this.state.deliveredProducts.length > 0) dot.classList.remove('hidden');
    this._renderDeliveriesPanel();
  },

  _reviewProduct(productId) {
    const p = ORDERABLE_PRODUCTS.find(x => x.id === productId);
    if (!p) return;
    const s = this.state;

    // Remove from delivered
    s.deliveredProducts = (s.deliveredProducts||[]).filter(d => d.id !== productId);
    s.reviewedProducts  = s.reviewedProducts || [];
    s.reviewedProducts.push(productId);

    const camBonus  = [1, 1.4, 2.0, 3.0][s.owned.camera||0];
    const liBonus   = [1, 1.3, 1.6, 2.2][s.owned.lighting||0];
    const viewCount = Math.floor(p.reviewViews * camBonus * liBonus * (0.7 + Math.random()*0.6) * this._hypeMultiplier());
    const subsGain  = Math.floor(viewCount * 0.03);
    const money     = Math.floor(viewCount * 0.0025);
    const affiliate = Math.floor(viewCount * p.commission * 2);

    s.totalViews    += viewCount;
    s.subs          += subsGain;
    s.money         += money + affiliate;
    s.totalEarned   += money + affiliate;
    s.affiliateTotal = (s.affiliateTotal||0) + affiliate;
    s.totalVideos++;
    s.todayVideos    = (s.todayVideos||0) + 1;
    s.reviewsCount   = (s.reviewsCount||0) + 1;

    this._boostHype(20);
    this._giveXP(70);
    this._updateHeader();
    this._updateChallengeProgress();
    this._checkAchievements();
    this._renderStudio();

    showModal(`
      <div style="text-align:center;padding:0.5rem 0 0.75rem">
        <div style="font-size:2rem">${p.icon}</div>
        <div class="modal-title" style="margin-top:0.35rem">${p.name} Review!</div>
      </div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:0.5rem;margin:0.75rem 0">
        ${[['👁️ Views', this._fmt(viewCount)],['👥 Subs', '+'+this._fmt(subsGain)],['💰 Ads', '+$'+this._fmt(money)],['💲 Affiliate', '+$'+this._fmt(affiliate)]].map(([l,v])=>`
          <div style="background:var(--bg);border-radius:10px;padding:0.65rem;text-align:center">
            <div style="font-size:0.7rem;color:var(--text3)">${l}</div>
            <div style="font-size:1rem;font-weight:800">${v}</div>
          </div>`).join('')}
      </div>
      <div class="modal-actions">
        <button class="m-btn m-btn-primary" onclick="Game.switchTab('studio');closeModal()">View Studio</button>
      </div>`);
    this._showMoneyPop(money + affiliate);
    toast(`📦 Review live! +${this._fmt(subsGain)} subs, +$${this._fmt(affiliate)} affiliate!`, 'success');
  },

  _renderDeliveriesPanel() {
    const sec = document.getElementById('deliveries-section');
    const lst = document.getElementById('deliveries-list');
    if (!sec || !lst) return;

    const delivered = this.state.deliveredProducts || [];
    const pending   = this.state.pendingDeliveries || [];

    if (delivered.length === 0 && pending.length === 0) {
      sec.classList.add('hidden'); return;
    }
    sec.classList.remove('hidden');

    let html = '';

    // How-to guide if items are waiting to review
    if (delivered.length > 0) {
      html += `
        <div style="background:rgba(16,185,129,0.08);border:1px solid rgba(16,185,129,0.2);border-radius:10px;padding:0.6rem 0.75rem;margin-bottom:0.5rem;font-size:0.75rem;line-height:1.5">
          📦 <strong>Your product arrived!</strong> Hit <strong>Review</strong> to record a review video and earn:
          <div style="display:flex;gap:0.75rem;margin-top:0.3rem;flex-wrap:wrap">
            <span style="color:var(--teal)">👁️ Thousands of views</span>
            <span style="color:var(--green)">💲 Affiliate commission</span>
            <span style="color:var(--violet)">⭐ +Rep</span>
            <span style="color:var(--blue)">👥 New subscribers</span>
          </div>
        </div>`;
    }

    delivered.forEach(d => {
      html += `<div class="delivery-item">
        <span class="di-icon">${d.icon}</span>
        <span class="di-name">${d.name}</span>
        <button class="di-review-btn" onclick="Game._reviewProduct('${d.id}')">📹 Review Now!</button>
      </div>`;
    });

    if (pending.length > 0) {
      html += `<div style="font-size:0.68rem;color:var(--text3);font-weight:700;letter-spacing:0.06em;margin:0.4rem 0 0.2rem">⏳ ON THE WAY</div>`;
      pending.forEach(d => {
        const daysLeft = d.arrivesDay - this.state.day;
        html += `<div class="delivery-item">
          <span class="di-icon">${d.icon}</span>
          <span class="di-name">${d.name}</span>
          <span class="di-arriving">${daysLeft <= 0 ? 'Arriving soon!' : daysLeft === 1 ? 'Tomorrow!' : `${daysLeft} days`}</span>
        </div>`;
      });
      html += `<div style="font-size:0.7rem;color:var(--text3);margin-top:0.35rem">💡 Tip: Hit <strong>Skip Day</strong> in the header to fast-forward delivery!</div>`;
    }

    lst.innerHTML = html;
  },

  /* ════════════════════════════════════════════════
     MERCH
  ════════════════════════════════════════════════ */
  _calcMerchIncome() {
    if (!this.state.activeMerch?.length) return 0;
    const s = this.state;
    let income = 0;
    s.activeMerch.forEach(id => {
      const m = MERCH_ITEMS.find(x => x.id === id);
      if (m) income += Math.floor(s.subs * m.incomePerSub);
    });
    return income;
  },

  _renderMerchPanel() {
    const sec = document.getElementById('merch-section');
    const lst = document.getElementById('merch-list');
    if (!sec || !lst) return;

    const active = this.state.activeMerch || [];
    const s      = this.state;

    // Show merch section if unlocked or has subs
    if (s.subs < 1000) { sec.classList.add('hidden'); return; }
    sec.classList.remove('hidden');

    lst.innerHTML = MERCH_ITEMS.map(m => {
      const isActive  = active.includes(m.id);
      const canLaunch = s.subs >= m.subsRequired && !isActive;
      const income    = Math.floor(s.subs * m.incomePerSub);

      return `<div class="merch-item">
        <span class="merch-icon">${m.icon}</span>
        <div style="flex:1">
          <div class="merch-name">${m.name}</div>
          <div style="font-size:0.65rem;color:var(--text3)">${this._fmt(m.subsRequired)} subs req</div>
        </div>
        ${isActive
          ? `<span class="merch-income">+$${this._fmt(income)}/day</span>`
          : canLaunch
            ? `<button class="merch-launch-btn" onclick="Game._launchMerch('${m.id}')">Launch!</button>`
            : `<span class="merch-lock">🔒</span>`}
      </div>`;
    }).join('');
  },

  _launchMerch(id) {
    const m = MERCH_ITEMS.find(x => x.id === id);
    if (!m) return;
    if (this.state.subs < m.subsRequired) { toast(`Need ${this._fmt(m.subsRequired)} subs!`, 'warning'); return; }
    if (!this.state.activeMerch) this.state.activeMerch = [];
    if (this.state.activeMerch.includes(id)) return;
    this.state.activeMerch.push(id);
    this.state.merchUnlocked = true;
    this._updateChallengeProgress();
    this._checkAchievements();
    this._renderMerchPanel();
    this._save();
    toast(`👕 ${m.name} merch launched! Earning $${this._fmt(Math.floor(this.state.subs * m.incomePerSub))}/day!`, 'success');
  },

  /* ════════════════════════════════════════════════
     NEWS
  ════════════════════════════════════════════════ */
  _renderNews() {
    this._renderBreaking();
    this._renderFeatured();
    this._renderTrending();
    document.getElementById('news-badge')?.classList.add('hidden');
  },

  _renderBreaking() {
    const el = document.getElementById('breaking-list');
    if (!el) return;
    el.innerHTML = STORIES.map(s => {
      const hype     = s.hype || 50;
      const hypeClass = hype >= 85 ? 'hype-hot' : hype >= 65 ? 'hype-warm' : 'hype-normal';
      const hypeTag   = hype >= 85
        ? `<span class="story-hype-badge hype-badge-hot">🔥 ${hype} HYPE</span>`
        : hype >= 65
          ? `<span class="story-hype-badge hype-badge-warm">⚡ ${hype} HYPE</span>`
          : `<span class="story-hype-badge hype-badge-cool">📊 ${hype} HYPE</span>`;

      const tagClass = `tag-${s.cat === 'hardware' ? 'hardware' : s.cat === 'ai' ? 'ai' : s.cat === 'gaming' ? 'gaming' : s.cat === 'exclusive' ? 'exclusive' : 'viral'}`;
      const affBadge = s.affiliate ? `<span class="affiliate-badge">💲 Affiliate</span>` : '';

      return `
        <div class="breaking-card ${hypeClass}" onclick="Game._pickStory('${s.id}')">
          <div class="bc-meta">
            <span class="bc-tag ${tagClass}">${s.tag}</span>
            ${hypeTag}
            ${affBadge}
            <span class="bc-time">${this._randomTime()}</span>
          </div>
          <div class="bc-title">${s.headline}</div>
          <div class="bc-desc">${s.summary}</div>
        </div>`;
    }).join('');
  },

  _renderFeatured() {
    const hot = [...STORIES].sort((a,b) => b.hype - a.hype)[0];
    const setT = (id, v) => { const el = document.getElementById(id); if(el) el.textContent = v; };
    setT('fl-title', hot.headline);
    setT('fl-desc',  hot.summary);
    const btn = document.getElementById('btn-cover-featured');
    if (btn) btn.onclick = () => this._pickStory(hot.id);
  },

  _renderTrending() {
    const board = document.getElementById('trending-board');
    if (!board) return;
    const topics = ['#RTX5090','#ChatGPT5','#PS6','#CarterfCollab','#3DVCache','#MiniPC','#AIMusic','#FoldablePhones'];
    const counts  = ['1.2M','982K','854K','743K','654K','498K','411K','387K'];
    board.innerHTML = topics.map((t,i) => `
      <div class="tb-item">
        <span class="tb-rank">${i+1}.</span>
        <span class="tb-tag">${t}</span>
        <span class="tb-count" style="margin-left:auto">${counts[i]}</span>
      </div>`).join('');
  },

  _randomTime() {
    const m = Math.floor(Math.random() * 59);
    return m < 2 ? 'just now' : `${m}m ago`;
  },

  /* ════════════════════════════════════════════════
     QUIZ
  ════════════════════════════════════════════════ */
  _pickStory(storyId) {
    const story = STORIES.find(s => s.id === storyId);
    if (!story) return;
    this.state.currentStory = story;
    this.state.quizScore    = 0;
    this._showQuiz(story, 0);
  },

  _showQuiz(story, qIdx) {
    const q     = story.quiz[qIdx];
    const total = story.quiz.length;
    const hype  = story.hype || 50;

    showModal(`
      <div style="display:flex;align-items:center;gap:0.5rem;margin-bottom:0.75rem">
        <div class="modal-title" style="flex:1">🔬 Research Quiz</div>
        <span class="story-hype-badge ${hype>=85?'hype-badge-hot':hype>=65?'hype-badge-warm':'hype-badge-cool'}">${hype >= 85 ? '🔥' : '⚡'} ${hype} HYPE</span>
      </div>
      <div style="font-size:0.82rem;color:var(--text2);margin-bottom:0.5rem">${story.headline}</div>
      <div class="quiz-score">Q${qIdx+1}/${total} · Score: ${this.state.quizScore}/${qIdx}</div>
      <div class="quiz-q">${q.q}</div>
      <div class="quiz-opts" id="quiz-opts">
        ${q.opts.map((opt,i) => `<button class="quiz-opt" onclick="Game._answerQuiz(${qIdx},${i},'${story.id}')">${opt}</button>`).join('')}
      </div>
      <div id="quiz-feedback"></div>`, false);
  },

  _answerQuiz(qIdx, chosen, storyId) {
    const story   = STORIES.find(s => s.id === storyId);
    if (!story) return;
    const correct = chosen === story.quiz[qIdx].a;

    document.querySelectorAll('.quiz-opt').forEach((btn,i) => {
      btn.disabled = true;
      if (i === story.quiz[qIdx].a) btn.classList.add('correct');
      if (i === chosen && !correct)  btn.classList.add('wrong');
    });
    const fb = document.getElementById('quiz-feedback');
    if (fb) {
      fb.className   = 'quiz-feedback ' + (correct ? 'correct' : 'wrong');
      fb.textContent = correct ? '✅ Correct!' : `❌ Answer: ${story.quiz[qIdx].opts[story.quiz[qIdx].a]}`;
    }
    if (correct) this.state.quizScore++;

    setTimeout(() => {
      if (qIdx + 1 < story.quiz.length) this._showQuiz(story, qIdx + 1);
      else this._finishResearch(story);
    }, 1100);
  },

  _finishResearch(story) {
    const score = this.state.quizScore;
    const total = story.quiz.length;
    const pct   = Math.round(score/total*100);
    if (score === total) this.state.perfectQuizzes++;

    showModal(`
      <div style="text-align:center;padding:0.5rem 0 1rem">
        <div style="font-size:2.5rem">${pct===100?'🧠':pct>=66?'📖':'📝'}</div>
        <div class="modal-title">${score}/${total} Correct — ${pct}%</div>
        <div style="font-size:0.82rem;color:var(--text2);margin-top:0.25rem">${pct===100?'Perfect! Big bonus!':pct>=66?'Good research!':'Study more!'}</div>
      </div>
      <div style="background:var(--bg);border-radius:10px;padding:0.65rem;margin-bottom:0.75rem;font-size:0.82rem">
        📰 Ready to record: <strong>${story.headline}</strong>
        ${story.affiliate ? `<span class="affiliate-badge" style="margin-left:0.35rem">💲 ${Math.round(story.affiliate.commission*100)}% affiliate</span>` : ''}
      </div>
      <div class="modal-actions">
        <button class="m-btn m-btn-primary" onclick="Game._startRecording('${story.id}');closeModal()">🎬 Record It!</button>
        <button class="m-btn m-btn-secondary" onclick="closeModal()">Later</button>
      </div>`);

    this._giveXP(score * 20);
    this._updateChallengeProgress();
    this._checkAchievements();
  },

  /* ════════════════════════════════════════════════
     RECORD VIDEO
  ════════════════════════════════════════════════ */
  _onRecord() {
    if (!this.state.currentStory) {
      toast('Pick a story from News first!', 'warning');
      this.switchTab('news');
      return;
    }
    this._startRecording(this.state.currentStory.id);
  },

  _startRecording(storyId) {
    const story   = STORIES.find(s => s.id === storyId);
    if (!story) return;
    const hype    = story.hype || 50;
    const hypeMult= this._hypeMultiplier();

    showModal(`
      <div class="modal-title">🎬 Recording Setup</div>
      <div class="modal-subtitle">${story.headline}</div>

      ${hype >= 85 ? `<div style="background:rgba(239,68,68,0.08);border:1px solid rgba(239,68,68,0.2);border-radius:10px;padding:0.6rem;margin-bottom:0.6rem;font-size:0.82rem">
        🔥 STORY HYPE: ${hype} — ${hypeMult.toFixed(1)}× view multiplier!
      </div>` : ''}

      <div style="margin:0.75rem 0">
        <label style="font-size:0.78rem;font-weight:700;color:var(--text2);display:block;margin-bottom:0.25rem">CLICK-BAIT TITLE (make it fire 🔥)</label>
        <input id="title-inp" class="video-title-input" placeholder='e.g. "RTX 5090 is INSANE — Worth It?"' maxlength="80"/>
        <div class="title-quality-row">
          <span class="tq-label">Title Quality</span>
          <div class="tq-bar-wrap"><div class="tq-bar" id="tq-bar" style="width:0%"></div></div>
          <span class="tq-val" id="tq-val">0%</span>
        </div>
      </div>
      <div style="font-size:0.78rem;font-weight:700;color:var(--text2);margin-bottom:0.35rem">CURRENT GEAR</div>
      <div style="display:flex;gap:0.4rem;flex-wrap:wrap;margin-bottom:0.75rem">${this._renderGearBadges()}</div>
      ${story.affiliate ? `<div class="affiliate-badge" style="margin-bottom:0.6rem">💲 Affiliate: ${Math.round(story.affiliate.commission*100)}% commission if viewers buy</div>` : ''}
      <div class="modal-actions">
        <button class="m-btn m-btn-primary" onclick="Game._goRecord('${storyId}')">🔴 Start Recording</button>
        <button class="m-btn m-btn-secondary" onclick="closeModal()">Cancel</button>
      </div>`, false);

    setTimeout(() => {
      const inp = document.getElementById('title-inp');
      if (!inp) return;
      inp.addEventListener('input', () => {
        const q   = this._titleQuality(inp.value);
        const bar = document.getElementById('tq-bar');
        const val = document.getElementById('tq-val');
        if (bar) bar.style.width   = q + '%';
        if (val) val.textContent   = q + '%';
      });
    }, 50);
  },

  _renderGearBadges() {
    const gear = [
      { key:'pc',       labels:['Old Laptop','Budget PC','Mid Rig','High-End','Dream Rig'], icon:'💻' },
      { key:'camera',   labels:['Phone','Entry DSLR','Sony A7','RED'],                     icon:'📷' },
      { key:'mic',      labels:['Built-in','Snowball','AT2020','SM7B'],                    icon:'🎙️' },
      { key:'lighting', labels:['Room Light','Ring Light','Key Light','Studio Array'],      icon:'💡' },
    ];
    return gear.map(g => {
      const lvl = this.state.owned[g.key]||0;
      return `<span style="background:var(--bg);border:1px solid var(--border);border-radius:8px;padding:3px 8px;font-size:0.7rem;font-weight:600">${g.icon} ${g.labels[Math.min(lvl,g.labels.length-1)]}</span>`;
    }).join('');
  },

  _titleQuality(title) {
    if (!title || title.trim().length < 5) return 0;
    let score = 25;
    const up = title.toUpperCase();
    TITLE_BOOST.forEach(w => { if (up.includes(w.toUpperCase())) score += 10; });
    TITLE_WEAK.forEach(w  => { if (up.includes(w.toUpperCase())) score -= 8; });
    if (title.includes('?')) score += 8;
    if (title.includes('!')) score += 6;
    if (title.length > 30 && title.length < 72) score += 10;
    return Math.min(100, Math.max(0, score));
  },

  _goRecord(storyId) {
    const inp = document.getElementById('title-inp');
    const title = inp ? inp.value.trim() : '';
    if (title.length < 5) { toast('Write a better title!', 'warning'); return; }
    this._showProduction(storyId, title);
  },

  /* ─── Production animation ─────────────────────── */
  _showProduction(storyId, title) {
    const story  = STORIES.find(s => s.id === storyId);
    const pcBonus= [1,1.5,2.2,4,8][this.state.owned.pc||0];

    const phases = [
      { name:'Recording', duration: 3200 / Math.sqrt(pcBonus) },
      { name:'Editing',   duration: 2500 / Math.sqrt(pcBonus) },
      { name:'Rendering', duration: 1800 / pcBonus             },
      { name:'Upload',    duration: 1000                       },
    ];

    showModal(`
      <div class="modal-title">🔴 Recording in Progress</div>
      <div class="modal-subtitle">"${title}"</div>
      <div class="prod-phases">
        ${phases.map((p,i) => `
          <div class="prod-phase">
            <span class="pp-label">${p.name}</span>
            <div class="pp-bar-wrap"><div class="pp-bar" id="pp-bar-${i}"></div></div>
            <span class="pp-time" id="pp-time-${i}">—</span>
          </div>`).join('')}
      </div>
      <div id="prod-status" style="font-size:0.8rem;color:var(--text2);margin-top:0.75rem;text-align:center">Preparing...</div>`, false);

    document.getElementById('ss-live-badge')?.classList.remove('hidden');
    const monEl = document.getElementById('monitor-content');
    if (monEl) monEl.innerHTML = '<div class="mc-recording"><div class="mc-rec-dot"></div><div>RECORDING</div></div>';

    let currentPhase = 0;
    const nextPhase  = () => {
      if (currentPhase >= phases.length) { this._finishRecording(storyId, title); return; }
      const phase  = phases[currentPhase];
      const barEl  = document.getElementById(`pp-bar-${currentPhase}`);
      const timeEl = document.getElementById(`pp-time-${currentPhase}`);
      const statEl = document.getElementById('prod-status');
      if (statEl) statEl.textContent = phase.name + '...';

      let prog = 0;
      const step = 100 / (phase.duration / 80);
      const iv   = setInterval(() => {
        prog = Math.min(100, prog + step + Math.random()*step*0.4);
        if (barEl)  barEl.style.width = prog + '%';
        const rem  = Math.ceil(phase.duration * (1-prog/100) / 1000);
        if (timeEl) timeEl.textContent = rem > 0 ? rem+'s' : '✓';
        if (prog >= 100) { clearInterval(iv); currentPhase++; setTimeout(nextPhase, 220); }
      }, 80);
    };
    nextPhase();
  },

  _finishRecording(storyId, title) {
    const story    = STORIES.find(s => s.id === storyId);
    const st       = this.state;
    const tq       = this._titleQuality(title);
    const pcBonus  = [1,1.5,2.2,4,8][st.owned.pc||0];
    const camBonus = [1,1.4,2.0,3.0][st.owned.camera||0];
    const liBonus  = [1,1.3,1.6,2.2][st.owned.lighting||0];
    const stBonus  = [1,1.3,1.7,2.5][st.owned.studio||0];
    const repBonus = [1,1.15,1.3,1.5][st.owned.mic||0];
    const quizMult = 1 + (st.quizScore/(story?.quiz.length||3))*0.55;
    const titleMult= 0.5 + (tq/100)*1.5;
    const hypeMult = this._hypeMultiplier();

    const base    = story?.baseViews||30000;
    const views   = Math.floor(base * pcBonus * camBonus * liBonus * stBonus * quizMult * titleMult * hypeMult * (0.65+Math.random()*0.7));
    const subs    = Math.floor(views * (0.018 + st.rep * 0.00025));
    const adMoney = Math.floor(views * 0.0025 * repBonus);
    const affMoney= story?.affiliate ? Math.floor(views * story.affiliate.commission) : 0;
    const totalMoney = adMoney + affMoney;
    const repChange  = (story?.hype||50) >= 80 ? 3 : 2;
    const xpGain     = 50 + Math.floor(views / 2000);

    st.totalViews    += views;
    st.subs          += subs;
    st.money         += totalMoney;
    st.totalEarned   += totalMoney;
    st.adTotal        = (st.adTotal||0) + adMoney;
    if (affMoney) st.affiliateTotal = (st.affiliateTotal||0) + affMoney;
    st.totalVideos++;
    st.todayVideos    = (st.todayVideos||0) + 1;
    st.rep            = Math.min(100, st.rep + repChange);
    if (story?.timeSensitive) st.breakingCount++;
    st.currentStory   = null;
    st.quizScore      = 0;

    // Hype boost for covering story
    this._boostHype(Math.min(30, Math.round((story?.hype||50) / 5)));
    this._giveXP(xpGain);
    this._updateHeader();
    this._updateChallengeProgress();
    this._checkAchievements();
    this._save();

    // Reset studio visuals
    document.getElementById('ss-live-badge')?.classList.add('hidden');
    const monEl = document.getElementById('monitor-content');
    if (monEl) monEl.innerHTML = '<div class="mc-idle"><div style="font-size:2rem">✅</div><div>Uploaded!</div></div>';

    showModal(`
      <div style="text-align:center;padding:0.5rem 0 0.75rem">
        <div style="font-size:2.5rem">🎉</div>
        <div class="modal-title" style="margin-top:0.35rem">Video Uploaded!</div>
        <div style="font-size:0.82rem;color:var(--text2)">"${title}"</div>
      </div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:0.5rem;margin:0.75rem 0">
        ${[
          ['👁️ Views',     this._fmt(views)],
          ['👥 Subs',      '+'+this._fmt(subs)],
          ['💰 Ad Money',  '+$'+this._fmt(adMoney)],
          ['💲 Affiliate', '+$'+this._fmt(affMoney)],
          ['🔥 Hype',      '+'+Math.min(30,Math.round((story?.hype||50)/5))],
          ['⭐ Rep',       '+'+repChange],
        ].map(([l,v]) => `
          <div style="background:var(--bg);border-radius:10px;padding:0.6rem;text-align:center">
            <div style="font-size:0.68rem;color:var(--text3)">${l}</div>
            <div style="font-size:1rem;font-weight:800">${v}</div>
          </div>`).join('')}
      </div>
      <div style="background:var(--bg);border-radius:10px;padding:0.5rem 0.75rem;font-size:0.75rem;color:var(--text2)">
        ${tq >= 80 ? '🔥 Great title! +Boost' : tq >= 50 ? '👍 Decent title.' : '💡 Better titles = more views!'} 
        Hype mult: <strong>${hypeMult.toFixed(1)}×</strong>
      </div>
      <div class="modal-actions">
        <button class="m-btn m-btn-primary" onclick="Game.switchTab('studio');closeModal()">Studio</button>
        <button class="m-btn m-btn-secondary" onclick="Game.switchTab('news');closeModal()">Next Story</button>
      </div>`);

    this._showMoneyPop(totalMoney);
    this._showXPPop(xpGain);
    toast(`📈 +${this._fmt(subs)} subs, +$${this._fmt(totalMoney)}!`, 'success');
    this._checkMilestones();
  },

  /* ════════════════════════════════════════════════
     STUDIO RENDER
  ════════════════════════════════════════════════ */
  _renderStudio() {
    const s = this.state;
    const setT = (id, v) => { const el = document.getElementById(id); if(el) el.textContent = v; };

    setT('sc-subs',   this._fmt(s.subs));
    setT('sc-videos', s.totalVideos);
    setT('sc-views',  this._fmt(s.totalViews));
    setT('sc-rep',    s.rep);

    // Record button sub text
    const recSub = document.getElementById('record-sub-text');
    if (recSub) recSub.textContent = s.currentStory ? 'Story ready! 🔥' : 'Pick a story from News';

    // Current story card
    const csc = document.getElementById('current-story-card');
    if (csc) {
      if (s.currentStory) {
        csc.classList.remove('hidden');
        document.getElementById('csc-headline').textContent = s.currentStory.headline;
        const hype = s.currentStory.hype || 50;
        document.getElementById('csc-research').textContent = `Quiz: ${s.quizScore}/${s.currentStory.quiz.length} · Hype: ${hype}`;
      } else {
        csc.classList.add('hidden');
      }
    }

    // Milestone bar — no cap, extends beyond 1M
    const allMilestones = [1000,10000,100000,1000000,10000000,50000000,100000000];
    const nextM = allMilestones.find(m => m > s.subs) || (s.subs * 2);
    const prevM = allMilestones[allMilestones.indexOf(nextM)-1] || 0;
    const pct   = Math.min(100, ((s.subs-prevM)/(nextM-prevM))*100);
    const setText = (id, v) => { const el = document.getElementById(id); if(el) el.textContent = v; };
    setText('mbc-title', `Next: ${this._fmt(nextM)} Subs`);
    setText('mbc-pct',   Math.round(pct)+'%');
    setText('mbc-hint',  `${this._fmt(s.subs)} / ${this._fmt(nextM)} subscribers`);
    const mb = document.getElementById('mbc-bar');
    if (mb) mb.style.width = pct + '%';

    // Income breakdown
    const adDay = Math.floor(s.subs * 0.002);
    setT('inc-ads',      `$${this._fmt(adDay)}/day`);
    setT('inc-sponsor',  `$${this._fmt(s.sponsorTotal||0)}`);
    setT('inc-affiliate',`$${this._fmt(s.affiliateTotal||0)}`);
    setT('inc-live',     `$${this._fmt(s.liveEarnings||0)}`);
    const mInc = this._calcMerchIncome();
    setT('inc-merch', mInc > 0 ? `$${this._fmt(mInc)}/day` : 'Launch merch!');

    // Equipment
    this._renderEquipList();
    // Deliveries
    this._renderDeliveriesPanel();
    // Merch
    this._renderMerchPanel();
    // Themes
    this._renderThemeGrid();
    // Apply current theme
    const th = STUDIO_THEMES.find(t => t.id === (s.studioTheme||'dark'));
    if (th) {
      const ssBg = document.getElementById('ss-bg');
      if (ssBg) ssBg.style.background = th.bg;
    }
  },

  _renderEquipList() {
    const el = document.getElementById('equip-list');
    if (!el) return;
    const gear = [
      { key:'pc',       name:'PC Speed',  icon:'🖥️', max:4, items:STORE_ITEMS.filter(i=>i.cat==='pc')       },
      { key:'camera',   name:'Camera',    icon:'📷', max:3, items:STORE_ITEMS.filter(i=>i.cat==='camera')   },
      { key:'mic',      name:'Microphone',icon:'🎙️', max:3, items:STORE_ITEMS.filter(i=>i.cat==='mic')      },
      { key:'lighting', name:'Lighting',  icon:'💡', max:3, items:STORE_ITEMS.filter(i=>i.cat==='lighting') },
    ];
    el.innerHTML = gear.map(g => {
      const lvl  = this.state.owned[g.key]||0;
      const pct  = (lvl/g.max)*100;
      const curr = g.items[lvl];
      const next = g.items[Math.min(lvl+1, g.items.length-1)];
      const colors = ['#3B82F6','#10B981','#7C3AED','#F59E0B'];
      const col   = colors[gear.findIndex(x=>x.key===g.key)%colors.length];
      return `
        <div class="equip-item" style="border-left:3px solid ${col}22">
          <div class="ei-header">
            <div class="ei-name"><span class="ei-icon">${g.icon}</span>${curr?curr.name:g.name}</div>
            ${lvl < g.max
              ? `<button class="ei-upgrade-btn" onclick="Game._quickUpgrade('${g.key}')" style="background:${col}">↑ $${next?this._fmt(next.price):'?'}</button>`
              : '<span style="font-size:0.68rem;color:var(--green);font-weight:700">MAX ✓</span>'}
          </div>
          <div class="ei-bar-wrap"><div class="ei-bar" style="width:${pct}%;background:linear-gradient(90deg,${col},${col}99)"></div></div>
          <div class="ei-meta"><span>Lv ${lvl}/${g.max}</span><span style="color:${col}">${curr?.eff?.[0]||''}</span></div>
        </div>`;
    }).join('');
  },

  _quickUpgrade(key) {
    const items = STORE_ITEMS.filter(i=>i.cat===key);
    const lvl   = this.state.owned[key]||0;
    if (lvl >= items.length-1) { toast('Already maxed!', 'info'); return; }
    const next  = items[lvl+1];
    if (!next) return;
    if (this.state.money < next.price) { toast(`Need $${this._fmt(next.price)} for ${next.name}`, 'error'); return; }
    this._buyItem(next.id);
  },

  _renderThemeGrid() {
    const tg = document.getElementById('theme-grid');
    if (!tg) return;
    tg.innerHTML = STUDIO_THEMES.map(th => `
      <div class="theme-item ${this.state.studioTheme===th.id?'active':''}"
        style="background:${th.bg}" onclick="Game._setTheme('${th.id}')">
        <div style="position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);font-size:1.2rem">${th.icon}</div>
      </div>`).join('');
  },

  _setTheme(id) {
    this.state.studioTheme = id;
    const th = STUDIO_THEMES.find(t=>t.id===id);
    if (!th) return;
    const bg = document.getElementById('ss-bg');
    const lL = document.getElementById('ss-light-l');
    const lR = document.getElementById('ss-light-r');
    if (bg) bg.style.background = th.bg;
    if (lL) lL.style.background = th.lL;
    if (lR) lR.style.background = th.lR;
    this._renderThemeGrid();
    toast(`Studio: ${th.icon} ${id}`, 'info');
  },

  /* ════════════════════════════════════════════════
     STORE
  ════════════════════════════════════════════════ */
  _renderStore(cat) {
    const grid  = document.getElementById('shop-grid');
    const budg  = document.getElementById('store-budget');
    if (!grid) return;
    if (budg) budg.textContent = '$' + this._fmt(this.state.money);

    const items = cat==='all' ? STORE_ITEMS : STORE_ITEMS.filter(i=>i.cat===cat);
    const catColors = { pc:'#6366F1', camera:'#3B82F6', mic:'#7C3AED', lighting:'#F59E0B', studio:'#10B981', phone:'#EC4899' };

    grid.innerHTML = items.map(item => {
      const currentLvl = this.state.owned[item.cat]||0;
      const owned  = (this.state.boughtItems||[]).includes(item.id) || item.tier===0;
      const isNext = item.tier === currentLvl+1;
      const locked = item.tier > currentLvl+1;
      const canBuy = this.state.money >= item.price && !owned && isNext;
      const col    = catColors[item.cat]||'#3B82F6';

      return `
        <div class="store-card ${owned?'owned':''}" style="${locked?'opacity:0.5':''}border-top:3px solid ${owned?'var(--green)':col}20">
          <div class="sc-icon">${item.icon}</div>
          <div>
            <div class="sc-name">${item.name}</div>
            <div class="sc-tier" style="color:${col}">${item.cat.toUpperCase()} T${item.tier}</div>
          </div>
          <div class="sc-desc">${item.desc}</div>
          <div class="sc-effects">${item.eff.map(e=>`<div class="sc-effect" style="color:${col}">✦ ${e}</div>`).join('')}</div>
          <div class="sc-footer">
            <span class="sc-price">${item.price===0?'Free':'$'+this._fmt(item.price)}</span>
            ${owned ? '<span class="sc-owned">✓ Owned</span>'
              : `<button class="sc-buy-btn" style="background:${canBuy?col:'var(--border)'}"
                  onclick="Game._buyItem('${item.id}')"
                  ${locked||!canBuy?'disabled':''}>
                  ${locked?'🔒':canBuy?'Buy':'💸'}
                </button>`}
          </div>
        </div>`;
    }).join('');
  },

  _buyItem(itemId) {
    const item = STORE_ITEMS.find(i=>i.id===itemId);
    if (!item) return;
    if ((this.state.boughtItems||[]).includes(itemId)) { toast('Already owned!','info'); return; }
    if (this.state.money < item.price) { toast(`Need $${this._fmt(item.price)}!`,'error'); return; }

    this.state.money -= item.price;
    if (!this.state.boughtItems) this.state.boughtItems = [];
    this.state.boughtItems.push(itemId);
    this.state.owned[item.cat] = item.tier;
    this.state.totalPurchases++;

    this._giveXP(60);
    this._updateHeader();
    this._updateChallengeProgress();
    this._renderStore(document.querySelector('.sc-btn.active')?.dataset.cat||'all');
    this._renderEquipList();
    const budg = document.getElementById('store-budget');
    if (budg) budg.textContent = '$'+this._fmt(this.state.money);
    toast(`✅ Bought ${item.name}!`, 'success');
    this._checkAchievements();
    this._save();
  },

  /* ════════════════════════════════════════════════
     SOCIAL / LEADERBOARD
  ════════════════════════════════════════════════ */
  _renderSocial() {
    this._renderProfile();
    this._renderLeaderboard();
    this._renderAchQuick();
    this._renderDailyRewards();
  },

  _renderProfile() {
    const s = this.state;
    const setT = (id,v) => { const el=document.getElementById(id); if(el) el.textContent=v; };
    setT('pc-name',    s.playerName);
    setT('pcs-subs',   this._fmt(s.subs));
    setT('pcs-videos', s.totalVideos);
    setT('pcs-views',  this._fmt(s.totalViews));
    setT('pcs-money',  '$'+this._fmt(s.totalEarned));

    const rankEl = document.getElementById('pc-rank-badge');
    if (rankEl) rankEl.textContent = this._levelTitle(s.level).toUpperCase();

    const xpForNext = s.level * 100;
    const xpPct     = Math.min(100, (s.xp % xpForNext) / xpForNext * 100);
    setT('xp-lvl-label', `Level ${s.level}`);
    setT('xp-bar-text',  `${s.xp % xpForNext} / ${xpForNext} XP`);
    const xpBar = document.getElementById('xp-bar');
    if (xpBar) xpBar.style.width = xpPct+'%';
  },

  _renderLeaderboard() {
    const lb = document.getElementById('leaderboard-list');
    if (!lb) return;

    // Build sorted entries (player + all rivals)
    const player  = { name: this.state.playerName, subs: this.state.subs, avatar: '👤', isPlayer: true, color: '#06B6D4' };
    const entries = [ player, ...this.rivals.map(r => ({ ...r, isPlayer: false })) ];
    entries.sort((a, b) => b.subs - a.subs);

    const playerRank = entries.findIndex(e => e.isPlayer) + 1;
    const lbRank     = document.getElementById('lb-your-rank');
    if (lbRank) lbRank.textContent = '#' + playerRank;

    const medals = ['🥇', '🥈', '🥉'];

    // Show top 10, then player if they're outside top 10
    const top10   = entries.slice(0, 10);
    const showRow = (e, pos) => {
      const posClass = pos === 1 ? 'gold' : pos === 2 ? 'silver' : pos === 3 ? 'bronze' : '';
      const subsBar  = Math.min(100, (e.subs / (entries[0].subs || 1)) * 100).toFixed(1);
      return `
        <div class="lb-row ${e.isPlayer ? 'is-player' : ''}">
          <span class="lb-pos ${posClass}">${pos <= 3 ? medals[pos-1] : pos}</span>
          <div class="lb-ava" style="background:${e.color}22">${e.avatar}</div>
          <div style="flex:1;min-width:0">
            <div class="lb-name ${e.isPlayer ? 'you' : ''}">${e.name}${e.isPlayer ? ' 📍 You' : ''}</div>
            <div style="height:3px;background:rgba(0,0,0,0.06);border-radius:2px;margin-top:3px;overflow:hidden">
              <div style="height:100%;width:${subsBar}%;background:${e.isPlayer ? '#06B6D4' : e.color};border-radius:2px;transition:width 0.6s"></div>
            </div>
          </div>
          <div style="text-align:right;flex-shrink:0">
            <div class="lb-subs">${this._fmt(e.subs)}</div>
            ${!e.isPlayer ? `<div class="lb-growth">+${this._fmt(Math.floor(e.subs*(e.growRate||0.02)/30))}/mo</div>` : '<div class="lb-growth" style="color:#06B6D4">YOU</div>'}
          </div>
        </div>`;
    };

    let html = top10.map((e, i) => showRow(e, i + 1)).join('');

    // If player is outside top 10, add separator + player row
    if (playerRank > 10) {
      html += `
        <div style="text-align:center;font-size:0.65rem;color:var(--text3);padding:0.4rem;letter-spacing:0.06em">· · · ${playerRank - 10} more creators · · ·</div>`;
      html += showRow(player, playerRank);
    }

    lb.innerHTML = html;
  },

  _showLeaderboardModal() {
    const player  = { name: this.state.playerName, subs: this.state.subs, avatar: '👤', isPlayer: true, color: '#06B6D4' };
    const entries = [ player, ...this.rivals.map(r => ({ ...r, isPlayer: false })) ];
    entries.sort((a, b) => b.subs - a.subs);
    const playerRank = entries.findIndex(e => e.isPlayer) + 1;
    const medals = ['🥇', '🥈', '🥉'];

    const rows = entries.slice(0, 20).map((e, i) => {
      const pos      = i + 1;
      const posClass = pos === 1 ? 'gold' : pos === 2 ? 'silver' : pos === 3 ? 'bronze' : '';
      const subsBar  = Math.min(100, (e.subs / (entries[0].subs || 1)) * 100).toFixed(1);
      return `
        <div class="lb-row ${e.isPlayer ? 'is-player' : ''}" style="padding:0.55rem 0.65rem">
          <span class="lb-pos ${posClass}">${pos <= 3 ? medals[pos-1] : pos}</span>
          <div class="lb-ava" style="background:${e.color}22">${e.avatar}</div>
          <div style="flex:1;min-width:0">
            <div class="lb-name ${e.isPlayer ? 'you' : ''}">${e.name}${e.isPlayer ? ' 📍' : ''}</div>
            <div style="height:3px;background:rgba(0,0,0,0.06);border-radius:2px;margin-top:3px;overflow:hidden">
              <div style="height:100%;width:${subsBar}%;background:${e.isPlayer ? '#06B6D4' : e.color};border-radius:2px"></div>
            </div>
          </div>
          <div style="text-align:right;flex-shrink:0">
            <div class="lb-subs">${this._fmt(e.subs)}</div>
            <div class="lb-growth">${e.isPlayer ? 'YOU' : '+'+this._fmt(Math.floor(e.subs*(e.growRate||0.02)/30))+'/mo'}</div>
          </div>
        </div>`;
    }).join('');

    showModal(`
      <div style="text-align:center;margin-bottom:0.85rem">
        <div style="font-size:1.8rem">🏆</div>
        <div class="modal-title">Global Leaderboard</div>
        <div style="display:inline-block;background:linear-gradient(135deg,rgba(6,182,212,0.15),rgba(124,58,237,0.1));border:1px solid rgba(6,182,212,0.25);border-radius:50px;padding:0.25rem 0.85rem;font-size:0.78rem;font-weight:800;color:#06B6D4;margin-top:0.3rem">
          Your Rank: #${playerRank} of ${entries.length}
        </div>
      </div>
      <div style="display:flex;flex-direction:column;gap:0.3rem;max-height:55vh;overflow-y:auto">
        ${rows}
        ${playerRank > 20 ? `
          <div style="text-align:center;font-size:0.65rem;color:var(--text3);padding:0.35rem">· · ·</div>
          <div class="lb-row is-player" style="padding:0.55rem 0.65rem">
            <span class="lb-pos">${playerRank}</span>
            <div class="lb-ava" style="background:#06B6D422">👤</div>
            <div style="flex:1"><div class="lb-name you">${this.state.playerName} 📍</div></div>
            <div class="lb-subs">${this._fmt(this.state.subs)}</div>
          </div>` : ''}
      </div>
      <div style="margin-top:0.75rem;background:rgba(6,182,212,0.06);border:1px solid rgba(6,182,212,0.15);border-radius:10px;padding:0.65rem;font-size:0.75rem;text-align:center;color:var(--text2)">
        💡 Upload more videos and keep hype high to climb the rankings!
      </div>
      <div class="modal-actions" style="margin-top:0.75rem">
        <button class="m-btn m-btn-primary" onclick="closeModal()">Close</button>
      </div>`);
  },

  _renderAchQuick() {
    const el = document.getElementById('ach-quick-list');
    if (!el) return;
    el.innerHTML = ACHIEVEMENTS.slice(0,8).map(a => {
      const unlocked = (this.state.unlockedAchs||[]).includes(a.id);
      return `
        <div class="ach-quick-item ${unlocked?'':'locked'}" title="${a.title}: ${a.desc}" onclick="Game._showAllAchievements()">
          ${a.icon}
          ${unlocked?'<div class="ach-check">✓</div>':''}
        </div>`;
    }).join('');
  },

  _renderDailyRewards() {
    const el = document.getElementById('daily-rewards');
    if (!el) return;
    const today   = this.state.dailyDay||0;
    const claimed = this.state.claimedDays||[];
    el.innerHTML = DAILY_REWARDS.map((r,i) => {
      const dayNum      = i+1;
      const isClaimed   = claimed.includes(dayNum);
      const isAvailable = dayNum === today+1 && !isClaimed;
      return `
        <div class="dr-item ${isClaimed?'claimed':isAvailable?'available':''}"
          ${isAvailable?`onclick="Game._claimDailyReward(${dayNum},${r.money},${r.xp})"`:''}>
          ${r.icon}
          <div class="dr-day">Day ${dayNum}</div>
          <div style="font-size:0.6rem;color:var(--text3)">${r.label}</div>
          ${isClaimed?'<div class="dr-check">✓</div>':''}
        </div>`;
    }).join('');
  },

  _claimDailyReward(day, money, xp) {
    if (!this.state.claimedDays) this.state.claimedDays = [];
    if (this.state.claimedDays.includes(day)) return;
    this.state.claimedDays.push(day);
    this.state.dailyDay = day;
    this.state.money    += money;
    this.state.totalEarned += money;
    this._giveXP(xp);
    this._updateHeader();
    this._renderDailyRewards();
    toast(`🎁 Day ${day} reward claimed! ${money?'+$'+money:''} ${xp?'+'+xp+' XP':''}`, 'success');
    this._save();
  },

  /* ════════════════════════════════════════════════
     RIVALS
  ════════════════════════════════════════════════ */
  _startRivalGrowth() {
    if (this._rivalTimer) clearInterval(this._rivalTimer);
    this._rivalTimer = setInterval(() => this._growRivals(), 35000);
  },

  _growRivals() {
    this.rivals.forEach(r => {
      r.subs += Math.floor(r.subs * r.growRate * (0.7 + Math.random()*0.6));
    });
    this.state.savedRivals = this.rivals;
  },

  /* ════════════════════════════════════════════════
     ACHIEVEMENTS
  ════════════════════════════════════════════════ */
  _checkAchievements() {
    if (!this.state.unlockedAchs) this.state.unlockedAchs = [];
    ACHIEVEMENTS.forEach(a => {
      if (this.state.unlockedAchs.includes(a.id)) return;
      try {
        if (a.cond(this.state)) {
          this.state.unlockedAchs.push(a.id);
          if (a.reward) { this.state.money += a.reward; this.state.totalEarned += a.reward; }
          this._showAchPopup(a);
          this._updateHeader();
        }
      } catch(e) {}
    });
  },

  _showAchPopup(ach) {
    const popup = document.getElementById('ach-popup');
    if (!popup) return;
    document.getElementById('ap-icon').textContent  = ach.icon;
    document.getElementById('ap-title').textContent = ach.title;
    popup.classList.remove('hidden');
    setTimeout(() => popup.classList.add('hidden'), 3800);
  },

  _showAllAchievements() {
    const done = (this.state.unlockedAchs||[]).length;
    const rows = ACHIEVEMENTS.map(a => {
      const unlocked = (this.state.unlockedAchs||[]).includes(a.id);
      return `
        <div style="display:flex;align-items:center;gap:0.65rem;padding:0.6rem 0;border-bottom:1px solid var(--border);opacity:${unlocked?1:0.45}">
          <div style="font-size:1.5rem;min-width:32px;text-align:center">${a.icon}</div>
          <div style="flex:1">
            <div style="font-weight:700;font-size:0.85rem">${a.title}</div>
            <div style="font-size:0.7rem;color:var(--text3)">${a.desc}</div>
          </div>
          ${unlocked
            ? '<span style="font-size:0.65rem;background:rgba(16,185,129,0.12);color:var(--green);font-weight:700;border-radius:5px;padding:2px 6px">✓ Done</span>'
            : a.reward?`<span style="font-size:0.68rem;color:var(--text3)">+$${this._fmt(a.reward)}</span>`:''}
        </div>`;
    }).join('');
    showModal(`<div class="modal-title">🎖️ Achievements (${done}/${ACHIEVEMENTS.length})</div><div>${rows}</div>
      <div class="modal-actions"><button class="m-btn m-btn-secondary" onclick="closeModal()">Close</button></div>`);
  },

  _showLeaderboardModal() {
    const entries = [
      { name:this.state?.playerName||'You', subs:this.state?.subs||0, avatar:'👤', isPlayer:true, color:'#06B6D4' },
      ...JSON.parse(JSON.stringify(RIVALS))
    ];
    entries.sort((a,b)=>b.subs-a.subs);
    const medals = ['🥇','🥈','🥉'];
    const rows = entries.map((e,i) => {
      const pos = i+1;
      return `<div style="display:flex;align-items:center;gap:0.6rem;padding:0.55rem 0;border-bottom:1px solid var(--border)${e.isPlayer?';background:rgba(6,182,212,0.05);border-radius:8px;padding:0.55rem 0.5rem':''}">
        <span style="font-weight:800;min-width:22px;color:${pos<=3?'var(--gold)':''}">${pos<=3?medals[pos-1]:pos}</span>
        <span>${e.avatar}</span>
        <span style="flex:1;font-weight:${e.isPlayer?800:600};font-size:0.85rem;color:${e.isPlayer?'var(--teal)':'var(--text)'}">${e.name}${e.isPlayer?' 📍':''}</span>
        <span style="font-weight:700;font-size:0.82rem;color:var(--blue)">${this._fmt(e.subs)}</span>
      </div>`;
    }).join('');
    showModal(`<div class="modal-title">🏆 Global Leaderboard</div><div style="margin-top:0.75rem">${rows}</div>
      <div class="modal-actions"><button class="m-btn m-btn-secondary" onclick="closeModal()">Close</button></div>`);
  },

  /* ════════════════════════════════════════════════
     TICKER + LIVE CHAT + RANDOM EVENTS
  ════════════════════════════════════════════════ */
  _buildTicker() {
    const el = document.getElementById('ticker-inner');
    if (el) el.textContent = TICKER_LINES.join('   ·   ');
  },

  _startLiveChat() {
    if (this._chatTimer) clearInterval(this._chatTimer);
    this._chatTimer = setInterval(() => {
      if (this.state.totalVideos > 0 && Math.random() > 0.45) {
        const microSubs = Math.floor(1 + Math.random() * 3);
        this.state.subs += microSubs;
        this._updateHeader();
      }
    }, 9000);
  },

  _startRandomEvents() {
    if (this._eventTimer) clearInterval(this._eventTimer);
    this._eventTimer = setInterval(() => {
      if (Math.random() > 0.65 && this.state.totalVideos > 0) {
        this._triggerRandomEvent();
      }
    }, 50000);
  },

  _triggerRandomEvent() {
    const events = [
      { msg:'📱 Your video went viral on TikTok!',    subs:1500, money:0,   hype:30 },
      { msg:'💥 A tech celeb retweeted your clip!',   subs:8000, money:0,   hype:50 },
      { msg:'📈 Algorithm boost — views surging!',    subs:500,  money:300, hype:20 },
      { msg:'💰 Brand reached out for a deal!',       subs:0,    money:800, hype:0  },
      { msg:'🔥 Merch sold out overnight!',           subs:200,  money:500, hype:15 },
      { msg:'😅 Competitor scooped your story. -rep', subs:0,    money:0,   hype:-15, rep:-8 },
      { msg:'🎁 Surprise unboxing goes viral!',       subs:3000, money:0,   hype:40 },
      { msg:'📡 ISP outage — viewers angry. -rep',    subs:0,    money:0,   hype:0,  rep:-5  },
    ];
    const ev = events[Math.floor(Math.random()*events.length)];
    if (ev.subs)  this.state.subs      += ev.subs;
    if (ev.money) { this.state.money   += ev.money; this.state.totalEarned += ev.money; }
    if (ev.hype)  this._boostHype(ev.hype);
    if (ev.rep)   this.state.rep = Math.max(0, Math.min(100, this.state.rep + ev.rep));
    this._updateHeader();
    this._checkAchievements();
    toast(ev.msg, ev.rep < 0 ? 'warning' : 'info');
    document.getElementById('news-badge')?.classList.remove('hidden');
  },

  /* ════════════════════════════════════════════════
     PARTICLES
  ════════════════════════════════════════════════ */
  _startParticles(canvasId) {
    const canvas = document.getElementById(canvasId);
    if (!canvas) return;
    const ctx  = canvas.getContext('2d');
    const resize = () => {
      canvas.width  = canvas.clientWidth  || window.innerWidth;
      canvas.height = canvas.clientHeight || window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize);
    const N   = 90;
    const pts = Array.from({length:N}, () => ({
      x:  Math.random() * (canvas.width||800),
      y:  Math.random() * (canvas.height||600),
      vx: (Math.random()-0.5)*0.55,
      vy: (Math.random()-0.5)*0.55,
      r:  1.5 + Math.random()*2.5,
    }));
    const hues = [200, 260, 320];
    const draw = () => {
      if (!document.contains(canvas)) return;
      const w = canvas.width, h = canvas.height;
      ctx.clearRect(0,0,w,h);
      pts.forEach(p => {
        p.x += p.vx; p.y += p.vy;
        if (p.x<0||p.x>w) p.vx*=-1;
        if (p.y<0||p.y>h) p.vy*=-1;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI*2);
        ctx.fillStyle = `hsla(${hues[Math.floor(Math.random()*hues.length)]},80%,75%,0.5)`;
        ctx.fill();
      });
      pts.forEach((a,i) => {
        pts.slice(i+1).forEach(b => {
          const dx=a.x-b.x, dy=a.y-b.y, d=Math.hypot(dx,dy);
          if (d<115) {
            ctx.beginPath(); ctx.moveTo(a.x,a.y); ctx.lineTo(b.x,b.y);
            ctx.strokeStyle=`rgba(120,160,255,${0.14*(1-d/115)})`;
            ctx.lineWidth=0.7; ctx.stroke();
          }
        });
      });
      requestAnimationFrame(draw);
    };
    draw();
  },

  /* ════════════════════════════════════════════════
     MILESTONE CELEBRATIONS (no end — game runs forever)
  ════════════════════════════════════════════════ */
  _checkMilestones() {
    const s = this.state;
    if (!s._milestonesSeen) s._milestonesSeen = [];

    const milestones = [
      { subs:1000,      icon:'🌱', msg:'1,000 Subscribers!',      color:'#10B981' },
      { subs:10000,     icon:'⭐', msg:'10,000 Subscribers!',     color:'#06B6D4' },
      { subs:100000,    icon:'🥇', msg:'100K Subscribers!',       color:'#F59E0B' },
      { subs:500000,    icon:'💎', msg:'500K Subscribers!',       color:'#7C3AED' },
      { subs:1000000,   icon:'🏆', msg:'1 MILLION Subscribers!',  color:'#EF4444' },
      { subs:5000000,   icon:'👑', msg:'5 MILLION Subscribers!',  color:'#F59E0B' },
      { subs:10000000,  icon:'🌍', msg:'10 MILLION Subscribers!', color:'#EC4899' },
      { subs:50000000,  icon:'🚀', msg:'50 MILLION Subscribers!', color:'#06B6D4' },
      { subs:100000000, icon:'🌌', msg:'100 MILLION Subscribers!',color:'#7C3AED' },
    ];

    milestones.forEach(m => {
      if (s.subs >= m.subs && !s._milestonesSeen.includes(m.subs)) {
        s._milestonesSeen.push(m.subs);
        // Big celebration toast
        toast(`${m.icon} MILESTONE: ${m.msg} Keep going!`, 'success');
        // Trigger achievement popup effect
        this._showAchPopup({ icon: m.icon, title: m.msg });
        // Carter message at 1M
        if (m.subs === 1000000) {
          setTimeout(() => {
            toast('🏡 CarterPCs: "BRO — 1 MILLION?! You actually did it. Legend status. Still no reason to stop grinding tho."', 'info');
          }, 3000);
        }
        // Hype boost on milestone
        this._boostHype(30);
        this._checkAchievements();
      }
    });
  },

  _startConfetti() {
    const canvas = document.getElementById('confetti-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    canvas.width=window.innerWidth; canvas.height=window.innerHeight;
    const pieces = Array.from({length:180}, ()=>({
      x:Math.random()*canvas.width, y:-20,
      w:6+Math.random()*10, h:3+Math.random()*5,
      r:Math.random()*Math.PI,
      vx:(Math.random()-0.5)*5, vy:1.5+Math.random()*4,
      vr:(Math.random()-0.5)*0.25,
      color:`hsl(${Math.random()*360},90%,60%)`
    }));
    const draw = () => {
      ctx.clearRect(0,0,canvas.width,canvas.height);
      pieces.forEach(p => {
        p.x+=p.vx; p.y+=p.vy; p.r+=p.vr;
        if(p.y>canvas.height){p.y=-10;p.x=Math.random()*canvas.width;}
        ctx.save(); ctx.translate(p.x,p.y); ctx.rotate(p.r);
        ctx.fillStyle=p.color;
        ctx.fillRect(-p.w/2,-p.h/2,p.w,p.h);
        ctx.restore();
      });
      requestAnimationFrame(draw);
    };
    draw();
  },

  /* ════════════════════════════════════════════════
     HELPERS
  ════════════════════════════════════════════════ */
  _giveXP(amount) {
    amount = Math.round(amount);
    this.state.xp += amount;
    const needed = this.state.level * 100;
    if (this.state.xp >= needed * this.state.level || this.state.xp >= needed) {
      this.state.level++;
      toast(`🎮 Level ${this.state.level}! You're a ${this._levelTitle(this.state.level)}!`, 'success');
      this._checkAchievements();
    }
  },

  _showXPPop(amount) {
    const el = document.getElementById('xp-popup');
    const v  = document.getElementById('xp-pop-val');
    if (!el||!v) return;
    v.textContent = Math.round(amount);
    el.classList.remove('hidden');
    setTimeout(()=>el.classList.add('hidden'), 1600);
  },

  _showMoneyPop(amount) {
    if (!amount || amount < 1) return;
    const el = document.getElementById('money-popup');
    const v  = document.getElementById('money-pop-val');
    if (!el||!v) return;
    v.textContent = this._fmt(amount);
    el.classList.remove('hidden');
    setTimeout(()=>el.classList.add('hidden'), 1600);
  },

  _fmt(n) {
    n = Math.floor(n);
    if (n >= 1000000) return (n/1000000).toFixed(1)+'M';
    if (n >= 1000)    return (n/1000).toFixed(1)+'K';
    return String(n);
  },

  _levelTitle(lvl) {
    const t = ['Starter','Creator','Rising Star','Content Pro','Trending','Viral','Influencer','Tech Voice','Media Giant','Legend'];
    return t[Math.min(lvl-1, t.length-1)]||'Legend';
  },

  /* ════════════════════════════════════════════════
     ADMIN PANEL
  ════════════════════════════════════════════════ */
  _adminClickCount: 0,
  _adminClickTimer: null,
  _adminCode: '',
  _adminUnlocked: false,

  // Click version text 5× on menu to open
  _adminClick() {
    this._adminClickCount++;
    if (this._adminClickTimer) clearTimeout(this._adminClickTimer);
    this._adminClickTimer = setTimeout(() => { this._adminClickCount = 0; }, 2000);
    if (this._adminClickCount >= 5) {
      this._adminClickCount = 0;
      this._openAdminPanel();
    }
  },

  _openAdminPanel() {
    this._adminCode = '';
    this._adminUpdateDots();
    // Keep unlock state if already unlocked this session
    const activePanel = document.getElementById('adm-active-panel');
    if (activePanel) activePanel.classList.toggle('hidden', !this._adminUnlocked);
    const keypad = document.querySelector('.adm-keypad');
    if (keypad) keypad.style.display = this._adminUnlocked ? 'none' : '';
    const codeDisp = document.querySelector('.adm-code-display');
    if (codeDisp) codeDisp.style.display = this._adminUnlocked ? 'none' : '';
    const status = document.getElementById('adm-status');
    if (status) { status.textContent = 'Enter 4-digit code'; status.className = 'adm-status'; }
    document.getElementById('admin-overlay').classList.remove('hidden');
  },

  _closeAdminPanel() {
    document.getElementById('admin-overlay').classList.add('hidden');
  },

  _adminKey(digit) {
    if (this._adminCode.length >= 4) return;
    this._adminCode += digit;
    this._adminUpdateDots();
    if (this._adminCode.length === 4) {
      setTimeout(() => this._adminSubmit(), 180);
    }
  },

  _adminClear() {
    this._adminCode = this._adminCode.slice(0, -1);
    this._adminUpdateDots();
    const status = document.getElementById('adm-status');
    if (status) { status.textContent = 'Enter 4-digit code'; status.className = 'adm-status'; }
  },

  _adminUpdateDots() {
    for (let i = 0; i < 4; i++) {
      const dot = document.getElementById(`adm-d${i}`);
      if (dot) {
        dot.className = 'adm-dot';
        if (i < this._adminCode.length) dot.classList.add('filled');
      }
    }
  },

  _adminSubmit() {
    const code   = this._adminCode;
    const status = document.getElementById('adm-status');
    const disp   = document.querySelector('.adm-code-display');

    if (code === '1704') {
      // ✅ CORRECT
      for (let i = 0; i < 4; i++) {
        const dot = document.getElementById(`adm-d${i}`);
        if (dot) dot.className = 'adm-dot correct';
      }
      if (status) { status.textContent = 'ACCESS GRANTED'; status.className = 'adm-status success'; }

      setTimeout(() => {
        this._adminUnlocked = true;
        // Hide keypad & show cheat panel
        const keypad   = document.querySelector('.adm-keypad');
        const codeArea = document.querySelector('.adm-code-display');
        const active   = document.getElementById('adm-active-panel');
        if (keypad)   keypad.style.display   = 'none';
        if (codeArea) codeArea.style.display = 'none';
        if (active)   active.classList.remove('hidden');
      }, 700);

    } else {
      // ❌ WRONG
      for (let i = 0; i < 4; i++) {
        const dot = document.getElementById(`adm-d${i}`);
        if (dot) dot.className = 'adm-dot wrong';
      }
      if (status) { status.textContent = 'ACCESS DENIED'; status.className = 'adm-status error'; }
      if (disp) {
        disp.classList.add('shake');
        setTimeout(() => disp.classList.remove('shake'), 520);
      }
      setTimeout(() => {
        this._adminCode = '';
        this._adminUpdateDots();
        if (status) { status.textContent = 'Try again...'; status.className = 'adm-status'; }
      }, 1200);
    }
  },

  // ── Cheat functions ────────────────────────────────
  _cheat_money() {
    if (!this.state) return;
    this.state.money        = 999999999;
    this.state.totalEarned += 999999999;
    this._updateHeader();
    this._renderStudio();
    toast('💰 Admin: Unlimited money activated!', 'success');
  },

  _cheat_subs() {
    if (!this.state) return;
    this.state.subs      = 50000000;
    this.state.totalViews = Math.max(this.state.totalViews, 500000000);
    this._updateHeader();
    this._renderStudio();
    this._renderSocial();
    this._checkAchievements();
    this._checkMilestones();
    toast('👥 Admin: 50,000,000 subscribers! You\'re the GOAT. Keep going!', 'success');
  },

  _cheat_gear() {
    if (!this.state) return;
    const cats = ['pc','camera','mic','lighting','studio','phone'];
    cats.forEach(cat => {
      const items = STORE_ITEMS.filter(i => i.cat === cat);
      items.forEach(item => {
        if (!this.state.boughtItems.includes(item.id)) {
          this.state.boughtItems.push(item.id);
        }
      });
      this.state.owned[cat] = items.length - 1;
    });
    this._renderStudio();
    this._renderStore('all');
    this._updateChallengeProgress();
    this._checkAchievements();
    toast('🖥️ Admin: All gear maxed out!', 'success');
  },

  _cheat_xp() {
    if (!this.state) return;
    this.state.xp    = 9999;
    this.state.level = 10;
    this.state.rep   = 100;
    this._updateHeader();
    this._renderSocial();
    toast('⚡ Admin: Level 10 Legend! Max rep!', 'success');
  },

  _cheat_hype() {
    if (!this.state) return;
    this._boostHype(100);
    this._updateHypeUI();
    toast('🔥 Admin: MAX HYPE — 2.5× views on next video!', 'success');
  },

  _cheat_reset() {
    if (!confirm('⚠️ This will wipe ALL save data. Are you sure?')) return;
    localStorage.removeItem('techcity_save');
    localStorage.removeItem('techcity_name');
    this._adminUnlocked = false;
    this._closeAdminPanel();
    toast('🗑️ Save data wiped. Reloading...', 'warning');
    setTimeout(() => location.reload(), 1500);
  },

  /* ════════════════════════════════════════════════
     SAVE
  ════════════════════════════════════════════════ */
  _save() {
    if (!this.state) return;
    try {
      const save = { ...this.state, savedRivals: this.rivals };
      localStorage.setItem('techcity_save', JSON.stringify(save));
    } catch(e) {}
  },
};

/* ════════════════════════════════════════════════
   MODAL GLOBALS
════════════════════════════════════════════════ */
function showModal(html, closeable=true) {
  const content = document.getElementById('modal-content');
  const overlay = document.getElementById('modal-overlay');
  const closeBtn = overlay.querySelector('.modal-close-btn');
  if (content) content.innerHTML = html;
  overlay.classList.remove('hidden');
  if (closeBtn) closeBtn.style.display = closeable===false ? 'none' : '';
}
function closeModal() {
  document.getElementById('modal-overlay').classList.add('hidden');
}
function handleOverlayClick(e) {
  if (e.target===document.getElementById('modal-overlay')) closeModal();
}
function toast(msg, type='info') {
  const container = document.getElementById('toast-container');
  if (!container) return;
  const el = document.createElement('div');
  el.className = `toast toast-${type}`;
  el.textContent = msg;
  container.appendChild(el);
  setTimeout(() => {
    el.style.cssText += 'opacity:0;transform:translateX(20px);transition:all 0.3s';
    setTimeout(()=>el.remove(), 320);
  }, 3800);
}

/* ════════════════════════════════════════════════
   BOOT
════════════════════════════════════════════════ */
document.addEventListener('DOMContentLoaded', () => Game.init());
