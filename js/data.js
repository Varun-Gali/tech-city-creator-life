/* ═══════════════════════════════════════════════
   Tech City: Creator Life — Game Data v2
═══════════════════════════════════════════════ */
'use strict';

/* ── Locations ─────────────────────────────────── */
const LOCATIONS = [
  { id:'player_house',   name:"Your House",            icon:'🏠', color:'#3B82F6', desc:'Rest, check deliveries, manage your home.' },
  { id:'creator_studio', name:'Creator Studio',         icon:'🎬', color:'#7C3AED', desc:'Record, edit, upload videos and livestream.' },
  { id:'carter_house',   name:"Carter's House",         icon:'🏡', color:'#F59E0B', desc:'Get challenges and advice from CarterPCs.' },
  { id:'tech_store',     name:'Premium Tech Store',     icon:'🏪', color:'#06B6D4', desc:'Buy the latest tech gear for your reviews.' },
  { id:'pc_store',       name:'PC Hardware Store',      icon:'🖥️', color:'#6366F1', desc:'Upgrade your rig with specialist PC parts.' },
  { id:'android_store',  name:'Android Store',          icon:'📱', color:'#10B981', desc:'Latest phones and tablets for review.' },
  { id:'news_hq',        name:'News HQ',                icon:'📡', color:'#EF4444', desc:'Breaking tech news and exclusive leaks.' },
  { id:'ecommerce',      name:'E-Commerce Hub',         icon:'📦', color:'#F97316', desc:'Order products for delivery and review.' },
  { id:'gaming_arena',   name:'Gaming Arena',           icon:'🎮', color:'#8B5CF6', desc:'Tournaments and exclusive gear reviews.' },
  { id:'convention',     name:'Tech Convention',        icon:'🎪', color:'#EC4899', desc:'Live keynotes and exclusive product launches.' },
  { id:'airport',        name:'Airport',                icon:'✈️', color:'#64748B', desc:'Travel to global tech events for big gains.' },
  { id:'luxury_hood',    name:'Luxury Neighborhood',    icon:'🏘️', color:'#F59E0B', desc:'Buy a mansion when you blow up.' },
  { id:'car_dealership', name:'Car Dealership',         icon:'🚗', color:'#EF4444', desc:'Creator vehicles — flex your success.' },
  { id:'company_hq',     name:'Company HQ',             icon:'🏢', color:'#3B82F6', desc:'Sponsorship deals and brand partnerships.' },
  { id:'downtown',       name:'Downtown Plaza',         icon:'🌆', color:'#06B6D4', desc:'City hub — random viral events happen here.' },
];

/* ── News Stories ───────────────────────────────── */
const STORIES = [
  {
    id:'rtx5090', cat:'hardware', tag:'HARDWARE',
    headline:'RTX 5090 Leaked — 80% Faster Than 4090',
    summary:'Internal benchmark sheets reveal shocking numbers for NVIDIA\'s next flagship GPU.',
    hype:92, baseViews:85000, timeSensitive:true,
    affiliate:{ product:'RTX 5090 GPU', commission:0.04 },
    quiz:[
      { q:'VRAM stands for?',           opts:['Video RAM','Virtual RAM','Visual RAM','VGA RAM'],       a:0 },
      { q:'Who makes GeForce GPUs?',    opts:['AMD','Intel','NVIDIA','Qualcomm'],                      a:2 },
      { q:'Ray tracing simulates?',     opts:['CPU load','Real-time light physics','Physics','Sound'], a:1 },
    ]
  },
  {
    id:'chatgpt5', cat:'ai', tag:'AI',
    headline:'ChatGPT-5 Drops — Tops Every Benchmark',
    summary:'OpenAI\'s newest model scores 95%+ on all major evals. Competitors scrambling.',
    hype:95, baseViews:120000, timeSensitive:true,
    affiliate: null,
    quiz:[
      { q:'Who created ChatGPT?',        opts:['Google','Meta','OpenAI','Microsoft'],                a:2 },
      { q:'A parameter in AI is?',       opts:['A setting','A learnable weight','An API','A token'], a:1 },
      { q:'AI hallucination means?',     opts:['A bug','False confident output','A feature','OOM'],  a:1 },
    ]
  },
  {
    id:'s26ultra', cat:'hardware', tag:'MOBILE',
    headline:'Galaxy S26 Ultra — First 200MP Camera Phone',
    summary:'Samsung\'s S26 Ultra packs a massive 200MP sensor and Snapdragon 8 Elite 2.',
    hype:80, baseViews:75000, timeSensitive:false,
    affiliate:{ product:'Galaxy S26 Ultra', commission:0.035 },
    quiz:[
      { q:'MP in cameras means?',        opts:['Megapixels','Megapunch','Multi-pixels','Megapower'], a:0 },
      { q:'OIS stands for?',             opts:['Optical Image Stabilization','Output Interface Sync','Online Image Sync','Optical Input Standard'], a:0 },
      { q:'Sensor size is measured in?', opts:['mm','GHz','nm','MB'],                               a:0 },
    ]
  },
  {
    id:'ps6specs', cat:'gaming', tag:'GAMING',
    headline:'PS6 Official: 36TF GPU, 10GB/s SSD',
    summary:'Sony breaks silence on PlayStation 6. The numbers are jaw-dropping.',
    hype:98, baseViews:200000, timeSensitive:true,
    affiliate:{ product:'PlayStation 6', commission:0.03 },
    quiz:[
      { q:'A teraflop is?',              opts:['Storage unit','Trillion FP ops/s','Network speed','RAM type'], a:1 },
      { q:'SSD stands for?',             opts:['Solid State Drive','Super Speed Device','Storage System Disk','Solid Storage Drive'], a:0 },
      { q:'PS5 launched in which year?', opts:['2019','2020','2021','2022'],                                   a:1 },
    ]
  },
  {
    id:'r9x3d', cat:'hardware', tag:'HARDWARE',
    headline:'Ryzen 9 9950X3D: AMD 3D V-Cache Returns!',
    summary:'AMD\'s new 3D V-Cache chip dominates every gaming benchmark. Intel in trouble.',
    hype:78, baseViews:62000, timeSensitive:false,
    affiliate:{ product:'Ryzen 9 9950X3D', commission:0.04 },
    quiz:[
      { q:'3D V-Cache is?',              opts:['A GPU chip','Stacked L3 cache','A cooler','Virtual memory'], a:1 },
      { q:'AM5 socket is for?',          opts:['Intel','Ryzen 7000+','Threadripper','Xeon'],                 a:1 },
      { q:'IPC stands for?',             opts:['Instructions Per Clock','Integrated PC','Internal Processor Core','Interface Protocol'], a:0 },
    ]
  },
  {
    id:'glassproject', cat:'exclusive', tag:'EXCLUSIVE',
    headline:'Project Glass Horizon: Leaked Schematic!',
    summary:'Zero-bezel solar-kinetic device surfaces online. Industry insiders baffled.',
    hype:100, baseViews:150000, timeSensitive:true,
    affiliate:null,
    quiz:[
      { q:'Zero-bezel means?',           opts:['No screen','No frame around display','No battery','No ports'], a:1 },
      { q:'Solar charging uses?',        opts:['Petrol','Photovoltaic cells','Wind turbines','Nuclear'],       a:1 },
      { q:'A schematic is?',             opts:['A game plan','A technical diagram','A brand name','Software'], a:1 },
    ]
  },
  {
    id:'minipc', cat:'hardware', tag:'HARDWARE',
    headline:'Mini PCs Match Desktop Power in 2025 Tests',
    summary:'New Minisforum and ASUS benchmarks show mini PCs matching mid-range towers.',
    hype:60, baseViews:45000, timeSensitive:false,
    affiliate:{ product:'Minisforum PC', commission:0.05 },
    quiz:[
      { q:'Mini PCs usually use?',       opts:['Desktop chips','Mobile chips','Server chips','ARM only'], a:1 },
      { q:'Main tradeoff of mini PCs?',  opts:['No display','Less upgradeability','No USB','Slower WiFi'], a:1 },
      { q:'Intel popularized which format?', opts:['ATX','mATX','NUC','ITX'],                             a:2 },
    ]
  },
  {
    id:'aimusic', cat:'ai', tag:'VIRAL',
    headline:'AI Music Bot Creates Top-10 Hit Overnight',
    summary:'New AI model hit Spotify\'s top charts within 24 hours. The internet is shook.',
    hype:88, baseViews:95000, timeSensitive:true,
    affiliate:null,
    quiz:[
      { q:'AI music is an example of?',  opts:['Computer vision','Generative AI','Reinforcement learning','Symbolic AI'], a:1 },
      { q:'Spotify is a?',               opts:['Video platform','Music streaming service','AI company','Social network'],  a:1 },
      { q:'Model training means?',       opts:['Exercise','Learning from data','A test run','Debug mode'],                 a:1 },
    ]
  },
  {
    id:'foldable', cat:'hardware', tag:'MOBILE',
    headline:'Google Pixel Fold 3 Crushes Samsung at Same Price',
    summary:'Google\'s foldable finally nails the crease-free display. Reviewers are stunned.',
    hype:75, baseViews:68000, timeSensitive:false,
    affiliate:{ product:'Pixel Fold 3', commission:0.04 },
    quiz:[
      { q:'A foldable display uses?',    opts:['OLED','LCD','E-ink','QLED'],  a:0 },
      { q:'Crease in foldables is?',     opts:['A feature','The fold hinge mark','A defect','The bezel'], a:1 },
      { q:'Google Pixel uses which OS?', opts:['iOS','Android','HarmonyOS','Windows'], a:1 },
    ]
  },
  {
    id:'carterpc', cat:'exclusive', tag:'CARTER',
    headline:'CarterPCs Reveals His Dream PC Build — Specs Leaked!',
    summary:'Carter\'s new build is insane: dual RTX 5090s, 128GB DDR6, custom liquid loop.',
    hype:100, baseViews:300000, timeSensitive:true,
    affiliate:{ product:'Carter PC Parts', commission:0.06 },
    quiz:[
      { q:'DDR6 RAM is faster than?', opts:['DDR3','DDR4','DDR5','All of the above'], a:3 },
      { q:'Custom liquid loop cools?', opts:['SSD only','CPU and GPU','Monitor','Power supply'], a:1 },
      { q:'CarterPCs is known for?',   opts:['Gaming only','Budget builds','PC hardware reviews','Cooking videos'], a:2 },
    ]
  },
];

/* ── Carter's Challenges ────────────────────────── */
const CARTER_CHALLENGES = [
  { id:'ch1',  level:0,  icon:'📹', title:'First Steps',          desc:'Upload your first video.',                      type:'videos',     target:1,     reward:{ money:100,  xp:50,   subs:200  } },
  { id:'ch2',  level:0,  icon:'📡', title:'News Hound',           desc:'Cover 3 breaking news stories.',                type:'videos',     target:3,     reward:{ money:300,  xp:100,  subs:500  } },
  { id:'ch3',  level:1,  icon:'🧠', title:'Research Master',      desc:'Get perfect score on a quiz.',                  type:'quiz',       target:1,     reward:{ money:200,  xp:150,  subs:300  } },
  { id:'ch4',  level:1,  icon:'⚡', title:'Speed Creator',        desc:'Upload 5 videos.',                              type:'videos',     target:5,     reward:{ money:500,  xp:200,  subs:1000 } },
  { id:'ch5',  level:2,  icon:'🔥', title:'Hype Machine',         desc:'Cover a story with 90+ hype.',                 type:'hype',       target:90,    reward:{ money:800,  xp:300,  subs:2000 } },
  { id:'ch6',  level:2,  icon:'💰', title:'Ad Revenue',           desc:'Earn $1,000 from ad revenue.',                 type:'earned',     target:1000,  reward:{ money:1000, xp:250,  subs:500  } },
  { id:'ch7',  level:3,  icon:'📺', title:'Livestream King',      desc:'Do your first livestream.',                    type:'livestream', target:1,     reward:{ money:1500, xp:400,  subs:5000 } },
  { id:'ch8',  level:3,  icon:'🛒', title:'Product Reviewer',     desc:'Review a product you ordered.',                type:'reviews',    target:1,     reward:{ money:1000, xp:300,  subs:3000 } },
  { id:'ch9',  level:4,  icon:'🏆', title:'Tournament Winner',    desc:'Win a Gaming Arena tournament.',               type:'tournament', target:1,     reward:{ money:2000, xp:500,  subs:8000 } },
  { id:'ch10', level:4,  icon:'💼', title:'First Sponsor',        desc:'Land a brand sponsorship deal.',               type:'sponsor',    target:1,     reward:{ money:3000, xp:500,  subs:5000 } },
  { id:'ch11', level:5,  icon:'👕', title:'Merch Drop',           desc:'Launch your merchandise line.',                type:'merch',      target:1,     reward:{ money:5000, xp:800,  subs:10000} },
  { id:'ch12', level:5,  icon:'✈️', title:'World Traveler',       desc:'Travel to 3 international events.',            type:'travel',     target:3,     reward:{ money:5000, xp:600,  subs:15000} },
  { id:'ch13', level:6,  icon:'🎯', title:'100K Milestone',       desc:'Reach 100,000 subscribers.',                   type:'subs',       target:100000,reward:{ money:10000,xp:1000, subs:0    } },
  { id:'ch14', level:7,  icon:'💎', title:'Full Creator Cave',    desc:'Max out all equipment.',                       type:'gear',       target:4,     reward:{ money:15000,xp:2000, subs:25000} },
  { id:'ch15', level:8,  icon:'🏰', title:'The Final Collab',     desc:'Reach 500,000 subscribers.',                   type:'subs',       target:500000,reward:{ money:20000,xp:3000, subs:50000} },
];

/* ── Orderable Products ────────────────────────── */
const ORDERABLE_PRODUCTS = [
  { id:'ord_pixel9',   name:'Google Pixel 9 Pro',    icon:'📱', price:999,  cat:'phone',   deliveryDays:1, reviewViews:35000, commission:0.04 },
  { id:'ord_s26',      name:'Samsung Galaxy S26',    icon:'📱', price:1199, cat:'phone',   deliveryDays:1, reviewViews:50000, commission:0.035},
  { id:'ord_macm4',    name:'MacBook Pro M4',        icon:'💻', price:2499, cat:'laptop',  deliveryDays:2, reviewViews:80000, commission:0.04 },
  { id:'ord_ipad2',    name:'iPad Pro M4 13"',       icon:'📟', price:1299, cat:'tablet',  deliveryDays:1, reviewViews:40000, commission:0.04 },
  { id:'ord_watch9',   name:'Apple Watch Ultra 3',   icon:'⌚', price:799,  cat:'wearable',deliveryDays:1, reviewViews:25000, commission:0.04 },
  { id:'ord_airmax',   name:'Sony WH-1000XM6',       icon:'🎧', price:399,  cat:'audio',   deliveryDays:1, reviewViews:20000, commission:0.05 },
  { id:'ord_steamdeck',name:'Steam Deck OLED 2',     icon:'🎮', price:699,  cat:'gaming',  deliveryDays:2, reviewViews:60000, commission:0.04 },
  { id:'ord_rtx5080',  name:'NVIDIA RTX 5080',       icon:'🖥️', price:999,  cat:'gpu',     deliveryDays:2, reviewViews:90000, commission:0.04 },
  { id:'ord_ryzen9',   name:'Ryzen 9 9950X3D',       icon:'⚙️', price:699,  cat:'cpu',     deliveryDays:1, reviewViews:55000, commission:0.04 },
  { id:'ord_monitor',  name:'LG OLED 4K 240Hz',      icon:'🖥️', price:1499, cat:'monitor', deliveryDays:3, reviewViews:30000, commission:0.04 },
];

/* ── Merch Items ────────────────────────────────── */
const MERCH_ITEMS = [
  { id:'merch_tshirt', name:'Creator T-Shirt',    icon:'👕', price:25,  subsRequired:1000,   incomePerSub:0.0008 },
  { id:'merch_hoodie', name:'Tech Hoodie',         icon:'🧥', price:55,  subsRequired:10000,  incomePerSub:0.0015 },
  { id:'merch_mug',    name:'TechCity Mug',        icon:'☕', price:18,  subsRequired:5000,   incomePerSub:0.0005 },
  { id:'merch_cap',    name:'Creator Cap',         icon:'🧢', price:30,  subsRequired:25000,  incomePerSub:0.0010 },
  { id:'merch_poster', name:'Limited Edition Print',icon:'🖼️',price:45, subsRequired:50000,  incomePerSub:0.0012 },
  { id:'merch_bundle', name:'Ultimate Bundle',     icon:'📦', price:120, subsRequired:100000, incomePerSub:0.003  },
];

/* ── Store Items ──────────────────────────────── */
const STORE_ITEMS = [
  // PC
  { id:'pc0', cat:'pc', tier:0, name:'Old Laptop',         icon:'💻', price:0,     effects:{render:1,   edit:1  }, desc:'Barely functional. Your starting gear.',       eff:['1× render speed','Slow editing'] },
  { id:'pc1', cat:'pc', tier:1, name:'Budget Desktop',     icon:'🖥️', price:800,   effects:{render:1.5, edit:1.4}, desc:'Prebuilt GTX 1660. Gets the job done.',        eff:['1.5× render speed','Faster cuts'] },
  { id:'pc2', cat:'pc', tier:2, name:'Mid-Range Rig',      icon:'🖥️', price:2500,  effects:{render:2.2, edit:2.0}, desc:'RTX 4060 + Ryzen 5. Solid creator machine.',   eff:['2.2× render','2× edit speed'] },
  { id:'pc3', cat:'pc', tier:3, name:'High-End Beast',     icon:'🖥️', price:6000,  effects:{render:4,   edit:3.5}, desc:'RTX 4090 + Ryzen 9. Renders in seconds.',      eff:['4× render','3.5× edit speed'] },
  { id:'pc4', cat:'pc', tier:4, name:'Dream Creator Rig',  icon:'✨', price:15000, effects:{render:8,   edit:7  }, desc:'Dual RTX 5090s. Carter would approve this.',   eff:['8× render','7× edit','Viral Bonus'] },
  // Camera
  { id:'cam0', cat:'camera', tier:0, name:'Phone Camera',  icon:'📱', price:0,    effects:{camQ:1  }, desc:'Grainy phone camera. Functional at least.',    eff:['1× video quality'] },
  { id:'cam1', cat:'camera', tier:1, name:'Entry DSLR',    icon:'📷', price:900,  effects:{camQ:1.4}, desc:'Canon 90D. Big visual upgrade.',               eff:['1.4× video quality'] },
  { id:'cam2', cat:'camera', tier:2, name:'Sony A7 IV',    icon:'📸', price:2800, effects:{camQ:2.0}, desc:'Full-frame mirrorless. Crystal clear footage.', eff:['2× video quality','Better thumbnails'] },
  { id:'cam3', cat:'camera', tier:3, name:'RED V-RAPTOR',  icon:'🎥', price:8000, effects:{camQ:3.0}, desc:'Cinema-grade. Hollywood-level production.',     eff:['3× video quality','Cinema thumbnails'] },
  // Mic
  { id:'mic0', cat:'mic', tier:0, name:'Built-in Mic',  icon:'🎙️', price:0,   effects:{repM:1   }, desc:'Sounds like a tin can. Viewers notice.',  eff:['1× rep multiplier'] },
  { id:'mic1', cat:'mic', tier:1, name:'Blue Snowball', icon:'🎤', price:70,  effects:{repM:1.15}, desc:'Classic USB condenser. Clear and warm.',  eff:['+15% rep per video'] },
  { id:'mic2', cat:'mic', tier:2, name:'AT2020',        icon:'🎤', price:150, effects:{repM:1.3 }, desc:'Professional condenser. Viewers love it.', eff:['+30% rep per video'] },
  { id:'mic3', cat:'mic', tier:3, name:'Shure SM7B',    icon:'🎤', price:400, effects:{repM:1.5 }, desc:'The podcasting legend. Pure quality.',     eff:['+50% rep per video','+Donation bonus'] },
  // Phone
  { id:'ph0', cat:'phone', tier:0, name:'Budget Android',      icon:'📱', price:0,    effects:{mob:1  }, desc:'Old budget phone. Basic shots.',              eff:['Basic mobile content'] },
  { id:'ph1', cat:'phone', tier:1, name:'Flagship Android',    icon:'📱', price:1200, effects:{mob:1.5}, desc:'Latest Snapdragon. Great for Shorts.',         eff:['+50% mobile views'] },
  { id:'ph2', cat:'phone', tier:2, name:'ProMax Camera Phone', icon:'📱', price:1400, effects:{mob:2.0}, desc:'Best-in-class cameras. Viral potential.',      eff:['2× mobile views','+Affiliate bonus'] },
  // Lighting
  { id:'li0', cat:'lighting', tier:0, name:'Room Light',       icon:'💡', price:0,   effects:{lq:1  }, desc:'Your bedroom light. Yellow and bad.',         eff:['Basic lighting'] },
  { id:'li1', cat:'lighting', tier:1, name:'Ring Light',       icon:'🔆', price:80,  effects:{lq:1.3}, desc:'Classic ring light. Instant upgrade.',        eff:['+30% thumbnail quality'] },
  { id:'li2', cat:'lighting', tier:2, name:'Elgato Key Light', icon:'💡', price:200, effects:{lq:1.6}, desc:'Panel lights. Professional studio look.',     eff:['+60% thumbnail quality'] },
  { id:'li3', cat:'lighting', tier:3, name:'Studio Array',     icon:'🎬', price:600, effects:{lq:2.2}, desc:'Full studio light rig. Film-quality.',        eff:['2.2× thumbnail quality'] },
  // Studio
  { id:'st0', cat:'studio', tier:0, name:'Bedroom',         icon:'🛏️', price:0,    effects:{sb:1  }, desc:'Recording from your bedroom floor.',          eff:['3 stories/day max'] },
  { id:'st1', cat:'studio', tier:1, name:'Home Office',     icon:'🪑', price:500,  effects:{sb:1.3}, desc:'Dedicated desk setup. Real workspace.',       eff:['+30% production quality'] },
  { id:'st2', cat:'studio', tier:2, name:'Creator Studio',  icon:'🎬', price:3000, effects:{sb:1.7}, desc:'Acoustic panels, pro desk, full RGB.',        eff:['+70% production quality'] },
  { id:'st3', cat:'studio', tier:3, name:'Broadcast Suite', icon:'🏢', price:10000,effects:{sb:2.5}, desc:'Full broadcast studio. Elite creator level.', eff:['2.5× production quality','+Livestream bonus'] },
];

/* ── Achievements ──────────────────────────────── */
const ACHIEVEMENTS = [
  { id:'first_video',   icon:'🎬', title:'First Upload',         desc:'Post your first video.',                reward:100,   cond: s => s.totalVideos >= 1        },
  { id:'subs_1k',       icon:'🌱', title:'1K Club',              desc:'Reach 1,000 subscribers.',              reward:200,   cond: s => s.subs >= 1000            },
  { id:'subs_10k',      icon:'⭐', title:'Rising Creator',       desc:'Reach 10,000 subscribers.',             reward:500,   cond: s => s.subs >= 10000           },
  { id:'subs_100k',     icon:'🥇', title:'Established Creator',  desc:'Reach 100,000 subscribers.',            reward:2000,  cond: s => s.subs >= 100000          },
  { id:'subs_1m',       icon:'💎', title:'1 Million!',           desc:'Reach 1,000,000 subscribers!',          reward:50000, cond: s => s.subs >= 1000000         },
  { id:'first_buy',     icon:'🛒', title:'Shopaholic',           desc:'Buy your first upgrade.',               reward:50,    cond: s => s.totalPurchases >= 1     },
  { id:'earn_1k',       icon:'💵', title:'First Grand',          desc:'Earn $1,000 in total revenue.',         reward:0,     cond: s => s.totalEarned >= 1000     },
  { id:'earn_10k',      icon:'💰', title:'Side Hustle',          desc:'Earn $10,000 in total revenue.',        reward:0,     cond: s => s.totalEarned >= 10000    },
  { id:'earn_100k',     icon:'🤑', title:'Full-Time Creator',    desc:'Earn $100,000 in total revenue.',       reward:0,     cond: s => s.totalEarned >= 100000   },
  { id:'videos_10',     icon:'📹', title:'Content Machine',      desc:'Post 10 videos.',                       reward:300,   cond: s => s.totalVideos >= 10       },
  { id:'videos_50',     icon:'🎥', title:'Prolific Creator',     desc:'Post 50 videos.',                       reward:1000,  cond: s => s.totalVideos >= 50       },
  { id:'breaking',      icon:'⚡', title:'Breaking News!',       desc:'Be first on a breaking story.',         reward:150,   cond: s => s.breakingCount >= 1      },
  { id:'perfect_quiz',  icon:'🧠', title:'Tech Expert',          desc:'Perfect score on a research quiz.',     reward:200,   cond: s => s.perfectQuizzes >= 1     },
  { id:'dream_pc',      icon:'🖥️', title:'Dream Setup',          desc:'Own the Dream Creator Rig.',            reward:5000,  cond: s => (s.owned.pc||0) >= 4     },
  { id:'sponsored',     icon:'💼', title:'First Sponsor',        desc:'Land your first sponsorship deal.',     reward:0,     cond: s => s.sponsorships >= 1       },
  { id:'carter',        icon:'🏡', title:'Met CarterPCs!',       desc:"Visit Carter's house.",                 reward:500,   cond: s => s.visited.includes('carter_house') },
  { id:'convention3',   icon:'🎪', title:'Convention Regular',   desc:'Attend 3 tech conventions.',            reward:300,   cond: s => s.conventions >= 3        },
  { id:'views_1m',      icon:'👁️', title:'View Tsunami',         desc:'Get 1 million total views.',           reward:1000,  cond: s => s.totalViews >= 1000000   },
  { id:'level_10',      icon:'🎮', title:'Leveled Up',           desc:'Reach Level 10.',                       reward:500,   cond: s => s.level >= 10             },
  { id:'full_hype',     icon:'🔥', title:'MAX HYPE',             desc:'Reach 100 Hype score.',                 reward:500,   cond: s => (s.maxHypeReached||0) >= 100 },
  { id:'livestream',    icon:'📺', title:'First Livestream',     desc:'Do your first livestream.',             reward:300,   cond: s => s.livestreams >= 1        },
  { id:'merch_king',    icon:'👕', title:'Merch King',           desc:'Launch your merch store.',              reward:1000,  cond: s => s.merchUnlocked           },
  { id:'affiliate',     icon:'💲', title:'Affiliate Pro',        desc:'Earn $500 in affiliate commissions.',   reward:200,   cond: s => s.affiliateTotal >= 500   },
  { id:'all_gear',      icon:'🏰', title:'Full Creator Cave',    desc:'Max out PC, Camera, Mic & Lighting.',   reward:10000, cond: s => ['pc','camera','mic','lighting'].every(c=>(s.owned[c]||0)>=3) },
  { id:'reviewer',      icon:'📦', title:'Product Reviewer',     desc:'Review 5 ordered products.',            reward:800,   cond: s => (s.reviewedProducts||[]).length >= 5 },
  { id:'challenge10',   icon:'🎯', title:'Carter\'s Champion',   desc:'Complete 10 Carter challenges.',        reward:10000, cond: s => (s.challengesCompleted||0) >= 10 },
];

/* ── Rivals ───────────────────────────────────── */
const RIVALS = [
  { name:'LinusTechHub',  avatar:'🧢', color:'#F59E0B', subs:4800000, growRate:0.012 },
  { name:'MKBHDJr',       avatar:'⬛', color:'#1F2937', subs:3200000, growRate:0.010 },
  { name:'Dave2DTech',    avatar:'💙', color:'#3B82F6', subs:2100000, growRate:0.015 },
  { name:'JayZBuilds',    avatar:'🎮', color:'#8B5CF6', subs:980000,  growRate:0.020 },
  { name:'GamersNexus2',  avatar:'⚙️', color:'#10B981', subs:750000,  growRate:0.022 },
  { name:'UnboxTherapy2', avatar:'📦', color:'#F97316', subs:580000,  growRate:0.018 },
  { name:'TechWithMatt',  avatar:'💡', color:'#EC4899', subs:320000,  growRate:0.028 },
];

/* ── Studio Themes ─────────────────────────────── */
const STUDIO_THEMES = [
  { id:'dark',    icon:'🌑', bg:'linear-gradient(135deg,#0D0D1A,#1A0533,#0D1020)',  lL:'#8B5CF6', lR:'#06B6D4' },
  { id:'neon',    icon:'🌈', bg:'linear-gradient(135deg,#0A0A1A,#1A0040,#000A20)',  lL:'#EC4899', lR:'#7C3AED' },
  { id:'minimal', icon:'⬛', bg:'linear-gradient(135deg,#1A1A1A,#2D2D2D,#1A1A1A)', lL:'#FFFFFF', lR:'#94A3B8' },
  { id:'rgb',     icon:'🔥', bg:'linear-gradient(135deg,#0A0A1A,#1A0A30,#0A1A0A)',  lL:'#10B981', lR:'#F97316' },
  { id:'carter',  icon:'🏡', bg:'linear-gradient(135deg,#1A0A00,#2A1500,#1A0A00)',  lL:'#F59E0B', lR:'#EF4444' },
];

/* ── Daily Rewards ─────────────────────────────── */
const DAILY_REWARDS = [
  { day:1, icon:'💎', label:'$50',    money:50,   xp:10  },
  { day:2, icon:'⚡', label:'25 XP',  money:0,    xp:25  },
  { day:3, icon:'💰', label:'$200',   money:200,  xp:30  },
  { day:4, icon:'🎁', label:'50 XP',  money:0,    xp:50  },
  { day:5, icon:'🎬', label:'$500',   money:500,  xp:75  },
  { day:6, icon:'🏆', label:'100 XP', money:100,  xp:100 },
  { day:7, icon:'💎', label:'$1000',  money:1000, xp:200 },
];

/* ── Ticker ───────────────────────────────────── */
const TICKER_LINES = [
  '⚡ BREAKING: Next-gen GPU specs leaked — cover it now!',
  '🔥 HYPE: CarterPCs just posted — city creators racing to respond',
  '📱 RUMOR: New foldable phone spotted in FCC database',
  '🤖 VIRAL: AI generates award-winning short film',
  '💻 DEAL: Flagship laptops at 40% off this weekend only',
  '🎮 GAMING: PS6 preorder waitlist opens tonight — stream it!',
  '🏡 EXCLUSIVE: CarterPCs spotted at PC Hardware Store',
  '📈 TRENDING: Best budget PC build guide goes viral',
  '🔥 HOT: Limited edition GPU sells out in 4 minutes',
  '💼 SPONSOR: TechBrand Co. looking for mid-sized creators',
  '👕 MERCH: Top creators cashing in on fan merch drops',
  '📺 LIVE: Tech convention livestream gets 2M concurrent viewers',
];

/* ── Chat Pool ───────────────────────────────── */
const CHAT_NAMES = ['TechFan99','GamerXX','Creator_Z','PCBuilder','SubCount','DevNerd','RGBmaster','HypeBot','FutureTech','NeonWave','TechCity_1','CarterfanLOL'];
const CHAT_MSGS  = [
  'Love the new setup! 🔥', 'W video as always', 'FIRST!!', 'Subbed instantly!',
  'Can you review the RTX 5090?', 'The lighting looks SO professional',
  "When's the next upload?", 'This channel is growing insanely fast',
  'Best tech creator in the city 🏆', 'Tutorial on the monitor setup?',
  '!donate $5 Keep it up!', 'Carter should collab with you fr',
];

const TITLE_BOOST = ['LEAKED','REVIEW','BEST','INSANE','DESTROYS','REVEALED','TESTED','WORTH IT','ULTIMATE','FIRST LOOK','EXPOSED','vs','BENCHMARK','BUYING','HONEST','UNBOXING','REACTION'];
const TITLE_WEAK  = ['video','stuff','things','ok','something','random','idk','test'];
