/* ============================================================================
   SONSUZ GOLF (Endless Vertical Golf)
   Oynanış ve fizik sabit; düz canlı renkler, kalın koyu kenarlıklar,
   sert gölgeler ve tombul yuvarlak çizgi film görsel tasarımı.
   ============================================================================ */

(() => {
  'use strict';

  // --------------------------------------------------------------------------
  // Sabitler ve Fizik Ayarları (Dokunulmadı)
  // --------------------------------------------------------------------------
  const WORLD_W = 400;
  const WALL_MARGIN = 18;
  const PLAY_LEFT = WALL_MARGIN;
  const PLAY_RIGHT = WORLD_W - WALL_MARGIN;

  const BALL_RADIUS = 9.5;
  const HOLE_RADIUS = 16.5;

  const MAX_SHOTS = 3;
  const MAX_PULL_DIST = 138;
  const MIN_PULL_DIST = 14;
  const MAX_LAUNCH_SPEED = 1320;

  // Sürtünme ve sekme fiziği
  const DRAG_K = 1.35;
  const ROLL_DECEL = 110;
  const STOP_SPEED = 10;
  const WALL_RESTITUTION = 0.84;

  // Manyetik vakum (deliğe yavaş yaklaşan toplar için)
  const VACUUM_RADIUS = HOLE_RADIUS * 2.4;
  const VACUUM_MAX_SPEED = 245;

  // Yeni saha mekanikleri sabitleri
  const SAND_EXTRA_DRAG = 2.85;
  const SAND_EXTRA_ROLL = 250;
  const BUMPER_SPEED_MULT = 1.25;
  const BUMPER_MIN_SPEED = 260;
  const BUMPER_MAX_SPEED = MAX_LAUNCH_SPEED * 1.35;

  // Kamera ve bölüm aralığı
  const BALL_ANCHOR_RATIO = 0.835; // Üst/alt sabit barlar arasında tam hiza
  const HOLE_SPAN_MIN = 365;
  const HOLE_SPAN_MAX = 400;
  const STAGE_TOP_PAD = 82;
  const STAGE_BOTTOM_PAD = 52;
  const CAMERA_SCROLL_DURATION = 0.72;
  const SINK_ANIM_DURATION = 0.28;

  // Puanlama & Depolama
  const BASE_HOLE_POINTS = 100;
  const BANK_SHOT_BONUS = 50;
  const STORAGE_BEST_KEY = 'sonsuz_golf_best_score_v1';
  const STORAGE_MUTE_KEY = 'sonsuz_golf_muted_v1';
  const STORAGE_MUSIC_MUTE_KEY = 'sonsuz_golf_music_muted_v1';
  const STORAGE_LANG_KEY = 'sonsuz_golf_lang_v1';
  const STORAGE_PROFILE_KEY = 'sonsuz_golf_profile_v1';

  // Performans sınırları (yüksek komboda sıfır kasma!)
  const MAX_PARTICLES = 60;
  const MAX_CONFETTI = 34;
  const MAX_RINGS = 6;
  const MAX_SUNBURSTS = 2;

  // Kalın çizgi film kontur rengi
  const INK = '#231f20';

  // --------------------------------------------------------------------------
  // 12 Dilli Metin Sözlüğü (TR, EN, ES, DE, FR, PT, IT, RU, JA, KO, ZH, AR)
  // --------------------------------------------------------------------------
  const SUPPORTED_LANGS = [
    { code: 'tr', native: 'Türkçe', badge: 'TR' },
    { code: 'en', native: 'English', badge: 'EN' },
    { code: 'es', native: 'Español', badge: 'ES' },
    { code: 'de', native: 'Deutsch', badge: 'DE' },
    { code: 'fr', native: 'Français', badge: 'FR' },
    { code: 'pt', native: 'Português', badge: 'PT' },
    { code: 'it', native: 'Italiano', badge: 'IT' },
    { code: 'ru', native: 'Русский', badge: 'RU' },
    { code: 'ja', native: '日本語', badge: 'JA' },
    { code: 'ko', native: '한국어', badge: 'KO' },
    { code: 'zh', native: '简体中文', badge: 'ZH' },
    { code: 'ar', native: 'العربية', badge: 'AR' },
  ];

  const I18N = {
    tr: {
      title: 'SONSUZ GOLF',
      tagline: 'ÇEK • NİŞAN AL • DELİĞE AT',
      score: 'SKOR',
      hole: 'DELİK',
      best: 'EN İYİ',
      shots: 'VURUŞ',
      menuBest: 'EN İYİ SKOR',
      menuHoles: 'TOPLAM DELİK',
      play: 'OYNA',
      ballsBtn: 'TOPLAR & GÖREVLER',
      langBtn: 'DİL: TR',
      langModalTitle: 'DİL SEÇ',
      musicOn: 'MÜZİK: AÇIK',
      musicOff: 'MÜZİK: KAPALI',
      sfxOn: 'SES: AÇIK',
      sfxOff: 'SES: KAPALI',
      hintSub: 'GERİ ÇEK VE BIRAK',
      outOfShots: 'VURUŞ HAKKI BİTTİ',
      gameOver: 'OYUN BİTTİ',
      maxCombo: 'MAKS KOMBO',
      newRecord: 'YENİ REKOR!',
      restart: 'YENİDEN BAŞLA',
      mainMenu: 'ANA MENÜ',
      rotateTitle: 'DİKEY EKRAN GEREKLİ',
      rotateSub: 'Lütfen cihazınızı dikey konuma çevirin',
      equip: 'SEÇ',
      equipped: 'SEÇİLİ',
      locked: 'KİLİTLİ',
      unlockedBanner: 'YENİ TOP AÇILDI!',
      holeCleared: 'DELİK TAMAM!',
      points: 'PUAN',
      extraPoints: (n) => `EKSTRA +${n} PUAN`,
      streak: (c) => `SERİ x${c}`,
      hotStreak: (c) => `ATEŞLİ SERİ x${c}`,
      superStreak: (c) => `SÜPER SERİ x${c}`,
      awesome: 'HARİKA!',
      amazing: 'MUHTEŞEM!',
      legendary: 'EFSANEVİ!',
      unstoppable: 'DURDURULAMAZ!',
      exitPrompt: 'ÇIKMAK İÇİN TEKRAR BASIN',
      themes: {
        meadow: { name: 'ÇAYIR', trait: 'DENGELİ SAHA' },
        desert: { name: 'ÇÖL', trait: 'KURU KUM • HIZLI DURUR' },
        ice: { name: 'BUZ', trait: 'KAYGAN ZEMİN • UZUN KAYIŞ!' },
        candy: { name: 'ŞEKER', trait: 'ESNEK DUVAR • GÜÇLÜ SEKME!' },
        space: { name: 'UZAY', trait: 'DÜŞÜK YERÇEKİMİ!' },
      },
      balls: {
        classic: { name: 'Klasik Top', mission: 'Başlangıç topu' },
        soccer: { name: 'Futbol Topu', mission: 'Toplam 40 delik geç' },
        basketball: { name: 'Basketbol', mission: '20 kez Bank Shot yap' },
        watermelon: { name: 'Karpuz Top', mission: 'Tek oyunda 6.000 puan yap' },
        eightball: { name: '8 Numara', mission: '15 kez Hole-in-One yap' },
        ice: { name: 'Buz Küresi', mission: 'x5 kombo serisine ulaş' },
        donut: { name: 'Şeker Donut', mission: 'Tamponlara 30 kez çarp' },
        lava: { name: 'Lav Topu', mission: '25. deliğe ulaş' },
        gold: { name: 'Altın Top', mission: 'Toplam 120 delik geç' },
        eye: { name: 'Tek Göz', mission: '50 kez Bank Shot yap' },
        planet: { name: 'Uzay Gezegeni', mission: '40. deliğe ulaş' },
        crown: { name: 'Kraliyet Elması', mission: 'Tek oyunda 25.000 puan yap' },
      },
    },
    en: {
      title: 'ENDLESS GOLF',
      tagline: 'PULL • AIM • SINK IT',
      score: 'SCORE',
      hole: 'HOLE',
      best: 'BEST',
      shots: 'SHOTS',
      menuBest: 'BEST SCORE',
      menuHoles: 'TOTAL HOLES',
      play: 'PLAY',
      ballsBtn: 'BALLS & MISSIONS',
      langBtn: 'LANG: EN',
      langModalTitle: 'SELECT LANGUAGE',
      musicOn: 'MUSIC: ON',
      musicOff: 'MUSIC: OFF',
      sfxOn: 'SFX: ON',
      sfxOff: 'SFX: OFF',
      hintSub: 'PULL BACK & RELEASE',
      outOfShots: 'OUT OF SHOTS',
      gameOver: 'GAME OVER',
      maxCombo: 'MAX COMBO',
      newRecord: 'NEW RECORD!',
      restart: 'PLAY AGAIN',
      mainMenu: 'MAIN MENU',
      rotateTitle: 'PORTRAIT MODE ONLY',
      rotateSub: 'Please rotate your device upright',
      equip: 'EQUIP',
      equipped: 'EQUIPPED',
      locked: 'LOCKED',
      unlockedBanner: 'NEW BALL UNLOCKED!',
      holeCleared: 'HOLE CLEARED!',
      points: 'PTS',
      extraPoints: (n) => `BONUS +${n} PTS`,
      streak: (c) => `STREAK x${c}`,
      hotStreak: (c) => `HOT STREAK x${c}`,
      superStreak: (c) => `SUPER STREAK x${c}`,
      awesome: 'AWESOME!',
      amazing: 'AMAZING!',
      legendary: 'LEGENDARY!',
      unstoppable: 'UNSTOPPABLE!',
      exitPrompt: 'PRESS BACK AGAIN TO EXIT',
      themes: {
        meadow: { name: 'MEADOW', trait: 'BALANCED FAIRWAY' },
        desert: { name: 'DESERT', trait: 'DRY SAND • FAST STOP' },
        ice: { name: 'ICE', trait: 'SLIPPERY ICE • LONG GLIDE!' },
        candy: { name: 'CANDY', trait: 'BOUNCY WALLS • EXTRA BOUNCE!' },
        space: { name: 'SPACE', trait: 'LOW GRAVITY!' },
      },
      balls: {
        classic: { name: 'Classic Ball', mission: 'Starter ball' },
        soccer: { name: 'Soccer Ball', mission: 'Clear 40 holes total' },
        basketball: { name: 'Basketball', mission: 'Score 20 Bank Shots' },
        watermelon: { name: 'Watermelon', mission: 'Score 6,000 in one run' },
        eightball: { name: '8-Ball', mission: 'Score 15 Hole-in-Ones' },
        ice: { name: 'Frost Orb', mission: 'Reach a x5 combo streak' },
        donut: { name: 'Candy Donut', mission: 'Hit spring bumpers 30 times' },
        lava: { name: 'Magma Core', mission: 'Reach Hole 25' },
        gold: { name: 'Golden Ball', mission: 'Clear 120 holes total' },
        eye: { name: 'Cyclops', mission: 'Score 50 Bank Shots' },
        planet: { name: 'Cosmic Planet', mission: 'Reach Hole 40' },
        crown: { name: 'Royal Gem', mission: 'Score 25,000 in one run' },
      },
    },
    es: {
      title: 'GOLF INFINITO',
      tagline: 'TIRA • APUNTA • EMBOCA',
      score: 'PUNTOS',
      hole: 'HOYO',
      best: 'RÉCORD',
      shots: 'TIROS',
      menuBest: 'MEJOR PUNTAJE',
      menuHoles: 'HOYOS TOTALES',
      play: 'JUGAR',
      ballsBtn: 'BOLAS Y MISIONES',
      langBtn: 'IDIOMA: ES',
      langModalTitle: 'ELEGIR IDIOMA',
      musicOn: 'MÚSICA: SÍ',
      musicOff: 'MÚSICA: NO',
      sfxOn: 'SFX: SÍ',
      sfxOff: 'SFX: NO',
      hintSub: 'TIRA HACIA ATRÁS Y SUELTA',
      outOfShots: 'SIN TIROS',
      gameOver: 'FIN DEL JUEGO',
      maxCombo: 'COMBO MÁX',
      newRecord: '¡NUEVO RÉCORD!',
      restart: 'JUGAR DE NUEVO',
      mainMenu: 'MENÚ PRINCIPAL',
      rotateTitle: 'SOLO MODO VERTICAL',
      rotateSub: 'Gira tu dispositivo en vertical',
      equip: 'USAR',
      equipped: 'ACTIVA',
      locked: 'BLOQ.',
      unlockedBanner: '¡NUEVA BOLA!',
      holeCleared: '¡HOYO SUPERADO!',
      points: 'PTS',
      extraPoints: (n) => `EXTRA +${n} PTS`,
      streak: (c) => `RACHA x${c}`,
      hotStreak: (c) => `RACHA DE FUEGO x${c}`,
      superStreak: (c) => `SÚPER RACHA x${c}`,
      awesome: '¡GENIAL!',
      amazing: '¡INCREÍBLE!',
      legendary: '¡LEGENDARIO!',
      unstoppable: '¡IMPARABLE!',
      exitPrompt: 'PULSA ATRÁS OTRA VEZ PARA SALIR',
      themes: {
        meadow: { name: 'PRADERA', trait: 'CAMPO EQUILIBRADO' },
        desert: { name: 'DESIERTO', trait: 'ARENA SECA • FRENA RÁPIDO' },
        ice: { name: 'HIELO', trait: 'RESBALADIZO • ¡LARGO DESLIZ!' },
        candy: { name: 'DULCE', trait: 'PAREDES ELÁSTICAS • ¡REBOTE!' },
        space: { name: 'ESPACIO', trait: '¡BAJA GRAVEDAD!' },
      },
      balls: {
        classic: { name: 'Bola Clásica', mission: 'Bola inicial' },
        soccer: { name: 'Fútbol', mission: 'Supera 40 hoyos en total' },
        basketball: { name: 'Baloncesto', mission: 'Logra 20 Bank Shots' },
        watermelon: { name: 'Sandía', mission: 'Haz 6.000 puntos en una partida' },
        eightball: { name: 'Bola 8', mission: 'Logra 15 Hoyos en Uno' },
        ice: { name: 'Esfera Helada', mission: 'Alcanza un combo x5' },
        donut: { name: 'Dona Dulce', mission: 'Rebota 30 veces en bumpers' },
        lava: { name: 'Núcleo Lava', mission: 'Llega al hoyo 25' },
        gold: { name: 'Bola de Oro', mission: 'Supera 120 hoyos en total' },
        eye: { name: 'Cíclope', mission: 'Logra 50 Bank Shots' },
        planet: { name: 'Planeta Cósmico', mission: 'Llega al hoyo 40' },
        crown: { name: 'Gema Real', mission: 'Haz 25.000 puntos en una partida' },
      },
    },
    de: {
      title: 'ENDLOS GOLF',
      tagline: 'ZIEHEN • ZIELEN • EINLOCHEN',
      score: 'PUNKTE',
      hole: 'LOCH',
      best: 'BESTE',
      shots: 'SCHLÄGE',
      menuBest: 'HIGHSCORE',
      menuHoles: 'LÖCHER GESAMT',
      play: 'SPIELEN',
      ballsBtn: 'BÄLLE & MISSIONEN',
      langBtn: 'SPR: DE',
      langModalTitle: 'SPRACHE WÄHLEN',
      musicOn: 'MUSIK: AN',
      musicOff: 'MUSIK: AUS',
      sfxOn: 'TON: AN',
      sfxOff: 'TON: AUS',
      hintSub: 'ZURÜCKZIEHEN & LOSLASSEN',
      outOfShots: 'KEINE SCHLÄGE',
      gameOver: 'SPIEL VORBEI',
      maxCombo: 'MAX KOMBO',
      newRecord: 'NEUER REKORD!',
      restart: 'NOCHMAL',
      mainMenu: 'HAUPTMENÜ',
      rotateTitle: 'NUR HOCHFORMAT',
      rotateSub: 'Bitte drehe dein Gerät hochkant',
      equip: 'WÄHLEN',
      equipped: 'AKTIV',
      locked: 'GESPERRT',
      unlockedBanner: 'NEUER BALL FREI!',
      holeCleared: 'EINGELOCHT!',
      points: 'PKT',
      extraPoints: (n) => `BONUS +${n} PKT`,
      streak: (c) => `SERIE x${c}`,
      hotStreak: (c) => `FEUER-SERIE x${c}`,
      superStreak: (c) => `SUPER-SERIE x${c}`,
      awesome: 'STARK!',
      amazing: 'WAHNSINN!',
      legendary: 'LEGENDÄR!',
      unstoppable: 'UNAUFHALTBAR!',
      exitPrompt: 'ZUM BEENDEN NOCHMAL DRÜCKEN',
      themes: {
        meadow: { name: 'WIESE', trait: 'AUSGEWOGENER PLATZ' },
        desert: { name: 'WÜSTE', trait: 'TROCKENER SAND • STOPPT SCHNELL' },
        ice: { name: 'EIS', trait: 'GLATTES EIS • WEITES GLEITEN!' },
        candy: { name: 'SÜSS', trait: 'FEDERNDE WÄNDE • EXTRA ABPRALL!' },
        space: { name: 'WELTALL', trait: 'GERINGE SCHWERKRAFT!' },
      },
      balls: {
        classic: { name: 'Klassik-Ball', mission: 'Startball' },
        soccer: { name: 'Fußball', mission: 'Schaffe 40 Löcher insgesamt' },
        basketball: { name: 'Basketball', mission: 'Lande 20 Bank Shots' },
        watermelon: { name: 'Wassermelone', mission: 'Erreiche 6.000 Punkte in einem Lauf' },
        eightball: { name: 'Acht-Ball', mission: 'Schaffe 15 Hole-in-Ones' },
        ice: { name: 'Frostkugel', mission: 'Erreiche eine x5-Kombo' },
        donut: { name: 'Zucker-Donut', mission: 'Triff 30-mal Bumper' },
        lava: { name: 'Lavakern', mission: 'Erreiche Loch 25' },
        gold: { name: 'Goldball', mission: 'Schaffe 120 Löcher insgesamt' },
        eye: { name: 'Zyklop', mission: 'Lande 50 Bank Shots' },
        planet: { name: 'Kosmos-Planet', mission: 'Erreiche Loch 40' },
        crown: { name: 'Königsjuwel', mission: 'Erreiche 25.000 Punkte in einem Lauf' },
      },
    },
    fr: {
      title: 'GOLF INFINI',
      tagline: 'TIRER • VISER • RENTRER',
      score: 'SCORE',
      hole: 'TROU',
      best: 'RECORD',
      shots: 'COUPS',
      menuBest: 'MEILLEUR SCORE',
      menuHoles: 'TROUS TOTAUX',
      play: 'JOUER',
      ballsBtn: 'BALLES & MISSIONS',
      langBtn: 'LANG: FR',
      langModalTitle: 'CHOISIR LA LANGUE',
      musicOn: 'MUSIQUE: ON',
      musicOff: 'MUSIQUE: OFF',
      sfxOn: 'SON: ON',
      sfxOff: 'SON: OFF',
      hintSub: 'TIRE ET RELÂCHE',
      outOfShots: 'PLUS DE COUPS',
      gameOver: 'PARTIE TERMINÉE',
      maxCombo: 'COMBO MAX',
      newRecord: 'NOUVEAU RECORD !',
      restart: 'REJOUER',
      mainMenu: 'MENU PRINCIPAL',
      rotateTitle: 'MODE PORTRAIT UNIQUEMENT',
      rotateSub: 'Tournez votre appareil à la verticale',
      equip: 'CHOISIR',
      equipped: 'ÉQUIPÉE',
      locked: 'BLOQUÉE',
      unlockedBanner: 'NOUVELLE BALLE !',
      holeCleared: 'TROU RÉUSSI !',
      points: 'PTS',
      extraPoints: (n) => `BONUS +${n} PTS`,
      streak: (c) => `SÉRIE x${c}`,
      hotStreak: (c) => `SÉRIE EN FEU x${c}`,
      superStreak: (c) => `SUPER SÉRIE x${c}`,
      awesome: 'GÉNIAL !',
      amazing: 'INCROYABLE !',
      legendary: 'LÉGENDAIRE !',
      unstoppable: 'INARRÊTABLE !',
      exitPrompt: 'APPUYEZ ENCORE POUR QUITTER',
      themes: {
        meadow: { name: 'PRAIRIE', trait: 'TERRAIN ÉQUILIBRÉ' },
        desert: { name: 'DÉSERT', trait: 'SABLE SEC • ARRÊT RAPIDE' },
        ice: { name: 'GLACE', trait: 'GLISSANT • LONGUE GLISSE !' },
        candy: { name: 'BONBON', trait: 'MURS ÉLASTIQUES • REBOND !' },
        space: { name: 'ESPACE', trait: 'FAIBLE GRAVITÉ !' },
      },
      balls: {
        classic: { name: 'Balle Classique', mission: 'Balle de départ' },
        soccer: { name: 'Football', mission: 'Réussis 40 trous au total' },
        basketball: { name: 'Basketball', mission: 'Réussis 20 Bank Shots' },
        watermelon: { name: 'Pastèque', mission: 'Atteins 6 000 pts en une partie' },
        eightball: { name: 'Boule 8', mission: 'Réussis 15 Trous-en-un' },
        ice: { name: 'Orbe Glacé', mission: 'Atteins un combo x5' },
        donut: { name: 'Donut Sucré', mission: 'Touche 30 fois les bumpers' },
        lava: { name: 'Cœur de Lave', mission: 'Atteins le trou 25' },
        gold: { name: 'Balle en Or', mission: 'Réussis 120 trous au total' },
        eye: { name: 'Cyclope', mission: 'Réussis 50 Bank Shots' },
        planet: { name: 'Planète', mission: 'Atteins le trou 40' },
        crown: { name: 'Gemme Royale', mission: 'Atteins 25 000 pts en une partie' },
      },
    },
    pt: {
      title: 'GOLFE INFINITO',
      tagline: 'PUXE • MIRE • ACERTE',
      score: 'PONTOS',
      hole: 'BURACO',
      best: 'RECORDE',
      shots: 'TACADAS',
      menuBest: 'MELHOR PONTUAÇÃO',
      menuHoles: 'TOTAL DE BURACOS',
      play: 'JOGAR',
      ballsBtn: 'BOLAS E MISSÕES',
      langBtn: 'IDIOMA: PT',
      langModalTitle: 'ESCOLHER IDIOMA',
      musicOn: 'MÚSICA: ON',
      musicOff: 'MÚSICA: OFF',
      sfxOn: 'SOM: ON',
      sfxOff: 'SOM: OFF',
      hintSub: 'PUXE PARA TRÁS E SOLTE',
      outOfShots: 'SEM TACADAS',
      gameOver: 'FIM DE JOGO',
      maxCombo: 'COMBO MÁX',
      newRecord: 'NOVO RECORDE!',
      restart: 'JOGAR NOVAMENTE',
      mainMenu: 'MENU PRINCIPAL',
      rotateTitle: 'APENAS MODO RETRATO',
      rotateSub: 'Gire seu aparelho na vertical',
      equip: 'USAR',
      equipped: 'EM USO',
      locked: 'BLOQ.',
      unlockedBanner: 'NOVA BOLA!',
      holeCleared: 'BURACO FEITO!',
      points: 'PTS',
      extraPoints: (n) => `BÔNUS +${n} PTS`,
      streak: (c) => `SEQUÊNCIA x${c}`,
      hotStreak: (c) => `EM CHAMAS x${c}`,
      superStreak: (c) => `SUPER SÉRIE x${c}`,
      awesome: 'INCRÍVEL!',
      amazing: 'ESPETACULAR!',
      legendary: 'LENDÁRIO!',
      unstoppable: 'IMPARÁVEL!',
      exitPrompt: 'TOQUE VOLTAR NOVAMENTE PARA SAIR',
      themes: {
        meadow: { name: 'CAMPO', trait: 'GRAMA EQUILIBRADA' },
        desert: { name: 'DESERTO', trait: 'AREIA SECA • PARA RÁPIDO' },
        ice: { name: 'GELO', trait: 'ESCORREGADIO • LONGO DESLIZE!' },
        candy: { name: 'DOCE', trait: 'PAREDES ELÁSTICAS • REBOTE!' },
        space: { name: 'ESPAÇO', trait: 'BAIXA GRAVIDADE!' },
      },
      balls: {
        classic: { name: 'Bola Clássica', mission: 'Bola inicial' },
        soccer: { name: 'Futebol', mission: 'Complete 40 buracos no total' },
        basketball: { name: 'Basquete', mission: 'Faça 20 Bank Shots' },
        watermelon: { name: 'Melancia', mission: 'Faça 6.000 pts em uma partida' },
        eightball: { name: 'Bola 8', mission: 'Faça 15 Hole-in-Ones' },
        ice: { name: 'Orbe Gelo', mission: 'Alcance um combo x5' },
        donut: { name: 'Donut Doce', mission: 'Acerte bumpers 30 vezes' },
        lava: { name: 'Núcleo Lava', mission: 'Chegue ao buraco 25' },
        gold: { name: 'Bola de Ouro', mission: 'Complete 120 buracos no total' },
        eye: { name: 'Ciclope', mission: 'Faça 50 Bank Shots' },
        planet: { name: 'Planeta', mission: 'Chegue ao buraco 40' },
        crown: { name: 'Joia Real', mission: 'Faça 25.000 pts em uma partida' },
      },
    },
    it: {
      title: 'GOLF INFINITO',
      tagline: 'TIRA • MIRA • IN BUCA',
      score: 'PUNTI',
      hole: 'BUCA',
      best: 'RECORD',
      shots: 'COLPI',
      menuBest: 'MIGLIOR PUNTEGGIO',
      menuHoles: 'BUCHE TOTALI',
      play: 'GIOCA',
      ballsBtn: 'PALLE E MISSIONI',
      langBtn: 'LINGUA: IT',
      langModalTitle: 'SCEGLI LINGUA',
      musicOn: 'MUSICA: ON',
      musicOff: 'MUSICA: OFF',
      sfxOn: 'AUDIO: ON',
      sfxOff: 'AUDIO: OFF',
      hintSub: 'TIRA INDIETRO E RILASCIA',
      outOfShots: 'COLPI ESAURITI',
      gameOver: 'GAME OVER',
      maxCombo: 'COMBO MAX',
      newRecord: 'NUOVO RECORD!',
      restart: 'RIGIOCA',
      mainMenu: 'MENU PRINCIPALE',
      rotateTitle: 'SOLO MODALITÀ VERTICALE',
      rotateSub: 'Ruota il dispositivo in verticale',
      equip: 'USA',
      equipped: 'ATTIVA',
      locked: 'BLOC.',
      unlockedBanner: 'NUOVA PALLA!',
      holeCleared: 'BUCA FATTA!',
      points: 'PT',
      extraPoints: (n) => `BONUS +${n} PT`,
      streak: (c) => `SERIE x${c}`,
      hotStreak: (c) => `IN FIAMME x${c}`,
      superStreak: (c) => `SUPER SERIE x${c}`,
      awesome: 'GRANDE!',
      amazing: 'FANTASTICO!',
      legendary: 'LEGGENDARIO!',
      unstoppable: 'INARRESTABILE!',
      exitPrompt: 'PREMI INDIETRO DI NUOVO PER USCIRE',
      themes: {
        meadow: { name: 'PRATO', trait: 'CAMPO BILANCIATO' },
        desert: { name: 'DESERTO', trait: 'SABBIA ASCIUTTA • FRENA PRESTO' },
        ice: { name: 'GHIACCIO', trait: 'SCIVOLOSO • LUNGA SCIVOLATA!' },
        candy: { name: 'DOLCI', trait: 'MURI ELASTICI • SUPER RIMBALZO!' },
        space: { name: 'SPAZIO', trait: 'BASSA GRAVITÀ!' },
      },
      balls: {
        classic: { name: 'Palla Classica', mission: 'Palla iniziale' },
        soccer: { name: 'Calcio', mission: 'Completa 40 buche in totale' },
        basketball: { name: 'Basket', mission: 'Fai 20 Bank Shot' },
        watermelon: { name: 'Anguria', mission: 'Fai 6.000 punti in una partita' },
        eightball: { name: 'Palla 8', mission: 'Fai 15 Hole-in-One' },
        ice: { name: 'Sfera Gelo', mission: 'Raggiungi una combo x5' },
        donut: { name: 'Ciambella', mission: 'Colpisci i bumper 30 volte' },
        lava: { name: 'Nucleo Lava', mission: 'Raggiungi la buca 25' },
        gold: { name: 'Palla d’Oro', mission: 'Completa 120 buche in totale' },
        eye: { name: 'Ciclope', mission: 'Fai 50 Bank Shot' },
        planet: { name: 'Pianeta', mission: 'Raggiungi la buca 40' },
        crown: { name: 'Gemma Reale', mission: 'Fai 25.000 punti in una partita' },
      },
    },
    ru: {
      title: 'БЕСКОНЕЧНЫЙ ГОЛЬФ',
      tagline: 'ТЯНИ • ЦЕЛЬСЯ • ЗАБИВАЙ',
      score: 'СЧЁТ',
      hole: 'ЛУНКА',
      best: 'РЕКОРД',
      shots: 'УДАРЫ',
      menuBest: 'ЛУЧШИЙ СЧЁТ',
      menuHoles: 'ВСЕГО ЛУНОК',
      play: 'ИГРАТЬ',
      ballsBtn: 'МЯЧИ И МИССИИ',
      langBtn: 'ЯЗЫК: RU',
      langModalTitle: 'ВЫБЕРИТЕ ЯЗЫК',
      musicOn: 'МУЗ: ВКЛ',
      musicOff: 'МУЗ: ВЫКЛ',
      sfxOn: 'ЗВУК: ВКЛ',
      sfxOff: 'ЗВУК: ВЫКЛ',
      hintSub: 'ПОТЯНИ НАЗАД И ОТПУСТИ',
      outOfShots: 'НЕТ УДАРОВ',
      gameOver: 'ИГРА ОКОНЧЕНА',
      maxCombo: 'МАКС КОМБО',
      newRecord: 'НОВЫЙ РЕКОРД!',
      restart: 'ЕЩЁ РАЗ',
      mainMenu: 'ГЛАВНОЕ МЕНЮ',
      rotateTitle: 'ТОЛЬКО ВЕРТИКАЛЬНО',
      rotateSub: 'Поверните устройство вертикально',
      equip: 'ВЫБРАТЬ',
      equipped: 'ВЫБРАН',
      locked: 'ЗАКРЫТ',
      unlockedBanner: 'НОВЫЙ МЯЧ!',
      holeCleared: 'ЛУНКА ПРОЙДЕНА!',
      points: 'ОЧК',
      extraPoints: (n) => `БОНУС +${n}`,
      streak: (c) => `СЕРИЯ x${c}`,
      hotStreak: (c) => `ОГНЕННАЯ x${c}`,
      superStreak: (c) => `СУПЕР СЕРИЯ x${c}`,
      awesome: 'КРУТО!',
      amazing: 'ПОТРЯСАЮЩЕ!',
      legendary: 'ЛЕГЕНДАРНО!',
      unstoppable: 'НЕОСТАНОВИМО!',
      exitPrompt: 'НАЖМИТЕ НАЗАД ЕЩЁ РАЗ ДЛЯ ВЫХОДА',
      themes: {
        meadow: { name: 'ЛУГ', trait: 'СБАЛАНСИРОВАННОЕ ПОЛЕ' },
        desert: { name: 'ПУСТЫНЯ', trait: 'СУХОЙ ПЕСОК • БЫСТРАЯ ОСТАНОВКА' },
        ice: { name: 'ЛЁД', trait: 'СКОЛЬЗКО • ДОЛГОЕ СКОЛЬЖЕНИЕ!' },
        candy: { name: 'СЛАДОСТИ', trait: 'УПРУГИЕ СТЕНЫ • СИЛЬНЫЙ ОТСКОК!' },
        space: { name: 'КОСМОС', trait: 'НИЗКАЯ ГРАВИТАЦИЯ!' },
      },
      balls: {
        classic: { name: 'Классика', mission: 'Стартовый мяч' },
        soccer: { name: 'Футбол', mission: 'Пройдите 40 лунок всего' },
        basketball: { name: 'Баскетбол', mission: 'Сделайте 20 Bank Shot' },
        watermelon: { name: 'Арбуз', mission: 'Наберите 6 000 очков за игру' },
        eightball: { name: 'Шар №8', mission: 'Сделайте 15 Hole-in-One' },
        ice: { name: 'Ледяной шар', mission: 'Достигните комбо x5' },
        donut: { name: 'Пончик', mission: 'Ударьте по бамперам 30 раз' },
        lava: { name: 'Лавовый мяч', mission: 'Дойдите до 25-й лунки' },
        gold: { name: 'Золотой мяч', mission: 'Пройдите 120 лунок всего' },
        eye: { name: 'Циклоп', mission: 'Сделайте 50 Bank Shot' },
        planet: { name: 'Планета', mission: 'Дойдите до 40-й лунки' },
        crown: { name: 'Самоцвет', mission: 'Наберите 25 000 очков за игру' },
      },
    },
    ja: {
      title: 'エンドレスゴルフ',
      tagline: '引いて • 狙って • カップイン',
      score: 'スコア',
      hole: 'ホール',
      best: 'ベスト',
      shots: '残り打数',
      menuBest: 'ハイスコア',
      menuHoles: '通算ホール',
      play: 'プレイ',
      ballsBtn: 'ボール＆ミッション',
      langBtn: '言語: JA',
      langModalTitle: '言語を選択',
      musicOn: 'BGM: ON',
      musicOff: 'BGM: OFF',
      sfxOn: '効果音: ON',
      sfxOff: '効果音: OFF',
      hintSub: '後ろに引いて離そう',
      outOfShots: '打数切れ',
      gameOver: 'ゲームオーバー',
      maxCombo: '最大コンボ',
      newRecord: '新記録！',
      restart: 'もう一度',
      mainMenu: 'メインメニュー',
      rotateTitle: '縦画面専用',
      rotateSub: '端末を縦向きにしてください',
      equip: '使う',
      equipped: '使用中',
      locked: 'ロック',
      unlockedBanner: '新ボール解放！',
      holeCleared: 'カップイン！',
      points: '点',
      extraPoints: (n) => `ボーナス +${n}`,
      streak: (c) => `連続 x${c}`,
      hotStreak: (c) => `炎の連続 x${c}`,
      superStreak: (c) => `超コンボ x${c}`,
      awesome: 'ナイス！',
      amazing: 'すごい！',
      legendary: '伝説級！',
      unstoppable: '止まらない！',
      exitPrompt: 'もう一度戻ると終了します',
      themes: {
        meadow: { name: '草原', trait: 'バランスコース' },
        desert: { name: '砂漠', trait: '乾いた砂 • すぐ止まる' },
        ice: { name: '氷原', trait: 'ツルツル • よく滑る！' },
        candy: { name: 'お菓子', trait: '弾む壁 • 強バウンド！' },
        space: { name: '宇宙', trait: '低重力コース！' },
      },
      balls: {
        classic: { name: 'クラシック', mission: '初期ボール' },
        soccer: { name: 'サッカー', mission: '通算40ホールクリア' },
        basketball: { name: 'バスケ', mission: 'バンクショット20回' },
        watermelon: { name: 'スイカ', mission: '1プレイで6,000点達成' },
        eightball: { name: '8番ボール', mission: 'ホールインワン15回' },
        ice: { name: '氷オーブ', mission: 'x5コンボ達成' },
        donut: { name: 'ドーナツ', mission: 'バンパーに30回当てる' },
        lava: { name: '溶岩コア', mission: 'ホール25に到達' },
        gold: { name: 'ゴールド', mission: '通算120ホールクリア' },
        eye: { name: '一つ目', mission: 'バンクショット50回' },
        planet: { name: '惑星', mission: 'ホール40に到達' },
        crown: { name: 'ロイヤル宝石', mission: '1プレイで25,000点達成' },
      },
    },
    ko: {
      title: '무한 골프',
      tagline: '당기고 • 조준하고 • 홀인원',
      score: '점수',
      hole: '홀',
      best: '최고',
      shots: '남은 기회',
      menuBest: '최고 점수',
      menuHoles: '총 클리어 홀',
      play: '플레이',
      ballsBtn: '공 & 미션',
      langBtn: '언어: KO',
      langModalTitle: '언어 선택',
      musicOn: '음악: ON',
      musicOff: '음악: OFF',
      sfxOn: '효과: ON',
      sfxOff: '효과: OFF',
      hintSub: '뒤로 당겼다 놓으세요',
      outOfShots: '기회 소진',
      gameOver: '게임 오버',
      maxCombo: '최대 콤보',
      newRecord: '신기록!',
      restart: '다시 하기',
      mainMenu: '메인 메뉴',
      rotateTitle: '세로 화면 전용',
      rotateSub: '기기를 세로로 돌려주세요',
      equip: '선택',
      equipped: '장착됨',
      locked: '잠김',
      unlockedBanner: '새 공 잠금 해제!',
      holeCleared: '홀 클리어!',
      points: '점',
      extraPoints: (n) => `보너스 +${n}`,
      streak: (c) => `연속 x${c}`,
      hotStreak: (c) => `불꽃 연속 x${c}`,
      superStreak: (c) => `슈퍼 콤보 x${c}`,
      awesome: '멋져요!',
      amazing: '대단해요!',
      legendary: '전설적!',
      unstoppable: '막을 수 없다!',
      exitPrompt: '종료하려면 뒤로 한 번 더 누르세요',
      themes: {
        meadow: { name: '초원', trait: '밸런스 코스' },
        desert: { name: '사막', trait: '마른 모래 • 빠른 정지' },
        ice: { name: '얼음', trait: '미끄러운 바닥 • 긴 활주!' },
        candy: { name: '캔디', trait: '탄성 벽 • 강한 반사!' },
        space: { name: '우주', trait: '저중력 코스!' },
      },
      balls: {
        classic: { name: '클래식 공', mission: '기본 공' },
        soccer: { name: '축구공', mission: '총 40홀 클리어' },
        basketball: { name: '농구공', mission: '뱅크 샷 20회 성공' },
        watermelon: { name: '수박 공', mission: '한 판에 6,000점 달성' },
        eightball: { name: '8번 공', mission: '홀인원 15회 달성' },
        ice: { name: '얼음 구슬', mission: 'x5 콤보 달성' },
        donut: { name: '도넛 공', mission: '범퍼 30회 충돌' },
        lava: { name: '용암 코어', mission: '25홀 도달' },
        gold: { name: '황금 공', mission: '총 120홀 클리어' },
        eye: { name: '외눈박이', mission: '뱅크 샷 50회 성공' },
        planet: { name: '우주 행성', mission: '40홀 도달' },
        crown: { name: '로열 젬', mission: '한 판에 25,000점 달성' },
      },
    },
    zh: {
      title: '无尽高尔夫',
      tagline: '拉弓 • 瞄准 • 一杆进洞',
      score: '分数',
      hole: '球洞',
      best: '最高',
      shots: '击球',
      menuBest: '最高分',
      menuHoles: '总进洞数',
      play: '开始游戏',
      ballsBtn: '球皮肤与任务',
      langBtn: '语言: 中文',
      langModalTitle: '选择语言',
      musicOn: '音乐: 开',
      musicOff: '音乐: 关',
      sfxOn: '音效: 开',
      sfxOff: '音效: 关',
      hintSub: '向后拖动并松手',
      outOfShots: '次数用尽',
      gameOver: '游戏结束',
      maxCombo: '最高连击',
      newRecord: '新纪录！',
      restart: '再来一局',
      mainMenu: '主菜单',
      rotateTitle: '仅支持竖屏',
      rotateSub: '请将设备旋转至竖屏',
      equip: '使用',
      equipped: '使用中',
      locked: '未解锁',
      unlockedBanner: '解锁新球！',
      holeCleared: '进洞成功！',
      points: '分',
      extraPoints: (n) => `奖励 +${n} 分`,
      streak: (c) => `连击 x${c}`,
      hotStreak: (c) => `火焰连击 x${c}`,
      superStreak: (c) => `超级连击 x${c}`,
      awesome: '太棒了！',
      amazing: '惊艳！',
      legendary: '传说级！',
      unstoppable: '势不可挡！',
      exitPrompt: '再按一次返回退出',
      themes: {
        meadow: { name: '草地', trait: '均衡球场' },
        desert: { name: '沙漠', trait: '干沙阻力 • 迅速停球' },
        ice: { name: '冰雪', trait: '冰面顺滑 • 超长滑行！' },
        candy: { name: '糖果', trait: '弹性墙壁 • 强力反弹！' },
        space: { name: '太空', trait: '低重力模式！' },
      },
      balls: {
        classic: { name: '经典高尔夫', mission: '初始球' },
        soccer: { name: '足球', mission: '累计通过 40 个球洞' },
        basketball: { name: '篮球', mission: '完成 20 次反弹进洞' },
        watermelon: { name: '西瓜球', mission: '单局达到 6,000 分' },
        eightball: { name: '黑八台球', mission: '完成 15 次一杆进洞' },
        ice: { name: '冰霜球', mission: '达成 x5 连击' },
        donut: { name: '甜甜圈', mission: '撞击弹力柱 30 次' },
        lava: { name: '熔岩核心', mission: '到达第 25 洞' },
        gold: { name: '黄金球', mission: '累计通过 120 个球洞' },
        eye: { name: '独眼怪', mission: '完成 50 次反弹进洞' },
        planet: { name: '宇宙行星', mission: '到达第 40 洞' },
        crown: { name: '皇家宝石', mission: '单局达到 25,000 分' },
      },
    },
    ar: {
      title: 'غولف لا نهائي',
      tagline: 'اسحب • صوّب • أدخلها',
      score: 'النقاط',
      hole: 'الحفرة',
      best: 'الأفضل',
      shots: 'الضربات',
      menuBest: 'أفضل نتيجة',
      menuHoles: 'مجموع الحفر',
      play: 'العب',
      ballsBtn: 'الكرات والمهام',
      langBtn: 'اللغة: AR',
      langModalTitle: 'اختر اللغة',
      musicOn: 'موسيقى: نعم',
      musicOff: 'موسيقى: لا',
      sfxOn: 'صوت: نعم',
      sfxOff: 'صوت: لا',
      hintSub: 'اسحب للخلف ثم أطلق',
      outOfShots: 'انتهت الضربات',
      gameOver: 'انتهت اللعبة',
      maxCombo: 'أعلى كومبو',
      newRecord: 'رقم قياسي جديد!',
      restart: 'العب مجدداً',
      mainMenu: 'القائمة الرئيسية',
      rotateTitle: 'الوضع العمودي فقط',
      rotateSub: 'يرجى تدوير الجهاز عمودياً',
      equip: 'اختيار',
      equipped: 'مُختارة',
      locked: 'مقفلة',
      unlockedBanner: 'كرة جديدة!',
      holeCleared: 'أحسنت!',
      points: 'نقطة',
      extraPoints: (n) => `إضافي +${n}`,
      streak: (c) => `سلسلة x${c}`,
      hotStreak: (c) => `سلسلة نارية x${c}`,
      superStreak: (c) => `كومبو خارق x${c}`,
      awesome: 'رائع!',
      amazing: 'مذهل!',
      legendary: 'أسطوري!',
      unstoppable: 'لا يُقهر!',
      exitPrompt: 'اضغط رجوع مرة أخرى للخروج',
      themes: {
        meadow: { name: 'المروج', trait: 'ملعب متوازن' },
        desert: { name: 'الصحراء', trait: 'رمل جاف • توقف سريع' },
        ice: { name: 'الجليد', trait: 'أرض زلقة • انزلاق طويل!' },
        candy: { name: 'الحلوى', trait: 'جدران مرنة • ارتداد قوي!' },
        space: { name: 'الفضاء', trait: 'جاذبية منخفضة!' },
      },
      balls: {
        classic: { name: 'الكرة الكلاسيكية', mission: 'كرة البداية' },
        soccer: { name: 'كرة قدم', mission: 'أكمل 40 حفرة بالإجمال' },
        basketball: { name: 'كرة سلة', mission: 'حقق 20 ضربة مرتدة' },
        watermelon: { name: 'بطيخة', mission: 'سجل 6,000 نقطة بجولة واحدة' },
        eightball: { name: 'الكرة 8', mission: 'حقق 15 ضربة من أول مرة' },
        ice: { name: 'كرة الجليد', mission: 'وصل إلى كومبو x5' },
        donut: { name: 'دونات حلوى', mission: 'اصطدم بالمصدات 30 مرة' },
        lava: { name: 'كرة الحمم', mission: 'وصل إلى الحفرة 25' },
        gold: { name: 'الكرة الذهبية', mission: 'أكمل 120 حفرة بالإجمال' },
        eye: { name: 'العين الواحدة', mission: 'حقق 50 ضربة مرتدة' },
        planet: { name: 'كوكب فضائي', mission: 'وصل إلى الحفرة 40' },
        crown: { name: 'الجوهرة الملكية', mission: 'سجل 25,000 نقطة بجولة واحدة' },
      },
    },
  };

  // Görevlerle Açılan 12 Farklı Top (Kademeli Zorlaşan Görevler)
  const BALL_SKINS = [
    { id: 'classic', stat: null, target: 1 },
    { id: 'soccer', stat: 'totalHoles', target: 40 },
    { id: 'basketball', stat: 'totalBankShots', target: 20 },
    { id: 'watermelon', stat: 'bestScore', target: 6000 },
    { id: 'eightball', stat: 'totalHoleInOnes', target: 15 },
    { id: 'ice', stat: 'bestCombo', target: 5 },
    { id: 'donut', stat: 'totalBumperHits', target: 30 },
    { id: 'lava', stat: 'highestHole', target: 25 },
    { id: 'gold', stat: 'totalHoles', target: 120 },
    { id: 'eye', stat: 'totalBankShots', target: 50 },
    { id: 'planet', stat: 'highestHole', target: 40 },
    { id: 'crown', stat: 'bestScore', target: 25000 },
  ];

  // --------------------------------------------------------------------------
  // Tek Ayar Listesi: 5 Tema (Her 10 delikte değişir, sonra başa döner)
  // Yeni tema eklemek için bu diziye aynı yapıda bir nesne eklemeniz yeterlidir.
  // --------------------------------------------------------------------------
  const THEME_INTERVAL = 10;
  const THEME_BANNER_DURATION = 2.0;

  const THEMES = [
    {
      id: 'meadow',
      name: 'ÇAYIR',
      obstacleStyle: 'wood',
      decorStyle: 'meadow',
      ambient: null,
      physics: { dragMult: 1.0, rollMult: 1.0, bounce: WALL_RESTITUTION, vacuumMult: 1.0 },
      groundA: [100, 212, 76],       // Canlı çimen yeşili (şerit 1)
      groundB: [86, 196, 66],        // Hafif koyu çimen yeşili (şerit 2)
      bankBg: [56, 148, 52],         // Kenar çimen banketi
      bankHighlight: [74, 174, 66],  // Kenar iç vurgusu
      shadow: [47, 128, 42],         // Sert zemin gölgesi
      boundLine: [236, 252, 224],    // Saha sınır çizgisi
      obsMain: [204, 128, 56],       // Ahşap ana renk
      obsTop: [234, 162, 84],        // Ahşap üst parlak şerit
      obsBot: [162, 94, 36],         // Ahşap alt koyu şerit
      obsDetail: [130, 72, 26],      // Ahşap damar & çivi
      holeRim: [138, 232, 102],      // Delik etrafı vurgu halkası
      flagMain: [255, 75, 87],       // Parlak kırmızı bayrak
      flagAccent: [255, 126, 136],   // Bayrak üst şerit
      uiBar: [47, 125, 56],          // Üst/alt çubuk rengi
      uiBarDark: [37, 100, 45],      // Çubuk koyu ton
      uiBarLight: [58, 148, 68],     // Çubuk üst parlama
      outerBg: [38, 97, 45],         // Sayfa dış arka plan
      outerBgAlt: [34, 88, 40],      // Sayfa dış şerit
      bannerBg: [255, 249, 230],     // Tema adı rozet rengi
      hazardStyle: 'sand',
      hazardFill: '#f4cb62',
      hazardRim: '#d6a33e',
      hazardDetail: '#be8728',
      hazardParticles: ['#f6d27a', '#e3b04b', '#fff0b8', '#c99335'],
      confetti: ['#ffd83b', '#ff5a5f', '#4dc9ff', '#ff7ac6', '#ffffff', '#a3e635'],
    },
    {
      id: 'desert',
      name: 'ÇÖL',
      obstacleStyle: 'stone',
      decorStyle: 'desert',
      ambient: null,
      physics: { dragMult: 1.18, rollMult: 1.15, bounce: 0.8, vacuumMult: 1.0 },
      groundA: [248, 178, 82],       // Sıcak turuncu kum (şerit 1)
      groundB: [236, 162, 66],       // Hafif koyu kum (şerit 2)
      bankBg: [194, 108, 44],        // Kanyon kumu banket
      bankHighlight: [218, 132, 62], // Banket vurgusu
      shadow: [182, 112, 38],        // Sert kum gölgesi
      boundLine: [255, 244, 214],    // Krem sınır çizgisi
      obsMain: [158, 148, 140],      // Taş engel ana rengi
      obsTop: [198, 188, 180],       // Taş üst kenar
      obsBot: [116, 108, 102],       // Taş alt gölge
      obsDetail: [86, 80, 76],       // Taş çatlak & benek
      holeRim: [255, 224, 134],      // Parlak kum halkası
      flagMain: [32, 198, 182],      // Turkuaz bayrak
      flagAccent: [108, 232, 218],   // Bayrak üst şerit
      uiBar: [184, 96, 38],          // Terrakotta bar
      uiBarDark: [144, 72, 26],      // Koyu terrakotta
      uiBarLight: [208, 118, 56],    // Açık terrakotta
      outerBg: [152, 78, 30],        // Dış arka plan
      outerBgAlt: [138, 68, 24],     // Dış şerit
      bannerBg: [255, 224, 134],     // Tema adı rozeti
      hazardStyle: 'sand',
      hazardFill: '#ffe8a8',
      hazardRim: '#e2b969',
      hazardDetail: '#c9933c',
      hazardParticles: ['#fff2c6', '#f5cb6e', '#e3a84a', '#ffd98a'],
      confetti: ['#20c6b6', '#ff5a5f', '#ffd83b', '#ffffff', '#ff8c24', '#69db7c'],
    },
    {
      id: 'ice',
      name: 'BUZ',
      obstacleStyle: 'ice',
      decorStyle: 'ice',
      ambient: 'snow',
      physics: { dragMult: 0.58, rollMult: 0.5, bounce: 0.87, vacuumMult: 1.0 },
      groundA: [148, 222, 252],      // Açık buz mavisi (şerit 1)
      groundB: [128, 208, 246],      // Hafif koyu buz mavisi (şerit 2)
      bankBg: [54, 142, 204],        // Buzul kenarı
      bankHighlight: [82, 170, 228], // Kar vurgusu
      shadow: [72, 154, 210],        // Sert buz gölgesi
      boundLine: [255, 255, 255],    // Kar beyazı sınır çizgisi
      obsMain: [68, 164, 242],       // Parlak buz bloğu
      obsTop: [192, 242, 255],       // Buz üst kar parlaması
      obsBot: [40, 118, 204],        // Derin buz altı
      obsDetail: [236, 252, 255],    // Diyagonal buz parıltısı
      holeRim: [240, 252, 255],      // Kar beyazı halka
      flagMain: [255, 71, 87],       // Kırmızı bayrak
      flagAccent: [255, 132, 144],   // Bayrak üst şerit
      uiBar: [44, 122, 188],         // Buzul barı
      uiBarDark: [30, 94, 152],      // Koyu buzul
      uiBarLight: [64, 148, 214],    // Açık buzul
      outerBg: [34, 96, 154],        // Dış arka plan
      outerBgAlt: [28, 84, 138],     // Dış şerit
      bannerBg: [224, 248, 255],     // Tema adı rozeti
      hazardStyle: 'snow',
      hazardFill: '#ffffff',
      hazardRim: '#c6ecff',
      hazardDetail: '#8fd2f5',
      hazardParticles: ['#ffffff', '#d8f4ff', '#9ee0ff', '#eefaff'],
      confetti: ['#ffffff', '#ffd83b', '#ff5a5f', '#38bdf8', '#a5f3fc', '#ff70a6'],
    },
    {
      id: 'candy',
      name: 'ŞEKER',
      obstacleStyle: 'candy',
      decorStyle: 'candy',
      ambient: null,
      physics: { dragMult: 0.96, rollMult: 0.95, bounce: 0.96, vacuumMult: 1.0 },
      groundA: [255, 162, 202],      // Canlı pamuk şeker pembe (şerit 1)
      groundB: [246, 142, 188],      // Hafif koyu pembe (şerit 2)
      bankBg: [212, 68, 134],        // Frambuaz banket
      bankHighlight: [236, 100, 162],// Banket vurgusu
      shadow: [194, 84, 136],        // Sert şeker gölgesi
      boundLine: [255, 248, 252],    // Krema sınır çizgisi
      obsMain: [255, 76, 124],       // Baston şeker kırmızısı
      obsTop: [255, 250, 252],       // Şeker beyaz şeridi
      obsBot: [210, 48, 96],         // Alt şeker gölgesi
      obsDetail: [72, 224, 198],     // Nane yeşili süs
      holeRim: [255, 236, 142],      // Limon kreması halkası
      flagMain: [46, 214, 168],      // Nane yeşili bayrak
      flagAccent: [132, 242, 210],   // Bayrak üst şerit
      uiBar: [204, 58, 124],         // Frambuaz barı
      uiBarDark: [164, 40, 96],      // Koyu frambuaz
      uiBarLight: [226, 84, 148],    // Açık frambuaz
      outerBg: [172, 46, 104],       // Dış arka plan
      outerBgAlt: [154, 38, 92],     // Dış şerit
      bannerBg: [255, 236, 142],     // Tema adı rozeti
      hazardStyle: 'caramel',
      hazardFill: '#e68e28',
      hazardRim: '#b86012',
      hazardDetail: '#ffd482',
      hazardParticles: ['#f5a236', '#ffd482', '#d47418', '#ffe7b3'],
      confetti: ['#ffd83b', '#48e0c6', '#ffffff', '#64d2ff', '#ff4c7c', '#c084fc'],
    },
    {
      id: 'space',
      name: 'UZAY',
      obstacleStyle: 'asteroid',
      decorStyle: 'space',
      ambient: 'stars',
      physics: { dragMult: 0.72, rollMult: 0.45, bounce: 0.88, vacuumMult: 1.22 },
      groundA: [66, 44, 124],        // Koyu mor uzay (şerit 1)
      groundB: [56, 36, 110],        // Hafif koyu mor (şerit 2)
      bankBg: [38, 22, 80],          // Galaksi kenarı
      bankHighlight: [56, 36, 108],  // Kenar vurgusu
      shadow: [30, 18, 66],          // Sert uzay gölgesi
      boundLine: [226, 216, 255],    // Lavanta sınır çizgisi
      obsMain: [146, 134, 178],      // Asteroit taşı ana rengi
      obsTop: [188, 178, 218],       // Asteroit üst kenarı
      obsBot: [104, 92, 136],        // Asteroit alt gölgesi
      obsDetail: [82, 70, 114],      // Krater çukuru rengi
      holeRim: [122, 228, 255],      // Parlak uzay mavisi halka
      flagMain: [255, 214, 59],      // Parlak sarı bayrak
      flagAccent: [255, 238, 146],   // Bayrak üst şerit
      uiBar: [46, 30, 96],           // Uzay moru bar
      uiBarDark: [32, 20, 72],       // Koyu uzay moru
      uiBarLight: [64, 44, 124],     // Açık uzay moru
      outerBg: [34, 20, 74],         // Dış arka plan
      outerBgAlt: [28, 16, 62],      // Dış şerit
      bannerBg: [122, 228, 255],     // Tema adı rozeti
      hazardStyle: 'craterDust',
      hazardFill: '#8c79ba',
      hazardRim: '#5d4b8c',
      hazardDetail: '#c8baf0',
      hazardParticles: ['#cbbcf0', '#9f8ccf', '#ebe4ff', '#7d69b0'],
      confetti: ['#ffd83b', '#7ae4ff', '#ff70a6', '#ffffff', '#c084fc', '#69db7c'],
    },
  ];

  // --------------------------------------------------------------------------
  // DOM Referansları
  // --------------------------------------------------------------------------
  const canvas = document.getElementById('game-canvas');
  const canvasWrap = document.getElementById('canvas-wrap');
  let ctx = canvas.getContext('2d', { alpha: false });

  const hudLeftEl = document.querySelector('.hud-left');
  const scoreEl = document.getElementById('score-value');
  const holeEl = document.getElementById('hole-value');
  const bestEl = document.getElementById('best-value');
  const comboPillEl = document.getElementById('combo-pill');
  const comboValueEl = document.getElementById('combo-value');
  const shotDotEls = Array.from(document.querySelectorAll('.shot-dot'));
  const startHintEl = document.getElementById('start-hint');

  const musicBtn = document.getElementById('music-btn');
  const iconMusicOn = document.getElementById('icon-music-on');
  const iconMusicOff = document.getElementById('icon-music-off');

  const muteBtn = document.getElementById('mute-btn');
  const iconSoundOn = document.getElementById('icon-sound-on');
  const iconSoundOff = document.getElementById('icon-sound-off');

  const gameOverOverlay = document.getElementById('gameover-overlay');
  const finalScoreEl = document.getElementById('final-score');
  const finalBestEl = document.getElementById('final-best');
  const finalHolesEl = document.getElementById('final-holes');
  const finalComboEl = document.getElementById('final-combo');
  const newRecordBanner = document.getElementById('new-record-banner');
  const restartBtn = document.getElementById('restart-btn');
  const gameOverMenuBtn = document.getElementById('gameover-menu-btn');

  // Ana Menü & Toplar/Görevler DOM Referansları
  const mainMenuEl = document.getElementById('main-menu');
  const menuBallPreview = document.getElementById('menu-ball-preview');
  const menuBestValEl = document.getElementById('menu-best-value');
  const menuHolesValEl = document.getElementById('menu-holes-value');
  const playBtn = document.getElementById('play-btn');
  const ballsBtn = document.getElementById('balls-btn');
  const ballsCountBadge = document.getElementById('balls-count-badge');
  const langBtn = document.getElementById('lang-btn');
  const menuMusicBtn = document.getElementById('menu-music-btn');
  const menuSfxBtn = document.getElementById('menu-sfx-btn');

  const ballsModalEl = document.getElementById('balls-modal');
  const ballsCloseBtn = document.getElementById('balls-close-btn');
  const ballsListEl = document.getElementById('balls-list');

  const langModalEl = document.getElementById('lang-modal');
  const langCloseBtn = document.getElementById('lang-close-btn');
  const langGridEl = document.getElementById('lang-grid');
  const langModalTitleEl = document.getElementById('lang-modal-title');

  // Çeviri DOM düğümleri
  const i18nNodes = {
    lblScore: document.getElementById('lbl-score'),
    lblHole: document.getElementById('lbl-hole'),
    lblBest: document.getElementById('lbl-best'),
    lblShots: document.getElementById('lbl-shots'),
    hintTitle: document.getElementById('hint-title'),
    hintSub: document.getElementById('hint-sub'),
    menuTitle: document.getElementById('menu-title'),
    menuTagline: document.getElementById('menu-tagline'),
    lblMenuBest: document.getElementById('lbl-menu-best'),
    lblMenuHoles: document.getElementById('lbl-menu-holes'),
    ballsBtnLabel: document.getElementById('balls-btn-label'),
    ballsModalTitle: document.getElementById('balls-modal-title'),
    gameoverBadge: document.getElementById('gameover-badge'),
    gameoverTitle: document.getElementById('gameover-title'),
    lblFinalScore: document.getElementById('lbl-final-score'),
    lblFinalBest: document.getElementById('lbl-final-best'),
    lblFinalHoles: document.getElementById('lbl-final-holes'),
    lblFinalCombo: document.getElementById('lbl-final-combo'),
    lblRestartCta: document.getElementById('lbl-restart-cta'),
    lblRotateTitle: document.getElementById('lbl-rotate-title'),
    lblRotateSub: document.getElementById('lbl-rotate-sub'),
  };

  function pushCapped(arr, item, maxLen) {
    if (arr.length >= maxLen) {
      arr.shift();
    }
    arr.push(item);
  }

  function getStagePhysics(stage) {
    const th = (stage && THEMES[stage.themeIdx]) || THEMES[0];
    return th.physics || { dragMult: 1, rollMult: 1, bounce: WALL_RESTITUTION, vacuumMult: 1 };
  }

  // --------------------------------------------------------------------------
  // Yardımcı Matematik & Renk Fonksiyonları
  // --------------------------------------------------------------------------
  const clamp = (v, min, max) => (v < min ? min : v > max ? max : v);
  const lerp = (a, b, t) => a + (b - a) * t;
  const randRange = (min, max) => min + Math.random() * (max - min);
  const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);
  const easeOutBack = (t) => {
    const c1 = 1.70158;
    const c3 = c1 + 1;
    return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
  };

  function lerpRgb(c1, c2, t) {
    return [
      Math.round(c1[0] + (c2[0] - c1[0]) * t),
      Math.round(c1[1] + (c2[1] - c1[1]) * t),
      Math.round(c1[2] + (c2[2] - c1[2]) * t),
    ];
  }

  function rgbStr(c) {
    return `rgb(${c[0]}, ${c[1]}, ${c[2]})`;
  }

  function getThemeIndexForHole(holeNumber) {
    return Math.floor((Math.max(1, holeNumber) - 1) / THEME_INTERVAL) % THEMES.length;
  }

  function cloneThemeState(theme) {
    return {
      id: theme.id,
      name: theme.name,
      obstacleStyle: theme.obstacleStyle,
      decorStyle: theme.decorStyle,
      ambient: theme.ambient,
      groundA: [...theme.groundA],
      groundB: [...theme.groundB],
      bankBg: [...theme.bankBg],
      bankHighlight: [...theme.bankHighlight],
      shadow: [...theme.shadow],
      boundLine: [...theme.boundLine],
      obsMain: [...theme.obsMain],
      obsTop: [...theme.obsTop],
      obsBot: [...theme.obsBot],
      obsDetail: [...theme.obsDetail],
      holeRim: [...theme.holeRim],
      flagMain: [...theme.flagMain],
      flagAccent: [...theme.flagAccent],
      uiBar: [...theme.uiBar],
      uiBarDark: [...theme.uiBarDark],
      uiBarLight: [...theme.uiBarLight],
      outerBg: [...theme.outerBg],
      outerBgAlt: [...theme.outerBgAlt],
      bannerBg: [...theme.bannerBg],
      confetti: theme.confetti,
    };
  }

  // --------------------------------------------------------------------------
  // Web Audio API Prosedürel Ses Sentezleyicisi (Dokunulmadı)
  // --------------------------------------------------------------------------
  class SoundEngine {
    constructor() {
      this.ctx = null;
      this.muted = false;
      this.musicMuted = false;
      this.lastBounceTime = 0;

      // Chill lo-fi arka plan müziği durumu (76 BPM, 8 ölçülük akor döngüsü)
      this.musicStarted = false;
      this.musicTimer = null;
      this.musicBus = null;
      this.musicFilter = null;
      this.musicDelay = null;
      this.noiseBuffer = null;
      this.stepIndex = 0;
      this.barCount = 0;
      this.nextStepTime = 0;
      this.currentPhrase = [];
      this.lastMelodyIdx = 2;
      this.isBackgroundPaused = false;
      this.MUSIC_BPM = 76;
      this.MUSIC_TARGET_GAIN = 0.13; // Efektlerden belirgin şekilde kısık
    }

    unlock() {
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return;
        this.ctx = new AudioCtx();
      }
      if (this.ctx.state === 'suspended' && !document.hidden) {
        this.ctx.resume().catch(() => {});
      }
      this.ensureNoiseBuffer();
      this.ensureMusicGraph();
      if (!this.musicStarted && !this.musicMuted && !document.hidden) {
        this.startMusic(true);
      }
    }

    ensureNoiseBuffer() {
      if (!this.ctx || this.noiseBuffer) return;
      const len = Math.floor(this.ctx.sampleRate * 0.14);
      this.noiseBuffer = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
      const ch = this.noiseBuffer.getChannelData(0);
      for (let i = 0; i < len; i++) {
        ch[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 1.5);
      }
    }

    setMuted(muted, persist = true) {
      this.muted = Boolean(muted);
      iconSoundOn.classList.toggle('hidden', this.muted);
      iconSoundOff.classList.toggle('hidden', !this.muted);
      if (persist) {
        try {
          localStorage.setItem(STORAGE_MUTE_KEY, this.muted ? '1' : '0');
        } catch {
          // Depolama erişilemezse sessiz geç
        }
      }
    }

    setMusicMuted(muted, persist = true) {
      this.musicMuted = Boolean(muted);
      iconMusicOn.classList.toggle('hidden', this.musicMuted);
      iconMusicOff.classList.toggle('hidden', !this.musicMuted);
      if (persist) {
        try {
          localStorage.setItem(STORAGE_MUSIC_MUTE_KEY, this.musicMuted ? '1' : '0');
        } catch {
          // Depolama erişilemezse sessiz geç
        }
      }

      if (this.musicMuted) {
        this.stopMusic(true);
      } else if (this.ctx && !document.hidden) {
        this.ensureMusicGraph();
        this.startMusic(true);
      }
    }

    loadAudioPreferences() {
      try {
        const savedSfx = localStorage.getItem(STORAGE_MUTE_KEY);
        this.setMuted(savedSfx === '1' || savedSfx === 'true', false);
      } catch {
        this.setMuted(false, false);
      }
      try {
        const savedMusic = localStorage.getItem(STORAGE_MUSIC_MUTE_KEY);
        this.setMusicMuted(savedMusic === '1' || savedMusic === 'true', false);
      } catch {
        this.setMusicMuted(false, false);
      }
    }

    // --- Chill Lo-Fi Arka Plan Müziği (Web Audio API Prosedürel Sentez) ---
    ensureMusicGraph() {
      if (!this.ctx || this.musicBus) return;
      const ctx = this.ctx;

      // Sıcak lo-fi alçak geçiren ana filtre
      this.musicFilter = ctx.createBiquadFilter();
      this.musicFilter.type = 'lowpass';
      this.musicFilter.frequency.value = 1150;
      this.musicFilter.Q.value = 0.65;

      // Ana müzik ses seviyesi (yumuşak açılış/kapanış için)
      this.musicBus = ctx.createGain();
      this.musicBus.gain.setValueAtTime(0.0001, ctx.currentTime);

      // Yumuşak lo-fi yankı (delay)
      this.musicDelay = ctx.createDelay(1.0);
      this.musicDelay.delayTime.value = (60 / this.MUSIC_BPM) * 0.5;
      const delayFilter = ctx.createBiquadFilter();
      delayFilter.type = 'lowpass';
      delayFilter.frequency.value = 820;
      const delayFeedback = ctx.createGain();
      delayFeedback.gain.value = 0.22;

      this.musicDelay.connect(delayFilter);
      delayFilter.connect(delayFeedback);
      delayFeedback.connect(this.musicDelay);
      delayFilter.connect(this.musicFilter);

      this.musicFilter.connect(this.musicBus);
      this.musicBus.connect(ctx.destination);

      this.ensureNoiseBuffer();
    }

    getLoFiProgression() {
      // 8 ölçülük sakin, sıcak caz/lo-fi akor döngüsü (F Majör / D Minör 9)
      return [
        { bass: 41, chord: [53, 57, 60, 64], scale: [69, 72, 74, 76, 77] }, // 1: Fmaj7
        { bass: 45, chord: [55, 60, 64, 69], scale: [67, 69, 72, 74, 76] }, // 2: Am7
        { bass: 38, chord: [53, 57, 60, 64], scale: [69, 72, 74, 76, 81] }, // 3: Dm9
        { bass: 46, chord: [53, 57, 58, 62], scale: [69, 70, 74, 77, 79] }, // 4: Bbmaj7
        { bass: 43, chord: [53, 57, 58, 62], scale: [67, 70, 74, 77, 79] }, // 5: Gm9
        { bass: 48, chord: [52, 58, 62, 67], scale: [67, 69, 72, 74, 76] }, // 6: C9
        { bass: 45, chord: [55, 60, 64, 67], scale: [67, 69, 72, 74, 76] }, // 7: Am7
        { bass: 48, chord: [53, 55, 58, 62], scale: [67, 69, 72, 74, 77] }, // 8: C9sus4
      ];
    }

    pickBarMelody(barIdx, scale) {
      // Her ölçüde hafifçe değişen sade, nefes alan lo-fi melodi cümleleri
      const patterns = [
        [2, 6, 10],
        [0, 6, 12],
        [4, 8, 14],
        [2, 10],
        [0, 4, 10, 14],
      ];
      const pat = patterns[(barIdx + Math.floor(Math.random() * 2)) % patterns.length];
      const notes = new Map();
      let idx = this.lastMelodyIdx;

      for (let i = 0; i < pat.length; i++) {
        // Bazı notaları dinlenme bırak ki müzik nefes alsın ve tekrar etmesin
        if (Math.random() < 0.22) continue;
        const delta = Math.random() < 0.65 ? (Math.random() < 0.5 ? 1 : -1) : (Math.random() < 0.5 ? 0 : 2);
        idx = clamp(idx + delta, 0, scale.length - 1);
        notes.set(pat[i], scale[idx]);
      }
      this.lastMelodyIdx = idx;
      return notes;
    }

    schedulePadChord(time, midiNotes, dur) {
      const ctx = this.ctx;
      for (let i = 0; i < midiNotes.length; i++) {
        const freq = this.midiToFreq(midiNotes[i]);
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();

        osc.type = i % 2 === 0 ? 'triangle' : 'sine';
        osc.frequency.setValueAtTime(freq, time);

        const stagger = i * 0.018;
        const startT = time + stagger;
        const peak = 0.092 / midiNotes.length;

        gain.gain.setValueAtTime(0.0001, startT);
        gain.gain.linearRampToValueAtTime(peak, startT + 0.09);
        gain.gain.exponentialRampToValueAtTime(peak * 0.52, startT + dur * 0.6);
        gain.gain.exponentialRampToValueAtTime(0.0001, startT + dur);

        osc.connect(gain);
        gain.connect(this.musicFilter);

        osc.start(startT);
        osc.stop(startT + dur + 0.05);
      }
    }

    scheduleBassNote(time, midi, dur) {
      const ctx = this.ctx;
      const osc = ctx.createOscillator();
      const filt = ctx.createBiquadFilter();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(this.midiToFreq(midi), time);
      filt.type = 'lowpass';
      filt.frequency.value = 240;

      gain.gain.setValueAtTime(0.0001, time);
      gain.gain.linearRampToValueAtTime(0.16, time + 0.045);
      gain.gain.exponentialRampToValueAtTime(0.0001, time + dur);

      osc.connect(filt);
      filt.connect(gain);
      gain.connect(this.musicFilter);

      osc.start(time);
      osc.stop(time + dur + 0.04);
    }

    scheduleMelodyNote(time, midi) {
      const ctx = this.ctx;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const dur = 0.72;

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(this.midiToFreq(midi), time);

      gain.gain.setValueAtTime(0.0001, time);
      gain.gain.linearRampToValueAtTime(0.068, time + 0.025);
      gain.gain.exponentialRampToValueAtTime(0.0001, time + dur);

      osc.connect(gain);
      gain.connect(this.musicFilter);
      gain.connect(this.musicDelay);

      osc.start(time);
      osc.stop(time + dur + 0.04);
    }

    scheduleLoFiKick(time, vel = 1) {
      const ctx = this.ctx;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(102, time);
      osc.frequency.exponentialRampToValueAtTime(44, time + 0.11);

      gain.gain.setValueAtTime(0.0001, time);
      gain.gain.linearRampToValueAtTime(0.15 * vel, time + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.0001, time + 0.16);

      osc.connect(gain);
      gain.connect(this.musicFilter);
      osc.start(time);
      osc.stop(time + 0.18);
    }

    scheduleLoFiBrush(time, isSnare) {
      if (!this.noiseBuffer) return;
      const ctx = this.ctx;
      const src = ctx.createBufferSource();
      src.buffer = this.noiseBuffer;

      const filt = ctx.createBiquadFilter();
      filt.type = 'bandpass';
      filt.frequency.value = isSnare ? 1250 : 2800;
      filt.Q.value = isSnare ? 1.1 : 2.2;

      const gain = ctx.createGain();
      const peak = isSnare ? 0.048 : 0.022;
      const dur = isSnare ? 0.095 : 0.042;
      gain.gain.setValueAtTime(0.0001, time);
      gain.gain.linearRampToValueAtTime(peak, time + 0.004);
      gain.gain.exponentialRampToValueAtTime(0.0001, time + dur);

      src.connect(filt);
      filt.connect(gain);
      gain.connect(this.musicFilter);
      src.start(time);
      src.stop(time + dur + 0.02);
    }

    scheduleMusicStep(stepInBar, time) {
      const prog = this.getLoFiProgression();
      const barIdx = this.barCount % prog.length;
      const bar = prog[barIdx];
      const stepDur = 60 / this.MUSIC_BPM / 4;
      const barDur = stepDur * 16;

      // Hafif lo-fi swing kaydırması
      const swing = stepInBar % 2 === 1 ? stepDur * 0.14 : 0;
      const t = time + swing;

      if (stepInBar === 0) {
        this.currentPhrase = this.pickBarMelody(barIdx, bar.scale);
        this.schedulePadChord(t, bar.chord, barDur * 0.96);
        this.scheduleBassNote(t, bar.bass, stepDur * 8);
        this.scheduleLoFiKick(t, 1);
      } else if (stepInBar === 10) {
        // Sakin senkoplu bas & yumuşak kick dokunuşu
        if (barIdx % 2 === 0 || Math.random() < 0.65) {
          this.scheduleLoFiKick(t, 0.72);
        }
        if (barIdx % 2 === 1) {
          this.scheduleBassNote(t, bar.bass + 7, stepDur * 5);
        }
      }

      // 2. ve 4. vuruşlarda hafif fırça snare
      if (stepInBar === 4 || stepInBar === 12) {
        this.scheduleLoFiBrush(t, true);
      }
      // Hafif hi-hat nabzı
      if (stepInBar % 4 === 2) {
        this.scheduleLoFiBrush(t, false);
      }

      // Ölçüye özel yumuşak değişen melodi notası
      if (this.currentPhrase instanceof Map && this.currentPhrase.has(stepInBar)) {
        this.scheduleMelodyNote(t, this.currentPhrase.get(stepInBar));
      }
    }

    runMusicScheduler() {
      if (!this.ctx || !this.musicStarted || this.musicMuted || this.isBackgroundPaused) return;
      const stepDur = 60 / this.MUSIC_BPM / 4;
      const lookAhead = 0.22;

      while (this.nextStepTime < this.ctx.currentTime + lookAhead) {
        const stepInBar = this.stepIndex % 16;
        this.scheduleMusicStep(stepInBar, this.nextStepTime);
        this.nextStepTime += stepDur;
        this.stepIndex += 1;
        if (this.stepIndex % 16 === 0) {
          this.barCount += 1;
        }
      }
    }

    startMusic(fadeIn = true) {
      if (!this.ctx || this.musicMuted || document.hidden) return;
      this.ensureMusicGraph();

      const now = this.ctx.currentTime;
      this.isBackgroundPaused = false;
      this.musicStarted = true;
      this.nextStepTime = now + 0.08;

      this.musicBus.gain.cancelScheduledValues(now);
      if (fadeIn) {
        this.musicBus.gain.setValueAtTime(Math.max(0.0001, this.musicBus.gain.value), now);
        this.musicBus.gain.linearRampToValueAtTime(this.MUSIC_TARGET_GAIN, now + 1.8);
      } else {
        this.musicBus.gain.setValueAtTime(this.MUSIC_TARGET_GAIN, now);
      }

      if (!this.musicTimer) {
        this.musicTimer = setInterval(() => this.runMusicScheduler(), 80);
      }
      this.runMusicScheduler();
    }

    stopMusic(fadeOut = true) {
      if (this.musicTimer) {
        clearInterval(this.musicTimer);
        this.musicTimer = null;
      }
      this.musicStarted = false;
      if (this.ctx && this.musicBus) {
        const now = this.ctx.currentTime;
        this.musicBus.gain.cancelScheduledValues(now);
        this.musicBus.gain.setValueAtTime(Math.max(0.0001, this.musicBus.gain.value), now);
        if (fadeOut) {
          this.musicBus.gain.linearRampToValueAtTime(0.0001, now + 0.3);
        } else {
          this.musicBus.gain.setValueAtTime(0.0001, now);
        }
      }
    }

    handleVisibilityChange(hidden) {
      if (!this.ctx) return;
      if (hidden) {
        this.isBackgroundPaused = true;
        if (this.musicTimer) {
          clearInterval(this.musicTimer);
          this.musicTimer = null;
        }
        if (this.musicBus) {
          const now = this.ctx.currentTime;
          this.musicBus.gain.cancelScheduledValues(now);
          this.musicBus.gain.setValueAtTime(0.0001, now);
        }
        if (this.ctx.state === 'running') {
          this.ctx.suspend().catch(() => {});
        }
      } else {
        this.isBackgroundPaused = false;
        if (this.ctx.state === 'suspended') {
          this.ctx.resume().catch(() => {});
        }
        if (this.musicStarted && !this.musicMuted) {
          this.startMusic(true);
        }
      }
    }

    midiToFreq(midi) {
      return 440 * Math.pow(2, (midi - 69) / 12);
    }

    playLaunch(power) {
      if (this.muted || !this.ctx) return;
      const now = this.ctx.currentTime;
      const p = clamp(power, 0.15, 1);

      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(170 + p * 125, now);
      osc.frequency.exponentialRampToValueAtTime(64, now + 0.095);

      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.18 * (0.45 + p * 0.55), now + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.11);

      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.12);

      if (this.noiseBuffer) {
        const noise = this.ctx.createBufferSource();
        noise.buffer = this.noiseBuffer;

        const filter = this.ctx.createBiquadFilter();
        filter.type = 'bandpass';
        filter.frequency.setValueAtTime(650 + p * 1300, now);
        filter.Q.value = 1.6;

        const nGain = this.ctx.createGain();
        nGain.gain.setValueAtTime(0.075 * p, now);
        nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);

        noise.connect(filter);
        filter.connect(nGain);
        nGain.connect(this.ctx.destination);
        noise.start(now);
        noise.stop(now + 0.09);
      }
    }

    playBounce(impactSpeed) {
      if (this.muted || !this.ctx) return;
      const now = this.ctx.currentTime;
      if (now - this.lastBounceTime < 0.035) return;
      this.lastBounceTime = now;

      const intensity = clamp(impactSpeed / 920, 0.12, 1);

      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      const baseFreq = 270 + intensity * 270 + randRange(-14, 14);
      osc.frequency.setValueAtTime(baseFreq, now);
      osc.frequency.exponentialRampToValueAtTime(baseFreq * 0.6, now + 0.065);

      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.16 * intensity, now + 0.004);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.075);

      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.08);

      const clickOsc = this.ctx.createOscillator();
      const clickGain = this.ctx.createGain();
      clickOsc.type = 'triangle';
      clickOsc.frequency.setValueAtTime(baseFreq * 2.8, now);
      clickGain.gain.setValueAtTime(0.055 * intensity, now);
      clickGain.gain.exponentialRampToValueAtTime(0.001, now + 0.025);

      clickOsc.connect(clickGain);
      clickGain.connect(this.ctx.destination);
      clickOsc.start(now);
      clickOsc.stop(now + 0.03);
    }

    playSink(combo, isBankShot, isHoleInOne) {
      if (this.muted || !this.ctx) return;
      const now = this.ctx.currentTime;

      const pentatonicSteps = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21];
      const stepIdx = clamp(combo - 1, 0, pentatonicSteps.length - 1);
      const rootMidi = 64 + pentatonicSteps[stepIdx];

      const popOsc = this.ctx.createOscillator();
      const popGain = this.ctx.createGain();
      popOsc.type = 'sine';
      popOsc.frequency.setValueAtTime(200, now);
      popOsc.frequency.exponentialRampToValueAtTime(420, now + 0.065);
      popGain.gain.setValueAtTime(0.16, now);
      popGain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
      popOsc.connect(popGain);
      popGain.connect(this.ctx.destination);
      popOsc.start(now);
      popOsc.stop(now + 0.085);

      let intervals = [0, 4, 7];
      if (isHoleInOne && combo >= 4) {
        intervals = [0, 4, 7, 11, 12, 16];
      } else if (isHoleInOne && combo >= 3) {
        intervals = [0, 4, 7, 12, 16];
      } else if (isHoleInOne) {
        intervals = [0, 4, 7, 12];
      }
      if (isBankShot) {
        intervals.push(14);
      }

      intervals.forEach((semi, idx) => {
        const startAt = now + 0.032 + idx * 0.048;
        const isLast = idx === intervals.length - 1;
        const dur = isLast ? 0.52 : 0.25;
        const freq = this.midiToFreq(rootMidi + semi);

        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = isLast ? 'triangle' : 'sine';
        osc.frequency.setValueAtTime(freq, startAt);

        gain.gain.setValueAtTime(0.001, startAt);
        gain.gain.linearRampToValueAtTime(isLast ? 0.16 : 0.13, startAt + 0.01);
        gain.gain.exponentialRampToValueAtTime(0.001, startAt + dur);

        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(startAt);
        osc.stop(startAt + dur + 0.02);

        if (combo >= 2 && (isLast || idx === intervals.length - 2)) {
          const shim = this.ctx.createOscillator();
          const sGain = this.ctx.createGain();
          shim.type = 'sine';
          shim.frequency.setValueAtTime(freq * 2.003, startAt);
          sGain.gain.setValueAtTime(0.001, startAt);
          sGain.gain.linearRampToValueAtTime(0.055, startAt + 0.015);
          sGain.gain.exponentialRampToValueAtTime(0.001, startAt + dur * 0.85);
          shim.connect(sGain);
          sGain.connect(this.ctx.destination);
          shim.start(startAt);
          shim.stop(startAt + dur);
        }
      });
    }

    playFireworkPop(combo) {
      if (this.muted || !this.ctx) return;
      const now = this.ctx.currentTime;

      if (this.noiseBuffer) {
        const noise = this.ctx.createBufferSource();
        noise.buffer = this.noiseBuffer;

        const filter = this.ctx.createBiquadFilter();
        filter.type = 'highpass';
        filter.frequency.setValueAtTime(1600, now);

        const nGain = this.ctx.createGain();
        nGain.gain.setValueAtTime(0.08, now);
        nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);

        noise.connect(filter);
        filter.connect(nGain);
        nGain.connect(this.ctx.destination);
        noise.start(now);
        noise.stop(now + 0.1);
      }

      const sparkle = this.ctx.createOscillator();
      const spGain = this.ctx.createGain();
      sparkle.type = 'sine';
      const midi = 81 + clamp(combo * 2, 0, 14) + Math.floor(randRange(0, 5));
      sparkle.frequency.setValueAtTime(this.midiToFreq(midi), now);
      spGain.gain.setValueAtTime(0.065, now);
      spGain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
      sparkle.connect(spGain);
      spGain.connect(this.ctx.destination);
      sparkle.start(now);
      sparkle.stop(now + 0.2);
    }

    playBoing(impactSpeed) {
      if (this.muted || !this.ctx) return;
      const now = this.ctx.currentTime;
      const intensity = clamp(impactSpeed / 900, 0.35, 1);

      // Eğlenceli yaylı "boing" sesi (frekans kayması + hızlı titreşim LFO)
      const osc = this.ctx.createOscillator();
      const lfo = this.ctx.createOscillator();
      const lfoGain = this.ctx.createGain();
      const gain = this.ctx.createGain();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(175, now);
      osc.frequency.exponentialRampToValueAtTime(510, now + 0.085);
      osc.frequency.exponentialRampToValueAtTime(295, now + 0.25);

      lfo.type = 'sine';
      lfo.frequency.setValueAtTime(28, now);
      lfoGain.gain.setValueAtTime(52, now);
      lfoGain.gain.exponentialRampToValueAtTime(4, now + 0.24);

      lfo.connect(lfoGain);
      lfoGain.connect(osc.frequency);

      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.2 * intensity, now + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.27);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start(now);
      lfo.start(now);
      osc.stop(now + 0.28);
      lfo.stop(now + 0.28);
    }

    playGameOver() {
      if (this.muted || !this.ctx) return;
      const now = this.ctx.currentTime;
      const notes = [60, 56, 53];

      notes.forEach((midi, i) => {
        const t = now + i * 0.11;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(this.midiToFreq(midi), t);
        gain.gain.setValueAtTime(0.001, t);
        gain.gain.linearRampToValueAtTime(0.12, t + 0.015);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.26);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(t);
        osc.stop(t + 0.28);
      });
    }
  }

  const sound = new SoundEngine();

  // --------------------------------------------------------------------------
  // Geometri & Süpürülmüş Daire Işın İzleme (Dokunulmadı)
  // --------------------------------------------------------------------------
  function rayCircleIntersect(ox, oy, dx, dy, cx, cy, r) {
    const fx = ox - cx;
    const fy = oy - cy;
    const b = 2 * (fx * dx + fy * dy);
    const c = fx * fx + fy * fy - r * r;
    const disc = b * b - 4 * c;
    if (disc < 0) return null;
    const sqrtD = Math.sqrt(disc);
    const t1 = (-b - sqrtD) * 0.5;
    if (t1 >= 0.0001) return t1;
    return null;
  }

  function raySegmentIntersect(ox, oy, dx, dy, ax, ay, bx, by) {
    const sx = bx - ax;
    const sy = by - ay;
    const denom = dx * sy - dy * sx;
    if (Math.abs(denom) < 1e-8) return null;
    const rx = ax - ox;
    const ry = ay - oy;
    const t = (rx * sy - ry * sx) / denom;
    const u = (rx * dy - ry * dx) / denom;
    if (t >= 0.0001 && u >= -1e-6 && u <= 1 + 1e-6) return t;
    return null;
  }

  function closestPointOnSegment(px, py, ax, ay, bx, by) {
    const abx = bx - ax;
    const aby = by - ay;
    const lenSq = abx * abx + aby * aby;
    if (lenSq < 1e-8) {
      const dx = px - ax;
      const dy = py - ay;
      return { x: ax, y: ay, distSq: dx * dx + dy * dy };
    }
    const t = clamp(((px - ax) * abx + (py - ay) * aby) / lenSq, 0, 1);
    const cx = ax + abx * t;
    const cy = ay + aby * t;
    const dx = px - cx;
    const dy = py - cy;
    return { x: cx, y: cy, distSq: dx * dx + dy * dy };
  }

  function polyCentroid(pts) {
    let cx = 0;
    let cy = 0;
    for (let i = 0; i < pts.length; i++) {
      cx += pts[i].x;
      cy += pts[i].y;
    }
    return { x: cx / pts.length, y: cy / pts.length };
  }

  function getPolyEdgeOutwardNormal(pts, i, cx, cy) {
    const a = pts[i];
    const b = pts[(i + 1) % pts.length];
    const ex = b.x - a.x;
    const ey = b.y - a.y;
    const len = Math.hypot(ex, ey) || 1;
    let nx = ey / len;
    let ny = -ex / len;
    const mx = (a.x + b.x) * 0.5;
    const my = (a.y + b.y) * 0.5;
    if (nx * (mx - cx) + ny * (my - cy) < 0) {
      nx = -nx;
      ny = -ny;
    }
    return { nx, ny };
  }

  function pointInConvexPoly(px, py, pts) {
    let hasPos = false;
    let hasNeg = false;
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i];
      const b = pts[(i + 1) % pts.length];
      const cross = (b.x - a.x) * (py - a.y) - (b.y - a.y) * (px - a.x);
      if (cross > 1e-6) hasPos = true;
      else if (cross < -1e-6) hasNeg = true;
      if (hasPos && hasNeg) return false;
    }
    return true;
  }

  function obstacleBBox(ob) {
    const shape = ob.shape || 'rect';
    if (shape === 'circle') {
      return { x: ob.x - ob.r, y: ob.y - ob.r, w: ob.r * 2, h: ob.r * 2 };
    }
    if (shape === 'capsule') {
      const minX = Math.min(ob.x1, ob.x2) - ob.r;
      const maxX = Math.max(ob.x1, ob.x2) + ob.r;
      const minY = Math.min(ob.y1, ob.y2) - ob.r;
      const maxY = Math.max(ob.y1, ob.y2) + ob.r;
      return { x: minX, y: minY, w: maxX - minX, h: maxY - minY };
    }
    if (shape === 'poly') {
      let minX = Infinity;
      let maxX = -Infinity;
      let minY = Infinity;
      let maxY = -Infinity;
      for (let i = 0; i < ob.pts.length; i++) {
        const p = ob.pts[i];
        if (p.x < minX) minX = p.x;
        if (p.x > maxX) maxX = p.x;
        if (p.y < minY) minY = p.y;
        if (p.y > maxY) maxY = p.y;
      }
      return { x: minX, y: minY, w: maxX - minX, h: maxY - minY };
    }
    return ob;
  }

  function distPointToObstacle(px, py, ob) {
    const shape = ob.shape || 'rect';
    if (shape === 'circle') {
      return Math.max(0, Math.hypot(px - ob.x, py - ob.y) - ob.r);
    }
    if (shape === 'capsule') {
      return Math.max(0, distPointToSegment(px, py, ob.x1, ob.y1, ob.x2, ob.y2) - ob.r);
    }
    if (shape === 'poly') {
      if (pointInConvexPoly(px, py, ob.pts)) return 0;
      let best = Infinity;
      for (let i = 0; i < ob.pts.length; i++) {
        const a = ob.pts[i];
        const b = ob.pts[(i + 1) % ob.pts.length];
        const d = distPointToSegment(px, py, a.x, a.y, b.x, b.y);
        if (d < best) best = d;
      }
      return best;
    }
    return distPointToRect(px, py, ob);
  }

  function obstaclesTooClose(a, b, pad) {
    return rectsTooClose(obstacleBBox(a), obstacleBBox(b), pad);
  }

  function computeLaunchSpeed(power) {
    return lerp(190, MAX_LAUNCH_SPEED, Math.pow(power, 1.06));
  }

  /**
   * Aktif harita fiziğine göre (Buzda kaygan, Çölde kuru kum vb.)
   * topun fiziksel olarak duracağı gerçek toplam mesafeyi hesaplar.
   */
  function computeStoppingDistance(v0, stage = null) {
    if (v0 <= 0) return 0;
    const phys = getStagePhysics(stage);
    const k = DRAG_K * phys.dragMult;
    const a = ROLL_DECEL * phys.rollMult;
    return v0 / k - (a / (k * k)) * Math.log(1 + (k * v0) / a);
  }

  function pointInSandBunker(px, py, bunker) {
    const dx = (px - bunker.x) / bunker.rx;
    const dy = (py - bunker.y) / bunker.ry;
    return dx * dx + dy * dy <= 1;
  }

  function distPointToEllipseEdge(px, py, bunker) {
    // Muhafazakâr yaklaşım: ortalama/büyük yarıçap üzerinden güvenli mesafe
    const maxR = Math.max(bunker.rx, bunker.ry);
    return Math.hypot(px - bunker.x, py - bunker.y) - maxR;
  }

  function castCircleRay(ox, oy, dx, dy, maxDist, obstacles, bounds, radius, bumpers = []) {
    let bestT = maxDist;
    let hit = false;
    let nx = 0;
    let ny = 0;
    let hitType = null;

    const minX = PLAY_LEFT + radius;
    const maxX = PLAY_RIGHT - radius;
    const minY = bounds.top + radius;
    const maxY = bounds.bottom - radius;

    if (dx < -1e-6) {
      const t = (minX - ox) / dx;
      if (t >= 0.0001 && t < bestT) {
        bestT = t; nx = 1; ny = 0; hit = true; hitType = 'wall';
      }
    } else if (dx > 1e-6) {
      const t = (maxX - ox) / dx;
      if (t >= 0.0001 && t < bestT) {
        bestT = t; nx = -1; ny = 0; hit = true; hitType = 'wall';
      }
    }

    if (dy < -1e-6) {
      const t = (minY - oy) / dy;
      if (t >= 0.0001 && t < bestT) {
        bestT = t; nx = 0; ny = 1; hit = true; hitType = 'wall';
      }
    } else if (dy > 1e-6) {
      const t = (maxY - oy) / dy;
      if (t >= 0.0001 && t < bestT) {
        bestT = t; nx = 0; ny = -1; hit = true; hitType = 'wall';
      }
    }

    for (let i = 0; i < obstacles.length; i++) {
      const ob = obstacles[i];
      const shape = ob.shape || 'rect';

      if (shape === 'circle') {
        const t = rayCircleIntersect(ox, oy, dx, dy, ob.x, ob.y, ob.r + radius);
        if (t !== null && t < bestT) {
          bestT = t;
          const hx = ox + dx * t;
          const hy = oy + dy * t;
          const vx = hx - ob.x;
          const vy = hy - ob.y;
          const len = Math.hypot(vx, vy) || 1;
          nx = vx / len;
          ny = vy / len;
          hit = true;
          hitType = 'obstacle';
        }
        continue;
      }

      if (shape === 'capsule') {
        const effR = ob.r + radius;
        const sx = ob.x2 - ob.x1;
        const sy = ob.y2 - ob.y1;
        const sLen = Math.hypot(sx, sy);
        if (sLen > 1e-6) {
          const px = -sy / sLen;
          const py = sx / sLen;
          for (let side = -1; side <= 1; side += 2) {
            const enx = px * side;
            const eny = py * side;
            if (dx * enx + dy * eny >= -1e-6) continue;
            const t = raySegmentIntersect(
              ox,
              oy,
              dx,
              dy,
              ob.x1 + enx * effR,
              ob.y1 + eny * effR,
              ob.x2 + enx * effR,
              ob.y2 + eny * effR
            );
            if (t !== null && t < bestT) {
              bestT = t;
              nx = enx;
              ny = eny;
              hit = true;
              hitType = 'obstacle';
            }
          }
        }
        const caps = [
          [ob.x1, ob.y1],
          [ob.x2, ob.y2],
        ];
        for (let c = 0; c < 2; c++) {
          const cx = caps[c][0];
          const cy = caps[c][1];
          const t = rayCircleIntersect(ox, oy, dx, dy, cx, cy, effR);
          if (t !== null && t < bestT) {
            bestT = t;
            const hx = ox + dx * t;
            const hy = oy + dy * t;
            const vx = hx - cx;
            const vy = hy - cy;
            const len = Math.hypot(vx, vy) || 1;
            nx = vx / len;
            ny = vy / len;
            hit = true;
            hitType = 'obstacle';
          }
        }
        continue;
      }

      if (shape === 'poly') {
        const pts = ob.pts;
        const cen = polyCentroid(pts);
        for (let e = 0; e < pts.length; e++) {
          const a = pts[e];
          const b = pts[(e + 1) % pts.length];
          const { nx: enx, ny: eny } = getPolyEdgeOutwardNormal(pts, e, cen.x, cen.y);
          if (dx * enx + dy * eny < -1e-6) {
            const t = raySegmentIntersect(
              ox,
              oy,
              dx,
              dy,
              a.x + enx * radius,
              a.y + eny * radius,
              b.x + enx * radius,
              b.y + eny * radius
            );
            if (t !== null && t < bestT) {
              bestT = t;
              nx = enx;
              ny = eny;
              hit = true;
              hitType = 'obstacle';
            }
          }
          const tv = rayCircleIntersect(ox, oy, dx, dy, a.x, a.y, radius);
          if (tv !== null && tv < bestT) {
            bestT = tv;
            const hx = ox + dx * tv;
            const hy = oy + dy * tv;
            const vx = hx - a.x;
            const vy = hy - a.y;
            const len = Math.hypot(vx, vy) || 1;
            nx = vx / len;
            ny = vy / len;
            hit = true;
            hitType = 'obstacle';
          }
        }
        continue;
      }

      const left = ob.x;
      const right = ob.x + ob.w;
      const top = ob.y;
      const bottom = ob.y + ob.h;

      if (dx > 1e-6) {
        const t = (left - radius - ox) / dx;
        if (t >= 0.0001 && t < bestT) {
          const py = oy + dy * t;
          if (py >= top && py <= bottom) {
            bestT = t; nx = -1; ny = 0; hit = true; hitType = 'obstacle';
          }
        }
      }
      if (dx < -1e-6) {
        const t = (right + radius - ox) / dx;
        if (t >= 0.0001 && t < bestT) {
          const py = oy + dy * t;
          if (py >= top && py <= bottom) {
            bestT = t; nx = 1; ny = 0; hit = true; hitType = 'obstacle';
          }
        }
      }
      if (dy > 1e-6) {
        const t = (top - radius - oy) / dy;
        if (t >= 0.0001 && t < bestT) {
          const px = ox + dx * t;
          if (px >= left && px <= right) {
            bestT = t; nx = 0; ny = -1; hit = true; hitType = 'obstacle';
          }
        }
      }
      if (dy < -1e-6) {
        const t = (bottom + radius - oy) / dy;
        if (t >= 0.0001 && t < bestT) {
          const px = ox + dx * t;
          if (px >= left && px <= right) {
            bestT = t; nx = 0; ny = 1; hit = true; hitType = 'obstacle';
          }
        }
      }

      const corners = [
        [left, top],
        [right, top],
        [left, bottom],
        [right, bottom],
      ];
      for (let c = 0; c < 4; c++) {
        const cx = corners[c][0];
        const cy = corners[c][1];
        const t = rayCircleIntersect(ox, oy, dx, dy, cx, cy, radius);
        if (t !== null && t < bestT) {
          bestT = t;
          const hx = ox + dx * t;
          const hy = oy + dy * t;
          const vx = hx - cx;
          const vy = hy - cy;
          const len = Math.hypot(vx, vy) || 1;
          nx = vx / len;
          ny = vy / len;
          hit = true;
          hitType = 'obstacle';
        }
      }
    }

    // Dairesel zıplatıcı tamponlar (bumpers)
    for (let i = 0; i < bumpers.length; i++) {
      const b = bumpers[i];
      const t = rayCircleIntersect(ox, oy, dx, dy, b.x, b.y, b.r + radius);
      if (t !== null && t < bestT) {
        bestT = t;
        const hx = ox + dx * t;
        const hy = oy + dy * t;
        const vx = hx - b.x;
        const vy = hy - b.y;
        const len = Math.hypot(vx, vy) || 1;
        nx = vx / len;
        ny = vy / len;
        hit = true;
        hitType = 'bumper';
      }
    }

    return {
      hit,
      dist: bestT,
      x: ox + dx * bestT,
      y: oy + dy * bestT,
      nx,
      ny,
      hitType,
    };
  }

  function distPointToSegment(px, py, ax, ay, bx, by) {
    const abx = bx - ax;
    const aby = by - ay;
    const lenSq = abx * abx + aby * aby;
    if (lenSq < 1e-6) return Math.hypot(px - ax, py - ay);
    const t = clamp(((px - ax) * abx + (py - ay) * aby) / lenSq, 0, 1);
    return Math.hypot(px - (ax + abx * t), py - (ay + aby * t));
  }

  function distPointToRect(px, py, rect) {
    const cx = clamp(px, rect.x, rect.x + rect.w);
    const cy = clamp(py, rect.y, rect.y + rect.h);
    return Math.hypot(px - cx, py - cy);
  }

  function rectsTooClose(a, b, pad) {
    return !(
      a.x + a.w + pad <= b.x ||
      b.x + b.w + pad <= a.x ||
      a.y + a.h + pad <= b.y ||
      b.y + b.h + pad <= a.y
    );
  }

  // --------------------------------------------------------------------------
  // Fizik Tabanlı Tek Vuruşta Ulaşılabilirlik Doğrulayıcısı
  // (Duvarlar, Zıplatıcı Tamponlar ve Hareketli Delik Güzergâhı Dahil)
  // --------------------------------------------------------------------------
  function verifySinglePointReachable(start, targetPos, obstacles, bounds, bumpers = []) {
    const checkRadius = BALL_RADIUS + 2.5;
    const holeCaptureTolerance = HOLE_RADIUS * 0.72;
    const maxEffectiveDistance = 670;

    let validDirections = 0;

    const angles = [];
    for (let deg = -168; deg <= -12; deg += 2) {
      angles.push((deg * Math.PI) / 180);
    }
    angles.push(Math.atan2(targetPos.y - start.y, targetPos.x - start.x));
    const leftMirrorX = 2 * (PLAY_LEFT + BALL_RADIUS) - targetPos.x;
    const rightMirrorX = 2 * (PLAY_RIGHT - BALL_RADIUS) - targetPos.x;
    angles.push(Math.atan2(targetPos.y - start.y, leftMirrorX - start.x));
    angles.push(Math.atan2(targetPos.y - start.y, rightMirrorX - start.x));

    for (let i = 0; i < angles.length; i++) {
      const ang = angles[i];
      const dx = Math.cos(ang);
      const dy = Math.sin(ang);

      const hit1 = castCircleRay(
        start.x,
        start.y,
        dx,
        dy,
        maxEffectiveDistance,
        obstacles,
        bounds,
        checkRadius,
        bumpers
      );

      const d0 = distPointToSegment(targetPos.x, targetPos.y, start.x, start.y, hit1.x, hit1.y);
      if (d0 <= holeCaptureTolerance) {
        const distToHole = Math.hypot(targetPos.x - start.x, targetPos.y - start.y);
        if (distToHole <= maxEffectiveDistance) {
          validDirections++;
          if (validDirections >= 3) return true;
          continue;
        }
      }

      if (hit1.hit && hit1.dist < maxEffectiveDistance - 60) {
        const dot = dx * hit1.nx + dy * hit1.ny;
        const rdx = dx - 2 * dot * hit1.nx;
        const rdy = dy - 2 * dot * hit1.ny;
        const bounceMult = hit1.hitType === 'bumper' ? BUMPER_SPEED_MULT : WALL_RESTITUTION;
        const remaining = Math.min(
          maxEffectiveDistance,
          (maxEffectiveDistance - hit1.dist) * bounceMult
        );

        const ox2 = hit1.x + hit1.nx * 0.5;
        const oy2 = hit1.y + hit1.ny * 0.5;

        const hit2 = castCircleRay(
          ox2,
          oy2,
          rdx,
          rdy,
          remaining,
          obstacles,
          bounds,
          checkRadius,
          bumpers
        );

        const d1 = distPointToSegment(targetPos.x, targetPos.y, ox2, oy2, hit2.x, hit2.y);
        if (d1 <= holeCaptureTolerance) {
          validDirections++;
          if (validDirections >= 3) return true;
        }
      }
    }

    return validDirections >= 2;
  }

  function verifyOneShotReachable(start, hole, obstacles, bounds, bumpers = []) {
    if (!hole.moving) {
      return verifySinglePointReachable(start, hole, obstacles, bounds, bumpers);
    }

    // Hareketli delik güzergâhının hiçbir engele/tampona çarpmadığından emin ol
    const sweepRect = {
      x: hole.baseX - hole.moveAmp - HOLE_RADIUS - 16,
      y: hole.y - HOLE_RADIUS - 16,
      w: (hole.moveAmp + HOLE_RADIUS + 16) * 2,
      h: (HOLE_RADIUS + 16) * 2,
    };

    if (sweepRect.x < PLAY_LEFT + 6 || sweepRect.x + sweepRect.w > PLAY_RIGHT - 6) {
      return false;
    }

    for (let i = 0; i < obstacles.length; i++) {
      if (rectsTooClose(sweepRect, obstacleBBox(obstacles[i]), 8)) return false;
    }
    for (let i = 0; i < bumpers.length; i++) {
      const b = bumpers[i];
      if (distPointToRect(b.x, b.y, sweepRect) < b.r + 12) return false;
    }

    // Merkez nokta + hareketli hattın en az bir kanadı tek vuruşta ulaşılabilir olmalı
    const centerOk = verifySinglePointReachable(
      start,
      { x: hole.baseX, y: hole.y },
      obstacles,
      bounds,
      bumpers
    );
    if (!centerOk) return false;

    const leftOk = verifySinglePointReachable(
      start,
      { x: hole.baseX - hole.moveAmp * 0.7, y: hole.y },
      obstacles,
      bounds,
      bumpers
    );
    const rightOk = verifySinglePointReachable(
      start,
      { x: hole.baseX + hole.moveAmp * 0.7, y: hole.y },
      obstacles,
      bounds,
      bumpers
    );
    return leftOk || rightOk;
  }

  // --------------------------------------------------------------------------
  // Bölüm İçi Süsleme Üretici (Engel, Tampon, Kum Havuzu ve Delikle Çakışmaz)
  // --------------------------------------------------------------------------
  function generateStageDecor(
    start,
    hole,
    obstacles,
    bounds,
    decorStyle,
    sandBunkers = [],
    bumpers = []
  ) {
    const items = [];
    const holeMinX = hole.moving ? hole.baseX - hole.moveAmp : hole.x;
    const holeMaxX = hole.moving ? hole.baseX + hole.moveAmp : hole.x;

    const isClear = (x, y, padObs, padSelf = 36) => {
      if (Math.hypot(x - start.x, y - start.y) < 50) return false;
      const hx = clamp(x, holeMinX, holeMaxX);
      if (Math.hypot(x - hx, y - hole.y) < 56) return false;
      for (let i = 0; i < obstacles.length; i++) {
        if (distPointToObstacle(x, y, obstacles[i]) < padObs) return false;
      }
      for (let i = 0; i < bumpers.length; i++) {
        if (Math.hypot(x - bumpers[i].x, y - bumpers[i].y) < bumpers[i].r + 24) return false;
      }
      for (let i = 0; i < sandBunkers.length; i++) {
        if (distPointToEllipseEdge(x, y, sandBunkers[i]) < 16) return false;
      }
      for (let i = 0; i < items.length; i++) {
        if (Math.hypot(x - items[i].x, y - items[i].y) < padSelf) return false;
      }
      return true;
    };

    if (decorStyle === 'meadow') {
      const flowerColors = ['#ffd83b', '#ff70a6', '#ffffff', '#64d2ff'];
      for (let i = 0; i < 36 && items.length < 7; i++) {
        const nearSide = Math.random() < 0.7;
        const x = nearSide
          ? (Math.random() < 0.5
              ? randRange(PLAY_LEFT + 14, PLAY_LEFT + 54)
              : randRange(PLAY_RIGHT - 54, PLAY_RIGHT - 14))
          : randRange(PLAY_LEFT + 44, PLAY_RIGHT - 44);
        const y = randRange(bounds.top + 22, bounds.bottom - 22);
        if (!isClear(x, y, 28)) continue;

        items.push({
          kind: 'flower',
          x,
          y,
          r: randRange(4.8, 6.6),
          petalColor: flowerColors[items.length % flowerColors.length],
          centerColor: '#ff9f1c',
          rot: randRange(0, Math.PI * 2),
        });
      }

      let tuftCount = 0;
      for (let i = 0; i < 40 && tuftCount < 10; i++) {
        const x = randRange(PLAY_LEFT + 16, PLAY_RIGHT - 16);
        const y = randRange(bounds.top + 18, bounds.bottom - 18);
        if (!isClear(x, y, 22, 26)) continue;
        tuftCount++;
        items.push({ kind: 'tuft', x, y, scale: randRange(0.8, 1.15) });
      }
    } else if (decorStyle === 'desert') {
      // Kaktüsler (kenarlara yakın güvenli alanlarda)
      for (let i = 0; i < 40 && items.length < 5; i++) {
        const nearSide = Math.random() < 0.78;
        const x = nearSide
          ? (Math.random() < 0.5
              ? randRange(PLAY_LEFT + 18, PLAY_LEFT + 56)
              : randRange(PLAY_RIGHT - 56, PLAY_RIGHT - 18))
          : randRange(PLAY_LEFT + 48, PLAY_RIGHT - 48);
        const y = randRange(bounds.top + 30, bounds.bottom - 24);
        if (!isClear(x, y, 32, 46)) continue;

        items.push({
          kind: 'cactus',
          x,
          y,
          scale: randRange(0.82, 1.08),
          armDir: Math.random() < 0.5 ? -1 : 1,
          bothArms: Math.random() < 0.45,
          hasFlower: Math.random() < 0.7,
        });
      }

      // Minik kum çakılları ve kum dalgaları
      let pebbleCount = 0;
      for (let i = 0; i < 40 && pebbleCount < 9; i++) {
        const x = randRange(PLAY_LEFT + 18, PLAY_RIGHT - 18);
        const y = randRange(bounds.top + 18, bounds.bottom - 18);
        if (!isClear(x, y, 22, 28)) continue;
        pebbleCount++;
        items.push({
          kind: 'sandPebble',
          x,
          y,
          w: randRange(6, 12),
          hasDot: Math.random() < 0.55,
        });
      }
    } else if (decorStyle === 'ice') {
      // Buz kristalleri ve kar izleri
      for (let i = 0; i < 36 && items.length < 7; i++) {
        const x = randRange(PLAY_LEFT + 20, PLAY_RIGHT - 20);
        const y = randRange(bounds.top + 22, bounds.bottom - 22);
        if (!isClear(x, y, 26, 40)) continue;
        items.push({
          kind: 'iceCrystal',
          x,
          y,
          r: randRange(6, 9.5),
          rot: randRange(0, Math.PI / 3),
        });
      }

      let sheenCount = 0;
      for (let i = 0; i < 36 && sheenCount < 7; i++) {
        const x = randRange(PLAY_LEFT + 22, PLAY_RIGHT - 22);
        const y = randRange(bounds.top + 20, bounds.bottom - 20);
        if (!isClear(x, y, 22, 30)) continue;
        sheenCount++;
        items.push({
          kind: 'iceSheen',
          x,
          y,
          len: randRange(12, 22),
        });
      }
    } else if (decorStyle === 'candy') {
      // Küçük şekerlemeler (nane şekeri + renkli pasta süsleri)
      const candyPalette = ['#ffd83b', '#48e0c6', '#64d2ff', '#ffffff', '#ff4c7c'];
      for (let i = 0; i < 34 && items.length < 5; i++) {
        const nearSide = Math.random() < 0.72;
        const x = nearSide
          ? (Math.random() < 0.5
              ? randRange(PLAY_LEFT + 16, PLAY_LEFT + 54)
              : randRange(PLAY_RIGHT - 54, PLAY_RIGHT - 16))
          : randRange(PLAY_LEFT + 44, PLAY_RIGHT - 44);
        const y = randRange(bounds.top + 22, bounds.bottom - 22);
        if (!isClear(x, y, 28, 42)) continue;
        items.push({
          kind: 'peppermint',
          x,
          y,
          r: randRange(5.5, 7.5),
          stripeColor: items.length % 2 === 0 ? '#ff4c7c' : '#48e0c6',
          rot: randRange(0, Math.PI * 2),
        });
      }

      let sprinkleCount = 0;
      for (let i = 0; i < 45 && sprinkleCount < 11; i++) {
        const x = randRange(PLAY_LEFT + 16, PLAY_RIGHT - 16);
        const y = randRange(bounds.top + 18, bounds.bottom - 18);
        if (!isClear(x, y, 22, 24)) continue;
        sprinkleCount++;
        items.push({
          kind: 'sprinkle',
          x,
          y,
          rot: randRange(0, Math.PI),
          color: candyPalette[sprinkleCount % candyPalette.length],
        });
      }
    } else if (decorStyle === 'space') {
      // Parlak düz yıldızlar ve kenarda minik halkalı gezegen
      const starColors = ['#ffd83b', '#ffffff', '#7ae4ff', '#ff9ecd'];
      for (let i = 0; i < 48 && items.length < 13; i++) {
        const x = randRange(PLAY_LEFT + 16, PLAY_RIGHT - 16);
        const y = randRange(bounds.top + 18, bounds.bottom - 18);
        if (!isClear(x, y, 22, 28)) continue;
        items.push({
          kind: items.length % 3 === 0 ? 'spaceStar4' : 'spaceDot',
          x,
          y,
          r: items.length % 3 === 0 ? randRange(5, 7.2) : randRange(2.2, 3.6),
          color: starColors[items.length % starColors.length],
          phase: randRange(0, Math.PI * 2),
        });
      }

      // Kenara yakın 1 adet sevimli küçük halkalı gezegen
      for (let i = 0; i < 20; i++) {
        const x = Math.random() < 0.5
          ? randRange(PLAY_LEFT + 22, PLAY_LEFT + 54)
          : randRange(PLAY_RIGHT - 54, PLAY_RIGHT - 22);
        const y = randRange(bounds.top + 30, bounds.bottom - 30);
        if (!isClear(x, y, 34, 42)) continue;
        items.push({
          kind: 'miniPlanet',
          x,
          y,
          r: randRange(7.5, 9.5),
          bodyColor: Math.random() < 0.5 ? '#ff70a6' : '#4dc9ff',
          ringColor: '#ffd83b',
          tilt: randRange(-0.45, 0.45),
        });
        break;
      }
    }

    return items;
  }

  // Buz teması için hafif kar taneleri (ekran uzayında)
  const snowFlakes = Array.from({ length: 24 }, () => ({
    x: randRange(PLAY_LEFT + 6, PLAY_RIGHT - 6),
    y: randRange(0, 720),
    r: randRange(2.4, 4.6),
    vy: randRange(28, 56),
    swayAmp: randRange(10, 24),
    swaySpd: randRange(1.2, 2.4),
    phase: randRange(0, Math.PI * 2),
  }));

  // --------------------------------------------------------------------------
  // Yardımcı Üreticiler: Kum Havuzları (6+) & Zıplatıcı Tamponlar (9+)
  // --------------------------------------------------------------------------
  let lastMapPattern = '';

  function generateBumpers(
    holeNumber,
    start,
    hole,
    obstacles,
    bounds,
    zoneTop,
    zoneBottom,
    minDesired = 0
  ) {
    const bumpers = [];
    if (holeNumber < 9 && minDesired === 0) return bumpers;

    // 9. delikte ve pinball arenalarında garanti; sonrasında kademeli sıklıkla 1-3 tampon
    const shouldSpawn =
      minDesired > 0 ||
      holeNumber === 9 ||
      Math.random() < clamp(0.58 + (holeNumber - 9) * 0.03, 0.58, 0.84);
    if (!shouldSpawn) return bumpers;

    const desiredCount = Math.max(
      minDesired,
      holeNumber >= 14 && Math.random() < 0.5 ? 2 : 1
    );
    const holeMinX = hole.moving ? hole.baseX - hole.moveAmp : hole.x;
    const holeMaxX = hole.moving ? hole.baseX + hole.moveAmp : hole.x;

    for (let attempt = 0; attempt < 55 && bumpers.length < desiredCount; attempt++) {
      const r = randRange(16, 19.5);
      const x = randRange(PLAY_LEFT + r + 30, PLAY_RIGHT - r - 30);
      const y = randRange(zoneTop + r + 12, zoneBottom - r - 12);

      if (Math.hypot(x - start.x, y - start.y) < r + 58) continue;
      const hx = clamp(x, holeMinX, holeMaxX);
      if (Math.hypot(x - hx, y - hole.y) < r + 58) continue;

      let blocked = false;
      for (let i = 0; i < obstacles.length; i++) {
        if (distPointToObstacle(x, y, obstacles[i]) < r + BALL_RADIUS * 2 + 24) {
          blocked = true;
          break;
        }
      }
      if (blocked) continue;

      for (let i = 0; i < bumpers.length; i++) {
        if (Math.hypot(x - bumpers[i].x, y - bumpers[i].y) < r + bumpers[i].r + BALL_RADIUS * 2 + 28) {
          blocked = true;
          break;
        }
      }
      if (blocked) continue;

      const candidate = { x: Math.round(x), y: Math.round(y), r: Math.round(r), anim: 0, flash: 0 };
      const testList = bumpers.concat(candidate);
      if (verifyOneShotReachable(start, hole, obstacles, bounds, testList)) {
        bumpers.push(candidate);
      }
    }

    return bumpers;
  }

  function generateSandBunkers(
    holeNumber,
    start,
    hole,
    obstacles,
    bumpers,
    zoneTop,
    zoneBottom,
    minDesired = 0
  ) {
    const bunkers = [];
    if (holeNumber < 6 && minDesired === 0) return bunkers;

    // 6. delikte garanti; sonrasında kademeli sıklıkla 1-2 kum/kar/karamel/krater alanı
    const shouldSpawn =
      minDesired > 0 ||
      holeNumber === 6 ||
      Math.random() < clamp(0.58 + (holeNumber - 6) * 0.025, 0.58, 0.82);
    if (!shouldSpawn) return bunkers;

    const desiredCount = Math.max(
      minDesired,
      holeNumber >= 11 && Math.random() < 0.48 ? 2 : 1
    );
    const holeMinX = hole.moving ? hole.baseX - hole.moveAmp : hole.x;
    const holeMaxX = hole.moving ? hole.baseX + hole.moveAmp : hole.x;

    for (let attempt = 0; attempt < 45 && bunkers.length < desiredCount; attempt++) {
      const rx = randRange(28, 44);
      const ry = randRange(18, 28);
      const x = randRange(PLAY_LEFT + rx + 12, PLAY_RIGHT - rx - 12);
      const y = randRange(zoneTop + ry + 6, zoneBottom - ry - 6);

      const candidate = { x: Math.round(x), y: Math.round(y), rx: Math.round(rx), ry: Math.round(ry), dots: [] };

      // Top başlangıcı ve deliğin (hareketli delik hattı dahil) üstüne kesinlikle binmez
      if (distPointToEllipseEdge(start.x, start.y, candidate) < 42) continue;
      const hx = clamp(candidate.x, holeMinX, holeMaxX);
      if (distPointToEllipseEdge(hx, hole.y, candidate) < 44) continue;

      let overlaps = false;
      for (let i = 0; i < obstacles.length; i++) {
        const ob = obstacles[i];
        const bRect = {
          x: candidate.x - candidate.rx,
          y: candidate.y - candidate.ry,
          w: candidate.rx * 2,
          h: candidate.ry * 2,
        };
        if (rectsTooClose(bRect, obstacleBBox(ob), 12)) {
          overlaps = true;
          break;
        }
      }
      if (overlaps) continue;

      for (let i = 0; i < bumpers.length; i++) {
        if (distPointToEllipseEdge(bumpers[i].x, bumpers[i].y, candidate) < bumpers[i].r + 16) {
          overlaps = true;
          break;
        }
      }
      if (overlaps) continue;

      for (let i = 0; i < bunkers.length; i++) {
        const other = bunkers[i];
        const minSep = Math.max(candidate.rx, candidate.ry) + Math.max(other.rx, other.ry) + 22;
        if (Math.hypot(candidate.x - other.x, candidate.y - other.y) < minSep) {
          overlaps = true;
          break;
        }
      }
      if (overlaps) continue;

      // Sabit pürüzlü kum noktaları üret
      for (let d = 0; d < 12; d++) {
        const ang = randRange(0, Math.PI * 2);
        const rad = Math.sqrt(Math.random()) * 0.78;
        candidate.dots.push({
          ox: Math.cos(ang) * candidate.rx * rad,
          oy: Math.sin(ang) * candidate.ry * rad,
          r: randRange(1.3, 2.3),
        });
      }

      bunkers.push(candidate);
    }

    return bunkers;
  }

  function makeHoleConfig(holeNumber, holeX, holeY) {
    const base = {
      x: holeX,
      y: holeY,
      baseX: holeX,
      vx: 0,
      moving: false,
      moveAmp: 0,
      moveSpeed: 0,
      movePhase: 0,
    };

    if (holeNumber < 12) return base;

    // 12. delikte garanti, sonrasında ~%55 ihtimalle yatay hareketli delik
    const shouldMove = holeNumber === 12 || Math.random() < 0.55;
    if (!shouldMove) return base;

    const amp = randRange(44, 72);
    const safeMinCenter = PLAY_LEFT + amp + HOLE_RADIUS + 26;
    const safeMaxCenter = PLAY_RIGHT - amp - HOLE_RADIUS - 26;
    if (safeMaxCenter <= safeMinCenter) return base;

    const centerX = clamp(holeX, safeMinCenter, safeMaxCenter);
    const speed = randRange(1.25, 1.85 + clamp((holeNumber - 12) * 0.025, 0, 0.45));

    return {
      x: centerX,
      y: holeY,
      baseX: centerX,
      vx: 0,
      moving: true,
      moveAmp: Math.round(amp),
      moveSpeed: speed,
      movePhase: randRange(0, Math.PI * 2),
    };
  }

  // --------------------------------------------------------------------------
  // Prosedürel Bölüm Üreticisi (Engeller + Kum + Tamponlar + Hareketli Delik)
  // --------------------------------------------------------------------------
  function generateStage(holeNumber, startX, startY) {
    const span = holeNumber === 1 ? 365 : randRange(HOLE_SPAN_MIN, HOLE_SPAN_MAX);
    const holeY = startY - span;

    const bounds = {
      top: holeY - STAGE_TOP_PAD,
      bottom: startY + STAGE_BOTTOM_PAD,
    };

    const marginX = PLAY_LEFT + 44;
    const maxHoleX = PLAY_RIGHT - 44;
    const themeIdx = getThemeIndexForHole(holeNumber);
    const decorStyle = THEMES[themeIdx].decorStyle;

    // İlk 3 delik: Engelsiz ve alışma amaçlı
    if (holeNumber <= 3) {
      let holeX;
      if (holeNumber === 1) {
        holeX = clamp(startX + randRange(-24, 24), marginX + 40, maxHoleX - 40);
      } else if (holeNumber === 2) {
        const dir = startX < WORLD_W * 0.5 ? 1 : -1;
        holeX = clamp(startX + dir * randRange(75, 115), marginX, maxHoleX);
      } else {
        const dir = startX < WORLD_W * 0.5 ? 1 : -1;
        holeX = clamp(startX + dir * randRange(130, 185), marginX, maxHoleX);
      }

      const start = { x: startX, y: startY };
      const hole = makeHoleConfig(holeNumber, holeX, holeY);
      return {
        number: holeNumber,
        themeIdx,
        fadeAlpha: 1,
        start,
        hole,
        obstacles: [],
        sandBunkers: [],
        bumpers: [],
        decor: generateStageDecor(start, hole, [], bounds, decorStyle, [], []),
        bounds,
        completed: false,
      };
    }

    // Delik 4 ve sonrası
    const minObsGap = BALL_RADIUS * 2 + 28;
    const startClearance = 60;
    const holeClearance = 56;
    const zoneTop = holeY + 62;
    const zoneBottom = startY - 62;
    const zoneH = zoneBottom - zoneTop;

    const makeObstacle = (x, y, w, h) => ({
      shape: 'rect',
      x: Math.round(x),
      y: Math.round(y),
      w: Math.round(w),
      h: Math.round(h),
      flash: 0,
    });

    const makeCircleObstacle = (x, y, r) => ({
      shape: 'circle',
      x: Math.round(x),
      y: Math.round(y),
      r: Math.round(r),
      flash: 0,
    });

    const makeCapsuleObstacle = (x1, y1, x2, y2, r) => ({
      shape: 'capsule',
      x1: Math.round(x1),
      y1: Math.round(y1),
      x2: Math.round(x2),
      y2: Math.round(y2),
      r: Math.round(r),
      flash: 0,
    });

    const makePolyObstacle = (pts) => ({
      shape: 'poly',
      pts: pts.map((p) => ({ x: Math.round(p.x), y: Math.round(p.y) })),
      flash: 0,
    });

    const isValidObstacleSet = (obsList, holePos) => {
      const hMinX = holePos.moving ? holePos.baseX - holePos.moveAmp : holePos.x;
      const hMaxX = holePos.moving ? holePos.baseX + holePos.moveAmp : holePos.x;
      for (let i = 0; i < obsList.length; i++) {
        const ob = obsList[i];
        const bb = obstacleBBox(ob);
        if (bb.x < PLAY_LEFT - 1 || bb.x + bb.w > PLAY_RIGHT + 1) return false;
        if (bb.y < zoneTop || bb.y + bb.h > zoneBottom) return false;
        if (distPointToObstacle(startX, startY, ob) < startClearance) return false;
        // Hareketli delik güzergâhı boyunca engel kontrolü
        const nearX = clamp(bb.x + bb.w * 0.5, hMinX, hMaxX);
        if (distPointToObstacle(nearX, holePos.y, ob) < holeClearance) return false;
        if (holePos.moving) {
          if (distPointToObstacle(hMinX, holePos.y, ob) < holeClearance) return false;
          if (distPointToObstacle(hMaxX, holePos.y, ob) < holeClearance) return false;
        }
        for (let j = i + 1; j < obsList.length; j++) {
          if (obstaclesTooClose(ob, obsList[j], minObsGap)) return false;
        }
      }
      return true;
    };

    for (let attempt = 0; attempt < 65; attempt++) {
      let holeX = randRange(marginX, maxHoleX);
      if (attempt < 40 && Math.abs(holeX - startX) < 35 && Math.random() < 0.6) {
        holeX = clamp(holeX + (holeX < WORLD_W / 2 ? 90 : -90), marginX, maxHoleX);
      }
      const holePos = makeHoleConfig(holeNumber, holeX, holeY);
      const obstacles = [];

      // Zorluğa göre zenginleştirilmiş çok şekilli harita havuzu (üst üste aynı harita gelmez)
      let pool;
      if (holeNumber <= 5) {
        pool = [
          'singleSide',
          'singleCenter',
          'angledBank',
          'stumpField',
          'verticalCorridor',
          'checkeredIslands',
        ];
      } else if (holeNumber <= 8) {
        pool = [
          'angledBank',
          'stumpField',
          'diamondSplit',
          'cornerWedges',
          'singleSide',
          'verticalCorridor',
          'checkeredIslands',
          'doubleStagger',
          'sideAndBlock',
          'funnelGate',
          'hazardValley',
        ];
      } else if (holeNumber <= 12) {
        pool = [
          'angledBank',
          'stumpField',
          'diamondSplit',
          'cornerWedges',
          'chevronV',
          'doubleStagger',
          'sideAndBlock',
          'twinPillars',
          'verticalCorridor',
          'checkeredIslands',
          'funnelGate',
          'cornerPocket',
          'bankShield',
          'pinballArena',
          'hazardValley',
        ];
      } else {
        pool = [
          'angledBank',
          'stumpField',
          'diamondSplit',
          'cornerWedges',
          'chevronV',
          'doubleStagger',
          'doubleDoor',
          'twinPillars',
          'verticalCorridor',
          'checkeredIslands',
          'funnelGate',
          'cornerPocket',
          'fortressBox',
          'bankShield',
          'pinballArena',
          'hazardValley',
          'tripleMix',
        ];
      }

      const filteredPool = pool.length > 1 ? pool.filter((p) => p !== lastMapPattern) : pool;
      const pattern = filteredPool[Math.floor(Math.random() * filteredPool.length)];

      const thickness = randRange(16, 24);
      const diffScale = clamp((holeNumber - 4) / 18, 0, 1);
      let minBumpers = 0;
      let minBunkers = 0;

      if (pattern === 'angledBank') {
        // Çapraz eğik bar (kapsül) — açılı bank shot ve yönlendirme haritası
        const r = randRange(10, 13);
        const halfLen = randRange(48, 68);
        const ang = (Math.random() < 0.5 ? 1 : -1) * randRange(0.42, 0.68);
        const cx = randRange(PLAY_LEFT + 92, PLAY_RIGHT - 92);
        const cy = zoneTop + randRange(0.32, 0.66) * zoneH;
        const dx = Math.cos(ang) * halfLen;
        const dy = Math.sin(ang) * halfLen;
        obstacles.push(makeCapsuleObstacle(cx - dx, cy - dy, cx + dx, cy + dy, r));

        if (holeNumber >= 7 && Math.random() < 0.65) {
          const cr = randRange(16, 22);
          const ox = cx > WORLD_W * 0.5
            ? randRange(PLAY_LEFT + cr + 26, WORLD_W * 0.42)
            : randRange(WORLD_W * 0.58, PLAY_RIGHT - cr - 26);
          const oy = cy < zoneTop + zoneH * 0.5
            ? zoneTop + randRange(0.72, 0.86) * zoneH
            : zoneTop + randRange(0.14, 0.28) * zoneH;
          obstacles.push(makeCircleObstacle(ox, oy, cr));
        }
      } else if (pattern === 'stumpField') {
        // Tombul dairesel kütük / kaya / asteroit dizilimi (3-4 daire engel)
        const count = holeNumber >= 9 ? 4 : 3;
        const startLeft = Math.random() < 0.5;
        for (let k = 0; k < count; k++) {
          const r = randRange(17, 24);
          const fracY = (k + 0.5) / count;
          const cy = zoneTop + r + 4 + fracY * Math.max(20, zoneH - (r + 4) * 2);
          const onLeft = (k % 2 === 0) === startLeft;
          const cx = onLeft
            ? randRange(PLAY_LEFT + r + 26, WORLD_W * 0.48)
            : randRange(WORLD_W * 0.52, PLAY_RIGHT - r - 26);
          obstacles.push(makeCircleObstacle(cx, cy, r));
        }
      } else if (pattern === 'diamondSplit') {
        // Merkez elmas (baklava) çokgen + opsiyonel yan yuvarlak sütun
        const cx = randRange(PLAY_LEFT + 115, PLAY_RIGHT - 115);
        const cy = zoneTop + randRange(0.36, 0.62) * zoneH;
        const rx = randRange(36, 48);
        const ry = randRange(34, 46);
        obstacles.push(
          makePolyObstacle([
            { x: cx, y: cy - ry },
            { x: cx + rx, y: cy },
            { x: cx, y: cy + ry },
            { x: cx - rx, y: cy },
          ])
        );
        if (holeNumber >= 9) {
          const sr = randRange(15, 20);
          const onLeft = cx > WORLD_W * 0.5;
          const sx = onLeft ? PLAY_LEFT + sr + 20 : PLAY_RIGHT - sr - 20;
          const sy = cy < zoneTop + zoneH * 0.5
            ? zoneTop + randRange(0.72, 0.86) * zoneH
            : zoneTop + randRange(0.14, 0.28) * zoneH;
          obstacles.push(makeCircleObstacle(sx, sy, sr));
        }
      } else if (pattern === 'cornerWedges') {
        // Duvara yaslı üçgen takozlar (kum saati / açılı huni sekmesi!)
        const w1 = randRange(74, 108);
        const h1 = randRange(66, 92);
        const y1 = zoneTop + randRange(0.12, 0.34) * (zoneH - h1);
        const firstLeft = Math.random() < 0.5;

        if (firstLeft) {
          obstacles.push(
            makePolyObstacle([
              { x: PLAY_LEFT, y: y1 },
              { x: PLAY_LEFT + w1, y: y1 + h1 * 0.5 },
              { x: PLAY_LEFT, y: y1 + h1 },
            ])
          );
        } else {
          obstacles.push(
            makePolyObstacle([
              { x: PLAY_RIGHT, y: y1 },
              { x: PLAY_RIGHT, y: y1 + h1 },
              { x: PLAY_RIGHT - w1, y: y1 + h1 * 0.5 },
            ])
          );
        }

        const w2 = randRange(74, 104);
        const h2 = randRange(64, 88);
        const y2 = zoneTop + randRange(0.58, 0.86) * (zoneH - h2);
        if (firstLeft) {
          obstacles.push(
            makePolyObstacle([
              { x: PLAY_RIGHT, y: y2 },
              { x: PLAY_RIGHT, y: y2 + h2 },
              { x: PLAY_RIGHT - w2, y: y2 + h2 * 0.5 },
            ])
          );
        } else {
          obstacles.push(
            makePolyObstacle([
              { x: PLAY_LEFT, y: y2 },
              { x: PLAY_LEFT + w2, y: y2 + h2 * 0.5 },
              { x: PLAY_LEFT, y: y2 + h2 },
            ])
          );
        }
      } else if (pattern === 'chevronV') {
        // Çift eğik zikzak rampa (ters açılı iki kapsül bar)
        const r = randRange(9, 11.5);
        const halfLen = randRange(44, 58);
        const y1 = zoneTop + randRange(0.22, 0.34) * zoneH;
        const y2 = zoneTop + randRange(0.66, 0.78) * zoneH;
        const flip = Math.random() < 0.5 ? 1 : -1;

        const c1x = WORLD_W * 0.5 - flip * randRange(44, 68);
        const a1 = flip * randRange(0.38, 0.58);
        obstacles.push(
          makeCapsuleObstacle(
            c1x - Math.cos(a1) * halfLen,
            y1 - Math.sin(a1) * halfLen,
            c1x + Math.cos(a1) * halfLen,
            y1 + Math.sin(a1) * halfLen,
            r
          )
        );

        const c2x = WORLD_W * 0.5 + flip * randRange(44, 68);
        const a2 = -flip * randRange(0.38, 0.58);
        obstacles.push(
          makeCapsuleObstacle(
            c2x - Math.cos(a2) * halfLen,
            y2 - Math.sin(a2) * halfLen,
            c2x + Math.cos(a2) * halfLen,
            y2 + Math.sin(a2) * halfLen,
            r
          )
        );
      } else if (pattern === 'singleSide') {
        const fromLeft = Math.random() < 0.5;
        const w = randRange(125 + diffScale * 35, 195 + diffScale * 40);
        const y = zoneTop + randRange(0.22, 0.68) * (zoneH - thickness);
        const x = fromLeft ? PLAY_LEFT : PLAY_RIGHT - w;
        obstacles.push(makeObstacle(x, y, w, thickness));
      } else if (pattern === 'singleCenter') {
        const w = randRange(95 + diffScale * 30, 165 + diffScale * 35);
        const h = randRange(18, 28);
        const x = randRange(PLAY_LEFT + 44, PLAY_RIGHT - 44 - w);
        const y = zoneTop + randRange(0.25, 0.65) * (zoneH - h);
        obstacles.push(makeObstacle(x, y, w, h));
      } else if (pattern === 'verticalCorridor') {
        // Dikey sütun(lar): sol/sağ şerit seçimi ve açılı sekme haritası
        const pillarW = randRange(20, 26);
        const pillarH = randRange(92, Math.min(150, zoneH - 24));
        const px = randRange(PLAY_LEFT + 76, PLAY_RIGHT - 76 - pillarW);
        const py = zoneTop + randRange(0.12, 0.88) * (zoneH - pillarH);
        obstacles.push(makeObstacle(px, py, pillarW, pillarH));

        if (holeNumber >= 7 && Math.random() < 0.65) {
          const fromLeft = px > WORLD_W * 0.5;
          const sw = randRange(72, 118);
          const sy = py < zoneTop + zoneH * 0.4
            ? zoneTop + randRange(0.68, 0.86) * (zoneH - thickness)
            : zoneTop + randRange(0.08, 0.24) * (zoneH - thickness);
          obstacles.push(makeObstacle(fromLeft ? PLAY_LEFT : PLAY_RIGHT - sw, sy, sw, thickness));
        }
      } else if (pattern === 'checkeredIslands') {
        // Dama dizilimli tombul ada blokları (3 veya 4 karemsi blok)
        const count = holeNumber >= 10 ? 4 : 3;
        const bw = randRange(38, 48);
        const bh = randRange(28, 38);
        const startLeft = Math.random() < 0.5;
        for (let k = 0; k < count; k++) {
          const fracY = (k + 0.5) / count;
          const by = zoneTop + fracY * (zoneH - bh);
          const onLeft = (k % 2 === 0) === startLeft;
          const bx = onLeft
            ? randRange(PLAY_LEFT + 34, WORLD_W * 0.5 - bw * 0.6)
            : randRange(WORLD_W * 0.5 - bw * 0.4, PLAY_RIGHT - 34 - bw);
          obstacles.push(makeObstacle(bx, by, bw, bh));
        }
      } else if (pattern === 'funnelGate') {
        // Huni geçit: üstte iki yan kanat + altta merkez dağıtıcı blok
        const yTop = zoneTop + randRange(0.14, 0.28) * zoneH;
        const wingW = randRange(78, 108);
        obstacles.push(makeObstacle(PLAY_LEFT, yTop, wingW, thickness));
        obstacles.push(makeObstacle(PLAY_RIGHT - wingW, yTop, wingW, thickness));

        const midW = randRange(70, 110);
        const midX = clamp(
          WORLD_W * 0.5 + randRange(-38, 38) - midW * 0.5,
          PLAY_LEFT + 54,
          PLAY_RIGHT - 54 - midW
        );
        const yBot = zoneTop + randRange(0.6, 0.78) * (zoneH - thickness);
        obstacles.push(makeObstacle(midX, yBot, midW, thickness));
      } else if (pattern === 'cornerPocket') {
        // L-biçimli köşe cep: yatay raf + dikey kanat (çapraz bank shot ödüllendirir)
        const onLeft = Math.random() < 0.5;
        const shelfW = randRange(108, 154);
        const shelfY = zoneTop + randRange(0.28, 0.52) * (zoneH - thickness);
        const shelfX = onLeft ? PLAY_LEFT + 38 : PLAY_RIGHT - 38 - shelfW;
        obstacles.push(makeObstacle(shelfX, shelfY, shelfW, thickness));

        const vertW = 22;
        const vertH = randRange(66, 94);
        const vertX = onLeft ? shelfX + shelfW + 34 : shelfX - 34 - vertW;
        const vertY = clamp(shelfY - 20, zoneTop + 6, zoneBottom - vertH - 6);
        if (vertX >= PLAY_LEFT + 28 && vertX + vertW <= PLAY_RIGHT - 28) {
          obstacles.push(makeObstacle(vertX, vertY, vertW, vertH));
        }
      } else if (pattern === 'fortressBox') {
        // Kale koruması: paralel iki dikey sütun + üst veya alt koruyucu
        const colW = 22;
        const colH = randRange(82, 118);
        const colY = zoneTop + (zoneH - colH) * 0.5 + randRange(-14, 14);
        const leftX = PLAY_LEFT + randRange(58, 86);
        const rightX = PLAY_RIGHT - randRange(58, 86) - colW;
        obstacles.push(makeObstacle(leftX, colY, colW, colH));
        obstacles.push(makeObstacle(rightX, colY, colW, colH));
      } else if (pattern === 'doubleDoor') {
        // Çift kapı: iki farklı yükseklikte zıt açıklıklı kapılar
        const y1 = zoneTop + randRange(0.14, 0.28) * zoneH;
        const y2 = zoneTop + randRange(0.62, 0.78) * zoneH;
        const gap = randRange(74, 96);
        const g1 = randRange(PLAY_LEFT + 82, WORLD_W * 0.45);
        const g2 = randRange(WORLD_W * 0.55, PLAY_RIGHT - 82);

        const pushGate = (gy, gc) => {
          const lw = gc - gap * 0.5 - PLAY_LEFT;
          const rx = gc + gap * 0.5;
          const rw = PLAY_RIGHT - rx;
          if (lw > 38) obstacles.push(makeObstacle(PLAY_LEFT, gy, lw, thickness));
          if (rw > 38) obstacles.push(makeObstacle(rx, gy, rw, thickness));
        };
        if (Math.random() < 0.5) {
          pushGate(y1, g1);
          pushGate(y2, g2);
        } else {
          pushGate(y1, g2);
          pushGate(y2, g1);
        }
      } else if (pattern === 'pinballArena') {
        // Langırt / Tampon Arenası: yan mini çıkıntılar + 2-3 zıplatıcı tampon!
        minBumpers = holeNumber >= 13 ? 3 : 2;
        const miniW = randRange(54, 82);
        const yA = zoneTop + randRange(0.18, 0.36) * zoneH;
        const yB = zoneTop + randRange(0.62, 0.8) * zoneH;
        obstacles.push(makeObstacle(PLAY_LEFT, yA, miniW, thickness));
        obstacles.push(makeObstacle(PLAY_RIGHT - miniW, yB, miniW, thickness));
      } else if (pattern === 'hazardValley') {
        // Kum / Kar / Karamel / Krater Vadisi: 2 yavaşlatıcı alan + orta yönlendirici engel
        minBunkers = 2;
        const fromLeft = Math.random() < 0.5;
        const w = randRange(100, 150);
        const y = zoneTop + randRange(0.36, 0.56) * (zoneH - thickness);
        obstacles.push(makeObstacle(fromLeft ? PLAY_LEFT : PLAY_RIGHT - w, y, w, thickness));
      } else if (pattern === 'doubleStagger') {
        const firstLeft = Math.random() < 0.5;
        const w1 = randRange(130 + diffScale * 25, 200 + diffScale * 25);
        const w2 = randRange(125 + diffScale * 25, 195 + diffScale * 25);
        const y1 = zoneTop + randRange(0.12, 0.30) * zoneH;
        const y2 = zoneTop + randRange(0.58, 0.78) * zoneH;
        obstacles.push(makeObstacle(firstLeft ? PLAY_LEFT : PLAY_RIGHT - w1, y1, w1, thickness));
        obstacles.push(makeObstacle(firstLeft ? PLAY_RIGHT - w2 : PLAY_LEFT, y2, w2, thickness));
      } else if (pattern === 'sideAndBlock') {
        const fromLeft = Math.random() < 0.5;
        const w1 = randRange(115, 175);
        const y1 = zoneTop + randRange(0.14, 0.36) * zoneH;
        obstacles.push(makeObstacle(fromLeft ? PLAY_LEFT : PLAY_RIGHT - w1, y1, w1, thickness));

        const bw = randRange(58, 105);
        const bh = randRange(20, 34);
        const bx = fromLeft
          ? randRange(PLAY_LEFT + 115, PLAY_RIGHT - 36 - bw)
          : randRange(PLAY_LEFT + 36, PLAY_RIGHT - 115 - bw);
        const by = zoneTop + randRange(0.54, 0.78) * zoneH;
        obstacles.push(makeObstacle(bx, by, bw, bh));
      } else if (pattern === 'twinPillars') {
        const y = zoneTop + randRange(0.32, 0.58) * zoneH;
        const gap = randRange(68 - diffScale * 12, 92 - diffScale * 10);
        const gapCenter = randRange(PLAY_LEFT + 90, PLAY_RIGHT - 90);
        const leftW = gapCenter - gap * 0.5 - PLAY_LEFT;
        const rightX = gapCenter + gap * 0.5;
        const rightW = PLAY_RIGHT - rightX;
        if (leftW > 42 && rightW > 42) {
          obstacles.push(makeObstacle(PLAY_LEFT, y, leftW, thickness));
          obstacles.push(makeObstacle(rightX, y, rightW, thickness));
        }
      } else if (pattern === 'bankShield') {
        const midX = (startX + holePos.x) * 0.5;
        const midY = (startY + holeY) * 0.5 + randRange(-26, 26);
        const sw = randRange(110, 175);
        const sh = randRange(20, 30);
        const sx = clamp(midX - sw * 0.5, PLAY_LEFT + 48, PLAY_RIGHT - 48 - sw);
        obstacles.push(makeObstacle(sx, midY - sh * 0.5, sw, sh));

        if (Math.random() < 0.7) {
          const fromLeft = Math.random() < 0.5;
          const ew = randRange(75, 115);
          const ey = midY < (startY + holeY) * 0.5
            ? zoneTop + randRange(0.66, 0.82) * zoneH
            : zoneTop + randRange(0.10, 0.24) * zoneH;
          obstacles.push(makeObstacle(fromLeft ? PLAY_LEFT : PLAY_RIGHT - ew, ey, ew, thickness));
        }
      } else if (pattern === 'tripleMix' || pattern === 'slalomGates') {
        const firstLeft = Math.random() < 0.5;
        const y1 = zoneTop + randRange(0.10, 0.22) * zoneH;
        const y2 = zoneTop + randRange(0.42, 0.54) * zoneH;
        const y3 = zoneTop + randRange(0.72, 0.84) * zoneH;

        const w1 = randRange(105, 165);
        const w2 = randRange(76, 128);
        const w3 = randRange(100, 160);

        obstacles.push(makeObstacle(firstLeft ? PLAY_LEFT : PLAY_RIGHT - w1, y1, w1, thickness));
        const cx2 = clamp(
          WORLD_W * 0.5 + randRange(-55, 55) - w2 * 0.5,
          PLAY_LEFT + 48,
          PLAY_RIGHT - 48 - w2
        );
        obstacles.push(makeObstacle(cx2, y2, w2, thickness));
        obstacles.push(makeObstacle(firstLeft ? PLAY_RIGHT - w3 : PLAY_LEFT, y3, w3, thickness));
      }

      const start = { x: startX, y: startY };
      if (
        obstacles.length > 0 &&
        isValidObstacleSet(obstacles, holePos) &&
        verifyOneShotReachable(start, holePos, obstacles, bounds, [])
      ) {
        const bumpers = generateBumpers(
          holeNumber,
          start,
          holePos,
          obstacles,
          bounds,
          zoneTop,
          zoneBottom,
          minBumpers
        );
        const sandBunkers = generateSandBunkers(
          holeNumber,
          start,
          holePos,
          obstacles,
          bumpers,
          zoneTop,
          zoneBottom,
          minBunkers
        );

        lastMapPattern = pattern;

        return {
          number: holeNumber,
          pattern,
          themeIdx,
          fadeAlpha: 1,
          start,
          hole: holePos,
          obstacles,
          sandBunkers,
          bumpers,
          decor: generateStageDecor(
            start,
            holePos,
            obstacles,
            bounds,
            decorStyle,
            sandBunkers,
            bumpers
          ),
          bounds,
          completed: false,
        };
      }
    }

    const fallbackHoleX = startX < WORLD_W * 0.5 ? PLAY_RIGHT - 72 : PLAY_LEFT + 72;
    const fallbackHole = makeHoleConfig(holeNumber, fallbackHoleX, holeY);
    const safeWallLeft = startX > WORLD_W * 0.5;
    const fallbackObs = [
      makeObstacle(
        safeWallLeft ? PLAY_LEFT : PLAY_RIGHT - 135,
        (startY + holeY) * 0.5 - 10,
        135,
        20
      ),
    ];
    const start = { x: startX, y: startY };
    const finalObs = verifyOneShotReachable(start, fallbackHole, fallbackObs, bounds, [])
      ? fallbackObs
      : [];
    const bumpers = generateBumpers(
      holeNumber,
      start,
      fallbackHole,
      finalObs,
      bounds,
      zoneTop,
      zoneBottom
    );
    const sandBunkers = generateSandBunkers(
      holeNumber,
      start,
      fallbackHole,
      finalObs,
      bumpers,
      zoneTop,
      zoneBottom
    );

    return {
      number: holeNumber,
      themeIdx,
      fadeAlpha: 1,
      start,
      hole: fallbackHole,
      obstacles: finalObs,
      sandBunkers,
      bumpers,
      decor: generateStageDecor(
        start,
        fallbackHole,
        finalObs,
        bounds,
        decorStyle,
        sandBunkers,
        bumpers
      ),
      bounds,
      completed: false,
    };
  }

  // --------------------------------------------------------------------------
  // Oyun Durumu
  // --------------------------------------------------------------------------
  const state = {
    viewW: WORLD_W,
    viewH: 607,
    dpr: 1,
    scale: 1,

    phase: 'menu', // 'menu' | 'aim' | 'moving' | 'sinking' | 'scrolling' | 'gameover'
    hasInteracted: false,
    lang: 'tr',

    // Kalıcı profil, görev ilerlemesi ve açılan toplar
    profile: {
      totalHoles: 0,
      totalBankShots: 0,
      totalHoleInOnes: 0,
      totalBumperHits: 0,
      bestCombo: 1,
      bestScore: 0,
      highestHole: 1,
      unlockedBalls: ['classic'],
      selectedBall: 'classic',
    },

    score: 0,
    bestScore: 0,
    combo: 1,
    maxCombo: 1,
    holesCleared: 0,
    shotsLeft: MAX_SHOTS,
    shotsTakenOnHole: 0,
    bouncesThisShot: 0,
    isNewRecord: false,
    gameOverAt: 0,

    // Aktif yumuşak geçişli tema
    theme: cloneThemeState(THEMES[0]),
    targetThemeIdx: 0,
    lastThemeIdx: 0,
    themeBanner: null, // Tema geçişinde 2 saniye görünen tema adı

    stages: [],
    currentStageIdx: 0,

    ball: {
      x: WORLD_W * 0.5,
      y: 0,
      vx: 0,
      vy: 0,
      scale: 1,
      trail: [],
      vacuumGlow: 0,
    },

    sinkAnim: {
      elapsed: 0,
      startX: 0,
      startY: 0,
      targetX: 0,
      targetY: 0,
    },

    camera: {
      y: 0,
      startY: 0,
      targetY: 0,
      elapsed: 0,
      scrolling: false,
    },

    drag: {
      active: false,
      pointerId: null,
      startX: 0,
      startY: 0,
      currX: 0,
      currY: 0,
      pullDist: 0,
      power: 0,
      dirX: 0,
      dirY: -1,
      valid: false,
    },

    shake: {
      trauma: 0,
      offsetX: 0,
      offsetY: 0,
    },

    hitStop: 0,
    sunbursts: [],
    fireworkQueue: [],
    confetti: [],
    victoryBanner: null,

    particles: [],
    rings: [],
    floatingTexts: [],
    borderFlashes: {
      left: 0,
      right: 0,
      top: 0,
      bottom: 0,
    },

    flameTimer: 0,
    sandTimer: 0,
    time: 0,
  };

  function matchSupportedLang(raw) {
    if (!raw || typeof raw !== 'string') return null;
    const lower = raw.toLowerCase();
    const base = lower.split('-')[0];
    if (I18N[base]) return base;
    return null;
  }

  function loadLanguage() {
    try {
      const saved = localStorage.getItem(STORAGE_LANG_KEY);
      if (saved && I18N[saved]) {
        state.lang = saved;
        return;
      }
    } catch {
      // Sessiz geç
    }
    const candidates = Array.isArray(navigator.languages) && navigator.languages.length > 0
      ? navigator.languages
      : [navigator.language || 'en'];
    for (let i = 0; i < candidates.length; i++) {
      const matched = matchSupportedLang(candidates[i]);
      if (matched) {
        state.lang = matched;
        return;
      }
    }
    state.lang = 'en';
  }

  function saveLanguage() {
    try {
      localStorage.setItem(STORAGE_LANG_KEY, state.lang);
    } catch {
      // Sessiz geç
    }
  }

  function dict() {
    return I18N[state.lang] || I18N.tr;
  }

  function loadBestScore() {
    try {
      const saved = parseInt(localStorage.getItem(STORAGE_BEST_KEY) || '0', 10);
      state.bestScore = Number.isFinite(saved) && saved > 0 ? saved : 0;
    } catch {
      state.bestScore = 0;
    }
  }

  function saveBestScore() {
    try {
      localStorage.setItem(STORAGE_BEST_KEY, String(state.bestScore));
    } catch {
      // Sessiz geç
    }
  }

  function loadProfile() {
    let savedSelected = 'classic';
    try {
      const raw = localStorage.getItem(STORAGE_PROFILE_KEY);
      if (raw) {
        const p = JSON.parse(raw);
        if (p && typeof p === 'object') {
          state.profile.totalHoles = Math.max(0, Number(p.totalHoles) || 0);
          state.profile.totalBankShots = Math.max(0, Number(p.totalBankShots) || 0);
          state.profile.totalHoleInOnes = Math.max(0, Number(p.totalHoleInOnes) || 0);
          state.profile.totalBumperHits = Math.max(0, Number(p.totalBumperHits) || 0);
          state.profile.bestCombo = Math.max(1, Number(p.bestCombo) || 1);
          state.profile.bestScore = Math.max(state.bestScore, Number(p.bestScore) || 0);
          state.profile.highestHole = Math.max(1, Number(p.highestHole) || 1);
          if (typeof p.selectedBall === 'string') {
            savedSelected = p.selectedBall;
          }
        }
      }
    } catch {
      // Sessiz geç
    }
    state.profile.bestScore = Math.max(state.profile.bestScore, state.bestScore);
    state.bestScore = state.profile.bestScore;

    // Kilitli/açık topları güncel görev hedeflerine göre temiz hesapla
    state.profile.unlockedBalls = ['classic'];
    checkBallUnlocks(false);
    state.profile.selectedBall = state.profile.unlockedBalls.includes(savedSelected)
      ? savedSelected
      : 'classic';
  }

  function saveProfile() {
    try {
      localStorage.setItem(STORAGE_PROFILE_KEY, JSON.stringify(state.profile));
    } catch {
      // Sessiz geç
    }
  }

  function checkBallUnlocks(notify = true) {
    let newlyUnlocked = null;
    for (let i = 0; i < BALL_SKINS.length; i++) {
      const skin = BALL_SKINS[i];
      if (state.profile.unlockedBalls.includes(skin.id)) continue;
      if (!skin.stat) {
        state.profile.unlockedBalls.push(skin.id);
        continue;
      }
      const val = state.profile[skin.stat] || 0;
      if (val >= skin.target) {
        state.profile.unlockedBalls.push(skin.id);
        newlyUnlocked = skin.id;
      }
    }
    if (newlyUnlocked) {
      saveProfile();
      if (notify) {
        const L = dict();
        const bName = (L.balls[newlyUnlocked] && L.balls[newlyUnlocked].name) || newlyUnlocked;
        triggerThemeBanner(L.unlockedBanner, bName);
      }
    }
    return newlyUnlocked;
  }

  function getCurrentStage() {
    return state.stages[state.currentStageIdx];
  }

  function updateMenuStats() {
    if (menuBestValEl) menuBestValEl.textContent = String(state.bestScore);
    if (menuHolesValEl) menuHolesValEl.textContent = String(state.profile.totalHoles);
    if (ballsCountBadge) {
      ballsCountBadge.textContent = `${state.profile.unlockedBalls.length}/${BALL_SKINS.length}`;
    }
    if (menuBallPreview) {
      const pCtx = menuBallPreview.getContext('2d');
      pCtx.clearRect(0, 0, menuBallPreview.width, menuBallPreview.height);
      drawBallSkin(pCtx, 32, 32, 22, state.profile.selectedBall, false);
    }
  }

  function applyLanguage() {
    const L = dict();
    document.documentElement.lang = state.lang;
    document.title = `${L.title} — Endless Vertical Golf`;

    if (i18nNodes.lblScore) i18nNodes.lblScore.textContent = L.score;
    if (i18nNodes.lblHole) i18nNodes.lblHole.textContent = L.hole;
    if (i18nNodes.lblBest) i18nNodes.lblBest.textContent = L.best;
    if (i18nNodes.lblShots) i18nNodes.lblShots.textContent = L.shots;
    if (i18nNodes.hintTitle) i18nNodes.hintTitle.textContent = L.title;
    if (i18nNodes.hintSub) i18nNodes.hintSub.textContent = L.hintSub;
    if (i18nNodes.menuTitle) i18nNodes.menuTitle.textContent = L.title;
    if (i18nNodes.menuTagline) i18nNodes.menuTagline.textContent = L.tagline;
    if (i18nNodes.lblMenuBest) i18nNodes.lblMenuBest.textContent = L.menuBest;
    if (i18nNodes.lblMenuHoles) i18nNodes.lblMenuHoles.textContent = L.menuHoles;
    if (playBtn) playBtn.textContent = L.play;
    if (i18nNodes.ballsBtnLabel) i18nNodes.ballsBtnLabel.textContent = L.ballsBtn;
    if (i18nNodes.ballsModalTitle) i18nNodes.ballsModalTitle.textContent = L.ballsBtn;
    if (langModalTitleEl) langModalTitleEl.textContent = L.langModalTitle || 'LANGUAGE';
    if (langBtn) langBtn.textContent = L.langBtn;
    if (menuMusicBtn) menuMusicBtn.textContent = sound.musicMuted ? L.musicOff : L.musicOn;
    if (menuSfxBtn) menuSfxBtn.textContent = sound.muted ? L.sfxOff : L.sfxOn;
    if (i18nNodes.gameoverBadge) i18nNodes.gameoverBadge.textContent = L.outOfShots;
    if (i18nNodes.gameoverTitle) i18nNodes.gameoverTitle.textContent = L.gameOver;
    if (i18nNodes.lblFinalScore) i18nNodes.lblFinalScore.textContent = L.score;
    if (i18nNodes.lblFinalBest) i18nNodes.lblFinalBest.textContent = L.best;
    if (i18nNodes.lblFinalHoles) i18nNodes.lblFinalHoles.textContent = L.hole;
    if (i18nNodes.lblFinalCombo) i18nNodes.lblFinalCombo.textContent = L.maxCombo;
    if (newRecordBanner) newRecordBanner.textContent = L.newRecord;
    if (i18nNodes.lblRestartCta) i18nNodes.lblRestartCta.textContent = L.restart;
    if (gameOverMenuBtn) gameOverMenuBtn.textContent = L.mainMenu;
    if (i18nNodes.lblRotateTitle) i18nNodes.lblRotateTitle.textContent = L.rotateTitle;
    if (i18nNodes.lblRotateSub) i18nNodes.lblRotateSub.textContent = L.rotateSub;

    updateMenuStats();
    if (ballsModalEl && !ballsModalEl.classList.contains('hidden')) {
      renderBallsModal();
    }
    if (langModalEl && !langModalEl.classList.contains('hidden')) {
      renderLangModal();
    }
  }

  function renderLangModal() {
    if (!langGridEl) return;
    langGridEl.innerHTML = '';
    for (let i = 0; i < SUPPORTED_LANGS.length; i++) {
      const item = SUPPORTED_LANGS[i];
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `lang-option${state.lang === item.code ? ' active' : ''}`;

      const nameSpan = document.createElement('span');
      nameSpan.textContent = item.native;

      const codeSpan = document.createElement('span');
      codeSpan.className = 'lang-code';
      codeSpan.textContent = item.badge;

      btn.appendChild(nameSpan);
      btn.appendChild(codeSpan);
      btn.addEventListener('click', () => {
        sound.unlock();
        state.lang = item.code;
        saveLanguage();
        applyLanguage();
        if (langModalEl) langModalEl.classList.add('hidden');
      });
      langGridEl.appendChild(btn);
    }
  }

  function renderBallsModal() {
    if (!ballsListEl) return;
    const L = dict();
    ballsListEl.innerHTML = '';

    for (let i = 0; i < BALL_SKINS.length; i++) {
      const skin = BALL_SKINS[i];
      const unlocked = state.profile.unlockedBalls.includes(skin.id);
      const selected = state.profile.selectedBall === skin.id;
      const info = L.balls[skin.id] || { name: skin.id, mission: '' };
      const curVal = skin.stat ? Math.min(skin.target, state.profile[skin.stat] || 0) : 1;
      const pct = unlocked ? 100 : Math.round((curVal / skin.target) * 100);

      const row = document.createElement('div');
      row.className = `ball-row${selected ? ' selected' : ''}${!unlocked ? ' locked' : ''}`;

      const thumb = document.createElement('canvas');
      thumb.className = 'ball-thumb';
      thumb.width = 48;
      thumb.height = 48;
      const tCtx = thumb.getContext('2d');
      if (!unlocked) tCtx.globalAlpha = 0.55;
      drawBallSkin(tCtx, 24, 24, 17, skin.id, false);

      const infoWrap = document.createElement('div');
      infoWrap.className = 'ball-info';

      const nameEl = document.createElement('div');
      nameEl.className = 'ball-name';
      nameEl.textContent = info.name;
      infoWrap.appendChild(nameEl);

      const missionEl = document.createElement('div');
      missionEl.className = 'ball-mission';
      missionEl.textContent = skin.stat
        ? `${info.mission} (${curVal}/${skin.target})`
        : info.mission;
      infoWrap.appendChild(missionEl);

      if (skin.stat && !unlocked) {
        const progWrap = document.createElement('div');
        progWrap.className = 'ball-prog-wrap';
        const progFill = document.createElement('div');
        progFill.className = 'ball-prog-fill';
        progFill.style.width = `${pct}%`;
        progWrap.appendChild(progFill);
        infoWrap.appendChild(progWrap);
      }

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `ball-action-btn ${selected ? 'equipped' : unlocked ? 'equip' : 'locked'}`;
      btn.textContent = selected ? L.equipped : unlocked ? L.equip : L.locked;
      if (unlocked && !selected) {
        btn.addEventListener('click', () => {
          sound.unlock();
          state.profile.selectedBall = skin.id;
          saveProfile();
          updateMenuStats();
          renderBallsModal();
        });
      }

      row.appendChild(thumb);
      row.appendChild(infoWrap);
      row.appendChild(btn);
      ballsListEl.appendChild(row);
    }
  }

  function showMainMenu() {
    state.phase = 'menu';
    state.drag.active = false;
    state.drag.valid = false;
    gameOverOverlay.classList.add('hidden');
    startHintEl.classList.add('fade-out');
    if (ballsModalEl) ballsModalEl.classList.add('hidden');
    if (langModalEl) langModalEl.classList.add('hidden');
    updateMenuStats();
    applyLanguage();
    if (mainMenuEl) mainMenuEl.classList.remove('hidden');
  }

  function startNewRunFromMenu() {
    sound.unlock();
    lockPortraitOrientation();
    if (mainMenuEl) mainMenuEl.classList.add('hidden');
    if (ballsModalEl) ballsModalEl.classList.add('hidden');
    if (langModalEl) langModalEl.classList.add('hidden');
    state.hasInteracted = false;
    resetGame(false);
    startHintEl.classList.remove('fade-out');
    const L = dict();
    const thInfo = L.themes[THEMES[0].id];
    if (thInfo) triggerThemeBanner(thInfo.name, thInfo.trait);
  }

  // --------------------------------------------------------------------------
  // HUD Güncelleme
  // --------------------------------------------------------------------------
  function updateHUD(popScore = false) {
    scoreEl.textContent = String(state.score);
    holeEl.textContent = String(getCurrentStage().number);
    bestEl.textContent = String(state.bestScore);

    // Büyük skorlarda kompakt yazı boyutu; gerekirse komboyu skorun altına indir
    scoreEl.classList.toggle('compact', state.score >= 10000);
    bestEl.classList.toggle('compact', state.bestScore >= 10000);
    if (hudLeftEl) {
      hudLeftEl.classList.toggle('stacked', state.combo >= 2 && state.score >= 1000);
    }

    if (popScore) {
      scoreEl.classList.remove('pop');
      requestAnimationFrame(() => {
        scoreEl.classList.add('pop');
        setTimeout(() => scoreEl.classList.remove('pop'), 180);
      });
    }

    comboPillEl.classList.remove('tier-mid', 'tier-max');
    if (state.combo >= 2) {
      comboPillEl.classList.remove('hidden');
      comboValueEl.textContent = `x${state.combo}`;
      if (state.combo >= 5) {
        comboPillEl.classList.add('tier-max');
      } else if (state.combo >= 3) {
        comboPillEl.classList.add('tier-mid');
      }
      comboPillEl.classList.remove('pulse');
      requestAnimationFrame(() => {
        comboPillEl.classList.add('pulse');
        setTimeout(() => comboPillEl.classList.remove('pulse'), 200);
      });
    } else {
      comboPillEl.classList.add('hidden');
    }

    const isHot = state.combo >= 2;
    shotDotEls.forEach((dot, idx) => {
      const isRemaining = idx < state.shotsLeft;
      dot.classList.toggle('active', isRemaining && state.shotsLeft > 1);
      dot.classList.toggle('hot', isRemaining && state.shotsLeft > 1 && isHot);
      dot.classList.toggle('danger', isRemaining && state.shotsLeft === 1);
    });
  }

  // --------------------------------------------------------------------------
  // Çizgi Film Parçacıkları, Konfeti, Havai Fişekler ve Bildirimler
  // --------------------------------------------------------------------------
  function addShake(amount) {
    state.shake.trauma = Math.min(1, state.shake.trauma + amount);
  }

  function getComboHeadline(combo) {
    const L = dict();
    if (combo >= 6) return { title: L.unstoppable, sub: L.superStreak(combo), bg: '#ffd83b' };
    if (combo === 5) return { title: L.legendary, sub: L.superStreak(combo), bg: '#ff70a6' };
    if (combo === 4) return { title: L.amazing, sub: L.hotStreak(combo), bg: '#ff8c24' };
    if (combo === 3) return { title: L.awesome, sub: L.streak(combo), bg: '#ffd83b' };
    return { title: 'HOLE-IN-ONE!', sub: L.streak(combo), bg: '#ffd83b' };
  }

  function triggerThemeBanner(themeName, subtitle = '') {
    state.themeBanner = {
      name: themeName,
      subtitle,
      life: THEME_BANNER_DURATION,
      maxLife: THEME_BANNER_DURATION,
    };
  }

  function spawnBounceParticles(x, y, nx, ny, speed) {
    const count = clamp(Math.floor(5 + speed / 140), 6, 11);
    const baseAng = Math.atan2(ny, nx);
    const palette = state.combo >= 2
      ? ['#ffd83b', '#ff8c24', '#ff5a5f', '#ffffff']
      : ['#ffffff', '#ffd83b', '#f5c16c', '#9ef06c'];
    const shapes = ['circle', 'star', 'diamond', 'square'];

    for (let i = 0; i < count; i++) {
      const spread = randRange(-1.15, 1.15);
      const ang = baseAng + spread;
      const spd = randRange(75, 220 + speed * 0.2);
      const maxLife = randRange(0.24, 0.45);
      pushCapped(state.particles, {
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        size: randRange(3.5, 5.8),
        life: maxLife,
        maxLife,
        color: palette[i % palette.length],
        shape: shapes[i % shapes.length],
        rot: randRange(0, Math.PI * 2),
        vRot: randRange(-10, 10),
        drag: 4.2,
      }, MAX_PARTICLES);
    }

    pushCapped(state.rings, {
      x,
      y,
      r: 4,
      maxR: clamp(18 + speed * 0.024, 20, 40),
      life: 0.24,
      maxLife: 0.24,
      color: '#ffffff',
      lineWidth: 3,
    }, MAX_RINGS);
  }

  function spawnConfettiBurst(x, y, count, powerBoost = 1) {
    const colors = state.theme.confetti;
    const cappedCount = Math.min(count, 22);
    for (let i = 0; i < cappedCount; i++) {
      const ang = randRange(-Math.PI, Math.PI);
      const spd = randRange(95, 285) * powerBoost;
      const maxLife = randRange(0.78, 1.25);
      pushCapped(state.confetti, {
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - randRange(50, 125),
        w: randRange(6, 9.5),
        h: randRange(3.5, 5.2),
        color: colors[i % colors.length],
        rot: randRange(0, Math.PI * 2),
        vRot: randRange(-11, 11),
        flip: randRange(0, Math.PI * 2),
        vFlip: randRange(8, 15),
        life: maxLife,
        maxLife,
      }, MAX_CONFETTI);
    }
  }

  function spawnFireworkBurst(x, y, combo) {
    sound.playFireworkPop(combo);
    addShake(0.16);

    const palette = ['#ffd83b', '#ff5a5f', '#4dc9ff', '#ff70a6', '#ffffff'];
    const shapes = ['star', 'diamond', 'circle'];
    // Sabit hafif parçacık sayısı: yüksek komboda kasmayı önler
    const count = 12;

    for (let i = 0; i < count; i++) {
      const ang = (Math.PI * 2 * i) / count + randRange(-0.12, 0.12);
      const spd = randRange(80, 225);
      const maxLife = randRange(0.38, 0.72);
      pushCapped(state.particles, {
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        size: randRange(4.4, 7),
        life: maxLife,
        maxLife,
        color: palette[i % palette.length],
        shape: shapes[i % shapes.length],
        rot: randRange(0, Math.PI * 2),
        vRot: randRange(-10, 10),
        drag: 3.4,
      }, MAX_PARTICLES);
    }

    pushCapped(state.rings, {
      x,
      y,
      r: 5,
      maxR: randRange(48, 70),
      life: 0.36,
      maxLife: 0.36,
      color: palette[Math.floor(Math.random() * palette.length)],
      lineWidth: 3.2,
    }, MAX_RINGS);

    spawnConfettiBurst(x, y, 6, 0.78);
  }

  function spawnSinkCelebration(x, y, combo, isHoleInOne, isBankShot) {
    const isFever = combo >= 2;
    const isRainbow = combo >= 5;

    // Dönen düz çizgi film zafer ışınları (üst limitli)
    pushCapped(state.sunbursts, {
      x,
      y,
      rays: isRainbow ? 12 : isHoleInOne ? 10 : 8,
      rot: randRange(0, Math.PI),
      vRot: isHoleInOne ? 1.3 : 0.85,
      maxR: isRainbow ? 130 : isHoleInOne ? 106 : 76,
      life: isHoleInOne ? 0.54 : 0.38,
      maxLife: isHoleInOne ? 0.54 : 0.38,
      color: isHoleInOne ? '#ffe359' : '#ffffff',
    }, MAX_SUNBURSTS);

    // Yüksek komboda sabit ve akıcı parçacık sayısı (60 FPS garantisi)
    const count = isHoleInOne ? Math.min(26, 18 + combo * 2) : 16;
    const palette = isFever
      ? ['#ffd83b', '#ff8c24', '#ff5a5f', '#4dc9ff', '#ffffff']
      : state.theme.confetti;
    const shapes = ['star', 'diamond', 'triangle', 'circle'];

    for (let i = 0; i < count; i++) {
      const ang = (Math.PI * 2 * i) / count + randRange(-0.16, 0.16);
      const spd = randRange(95, isHoleInOne ? 310 : 235);
      const maxLife = randRange(0.42, 0.82);
      pushCapped(state.particles, {
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        size: randRange(4.8, isHoleInOne ? 8.4 : 7),
        life: maxLife,
        maxLife,
        color: palette[i % palette.length],
        shape: shapes[i % shapes.length],
        rot: randRange(0, Math.PI * 2),
        vRot: randRange(-10, 10),
        drag: 2.9,
      }, MAX_PARTICLES);
    }

    const confettiCount = isHoleInOne ? 18 : 10;
    spawnConfettiBurst(x, y, confettiCount, isHoleInOne ? 1.08 : 0.88);

    const ringCount = isHoleInOne ? 3 : 2;
    const ringColors = isHoleInOne
      ? ['#ffd83b', '#ff8c24', '#ffffff']
      : ['#ffffff', '#ffd83b'];

    for (let r = 0; r < ringCount; r++) {
      pushCapped(state.rings, {
        x,
        y,
        r: HOLE_RADIUS * (0.5 + r * 0.15),
        maxR: 60 + r * 28 + (isHoleInOne ? 12 : 0),
        life: 0.36 + r * 0.09,
        maxLife: 0.36 + r * 0.09,
        color: ringColors[r % ringColors.length],
        lineWidth: 4 - r * 0.6,
      }, MAX_RINGS);
    }

    // Gecikmeli havai fişekler en fazla 2 adet ile sınırlı (sıfır kasma!)
    state.fireworkQueue.length = 0;
    if (isHoleInOne && combo >= 3) {
      const fwCount = combo >= 4 ? 2 : 1;
      for (let f = 0; f < fwCount; f++) {
        state.fireworkQueue.push({
          delay: 0.12 + f * 0.14,
          x: clamp(x + randRange(-82, 82), PLAY_LEFT + 34, PLAY_RIGHT - 34),
          y: y + randRange(-50, 44),
          combo,
        });
      }
    } else if (isBankShot) {
      state.fireworkQueue.push({
        delay: 0.12,
        x: clamp(x + randRange(-48, 48), PLAY_LEFT + 34, PLAY_RIGHT - 34),
        y: y - randRange(16, 40),
        combo,
      });
    }
  }

  function spawnSandGrain(x, y, vxBall, vyBall) {
    const activeStage = getCurrentStage();
    const stageTheme = (activeStage && THEMES[activeStage.themeIdx]) || THEMES[0];
    const colors = stageTheme.hazardParticles || ['#f6d27a', '#e3b04b', '#fff0b8', '#c99335'];
    const maxLife = randRange(0.24, 0.44);
    pushCapped(state.particles, {
      x: x + randRange(-5, 5),
      y: y + randRange(-5, 5),
      vx: -vxBall * 0.18 + randRange(-38, 38),
      vy: -vyBall * 0.18 + randRange(-38, 38),
      size: randRange(2.8, 4.6),
      life: maxLife,
      maxLife,
      color: colors[Math.floor(Math.random() * colors.length)],
      shape: 'circle',
      rot: 0,
      vRot: 0,
      drag: 4.4,
    }, MAX_PARTICLES);
  }

  function spawnBumperBurst(x, y, nx, ny) {
    const baseAng = Math.atan2(ny, nx);
    const pal = ['#ffd83b', '#ff5a5f', '#ffffff', '#4dc9ff'];
    for (let i = 0; i < 10; i++) {
      const ang = baseAng + randRange(-1.4, 1.4);
      const spd = randRange(110, 265);
      const maxLife = randRange(0.26, 0.48);
      pushCapped(state.particles, {
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        size: randRange(4.2, 6.8),
        life: maxLife,
        maxLife,
        color: pal[i % pal.length],
        shape: i % 2 === 0 ? 'star' : 'circle',
        rot: randRange(0, Math.PI * 2),
        vRot: randRange(-12, 12),
        drag: 3.8,
      }, MAX_PARTICLES);
    }
    pushCapped(state.rings, {
      x,
      y,
      r: 8,
      maxR: 46,
      life: 0.26,
      maxLife: 0.26,
      color: '#ffd83b',
      lineWidth: 3.4,
    }, MAX_RINGS);
  }

  function spawnFlameParticle(x, y, vxBall, vyBall) {
    const pal = state.combo >= 5
      ? ['#ffd83b', '#ff5a5f', '#4dc9ff', '#ff70a6', '#a3e635']
      : state.combo >= 3
      ? ['#fff07c', '#ffd83b', '#ff8c24', '#ff4757']
      : ['#fff2a6', '#ffd83b', '#ff8c24', '#ff5a36'];

    const maxLife = randRange(0.22, 0.4);
    pushCapped(state.particles, {
      x: x + randRange(-BALL_RADIUS * 0.65, BALL_RADIUS * 0.65),
      y: y + randRange(-BALL_RADIUS * 0.65, BALL_RADIUS * 0.65),
      vx: -vxBall * 0.08 + randRange(-24, 24),
      vy: -vyBall * 0.08 - randRange(30, 72),
      size: randRange(4.0, 6.6),
      life: maxLife,
      maxLife,
      color: pal[Math.floor(Math.random() * pal.length)],
      shape: Math.random() < 0.35 ? 'star' : 'circle',
      rot: randRange(0, Math.PI),
      vRot: randRange(-6, 6),
      drag: 1.8,
    }, MAX_PARTICLES);
  }

  function spawnFloatingText(x, y, text, color, size = 16, delay = 0) {
    state.floatingTexts.push({
      x: clamp(x, PLAY_LEFT + 76, PLAY_RIGHT - 76),
      y,
      text,
      color,
      size,
      delay,
      life: 1.15,
      maxLife: 1.15,
    });
  }

  function triggerVictoryBanner(title, subtitle, bgColor) {
    state.victoryBanner = {
      title,
      subtitle,
      bgColor,
      life: 1.3,
      maxLife: 1.3,
    };
  }

  // --------------------------------------------------------------------------
  // Oyun Başlatma ve Sıfırlama
  // --------------------------------------------------------------------------
  function rgbToHex(c) {
    return (
      '#' +
      c
        .map((v) => clamp(Math.round(v), 0, 255).toString(16).padStart(2, '0'))
        .join('')
    );
  }

  // --------------------------------------------------------------------------
  // Capacitor Android Köprüsü (Tarayıcıda sessizce pas geçer)
  // --------------------------------------------------------------------------
  const capPlugins = (window.Capacitor && window.Capacitor.Plugins) || {};
  let lastStatusBarHex = '';
  let lastBackPressAt = 0;

  function syncNativeStatusBar(hexColor) {
    if (!capPlugins.StatusBar || hexColor === lastStatusBarHex) return;
    lastStatusBarHex = hexColor;
    try {
      capPlugins.StatusBar.setBackgroundColor({ color: hexColor }).catch(() => {});
      capPlugins.StatusBar.setStyle({ style: 'DARK' }).catch(() => {});
    } catch {
      // Desteklenmiyorsa sessizce geç
    }
  }

  function triggerNativeHaptic(style = 'LIGHT') {
    if (!capPlugins.Haptics) return;
    try {
      capPlugins.Haptics.impact({ style }).catch(() => {});
    } catch {
      // Desteklenmiyorsa sessizce geç
    }
  }

  function initNativeAndroidBridge() {
    if (!window.Capacitor) return;
    const platform = typeof window.Capacitor.getPlatform === 'function'
      ? window.Capacitor.getPlatform()
      : 'web';

    if (capPlugins.StatusBar) {
      try {
        // iOS: tam ekran + çentik altında temiz padding; Android: renkli yerel durum çubuğu
        capPlugins.StatusBar.setOverlaysWebView({ overlay: platform === 'ios' }).catch(() => {});
        capPlugins.StatusBar.setStyle({ style: 'DARK' }).catch(() => {});
      } catch {
        // Sessiz geç
      }
    }

    // İlk kare çizildikten sonra açılış ekranını gizle
    if (capPlugins.SplashScreen) {
      setTimeout(() => {
        try {
          capPlugins.SplashScreen.hide().catch(() => {});
        } catch {
          // Sessiz geç
        }
      }, 250);
    }

    // Uygulama arka plana geçince müziği/sesi durdur, dönünce devam ettir
    if (capPlugins.App) {
      capPlugins.App.addListener('appStateChange', ({ isActive }) => {
        sound.handleVisibilityChange(!isActive);
      });

      // Android fiziksel/jest geri tuşu: açık pencereyi kapat, yoksa çift basışla çık
      capPlugins.App.addListener('backButton', () => {
        if (langModalEl && !langModalEl.classList.contains('hidden')) {
          langModalEl.classList.add('hidden');
          return;
        }
        if (ballsModalEl && !ballsModalEl.classList.contains('hidden')) {
          ballsModalEl.classList.add('hidden');
          return;
        }
        if (state.phase === 'gameover') {
          showMainMenu();
          return;
        }
        if (state.phase !== 'menu') {
          showMainMenu();
          return;
        }
        const now = performance.now();
        if (now - lastBackPressAt < 2000) {
          capPlugins.App.exitApp();
        } else {
          lastBackPressAt = now;
          triggerThemeBanner(dict().exitPrompt);
        }
      });
    }
  }

  function applyUiThemeColors() {
    const root = document.documentElement;
    const dark = state.theme.uiBarDark;
    const dotEmpty = [
      Math.max(0, dark[0] - 12),
      Math.max(0, dark[1] - 12),
      Math.max(0, dark[2] - 12),
    ];
    root.style.setProperty('--bar-bg', rgbStr(state.theme.uiBar));
    root.style.setProperty('--bar-bg-dark', rgbStr(dark));
    root.style.setProperty('--bar-highlight', rgbStr(state.theme.uiBarLight));
    root.style.setProperty('--outer-bg', rgbStr(state.theme.outerBg));
    root.style.setProperty('--outer-bg-alt', rgbStr(state.theme.outerBgAlt));
    root.style.setProperty('--dot-empty', rgbStr(dotEmpty));
    syncNativeStatusBar(rgbToHex(state.theme.uiBar));
  }

  function resetGame(keepInMenu = false) {
    state.phase = keepInMenu ? 'menu' : 'aim';
    state.score = 0;
    state.combo = 1;
    state.maxCombo = 1;
    state.holesCleared = 0;
    state.shotsLeft = MAX_SHOTS;
    state.shotsTakenOnHole = 0;
    state.bouncesThisShot = 0;
    state.isNewRecord = false;
    state.hitStop = 0;

    state.targetThemeIdx = 0;
    state.lastThemeIdx = 0;
    state.theme = cloneThemeState(THEMES[0]);
    state.themeBanner = null;
    applyUiThemeColors();

    state.particles.length = 0;
    state.confetti.length = 0;
    state.rings.length = 0;
    state.sunbursts.length = 0;
    state.fireworkQueue.length = 0;
    state.floatingTexts.length = 0;
    state.victoryBanner = null;

    state.drag.active = false;
    state.drag.valid = false;
    state.shake.trauma = 0;
    state.borderFlashes = { left: 0, right: 0, top: 0, bottom: 0 };

    const startX = WORLD_W * 0.5;
    const startY = 0;
    const stage1 = generateStage(1, startX, startY);
    state.stages = [stage1];
    state.currentStageIdx = 0;

    state.ball.x = startX;
    state.ball.y = startY;
    state.ball.vx = 0;
    state.ball.vy = 0;
    state.ball.scale = 1;
    state.ball.trail = [];
    state.ball.vacuumGlow = 0;

    state.camera.y = startY - state.viewH * BALL_ANCHOR_RATIO;
    state.camera.startY = state.camera.y;
    state.camera.targetY = state.camera.y;
    state.camera.scrolling = false;

    gameOverOverlay.classList.add('hidden');
    if (keepInMenu) {
      startHintEl.classList.add('fade-out');
    } else if (!state.hasInteracted) {
      startHintEl.classList.remove('fade-out');
    }

    updateHUD();
  }

  function triggerGameOver() {
    state.phase = 'gameover';
    state.gameOverAt = performance.now();
    state.drag.active = false;
    sound.playGameOver();

    finalScoreEl.textContent = String(state.score);
    finalBestEl.textContent = String(state.bestScore);
    finalHolesEl.textContent = String(state.holesCleared);
    finalComboEl.textContent = `x${state.maxCombo}`;
    newRecordBanner.classList.toggle('hidden', !state.isNewRecord);

    updateMenuStats();
    gameOverOverlay.classList.remove('hidden');
  }

  // --------------------------------------------------------------------------
  // Deliğe Girme & Sonraki Bölüme Geçiş
  // --------------------------------------------------------------------------
  function onBallSunk() {
    const stage = getCurrentStage();
    stage.completed = true;
    stage.hole.vx = 0;

    const isHoleInOne = state.shotsTakenOnHole === 1;
    const isBankShot = state.bouncesThisShot >= 1;

    if (isHoleInOne) {
      state.combo += 1;
      if (state.combo > state.maxCombo) {
        state.maxCombo = state.combo;
      }
    } else {
      state.combo = 1;
    }

    const holePoints = BASE_HOLE_POINTS * state.combo;
    const bankPoints = isBankShot ? BANK_SHOT_BONUS * state.combo : 0;
    const totalGained = holePoints + bankPoints;

    state.score += totalGained;
    state.holesCleared += 1;

    if (state.score > state.bestScore) {
      state.bestScore = state.score;
      state.isNewRecord = true;
      saveBestScore();
    }

    // Kalıcı görev ilerlemesini güncelle ve yeni top açılışını kontrol et
    state.profile.totalHoles += 1;
    if (isHoleInOne) state.profile.totalHoleInOnes += 1;
    if (isBankShot) state.profile.totalBankShots += 1;
    if (state.combo > state.profile.bestCombo) state.profile.bestCombo = state.combo;
    if (state.score > state.profile.bestScore) state.profile.bestScore = state.score;
    if (stage.number + 1 > state.profile.highestHole) {
      state.profile.highestHole = stage.number + 1;
    }
    saveProfile();
    const unlockedNow = checkBallUnlocks(true);

    state.hitStop = isHoleInOne ? (state.combo >= 4 ? 0.05 : 0.038) : 0.02;

    sound.playSink(state.combo, isBankShot, isHoleInOne);
    triggerNativeHaptic(isHoleInOne ? 'HEAVY' : 'MEDIUM');
    addShake(clamp(0.4 + (isHoleInOne ? 0.14 : 0) + Math.min(state.combo, 5) * 0.03, 0.4, 0.72));
    spawnSinkCelebration(stage.hole.x, stage.hole.y, state.combo, isHoleInOne, isBankShot);

    const L = dict();
    if (isHoleInOne) {
      const h = getComboHeadline(state.combo);
      const sub = isBankShot ? `${h.sub} • BANK SHOT!` : h.sub;
      triggerVictoryBanner(h.title, sub, h.bg);
    } else if (isBankShot) {
      triggerVictoryBanner('BANK SHOT!', L.extraPoints(bankPoints), '#4dc9ff');
    } else {
      triggerVictoryBanner(L.holeCleared, `+${totalGained} ${L.points}`, '#fff9e6');
    }

    let textOffset = 0;
    spawnFloatingText(
      stage.hole.x,
      stage.hole.y - 24,
      `+${totalGained}`,
      isHoleInOne ? '#ffd83b' : '#ffffff',
      isHoleInOne ? 24 : 21,
      0
    );
    textOffset += 28;

    if (isHoleInOne) {
      spawnFloatingText(
        stage.hole.x,
        stage.hole.y - 24 - textOffset,
        `HOLE-IN-ONE! x${state.combo}`,
        '#ffd83b',
        16,
        0.06
      );
      textOffset += 24;
    }

    if (isBankShot) {
      spawnFloatingText(
        stage.hole.x,
        stage.hole.y - 24 - textOffset,
        `BANK SHOT! +${bankPoints}`,
        '#4dc9ff',
        15,
        0.12
      );
    }

    state.phase = 'sinking';
    state.sinkAnim.elapsed = 0;
    state.sinkAnim.startX = state.ball.x;
    state.sinkAnim.startY = state.ball.y;
    state.sinkAnim.targetX = stage.hole.x;
    state.sinkAnim.targetY = stage.hole.y;
    state.ball.vx = 0;
    state.ball.vy = 0;

    const nextStage = generateStage(stage.number + 1, stage.hole.x, stage.hole.y);
    state.stages.push(nextStage);

    // 10 delikte bir tema değiştiğinde yumuşak renk geçişi + 2 sn tema & özellik bildirimi
    if (nextStage.themeIdx !== state.lastThemeIdx) {
      state.lastThemeIdx = nextStage.themeIdx;
      state.targetThemeIdx = nextStage.themeIdx;
      if (!unlockedNow) {
        const thId = THEMES[nextStage.themeIdx].id;
        const thInfo = L.themes[thId] || { name: THEMES[nextStage.themeIdx].name, trait: '' };
        triggerThemeBanner(thInfo.name, thInfo.trait);
      }
    }

    updateHUD(true);
  }

  function startCameraScrollToNextStage() {
    state.currentStageIdx += 1;
    const nextStage = getCurrentStage();

    state.shotsLeft = MAX_SHOTS;
    state.shotsTakenOnHole = 0;
    state.bouncesThisShot = 0;

    state.ball.x = nextStage.start.x;
    state.ball.y = nextStage.start.y;
    state.ball.vx = 0;
    state.ball.vy = 0;
    state.ball.trail = [];
    state.ball.scale = 0.05;

    state.phase = 'scrolling';
    state.camera.scrolling = true;
    state.camera.elapsed = 0;
    state.camera.startY = state.camera.y;
    state.camera.targetY = nextStage.start.y - state.viewH * BALL_ANCHOR_RATIO;

    updateHUD();
  }

  // --------------------------------------------------------------------------
  // Fizik Güncelleme (Tema Fiziği, Kombo Vakum, Hareketli Delik Kenar Düzeltmesi)
  // --------------------------------------------------------------------------
  function getEffectiveVacuumRadius() {
    const stage = getCurrentStage();
    const phys = getStagePhysics(stage);
    const comboMult = state.combo >= 3 ? 1.25 : 1.0;
    return VACUUM_RADIUS * comboMult * phys.vacuumMult;
  }

  function stepBallPhysics(dt) {
    const ball = state.ball;
    const stage = getCurrentStage();
    const { obstacles, bounds, hole } = stage;
    const sandBunkers = stage.sandBunkers || [];
    const bumpers = stage.bumpers || [];

    // Haritaya özgü fizik katsayıları (Buz kaygan, Şeker esnek, Uzay düşük yerçekimi vb.)
    const phys = getStagePhysics(stage);
    const bounceRestitution = phys.bounce;
    const baseDragK = DRAG_K * phys.dragMult;
    const baseRollDecel = ROLL_DECEL * phys.rollMult;

    const effVacuumR = getEffectiveVacuumRadius();
    const vacuumPullBoost = (state.combo >= 3 ? 1.24 : 1.0) * phys.vacuumMult;
    const holeVx = hole.moving && !stage.completed ? (hole.vx || 0) : 0;

    const speed = Math.hypot(ball.vx, ball.vy);
    const maxStepDist = BALL_RADIUS * 0.35;
    const subSteps = Math.max(1, Math.ceil((Math.max(speed, Math.abs(holeVx)) * dt) / maxStepDist));
    const subDt = dt / subSteps;

    let bouncedInFrame = false;
    let inSandNow = false;

    for (let s = 0; s < subSteps; s++) {
      // 1) Delik manyetik vakum kontrolü (hareketli deliğe göre bağıl hız + hız eşitleme!)
      const dxH = hole.x - ball.x;
      const dyH = hole.y - ball.y;
      const distH = Math.hypot(dxH, dyH);
      const relVx = ball.vx - holeVx;
      const relVy = ball.vy;
      const relSpd = Math.hypot(relVx, relVy);
      const maxVacSpd = hole.moving ? VACUUM_MAX_SPEED + 85 : VACUUM_MAX_SPEED;
      const inVacuumZone = distH < effVacuumR * 0.96 && relSpd < maxVacSpd;
      let vacuumProximity = 0;

      if (inVacuumZone) {
        vacuumProximity = clamp(1 - distH / effVacuumR, 0.14, 1);
        const slowFactor = 1 - (relSpd / maxVacSpd) * 0.45;
        const basePull = hole.moving ? 360 : 185;
        const pullAccel = (basePull + 760 * vacuumProximity) * slowFactor * vacuumPullBoost;

        if (distH > 0.01) {
          ball.vx += (dxH / distH) * pullAccel * subDt;
          ball.vy += (dyH / distH) * pullAccel * subDt;
        }

        // Hareketli deliğin kenarındaki topu kaçırmaması için deliğin yatay hızını güçlüce eşitle
        if (hole.moving) {
          const matchRate = clamp((12.0 + 14.0 * vacuumProximity) * subDt, 0, 0.72);
          ball.vx += (holeVx - ball.vx) * matchRate;
        }

        const damp = Math.exp(-2.4 * vacuumProximity * subDt);
        ball.vx = holeVx + (ball.vx - holeVx) * damp;
        ball.vy *= damp;

        ball.vacuumGlow = clamp(vacuumProximity * 1.25, 0, 1);
      } else {
        ball.vacuumGlow = Math.max(0, ball.vacuumGlow - subDt * 4);
      }

      // 2) Konumu ilerlet
      ball.x += ball.vx * subDt;
      ball.y += ball.vy * subDt;

      // 3) Deliğe girme kontrolü (hareketli delik için bağıl hızla kesin yakalama!)
      const ndx = hole.x - ball.x;
      const ndy = hole.y - ball.y;
      const ndist = Math.hypot(ndx, ndy);
      const nRelSpd = Math.hypot(ball.vx - holeVx, ball.vy);

      const inSweetSpot = ndist < HOLE_RADIUS * 0.94 && nRelSpd < 500;
      const deadCenterFast = ndist < HOLE_RADIUS * 0.58 && nRelSpd < 720;
      const creepingRim = ndist < HOLE_RADIUS * (hole.moving ? 1.16 : 1.08) && nRelSpd < 130;

      if (inSweetSpot || deadCenterFast || creepingRim) {
        onBallSunk();
        return;
      }

      // 4) Saha sınırları çarpışması (Şeker temasında ekstra esnek sekme!)
      if (ball.x - BALL_RADIUS < PLAY_LEFT) {
        ball.x = PLAY_LEFT + BALL_RADIUS;
        const impact = Math.abs(ball.vx);
        ball.vx = Math.abs(ball.vx) * bounceRestitution;
        handleBounce(ball.x - BALL_RADIUS, ball.y, 1, 0, impact, 'left', null);
        bouncedInFrame = true;
      } else if (ball.x + BALL_RADIUS > PLAY_RIGHT) {
        ball.x = PLAY_RIGHT - BALL_RADIUS;
        const impact = Math.abs(ball.vx);
        ball.vx = -Math.abs(ball.vx) * bounceRestitution;
        handleBounce(ball.x + BALL_RADIUS, ball.y, -1, 0, impact, 'right', null);
        bouncedInFrame = true;
      }

      if (ball.y - BALL_RADIUS < bounds.top) {
        ball.y = bounds.top + BALL_RADIUS;
        const impact = Math.abs(ball.vy);
        ball.vy = Math.abs(ball.vy) * bounceRestitution;
        handleBounce(ball.x, ball.y - BALL_RADIUS, 0, 1, impact, 'top', null);
        bouncedInFrame = true;
      } else if (ball.y + BALL_RADIUS > bounds.bottom) {
        ball.y = bounds.bottom - BALL_RADIUS;
        const impact = Math.abs(ball.vy);
        ball.vy = -Math.abs(ball.vy) * bounceRestitution;
        handleBounce(ball.x, ball.y + BALL_RADIUS, 0, -1, impact, 'bottom', null);
        bouncedInFrame = true;
      }

      // 5) Çok şekilli engel çarpışması (dikdörtgen, daire, eğik kapsül, çokgen/üçgen/elmas)
      for (let i = 0; i < obstacles.length; i++) {
        const ob = obstacles[i];
        const shape = ob.shape || 'rect';
        let hitObs = false;
        let nx = 0;
        let ny = 0;
        let overlap = 0;
        let hx = ball.x;
        let hy = ball.y;

        if (shape === 'circle') {
          const dxC = ball.x - ob.x;
          const dyC = ball.y - ob.y;
          const distSq = dxC * dxC + dyC * dyC;
          const minD = BALL_RADIUS + ob.r;
          if (distSq < minD * minD) {
            const dist = Math.sqrt(distSq);
            nx = dist > 1e-6 ? dxC / dist : 0;
            ny = dist > 1e-6 ? dyC / dist : -1;
            overlap = minD - dist;
            hx = ob.x + nx * ob.r;
            hy = ob.y + ny * ob.r;
            hitObs = true;
          }
        } else if (shape === 'capsule') {
          const cp = closestPointOnSegment(ball.x, ball.y, ob.x1, ob.y1, ob.x2, ob.y2);
          const minD = BALL_RADIUS + ob.r;
          if (cp.distSq < minD * minD) {
            const dist = Math.sqrt(cp.distSq);
            if (dist > 1e-6) {
              nx = (ball.x - cp.x) / dist;
              ny = (ball.y - cp.y) / dist;
            } else {
              const sx = ob.x2 - ob.x1;
              const sy = ob.y2 - ob.y1;
              const sLen = Math.hypot(sx, sy) || 1;
              nx = -sy / sLen;
              ny = sx / sLen;
            }
            overlap = minD - dist;
            hx = cp.x + nx * ob.r;
            hy = cp.y + ny * ob.r;
            hitObs = true;
          }
        } else if (shape === 'poly') {
          const pts = ob.pts;
          let bestDistSq = Infinity;
          let bestCp = null;
          let bestEdgeIdx = 0;
          for (let e = 0; e < pts.length; e++) {
            const a = pts[e];
            const b = pts[(e + 1) % pts.length];
            const cp = closestPointOnSegment(ball.x, ball.y, a.x, a.y, b.x, b.y);
            if (cp.distSq < bestDistSq) {
              bestDistSq = cp.distSq;
              bestCp = cp;
              bestEdgeIdx = e;
            }
          }
          const inside = pointInConvexPoly(ball.x, ball.y, pts);
          if (inside) {
            const cen = polyCentroid(pts);
            const out = getPolyEdgeOutwardNormal(pts, bestEdgeIdx, cen.x, cen.y);
            nx = out.nx;
            ny = out.ny;
            overlap = BALL_RADIUS + Math.sqrt(bestDistSq);
            hx = bestCp.x;
            hy = bestCp.y;
            hitObs = true;
          } else if (bestDistSq < BALL_RADIUS * BALL_RADIUS) {
            const dist = Math.sqrt(bestDistSq);
            if (dist > 1e-6) {
              nx = (ball.x - bestCp.x) / dist;
              ny = (ball.y - bestCp.y) / dist;
            } else {
              const cen = polyCentroid(pts);
              const out = getPolyEdgeOutwardNormal(pts, bestEdgeIdx, cen.x, cen.y);
              nx = out.nx;
              ny = out.ny;
            }
            overlap = BALL_RADIUS - dist;
            hx = bestCp.x;
            hy = bestCp.y;
            hitObs = true;
          }
        } else {
          const closestX = clamp(ball.x, ob.x, ob.x + ob.w);
          const closestY = clamp(ball.y, ob.y, ob.y + ob.h);
          const diffX = ball.x - closestX;
          const diffY = ball.y - closestY;
          const distSq = diffX * diffX + diffY * diffY;

          if (distSq < BALL_RADIUS * BALL_RADIUS) {
            if (distSq > 1e-8) {
              const dist = Math.sqrt(distSq);
              nx = diffX / dist;
              ny = diffY / dist;
              overlap = BALL_RADIUS - dist;
            } else {
              const dLeft = Math.abs(ball.x - ob.x);
              const dRight = Math.abs(ob.x + ob.w - ball.x);
              const dTop = Math.abs(ball.y - ob.y);
              const dBottom = Math.abs(ob.y + ob.h - ball.y);
              const minD = Math.min(dLeft, dRight, dTop, dBottom);
              if (minD === dLeft) {
                nx = -1; ny = 0; overlap = BALL_RADIUS + dLeft;
              } else if (minD === dRight) {
                nx = 1; ny = 0; overlap = BALL_RADIUS + dRight;
              } else if (minD === dTop) {
                nx = 0; ny = -1; overlap = BALL_RADIUS + dTop;
              } else {
                nx = 0; ny = 1; overlap = BALL_RADIUS + dBottom;
              }
            }
            hx = closestX;
            hy = closestY;
            hitObs = true;
          }
        }

        if (hitObs) {
          ball.x += nx * overlap;
          ball.y += ny * overlap;

          const vn = ball.vx * nx + ball.vy * ny;
          if (vn < 0) {
            const impact = -vn;
            ball.vx -= (1 + bounceRestitution) * vn * nx;
            ball.vy -= (1 + bounceRestitution) * vn * ny;
            handleBounce(hx, hy, nx, ny, impact, null, ob);
            bouncedInFrame = true;
          }
        }
      }

      // 6) Dairesel zıplatıcı tamponlar (bumpers — 1.25x hız çarpanı + boing!)
      for (let i = 0; i < bumpers.length; i++) {
        const b = bumpers[i];
        const dxB = ball.x - b.x;
        const dyB = ball.y - b.y;
        const distB = Math.hypot(dxB, dyB);
        const minDist = BALL_RADIUS + b.r;

        if (distB < minDist) {
          const nx = distB > 1e-6 ? dxB / distB : 0;
          const ny = distB > 1e-6 ? dyB / distB : -1;
          ball.x = b.x + nx * (minDist + 0.5);
          ball.y = b.y + ny * (minDist + 0.5);

          const vn = ball.vx * nx + ball.vy * ny;
          if (vn < 0) {
            const rx = ball.vx - 2 * vn * nx;
            const ry = ball.vy - 2 * vn * ny;
            const rLen = Math.hypot(rx, ry) || 1;
            const boostedSpeed = clamp(
              Math.max(rLen * BUMPER_SPEED_MULT, BUMPER_MIN_SPEED),
              BUMPER_MIN_SPEED,
              BUMPER_MAX_SPEED
            );
            ball.vx = (rx / rLen) * boostedSpeed;
            ball.vy = (ry / rLen) * boostedSpeed;

            b.anim = 1;
            b.flash = 1;
            state.bouncesThisShot += 1;
            state.profile.totalBumperHits += 1;
            saveProfile();
            checkBallUnlocks(true);
            sound.playBoing(boostedSpeed);
            triggerNativeHaptic('MEDIUM');
            addShake(0.24);
            spawnBumperBurst(b.x + nx * b.r, b.y + ny * b.r, nx, ny);
            bouncedInFrame = true;
          }
        }
      }

      // 7) Yavaşlatıcı alan kontrolü & tema sürtünmesi (combo >= 3 iken %50 daha az yavaşlatma)
      let subInSand = false;
      for (let i = 0; i < sandBunkers.length; i++) {
        if (pointInSandBunker(ball.x, ball.y, sandBunkers[i])) {
          subInSand = true;
          inSandNow = true;
          break;
        }
      }

      const sandFactor = subInSand ? (state.combo >= 3 ? 0.5 : 1.0) : 0;
      const curDragK = baseDragK + SAND_EXTRA_DRAG * sandFactor;
      const curRollDecel = baseRollDecel + SAND_EXTRA_ROLL * sandFactor;

      // Hareketli delik vakumundayken sürtünmeyi bağıl hıza uygula (delik çekişiyle savaşmasın)
      const refVx = inVacuumZone && hole.moving ? holeVx : 0;
      const decay = Math.exp(-curDragK * subDt);
      ball.vx = refVx + (ball.vx - refVx) * decay;
      ball.vy *= decay;

      const spAfter = Math.hypot(ball.vx - refVx, ball.vy);
      if (spAfter > 0.001) {
        const effectiveRollDecel = inVacuumZone
          ? curRollDecel * (1 - vacuumProximity * 0.92)
          : curRollDecel;
        const reduced = Math.max(0, spAfter - effectiveRollDecel * subDt);
        const ratio = reduced / spAfter;
        ball.vx = refVx + (ball.vx - refVx) * ratio;
        ball.vy *= ratio;
      }
    }

    const finalSpeed = Math.hypot(ball.vx, ball.vy);
    if (inSandNow && finalSpeed > 26) {
      state.sandTimer += dt;
      while (state.sandTimer >= 0.036) {
        state.sandTimer -= 0.036;
        spawnSandGrain(ball.x, ball.y, ball.vx, ball.vy);
      }
    } else {
      state.sandTimer = 0;
    }

    ball.trail.push({ x: ball.x, y: ball.y });
    if (ball.trail.length > 18) {
      ball.trail.shift();
    }

    const distToHole = Math.hypot(hole.x - ball.x, hole.y - ball.y);
    const inStrongVacuum = distToHole < effVacuumR * 0.95;

    if (!bouncedInFrame && finalSpeed <= STOP_SPEED && !inStrongVacuum) {
      ball.vx = 0;
      ball.vy = 0;
      ball.trail.length = 0;

      if (state.shotsLeft <= 0) {
        triggerGameOver();
      } else {
        state.phase = 'aim';
      }
    }
  }

  function handleBounce(hx, hy, nx, ny, impactSpeed, borderSide, obstacle) {
    state.bouncesThisShot += 1;

    if (borderSide) {
      state.borderFlashes[borderSide] = Math.min(1, 0.5 + impactSpeed / 900);
    }
    if (obstacle) {
      obstacle.flash = 1;
    }

    if (impactSpeed > 32) {
      sound.playBounce(impactSpeed);
      if (impactSpeed > 180) triggerNativeHaptic('LIGHT');
      addShake(clamp(impactSpeed / 2500, 0.08, 0.25));
      spawnBounceParticles(hx, hy, nx, ny, impactSpeed);
    }
  }

  // --------------------------------------------------------------------------
  // Ana Güncelleme Döngüsü
  // --------------------------------------------------------------------------
  let lastUiThemeSyncTime = -1;

  function updateThemeTransition(dt) {
    const target = THEMES[state.targetThemeIdx];
    const k = clamp(dt * 2.5, 0, 1);
    const keys = [
      'groundA', 'groundB', 'bankBg', 'bankHighlight', 'shadow',
      'boundLine', 'obsMain', 'obsTop', 'obsBot', 'obsDetail',
      'holeRim', 'flagMain', 'flagAccent',
      'uiBar', 'uiBarDark', 'uiBarLight', 'outerBg', 'outerBgAlt', 'bannerBg',
    ];
    let changed = false;
    for (let i = 0; i < keys.length; i++) {
      const key = keys[i];
      const next = lerpRgb(state.theme[key], target[key], k);
      if (
        next[0] !== state.theme[key][0] ||
        next[1] !== state.theme[key][1] ||
        next[2] !== state.theme[key][2]
      ) {
        state.theme[key] = next;
        changed = true;
      }
    }
    state.theme.id = target.id;
    state.theme.name = target.name;
    state.theme.obstacleStyle = target.obstacleStyle;
    state.theme.decorStyle = target.decorStyle;
    state.theme.ambient = target.ambient;
    state.theme.confetti = target.confetti;
    if (changed && state.time - lastUiThemeSyncTime >= 0.08) {
      lastUiThemeSyncTime = state.time;
      applyUiThemeColors();
    }
  }

  function update(dt) {
    state.time += dt;
    updateThemeTransition(dt);

    // Buz temasında hafif kar yağışı güncellemesi
    if (state.theme.ambient === 'snow') {
      for (let i = 0; i < snowFlakes.length; i++) {
        const sf = snowFlakes[i];
        sf.y += sf.vy * dt;
        if (sf.y > state.viewH + 10) {
          sf.y = -10;
          sf.x = randRange(PLAY_LEFT + 8, PLAY_RIGHT - 8);
        }
      }
    }

    if (state.themeBanner) {
      state.themeBanner.life -= dt;
      if (state.themeBanner.life <= 0) {
        state.themeBanner = null;
      }
    }

    if (state.victoryBanner) {
      state.victoryBanner.life -= dt;
      if (state.victoryBanner.life <= 0) {
        state.victoryBanner = null;
      }
    }

    for (let i = state.fireworkQueue.length - 1; i >= 0; i--) {
      const fw = state.fireworkQueue[i];
      fw.delay -= dt;
      if (fw.delay <= 0) {
        spawnFireworkBurst(fw.x, fw.y, fw.combo);
        state.fireworkQueue.splice(i, 1);
      }
    }

    if (state.shake.trauma > 0) {
      state.shake.trauma = Math.max(0, state.shake.trauma - dt * 2.45);
      const mag = state.shake.trauma * state.shake.trauma * 14;
      state.shake.offsetX = randRange(-mag, mag);
      state.shake.offsetY = randRange(-mag, mag);
    } else {
      state.shake.offsetX = 0;
      state.shake.offsetY = 0;
    }

    const worldPaused = state.hitStop > 0;
    if (state.hitStop > 0) {
      state.hitStop = Math.max(0, state.hitStop - dt);
    }

    for (const side of ['left', 'right', 'top', 'bottom']) {
      if (state.borderFlashes[side] > 0) {
        state.borderFlashes[side] = Math.max(0, state.borderFlashes[side] - dt * 3.8);
      }
    }

    const activeStage = getCurrentStage();
    for (let s = 0; s < state.stages.length; s++) {
      const st = state.stages[s];
      // Tema değiştiğinde önceki tamamlanmış bölümün süs/engellerini yumuşakça kaybet
      if (st.completed && activeStage && st.themeIdx !== activeStage.themeIdx) {
        st.fadeAlpha = Math.max(0, (st.fadeAlpha ?? 1) - dt * 2.0);
      }

      // Hareketli delik yatay sinüs hareketi + anlık hız kaydı (kenar vakumu için)
      if (!worldPaused && st.hole.moving && !st.completed) {
        const prevX = st.hole.x;
        const nextX =
          st.hole.baseX +
          Math.sin(state.time * st.hole.moveSpeed + st.hole.movePhase) * st.hole.moveAmp;
        st.hole.x = nextX;
        st.hole.vx = dt > 1e-5 ? (nextX - prevX) / dt : 0;
      } else {
        st.hole.vx = 0;
      }

      const obs = st.obstacles;
      for (let i = 0; i < obs.length; i++) {
        if (obs[i].flash > 0) {
          obs[i].flash = Math.max(0, obs[i].flash - dt * 4.2);
        }
      }

      const bmps = st.bumpers || [];
      for (let i = 0; i < bmps.length; i++) {
        if (bmps[i].anim > 0) {
          bmps[i].anim = Math.max(0, bmps[i].anim - dt * 3.1);
        }
        if (bmps[i].flash > 0) {
          bmps[i].flash = Math.max(0, bmps[i].flash - dt * 4.5);
        }
      }
    }

    if (
      state.combo >= 2 &&
      (state.phase === 'aim' || state.phase === 'moving')
    ) {
      state.flameTimer += dt;
      // Sabit, hafif alev parçacık hızı (yüksek komboda asla kasma yapmaz)
      const rate = state.phase === 'moving' ? 0.048 : 0.088;
      if (state.flameTimer >= rate) {
        state.flameTimer = 0;
        spawnFlameParticle(state.ball.x, state.ball.y, state.ball.vx, state.ball.vy);
      }
    }

    if (!worldPaused) {
      if (state.phase === 'moving') {
        stepBallPhysics(dt);
      } else if (state.phase === 'sinking') {
        state.sinkAnim.elapsed += dt;
        const t = clamp(state.sinkAnim.elapsed / SINK_ANIM_DURATION, 0, 1);
        const e = easeOutCubic(t);
        state.ball.x = lerp(state.sinkAnim.startX, state.sinkAnim.targetX, e);
        state.ball.y = lerp(state.sinkAnim.startY, state.sinkAnim.targetY, e);
        state.ball.scale = Math.max(0, 1 - e);

        if (state.ball.trail.length > 0) {
          state.ball.trail.shift();
        }

        if (t >= 1) {
          startCameraScrollToNextStage();
        }
      } else if (state.phase === 'scrolling') {
        state.camera.elapsed += dt;
        const t = clamp(state.camera.elapsed / CAMERA_SCROLL_DURATION, 0, 1);
        const e = easeOutCubic(t);
        state.camera.y = lerp(state.camera.startY, state.camera.targetY, e);

        if (t > 0.54) {
          const popT = clamp((t - 0.54) / 0.46, 0, 1);
          state.ball.scale = clamp(easeOutBack(popT), 0, 1.15);
        }

        if (t >= 1) {
          state.camera.y = state.camera.targetY;
          state.camera.scrolling = false;
          state.ball.scale = 1;
          state.phase = 'aim';

          while (state.currentStageIdx > 1) {
            const removed = state.stages.shift();
            if (removed) removed.staticCache = null;
            state.currentStageIdx -= 1;
          }
        }
      } else if (state.phase === 'aim') {
        if (state.ball.trail.length > 0) {
          state.ball.trail.shift();
        }
        // Top hareketli deliğin güzergâhında durmuşsa, delik üstünden geçerken topu çeksin
        if (activeStage && activeStage.hole.moving && !activeStage.completed) {
          const dMove = Math.hypot(
            activeStage.hole.x - state.ball.x,
            activeStage.hole.y - state.ball.y
          );
          if (dMove < getEffectiveVacuumRadius() * 0.9) {
            state.phase = 'moving';
            state.drag.active = false;
            state.drag.valid = false;
          }
        }
        state.ball.vacuumGlow = Math.max(0, state.ball.vacuumGlow - dt * 3);
      }
    }

    for (let i = state.particles.length - 1; i >= 0; i--) {
      const p = state.particles[i];
      p.life -= dt;
      if (p.life <= 0) {
        state.particles.splice(i, 1);
        continue;
      }
      const drag = Math.exp(-p.drag * dt);
      p.vx *= drag;
      p.vy *= drag;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.rot += p.vRot * dt;
    }

    for (let i = state.confetti.length - 1; i >= 0; i--) {
      const c = state.confetti[i];
      c.life -= dt;
      if (c.life <= 0) {
        state.confetti.splice(i, 1);
        continue;
      }
      const drag = Math.exp(-2.1 * dt);
      c.vx *= drag;
      c.vy = c.vy * drag + 230 * dt;
      c.x += c.vx * dt + Math.sin(c.flip) * 18 * dt;
      c.y += c.vy * dt;
      c.rot += c.vRot * dt;
      c.flip += c.vFlip * dt;
    }

    for (let i = state.rings.length - 1; i >= 0; i--) {
      const r = state.rings[i];
      r.life -= dt;
      if (r.life <= 0) {
        state.rings.splice(i, 1);
        continue;
      }
      const prog = 1 - r.life / r.maxLife;
      r.r = lerp(HOLE_RADIUS * 0.5, r.maxR, easeOutCubic(prog));
    }

    for (let i = state.sunbursts.length - 1; i >= 0; i--) {
      const sb = state.sunbursts[i];
      sb.life -= dt;
      if (sb.life <= 0) {
        state.sunbursts.splice(i, 1);
        continue;
      }
      sb.rot += sb.vRot * dt;
    }

    for (let i = state.floatingTexts.length - 1; i >= 0; i--) {
      const ft = state.floatingTexts[i];
      if (ft.delay > 0) {
        ft.delay -= dt;
        continue;
      }
      ft.life -= dt;
      if (ft.life <= 0) {
        state.floatingTexts.splice(i, 1);
        continue;
      }
      ft.y -= 42 * dt;
    }
  }

  // --------------------------------------------------------------------------
  // Çizim Yardımcıları (Tamamen Düz Renkli, Kalın Kenarlı, Sert Gölgeli)
  // --------------------------------------------------------------------------
  function drawRoundedRect(x, y, w, h, r) {
    const rad = Math.min(r, w * 0.5, h * 0.5);
    ctx.beginPath();
    ctx.moveTo(x + rad, y);
    ctx.arcTo(x + w, y, x + w, y + h, rad);
    ctx.arcTo(x + w, y + h, x, y + h, rad);
    ctx.arcTo(x, y + h, x, y, rad);
    ctx.arcTo(x, y, x + w, y, rad);
    ctx.closePath();
  }

  function drawFourPointStar(sz) {
    const inner = sz * 0.36;
    ctx.beginPath();
    ctx.moveTo(0, -sz);
    ctx.lineTo(inner, -inner);
    ctx.lineTo(sz, 0);
    ctx.lineTo(inner, inner);
    ctx.lineTo(0, sz);
    ctx.lineTo(-inner, inner);
    ctx.lineTo(-sz, 0);
    ctx.lineTo(-inner, -inner);
    ctx.closePath();
  }

  // 1) Arka Plan (Izgarasız, canlı düz çimen şeritleri)
  function drawBackground() {
    const th = state.theme;
    const stripeH = 54;
    const worldTop = state.camera.y;
    const firstStripe = Math.floor(worldTop / stripeH);
    const numStripes = Math.ceil(state.viewH / stripeH) + 2;

    for (let i = 0; i < numStripes; i++) {
      const idx = firstStripe + i;
      const screenY = idx * stripeH - worldTop;
      ctx.fillStyle = ((idx % 2) + 2) % 2 === 0 ? rgbStr(th.groundA) : rgbStr(th.groundB);
      ctx.fillRect(PLAY_LEFT, screenY, PLAY_RIGHT - PLAY_LEFT, stripeH + 1);
    }
  }

  // 2) Yan Kenar Banketleri (Çimen kenarlar + kalın kontur + kenar çiçekçikleri)
  function drawArenaBorders(activeStage) {
    const th = state.theme;
    const camY = state.camera.y;

    // Sol ve sağ çimen banket gövdesi
    ctx.fillStyle = rgbStr(th.bankBg);
    ctx.fillRect(0, 0, PLAY_LEFT, state.viewH);
    ctx.fillRect(PLAY_RIGHT, 0, WORLD_W - PLAY_RIGHT, state.viewH);

    // Kenar banketlerinde açık tonlu çalı şeridi (kamera ile kayar)
    const bumpStep = 44;
    const startIdx = Math.floor(camY / bumpStep) - 1;
    const count = Math.ceil(state.viewH / bumpStep) + 3;

    ctx.fillStyle = rgbStr(th.bankHighlight);
    for (let i = 0; i < count; i++) {
      const idx = startIdx + i;
      const sy = idx * bumpStep - camY;
      ctx.beginPath();
      ctx.arc(6, sy + 14, 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(WORLD_W - 6, sy + 32, 9, 0, Math.PI * 2);
      ctx.fill();
    }

    // Banket içi sınırı — kalın koyu kenarlık (çarpınca sarı parlar)
    const drawSideRail = (x, flash) => {
      ctx.save();
      ctx.lineWidth = flash > 0.05 ? 5 : 3.5;
      ctx.strokeStyle = flash > 0.05 ? '#ffd83b' : INK;
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, state.viewH);
      ctx.stroke();
      ctx.restore();
    };
    drawSideRail(PLAY_LEFT, state.borderFlashes.left);
    drawSideRail(PLAY_RIGHT, state.borderFlashes.right);

    // Aktif bölümün üst ve alt tebeşir sınır çizgileri (iOS WKWebView için setLineDash yerine hızlı fillRect)
    if (activeStage && state.phase !== 'scrolling') {
      const topY = activeStage.bounds.top - camY;
      const botY = activeStage.bounds.bottom - camY;
      const defaultCol = rgbStr(th.boundLine);

      const drawBound = (y, flash) => {
        const isFlash = flash > 0.05;
        const h = isFlash ? 4 : 2.6;
        const y0 = y - h * 0.5;
        ctx.fillStyle = isFlash ? '#ffd83b' : defaultCol;
        for (let x = PLAY_LEFT + 6; x < PLAY_RIGHT - 8; x += 18) {
          ctx.fillRect(x, y0, Math.min(10, PLAY_RIGHT - 6 - x), h);
        }
      };
      drawBound(topY, state.borderFlashes.top);
      drawBound(botY, state.borderFlashes.bottom);
    }
  }

  // 3) Tema Süslemeleri (Zeminde çizilir — oyunu ve engelleri asla kapatmaz)
  function drawStageDecor(stage) {
    const decor = stage.decor;
    if (!decor || decor.length === 0) return;

    const th = THEMES[stage.themeIdx] || state.theme;

    for (let i = 0; i < decor.length; i++) {
      const d = decor[i];

      // --- ÇAYIR ---
      if (d.kind === 'tuft') {
        const s = d.scale;
        ctx.save();
        ctx.translate(d.x, d.y);
        ctx.strokeStyle = '#3b9631';
        ctx.lineWidth = 2.4;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(0, 2);
        ctx.lineTo(-4.5 * s, -4.5 * s);
        ctx.moveTo(0, 2);
        ctx.lineTo(0, -6.5 * s);
        ctx.moveTo(0, 2);
        ctx.lineTo(4.5 * s, -4.5 * s);
        ctx.stroke();
        ctx.restore();
      } else if (d.kind === 'flower') {
        ctx.save();
        ctx.translate(d.x, d.y);

        ctx.fillStyle = '#3e9e33';
        ctx.beginPath();
        ctx.ellipse(-d.r * 0.7, d.r * 0.5, d.r * 0.65, d.r * 0.35, -0.4, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.ellipse(d.r * 0.7, d.r * 0.5, d.r * 0.65, d.r * 0.35, 0.4, 0, Math.PI * 2);
        ctx.fill();

        const petals = 5;
        const pDist = d.r * 0.62;
        const pRad = d.r * 0.5;
        ctx.lineWidth = 1.8;
        ctx.strokeStyle = INK;
        ctx.fillStyle = d.petalColor;

        for (let p = 0; p < petals; p++) {
          const ang = d.rot + (Math.PI * 2 * p) / petals;
          ctx.beginPath();
          ctx.arc(Math.cos(ang) * pDist, Math.sin(ang) * pDist, pRad, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        }
        for (let p = 0; p < petals; p++) {
          const ang = d.rot + (Math.PI * 2 * p) / petals;
          ctx.beginPath();
          ctx.arc(Math.cos(ang) * pDist, Math.sin(ang) * pDist, pRad - 0.7, 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.fillStyle = d.centerColor;
        ctx.beginPath();
        ctx.arc(0, 0, d.r * 0.42, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.restore();

      // --- ÇÖL ---
      } else if (d.kind === 'sandPebble') {
        ctx.save();
        ctx.translate(d.x, d.y);
        ctx.strokeStyle = '#d48635';
        ctx.lineWidth = 2.4;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(-d.w * 0.5, 0);
        ctx.quadraticCurveTo(0, -3, d.w * 0.5, 0);
        ctx.stroke();
        if (d.hasDot) {
          ctx.fillStyle = '#c8782b';
          ctx.beginPath();
          ctx.arc(d.w * 0.55, 3, 2, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      } else if (d.kind === 'cactus') {
        const s = d.scale;
        ctx.save();
        ctx.translate(d.x, d.y);
        ctx.scale(s, s);

        // Sert kum gölgesi
        ctx.fillStyle = rgbStr(th.shadow);
        ctx.beginPath();
        ctx.ellipse(0, 4, 10, 4.5, 0, 0, Math.PI * 2);
        ctx.fill();

        ctx.lineWidth = 2.4;
        ctx.strokeStyle = INK;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';

        const drawArm = (dir, yOff) => {
          ctx.beginPath();
          ctx.moveTo(dir * 3, yOff);
          ctx.lineTo(dir * 9.5, yOff);
          ctx.lineTo(dir * 9.5, yOff - 7.5);
          ctx.strokeStyle = INK;
          ctx.lineWidth = 8.4;
          ctx.stroke();
          ctx.strokeStyle = '#43b549';
          ctx.lineWidth = 4.2;
          ctx.stroke();
        };

        drawArm(d.armDir, -6);
        if (d.bothArms) {
          drawArm(-d.armDir, -10);
        }

        // Ana gövde
        ctx.fillStyle = '#48c44e';
        ctx.strokeStyle = INK;
        ctx.lineWidth = 2.4;
        drawRoundedRect(-4.6, -21, 9.2, 24, 4.6);
        ctx.fill();
        ctx.stroke();

        // Açık yeşil dikey şerit vurgusu
        ctx.strokeStyle = '#7be677';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(-1.2, -18);
        ctx.lineTo(-1.2, -2);
        ctx.stroke();

        // Tepede küçük pembe kaktüs çiçeği
        if (d.hasFlower) {
          ctx.fillStyle = '#ff6b9d';
          ctx.strokeStyle = INK;
          ctx.lineWidth = 1.8;
          ctx.beginPath();
          ctx.arc(0, -22, 3.2, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        }
        ctx.restore();

      // --- BUZ ---
      } else if (d.kind === 'iceCrystal') {
        ctx.save();
        ctx.translate(d.x, d.y);
        ctx.rotate(d.rot);
        ctx.strokeStyle = '#d8f4ff';
        ctx.lineWidth = 2.2;
        ctx.lineCap = 'round';
        for (let b = 0; b < 3; b++) {
          const ang = (Math.PI * b) / 3;
          const cx = Math.cos(ang) * d.r;
          const cy = Math.sin(ang) * d.r;
          ctx.beginPath();
          ctx.moveTo(-cx, -cy);
          ctx.lineTo(cx, cy);
          ctx.stroke();
        }
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(0, 0, 2.3, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      } else if (d.kind === 'iceSheen') {
        ctx.save();
        ctx.translate(d.x, d.y);
        ctx.strokeStyle = '#c4ecff';
        ctx.lineWidth = 3;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(-d.len * 0.5, 4);
        ctx.lineTo(d.len * 0.5, -4);
        ctx.stroke();
        ctx.restore();

      // --- ŞEKER ---
      } else if (d.kind === 'sprinkle') {
        ctx.save();
        ctx.translate(d.x, d.y);
        ctx.rotate(d.rot);
        ctx.fillStyle = d.color;
        ctx.strokeStyle = INK;
        ctx.lineWidth = 1.6;
        drawRoundedRect(-5, -2.2, 10, 4.4, 2.2);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      } else if (d.kind === 'peppermint') {
        ctx.save();
        ctx.translate(d.x, d.y);
        ctx.rotate(d.rot);

        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(0, 0, d.r, 0, Math.PI * 2);
        ctx.fill();

        // 3 nane şekeri dilimi
        ctx.fillStyle = d.stripeColor;
        for (let s = 0; s < 3; s++) {
          const a0 = (Math.PI * 2 * s) / 3;
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.arc(0, 0, d.r, a0, a0 + 0.85);
          ctx.closePath();
          ctx.fill();
        }

        ctx.lineWidth = 2;
        ctx.strokeStyle = INK;
        ctx.beginPath();
        ctx.arc(0, 0, d.r, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();

      // --- UZAY ---
      } else if (d.kind === 'spaceStar4') {
        const pulse = 0.82 + 0.18 * Math.sin(state.time * 3 + d.phase);
        ctx.save();
        ctx.translate(d.x, d.y);
        ctx.scale(pulse, pulse);
        ctx.fillStyle = d.color;
        ctx.strokeStyle = INK;
        ctx.lineWidth = 1.6;
        drawFourPointStar(d.r);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      } else if (d.kind === 'spaceDot') {
        ctx.save();
        ctx.fillStyle = d.color;
        ctx.beginPath();
        ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      } else if (d.kind === 'miniPlanet') {
        ctx.save();
        ctx.translate(d.x, d.y);
        ctx.rotate(d.tilt);

        // Gezegen gövdesi
        ctx.fillStyle = d.bodyColor;
        ctx.strokeStyle = INK;
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.arc(0, 0, d.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Halka
        ctx.strokeStyle = INK;
        ctx.lineWidth = 4.6;
        ctx.beginPath();
        ctx.ellipse(0, 0.5, d.r * 1.65, d.r * 0.45, 0, 0, Math.PI * 2);
        ctx.stroke();

        ctx.strokeStyle = d.ringColor;
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.ellipse(0, 0.5, d.r * 1.65, d.r * 0.45, 0, 0, Math.PI * 2);
        ctx.stroke();

        ctx.restore();
      }
    }
  }

  // 4) Tema Bazlı Çok Şekilli Engeller (Dikdörtgen, Daire, Eğik Kapsül, Çokgen/Üçgen/Elmas)
  function tracePolyPath(pts, ox = 0, oy = 0) {
    ctx.beginPath();
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i];
      if (i === 0) ctx.moveTo(p.x + ox, p.y + oy);
      else ctx.lineTo(p.x + ox, p.y + oy);
    }
    ctx.closePath();
  }

  function drawCircleObstacle(ob, style, th, f) {
    ctx.save();
    // 1) Sert alt gölge
    ctx.fillStyle = rgbStr(th.shadow);
    ctx.beginPath();
    ctx.arc(ob.x, ob.y + 6, ob.r, 0, Math.PI * 2);
    ctx.fill();

    // 2) Ana gövde
    ctx.fillStyle = f > 0.08 ? '#fff0a6' : rgbStr(th.obsMain);
    ctx.beginPath();
    ctx.arc(ob.x, ob.y, ob.r, 0, Math.PI * 2);
    ctx.fill();

    // 3) Tema detayları
    if (f <= 0.08) {
      ctx.save();
      ctx.beginPath();
      ctx.arc(ob.x, ob.y, ob.r, 0, Math.PI * 2);
      ctx.clip();

      if (style === 'wood') {
        // Ağaç kütüğü: açık iç halka + yaş halkaları + alt kabuk gölgesi
        ctx.fillStyle = rgbStr(th.obsBot);
        ctx.beginPath();
        ctx.arc(ob.x + ob.r * 0.2, ob.y + ob.r * 0.25, ob.r, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = rgbStr(th.obsTop);
        ctx.beginPath();
        ctx.arc(ob.x, ob.y - 1.5, ob.r * 0.78, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = rgbStr(th.obsDetail);
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(ob.x, ob.y - 1.5, ob.r * 0.52, 0, Math.PI * 2);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(ob.x, ob.y - 1.5, ob.r * 0.22, 0, Math.PI * 2);
        ctx.stroke();
      } else if (style === 'stone') {
        // Çöl kayası
        ctx.fillStyle = rgbStr(th.obsTop);
        ctx.beginPath();
        ctx.arc(ob.x - ob.r * 0.22, ob.y - ob.r * 0.26, ob.r * 0.82, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = rgbStr(th.obsBot);
        ctx.beginPath();
        ctx.arc(ob.x + ob.r * 0.35, ob.y + ob.r * 0.42, ob.r * 0.86, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = rgbStr(th.obsDetail);
        ctx.lineWidth = 2.2;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(ob.x - ob.r * 0.35, ob.y - ob.r * 0.2);
        ctx.lineTo(ob.x + ob.r * 0.05, ob.y + ob.r * 0.12);
        ctx.lineTo(ob.x + ob.r * 0.4, ob.y - ob.r * 0.05);
        ctx.stroke();
      } else if (style === 'ice') {
        // Parlak buz sütunu
        ctx.fillStyle = rgbStr(th.obsBot);
        ctx.beginPath();
        ctx.arc(ob.x + ob.r * 0.3, ob.y + ob.r * 0.34, ob.r * 0.9, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = rgbStr(th.obsTop);
        ctx.beginPath();
        ctx.arc(ob.x - ob.r * 0.28, ob.y - ob.r * 0.28, ob.r * 0.65, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = rgbStr(th.obsDetail);
        ctx.beginPath();
        ctx.moveTo(ob.x - ob.r, ob.y + ob.r * 0.2);
        ctx.lineTo(ob.x + ob.r * 0.2, ob.y - ob.r);
        ctx.lineTo(ob.x + ob.r * 0.62, ob.y - ob.r);
        ctx.lineTo(ob.x - ob.r, ob.y + ob.r * 0.62);
        ctx.closePath();
        ctx.fill();
      } else if (style === 'candy') {
        // Nane şekeri diski (4 dönen beyaz dilim + orta nokta)
        ctx.fillStyle = rgbStr(th.obsTop);
        for (let s = 0; s < 4; s++) {
          const a0 = (Math.PI * 2 * s) / 4 + 0.2;
          ctx.beginPath();
          ctx.moveTo(ob.x, ob.y);
          ctx.arc(ob.x, ob.y, ob.r + 1, a0, a0 + 0.72);
          ctx.closePath();
          ctx.fill();
        }
        ctx.fillStyle = rgbStr(th.obsDetail);
        ctx.beginPath();
        ctx.arc(ob.x, ob.y, ob.r * 0.28, 0, Math.PI * 2);
        ctx.fill();
      } else if (style === 'asteroid') {
        // Yuvarlak uzay asteroidi + kraterler
        ctx.fillStyle = rgbStr(th.obsTop);
        ctx.beginPath();
        ctx.arc(ob.x - ob.r * 0.25, ob.y - ob.r * 0.25, ob.r * 0.78, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = rgbStr(th.obsBot);
        ctx.beginPath();
        ctx.arc(ob.x + ob.r * 0.36, ob.y + ob.r * 0.38, ob.r * 0.85, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = rgbStr(th.obsDetail);
        ctx.beginPath();
        ctx.arc(ob.x - ob.r * 0.28, ob.y + ob.r * 0.14, ob.r * 0.24, 0, Math.PI * 2);
        ctx.arc(ob.x + ob.r * 0.26, ob.y - ob.r * 0.2, ob.r * 0.19, 0, Math.PI * 2);
        ctx.arc(ob.x + ob.r * 0.18, ob.y + ob.r * 0.35, ob.r * 0.14, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    // 4) Kalın koyu kenarlık
    ctx.lineWidth = 3.2;
    ctx.strokeStyle = INK;
    ctx.beginPath();
    ctx.arc(ob.x, ob.y, ob.r, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  function drawCapsuleObstacle(ob, style, th, f) {
    const mx = (ob.x1 + ob.x2) * 0.5;
    const my = (ob.y1 + ob.y2) * 0.5;
    const len = Math.hypot(ob.x2 - ob.x1, ob.y2 - ob.y1);
    const ang = Math.atan2(ob.y2 - ob.y1, ob.x2 - ob.x1);
    const w = len + ob.r * 2;
    const h = ob.r * 2;
    const x0 = -w * 0.5;
    const y0 = -ob.r;

    // 1) Sert alt gölge (dünya uzayında +6px aşağıda)
    ctx.save();
    ctx.translate(mx, my + 6);
    ctx.rotate(ang);
    ctx.fillStyle = rgbStr(th.shadow);
    drawRoundedRect(x0, y0, w, h, ob.r);
    ctx.fill();
    ctx.restore();

    // 2) Ana gövde + tema detayları (lokal eksende yatay kapsül)
    ctx.save();
    ctx.translate(mx, my);
    ctx.rotate(ang);

    ctx.fillStyle = f > 0.08 ? '#fff0a6' : rgbStr(th.obsMain);
    drawRoundedRect(x0, y0, w, h, ob.r);
    ctx.fill();

    if (f <= 0.08) {
      ctx.save();
      drawRoundedRect(x0, y0, w, h, ob.r);
      ctx.clip();

      if (style === 'wood') {
        ctx.fillStyle = rgbStr(th.obsTop);
        ctx.fillRect(x0, y0, w, Math.max(5, h * 0.34));
        ctx.fillStyle = rgbStr(th.obsBot);
        ctx.fillRect(x0, y0 + h - Math.max(4, h * 0.25), w, h * 0.28);

        ctx.strokeStyle = rgbStr(th.obsDetail);
        ctx.lineWidth = 2;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(x0 + ob.r + 8, 1);
        ctx.lineTo(x0 + w - ob.r - 8, 1);
        ctx.stroke();

        ctx.fillStyle = rgbStr(th.obsDetail);
        ctx.beginPath();
        ctx.arc(x0 + ob.r, 0, 2.7, 0, Math.PI * 2);
        ctx.arc(x0 + w - ob.r, 0, 2.7, 0, Math.PI * 2);
        ctx.fill();
      } else if (style === 'stone') {
        ctx.fillStyle = rgbStr(th.obsTop);
        ctx.fillRect(x0, y0, w, Math.max(5, h * 0.34));
        ctx.fillStyle = rgbStr(th.obsBot);
        ctx.fillRect(x0, y0 + h - Math.max(4, h * 0.26), w, h * 0.28);

        ctx.strokeStyle = rgbStr(th.obsDetail);
        ctx.lineWidth = 2.2;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(-len * 0.15, y0 + 2);
        ctx.lineTo(-len * 0.18, 2);
        ctx.lineTo(-len * 0.12, y0 + h - 2);
        ctx.stroke();
      } else if (style === 'ice') {
        ctx.fillStyle = rgbStr(th.obsTop);
        ctx.fillRect(x0, y0, w, Math.max(5, h * 0.34));
        ctx.fillStyle = rgbStr(th.obsBot);
        ctx.fillRect(x0, y0 + h - Math.max(4, h * 0.24), w, h * 0.26);

        ctx.fillStyle = rgbStr(th.obsDetail);
        for (let sx = x0 - h; sx < x0 + w + h; sx += 34) {
          ctx.beginPath();
          ctx.moveTo(sx, y0 + h);
          ctx.lineTo(sx + h * 0.45, y0);
          ctx.lineTo(sx + h * 0.45 + 7, y0);
          ctx.lineTo(sx + 7, y0 + h);
          ctx.closePath();
          ctx.fill();
        }
      } else if (style === 'candy') {
        ctx.fillStyle = rgbStr(th.obsTop);
        const stripeW = 13;
        for (let sx = x0 - h; sx < x0 + w + h; sx += stripeW * 2) {
          ctx.beginPath();
          ctx.moveTo(sx, y0 + h);
          ctx.lineTo(sx + h * 0.72, y0);
          ctx.lineTo(sx + h * 0.72 + stripeW, y0);
          ctx.lineTo(sx + stripeW, y0 + h);
          ctx.closePath();
          ctx.fill();
        }
        ctx.fillStyle = 'rgba(255, 255, 255, 0.42)';
        ctx.fillRect(x0, y0 + 1, w, 4);
      } else if (style === 'asteroid') {
        ctx.fillStyle = rgbStr(th.obsTop);
        ctx.fillRect(x0, y0, w, Math.max(5, h * 0.34));
        ctx.fillStyle = rgbStr(th.obsBot);
        ctx.fillRect(x0, y0 + h - Math.max(4, h * 0.26), w, h * 0.28);

        ctx.fillStyle = rgbStr(th.obsDetail);
        const cCount = clamp(Math.floor(len / 34), 2, 4);
        for (let c = 0; c < cCount; c++) {
          const frac = (c + 0.5) / cCount - 0.5;
          ctx.beginPath();
          ctx.ellipse(frac * len, c % 2 === 0 ? 1 : -1, 4.8, 3.6, 0, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.restore();
    }

    // 3) Kalın koyu kenarlık
    ctx.lineWidth = 3.2;
    ctx.strokeStyle = INK;
    drawRoundedRect(x0, y0, w, h, ob.r);
    ctx.stroke();
    ctx.restore();
  }

  function drawPolyObstacle(ob, style, th, f) {
    const pts = ob.pts;
    const bb = obstacleBBox(ob);
    const cen = polyCentroid(pts);

    ctx.save();
    ctx.lineJoin = 'round';

    // 1) Sert alt gölge
    ctx.fillStyle = rgbStr(th.shadow);
    tracePolyPath(pts, 0, 6);
    ctx.fill();

    // 2) Ana gövde
    ctx.fillStyle = f > 0.08 ? '#fff0a6' : rgbStr(th.obsMain);
    tracePolyPath(pts, 0, 0);
    ctx.fill();

    // 3) Tema detayları (çokgen içine klipli)
    if (f <= 0.08) {
      ctx.save();
      tracePolyPath(pts, 0, 0);
      ctx.clip();

      if (style === 'candy') {
        ctx.fillStyle = rgbStr(th.obsTop);
        const stripeW = 14;
        for (let sx = bb.x - bb.h; sx < bb.x + bb.w + bb.h; sx += stripeW * 2) {
          ctx.beginPath();
          ctx.moveTo(sx, bb.y + bb.h);
          ctx.lineTo(sx + bb.h * 0.72, bb.y);
          ctx.lineTo(sx + bb.h * 0.72 + stripeW, bb.y);
          ctx.lineTo(sx + stripeW, bb.y + bb.h);
          ctx.closePath();
          ctx.fill();
        }
      } else if (style === 'ice') {
        ctx.fillStyle = rgbStr(th.obsTop);
        ctx.fillRect(bb.x, bb.y, bb.w, bb.h * 0.42);
        ctx.fillStyle = rgbStr(th.obsBot);
        ctx.fillRect(bb.x, bb.y + bb.h * 0.68, bb.w, bb.h * 0.34);

        ctx.fillStyle = rgbStr(th.obsDetail);
        for (let sx = bb.x - bb.h; sx < bb.x + bb.w + bb.h; sx += 38) {
          ctx.beginPath();
          ctx.moveTo(sx, bb.y + bb.h);
          ctx.lineTo(sx + bb.h * 0.5, bb.y);
          ctx.lineTo(sx + bb.h * 0.5 + 10, bb.y);
          ctx.lineTo(sx + 10, bb.y + bb.h);
          ctx.closePath();
          ctx.fill();
        }
      } else {
        // Ahşap, Taş ve Asteroit için üst parlak + alt koyu kesim
        ctx.fillStyle = rgbStr(th.obsTop);
        ctx.fillRect(bb.x, bb.y, bb.w, bb.h * 0.38);
        ctx.fillStyle = rgbStr(th.obsBot);
        ctx.fillRect(bb.x, bb.y + bb.h * 0.68, bb.w, bb.h * 0.34);

        // İç parlak elmas/üçgen faset çizgisi
        ctx.fillStyle = rgbStr(th.obsMain);
        ctx.beginPath();
        for (let i = 0; i < pts.length; i++) {
          const ix = lerp(cen.x, pts[i].x, 0.72);
          const iy = lerp(cen.y, pts[i].y, 0.72);
          if (i === 0) ctx.moveTo(ix, iy);
          else ctx.lineTo(ix, iy);
        }
        ctx.closePath();
        ctx.fill();

        if (style === 'wood') {
          ctx.strokeStyle = rgbStr(th.obsDetail);
          ctx.lineWidth = 2;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(cen.x - bb.w * 0.2, cen.y - 3);
          ctx.lineTo(cen.x + bb.w * 0.2, cen.y - 3);
          ctx.moveTo(cen.x - bb.w * 0.14, cen.y + 5);
          ctx.lineTo(cen.x + bb.w * 0.16, cen.y + 5);
          ctx.stroke();
        } else if (style === 'stone') {
          ctx.strokeStyle = rgbStr(th.obsDetail);
          ctx.lineWidth = 2.2;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(cen.x - 10, cen.y - 8);
          ctx.lineTo(cen.x + 2, cen.y + 2);
          ctx.lineTo(cen.x + 12, cen.y - 4);
          ctx.stroke();
        } else if (style === 'asteroid') {
          ctx.fillStyle = rgbStr(th.obsDetail);
          ctx.beginPath();
          ctx.ellipse(cen.x - 7, cen.y - 4, 6, 4.5, 0, 0, Math.PI * 2);
          ctx.ellipse(cen.x + 9, cen.y + 7, 4.5, 3.5, 0, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.restore();
    }

    // 4) Kalın koyu kenarlık
    ctx.lineWidth = 3.2;
    ctx.strokeStyle = INK;
    tracePolyPath(pts, 0, 0);
    ctx.stroke();
    ctx.restore();
  }

  function drawObstacle(ob, style, th) {
    const f = ob.flash || 0;
    const shape = ob.shape || 'rect';
    if (shape === 'circle') {
      drawCircleObstacle(ob, style, th, f);
      return;
    }
    if (shape === 'capsule') {
      drawCapsuleObstacle(ob, style, th, f);
      return;
    }
    if (shape === 'poly') {
      drawPolyObstacle(ob, style, th, f);
      return;
    }

    const rad = style === 'asteroid' ? 11 : 9;

    ctx.save();

    // 1) Altta sert düz gölge (bulanıklık yok)
    ctx.fillStyle = rgbStr(th.shadow);
    drawRoundedRect(ob.x, ob.y + 6, ob.w, ob.h, rad);
    ctx.fill();

    // 2) Ana gövde rengi
    ctx.fillStyle = f > 0.08 ? '#fff0a6' : rgbStr(th.obsMain);
    drawRoundedRect(ob.x, ob.y, ob.w, ob.h, rad);
    ctx.fill();

    // 3) Tema detayları (klip içinde temiz düz çizim)
    if (f <= 0.08) {
      ctx.save();
      drawRoundedRect(ob.x, ob.y, ob.w, ob.h, rad);
      ctx.clip();

      const isVertical = ob.h > ob.w * 1.15;

      if (style === 'wood') {
        // ÇAYIR: Ahşap blok (yatay veya dikey sütuna uyumlu damar + çiviler)
        if (isVertical) {
          ctx.fillStyle = rgbStr(th.obsTop);
          ctx.fillRect(ob.x, ob.y, Math.max(5, ob.w * 0.34), ob.h);
          ctx.fillStyle = rgbStr(th.obsBot);
          ctx.fillRect(ob.x + ob.w - Math.max(4, ob.w * 0.26), ob.y, ob.w * 0.28, ob.h);

          ctx.strokeStyle = rgbStr(th.obsDetail);
          ctx.lineWidth = 2;
          ctx.lineCap = 'round';
          const midX = ob.x + ob.w * 0.54;
          if (ob.h >= 54) {
            ctx.beginPath();
            ctx.moveTo(midX, ob.y + 16);
            ctx.lineTo(midX, ob.y + ob.h * 0.45);
            ctx.moveTo(midX, ob.y + ob.h * 0.58);
            ctx.lineTo(midX, ob.y + ob.h - 16);
            ctx.stroke();
          }
          if (ob.h >= 46) {
            const nailX = ob.x + ob.w * 0.5;
            ctx.fillStyle = rgbStr(th.obsDetail);
            ctx.beginPath();
            ctx.arc(nailX, ob.y + 9, 2.7, 0, Math.PI * 2);
            ctx.arc(nailX, ob.y + ob.h - 9, 2.7, 0, Math.PI * 2);
            ctx.fill();
          }
        } else {
          ctx.fillStyle = rgbStr(th.obsTop);
          ctx.fillRect(ob.x, ob.y, ob.w, Math.max(5, ob.h * 0.34));
          ctx.fillStyle = rgbStr(th.obsBot);
          ctx.fillRect(ob.x, ob.y + ob.h - Math.max(4, ob.h * 0.25), ob.w, ob.h * 0.28);

          ctx.strokeStyle = rgbStr(th.obsDetail);
          ctx.lineWidth = 2;
          ctx.lineCap = 'round';
          const midY = ob.y + ob.h * 0.54;
          if (ob.w >= 54) {
            ctx.beginPath();
            ctx.moveTo(ob.x + 16, midY);
            ctx.lineTo(ob.x + ob.w * 0.44, midY);
            ctx.moveTo(ob.x + ob.w * 0.58, midY);
            ctx.lineTo(ob.x + ob.w - 16, midY);
            ctx.stroke();
          }
          if (ob.w >= 46) {
            const nailY = ob.y + ob.h * 0.5;
            ctx.fillStyle = rgbStr(th.obsDetail);
            ctx.beginPath();
            ctx.arc(ob.x + 9, nailY, 2.7, 0, Math.PI * 2);
            ctx.arc(ob.x + ob.w - 9, nailY, 2.7, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      } else if (style === 'stone') {
        // ÇÖL: Taş blok (yatay veya dikey sütuna uyumlu çatlaklar)
        ctx.fillStyle = rgbStr(th.obsTop);
        ctx.fillRect(ob.x, ob.y, ob.w, Math.max(5, Math.min(10, ob.h * 0.35)));
        ctx.fillStyle = rgbStr(th.obsBot);
        ctx.fillRect(ob.x, ob.y + ob.h - Math.max(5, Math.min(9, ob.h * 0.28)), ob.w, 10);

        ctx.strokeStyle = rgbStr(th.obsDetail);
        ctx.lineWidth = 2.2;
        ctx.lineCap = 'round';
        if (isVertical) {
          const splitY = ob.y + ob.h * 0.42;
          ctx.beginPath();
          ctx.moveTo(ob.x + 3, splitY);
          ctx.lineTo(ob.x + ob.w * 0.55, splitY - 3);
          ctx.lineTo(ob.x + ob.w - 3, splitY + 2);
          ctx.stroke();
        } else {
          if (ob.w >= 65) {
            const splitX = ob.x + ob.w * 0.36;
            ctx.beginPath();
            ctx.moveTo(splitX, ob.y + 3);
            ctx.lineTo(splitX - 3, ob.y + ob.h * 0.55);
            ctx.lineTo(splitX + 2, ob.y + ob.h - 3);
            ctx.stroke();
          }
          if (ob.w >= 115) {
            const splitX2 = ob.x + ob.w * 0.72;
            ctx.beginPath();
            ctx.moveTo(splitX2, ob.y + 4);
            ctx.lineTo(splitX2 + 3, ob.y + ob.h * 0.52);
            ctx.stroke();
          }
        }
        ctx.fillStyle = rgbStr(th.obsDetail);
        ctx.beginPath();
        ctx.arc(ob.x + Math.min(14, ob.w * 0.3), ob.y + ob.h * 0.56, 2.2, 0, Math.PI * 2);
        ctx.arc(ob.x + ob.w - Math.min(16, ob.w * 0.3), ob.y + ob.h * 0.48, 2.5, 0, Math.PI * 2);
        ctx.fill();
      } else if (style === 'ice') {
        // BUZ: Parlak buz bloğu (yatay veya dikey)
        ctx.fillStyle = rgbStr(th.obsTop);
        ctx.fillRect(ob.x, ob.y, ob.w, Math.max(5, Math.min(10, ob.h * 0.32)));
        ctx.fillStyle = rgbStr(th.obsBot);
        ctx.fillRect(ob.x, ob.y + ob.h - Math.max(4, Math.min(8, ob.h * 0.24)), ob.w, 10);

        ctx.fillStyle = rgbStr(th.obsDetail);
        for (let sx = ob.x - ob.h; sx < ob.x + ob.w + ob.h; sx += 36) {
          ctx.beginPath();
          ctx.moveTo(sx, ob.y + ob.h);
          ctx.lineTo(sx + ob.h * 0.45, ob.y);
          ctx.lineTo(sx + ob.h * 0.45 + 8, ob.y);
          ctx.lineTo(sx + 8, ob.y + ob.h);
          ctx.closePath();
          ctx.fill();
        }
      } else if (style === 'candy') {
        // ŞEKER: Çizgili baston şeker bloğu
        ctx.fillStyle = rgbStr(th.obsTop);
        const stripeW = 14;
        for (let sx = ob.x - ob.h; sx < ob.x + ob.w + ob.h; sx += stripeW * 2) {
          ctx.beginPath();
          ctx.moveTo(sx, ob.y + ob.h);
          ctx.lineTo(sx + ob.h * 0.75, ob.y);
          ctx.lineTo(sx + ob.h * 0.75 + stripeW, ob.y);
          ctx.lineTo(sx + stripeW, ob.y + ob.h);
          ctx.closePath();
          ctx.fill();
        }
        ctx.fillStyle = 'rgba(170, 30, 74, 0.24)';
        ctx.fillRect(ob.x, ob.y + ob.h - 5, ob.w, 6);
        ctx.fillStyle = 'rgba(255, 255, 255, 0.45)';
        ctx.fillRect(ob.x, ob.y + 1, ob.w, 4);
      } else if (style === 'asteroid') {
        // UZAY: Asteroit bloğu (uzun eksen boyunca krater dağılımı)
        ctx.fillStyle = rgbStr(th.obsTop);
        ctx.fillRect(ob.x, ob.y, ob.w, Math.max(5, Math.min(10, ob.h * 0.34)));
        ctx.fillStyle = rgbStr(th.obsBot);
        ctx.fillRect(ob.x, ob.y + ob.h - Math.max(5, Math.min(9, ob.h * 0.26)), ob.w, 10);

        const major = Math.max(ob.w, ob.h);
        const craterCount = clamp(Math.floor(major / 32), 2, 5);
        for (let c = 0; c < craterCount; c++) {
          const frac = (c + 0.5) / craterCount;
          const cx = isVertical
            ? ob.x + ob.w * (c % 2 === 0 ? 0.52 : 0.46)
            : ob.x + frac * ob.w;
          const cy = isVertical
            ? ob.y + frac * ob.h
            : ob.y + ob.h * (c % 2 === 0 ? 0.52 : 0.46);
          const rx = c % 2 === 0 ? 5.6 : 4.2;
          const ry = c % 2 === 0 ? 4.2 : 3.2;

          ctx.fillStyle = rgbStr(th.obsDetail);
          ctx.beginPath();
          ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
          ctx.fill();

          ctx.strokeStyle = rgbStr(th.obsTop);
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.ellipse(cx, cy + 0.6, rx - 0.8, ry - 0.8, 0, 0.2, Math.PI - 0.2);
          ctx.stroke();
        }
      }

      ctx.restore();
    }

    // 4) Kalın koyu kenarlık
    ctx.lineWidth = 3.2;
    ctx.strokeStyle = INK;
    drawRoundedRect(ob.x, ob.y, ob.w, ob.h, rad);
    ctx.stroke();

    ctx.restore();
  }

  // 5) Bayraklı Hedef Delik (Arka plandan net ayrılan kalın konturlu delik + dalgalanan bayrak)
  function drawHole(x, y, isTarget, isCompleted) {
    const th = state.theme;

    ctx.save();

    // Yavaş yaklaşan top için manyetik vakum çizgisi (combo >= 3 iken +%25 büyük)
    if (isTarget) {
      const vac = state.ball.vacuumGlow;
      if (vac > 0.04) {
        const effVacuumR = getEffectiveVacuumRadius();
        ctx.save();
        ctx.beginPath();
        ctx.arc(x, y, effVacuumR, 0, Math.PI * 2);
        ctx.strokeStyle = state.combo >= 3 ? '#ffd83b' : '#fff9d6';
        ctx.lineWidth = state.combo >= 3 ? 3 : 2.5;
        ctx.setLineDash([6, 6]);
        ctx.lineDashOffset = -state.time * 28;
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.restore();
      }
    }

    // Delik etrafı parlak çimen çerçevesi (hedefi anında belli eder)
    if (isTarget) {
      ctx.fillStyle = rgbStr(th.holeRim);
      ctx.beginPath();
      ctx.arc(x, y, HOLE_RADIUS + 6, 0, Math.PI * 2);
      ctx.fill();
    }

    // Delik içi koyu çukur
    ctx.fillStyle = isCompleted ? rgbStr(th.shadow) : INK;
    ctx.beginPath();
    ctx.arc(x, y, HOLE_RADIUS, 0, Math.PI * 2);
    ctx.fill();

    // Çukur derinlik hissi (ctx.clip olmadan iOS WKWebView'da sıfır kasma)
    if (!isCompleted) {
      ctx.fillStyle = '#3a3538';
      ctx.beginPath();
      ctx.arc(x, y, HOLE_RADIUS - 2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#171415';
      ctx.beginPath();
      ctx.arc(x, y + 2.6, HOLE_RADIUS - 3.8, 0, Math.PI * 2);
      ctx.fill();
    }

    // Net kalın koyu delik kenarlığı + beyaz ince iç halka
    ctx.lineWidth = isTarget ? 3.4 : 2.4;
    ctx.strokeStyle = isTarget ? '#ffffff' : rgbStr(th.bankBg);
    ctx.beginPath();
    ctx.arc(x, y, HOLE_RADIUS + 1.5, 0, Math.PI * 2);
    ctx.stroke();

    ctx.lineWidth = 2.8;
    ctx.strokeStyle = INK;
    ctx.beginPath();
    ctx.arc(x, y, HOLE_RADIUS + 3.2, 0, Math.PI * 2);
    ctx.stroke();

    // Aktif delik bayrağı!
    if (isTarget) {
      const poleBaseX = x + 1;
      const poleBaseY = y - 2;
      const poleTopY = poleBaseY - 40;
      const wave = Math.sin(state.time * 5.2) * 3.2;

      // Dalgalanan tombul bayrak kumaşı (kalın koyu kenarlı)
      ctx.beginPath();
      ctx.moveTo(poleBaseX + 1, poleTopY + 3);
      ctx.quadraticCurveTo(
        poleBaseX + 14,
        poleTopY + 5 + wave * 0.6,
        poleBaseX + 28,
        poleTopY + 10 + wave
      );
      ctx.quadraticCurveTo(
        poleBaseX + 14,
        poleTopY + 18 + wave * 0.5,
        poleBaseX + 1,
        poleTopY + 20
      );
      ctx.closePath();

      ctx.fillStyle = rgbStr(th.flagMain);
      ctx.fill();

      // Bayrak üst parlak vurgu şeridi (clip olmadan hafif çizim)
      ctx.beginPath();
      ctx.moveTo(poleBaseX + 3, poleTopY + 6);
      ctx.quadraticCurveTo(
        poleBaseX + 13,
        poleTopY + 7.5 + wave * 0.55,
        poleBaseX + 23,
        poleTopY + 11 + wave * 0.85
      );
      ctx.strokeStyle = rgbStr(th.flagAccent);
      ctx.lineWidth = 3.4;
      ctx.lineCap = 'round';
      ctx.stroke();

      // Bayrak dış koyu konturu
      ctx.beginPath();
      ctx.moveTo(poleBaseX + 1, poleTopY + 3);
      ctx.quadraticCurveTo(
        poleBaseX + 14,
        poleTopY + 5 + wave * 0.6,
        poleBaseX + 28,
        poleTopY + 10 + wave
      );
      ctx.quadraticCurveTo(
        poleBaseX + 14,
        poleTopY + 18 + wave * 0.5,
        poleBaseX + 1,
        poleTopY + 20
      );
      ctx.closePath();
      ctx.lineWidth = 2.8;
      ctx.lineJoin = 'round';
      ctx.strokeStyle = INK;
      ctx.stroke();

      // Bayrak direği (koyu kontur + beyaz gövde)
      ctx.lineCap = 'round';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 6.2;
      ctx.beginPath();
      ctx.moveTo(poleBaseX, poleBaseY);
      ctx.lineTo(poleBaseX, poleTopY);
      ctx.stroke();

      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(poleBaseX, poleBaseY);
      ctx.lineTo(poleBaseX, poleTopY);
      ctx.stroke();

      // Direk tepesinde sarı topuz
      ctx.fillStyle = '#ffd83b';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.arc(poleBaseX, poleTopY - 1, 4.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    ctx.restore();
  }

  // Yavaşlatıcı Zemin Alanları — Temaya Uyumlu (Etkisi Aynı Kalır)
  // Çayır & Çöl: Kum | Buz: Kar Yığını | Şeker: Karamel | Uzay: Krater Tozu
  function drawSandBunker(bunker, stageTheme) {
    const style = stageTheme.hazardStyle || 'sand';
    const fillCol = stageTheme.hazardFill || '#f4cb62';
    const rimCol = stageTheme.hazardRim || '#d6a33e';
    const detailCol = stageTheme.hazardDetail || '#be8728';

    ctx.save();
    ctx.translate(bunker.x, bunker.y);

    if (style === 'snow') {
      // BUZ: Tombul kar yığını (altta hafif mavi gölge + kabarık beyaz kar)
      ctx.fillStyle = rgbStr(stageTheme.shadow);
      ctx.beginPath();
      ctx.ellipse(0, 3.5, bunker.rx, bunker.ry, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = fillCol;
      ctx.beginPath();
      ctx.ellipse(0, 0, bunker.rx, bunker.ry, 0, 0, Math.PI * 2);
      ctx.fill();

      // Alt kıvrımda açık buz mavisi kar gölgesi
      ctx.save();
      ctx.beginPath();
      ctx.ellipse(0, 0, bunker.rx, bunker.ry, 0, 0, Math.PI * 2);
      ctx.clip();
      ctx.fillStyle = rimCol;
      ctx.beginPath();
      ctx.ellipse(0, bunker.ry * 0.72, bunker.rx * 1.05, bunker.ry * 0.58, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Kar tanesi ve yumuşak kar kabarcığı detayları
      ctx.fillStyle = detailCol;
      for (let i = 0; i < bunker.dots.length; i++) {
        const d = bunker.dots[i];
        ctx.beginPath();
        ctx.arc(d.ox, d.oy, d.r, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (style === 'caramel') {
      // ŞEKER: Parlak yapışkan karamel havuzu
      ctx.fillStyle = fillCol;
      ctx.beginPath();
      ctx.ellipse(0, 0, bunker.rx, bunker.ry, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.save();
      ctx.beginPath();
      ctx.ellipse(0, 0, bunker.rx, bunker.ry, 0, 0, Math.PI * 2);
      ctx.clip();
      // Kenar derin karamel gölgesi
      ctx.fillStyle = rimCol;
      ctx.beginPath();
      ctx.ellipse(0, -bunker.ry * 0.82, bunker.rx * 1.06, bunker.ry * 0.55, 0, 0, Math.PI * 2);
      ctx.fill();
      // Parlak kremamsı karamel ışık yayları
      ctx.strokeStyle = detailCol;
      ctx.lineWidth = 3.2;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.ellipse(-bunker.rx * 0.22, -bunker.ry * 0.16, bunker.rx * 0.42, bunker.ry * 0.3, -0.15, Math.PI * 1.15, Math.PI * 1.78);
      ctx.stroke();
      ctx.restore();

      // Küçük parlak karamel baloncukları
      ctx.fillStyle = detailCol;
      for (let i = 0; i < Math.min(6, bunker.dots.length); i++) {
        const d = bunker.dots[i];
        ctx.beginPath();
        ctx.arc(d.ox * 0.85, d.oy * 0.85, d.r + 0.5, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (style === 'craterDust') {
      // UZAY: Krater tozu (gömülü ay tozu çukuru + küçük krater halkaları)
      ctx.fillStyle = fillCol;
      ctx.beginPath();
      ctx.ellipse(0, 0, bunker.rx, bunker.ry, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.save();
      ctx.beginPath();
      ctx.ellipse(0, 0, bunker.rx, bunker.ry, 0, 0, Math.PI * 2);
      ctx.clip();
      ctx.fillStyle = rimCol;
      ctx.beginPath();
      ctx.ellipse(0, -bunker.ry * 0.78, bunker.rx * 1.05, bunker.ry * 0.58, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Küçük krater izleri ve ay tozu tanecikleri
      for (let i = 0; i < bunker.dots.length; i++) {
        const d = bunker.dots[i];
        if (i < 3) {
          ctx.fillStyle = rimCol;
          ctx.strokeStyle = detailCol;
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.ellipse(d.ox * 0.75, d.oy * 0.75, d.r * 2.1, d.r * 1.4, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        } else {
          ctx.fillStyle = detailCol;
          ctx.beginPath();
          ctx.arc(d.ox, d.oy, d.r, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    } else {
      // ÇAYIR & ÇÖL: Kum havuzu
      ctx.fillStyle = fillCol;
      ctx.beginPath();
      ctx.ellipse(0, 0, bunker.rx, bunker.ry, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.save();
      ctx.beginPath();
      ctx.ellipse(0, 0, bunker.rx, bunker.ry, 0, 0, Math.PI * 2);
      ctx.clip();
      ctx.fillStyle = rimCol;
      ctx.beginPath();
      ctx.ellipse(0, -bunker.ry * 0.85, bunker.rx * 1.05, bunker.ry * 0.55, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      ctx.fillStyle = detailCol;
      for (let i = 0; i < bunker.dots.length; i++) {
        const d = bunker.dots[i];
        ctx.beginPath();
        ctx.arc(d.ox, d.oy, d.r, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Kalın koyu kenarlık (tüm temalarda ortak çizgi film stili)
    ctx.lineWidth = 2.8;
    ctx.strokeStyle = INK;
    ctx.beginPath();
    ctx.ellipse(0, 0, bunker.rx, bunker.ry, 0, 0, Math.PI * 2);
    ctx.stroke();

    ctx.restore();
  }

  // Zıplatıcı Tampon / Bumper (Dairesel, yaylı, squash & stretch animasyonlu)
  function drawBumper(b) {
    const a = b.anim || 0;
    const f = b.flash || 0;
    // Yaylı büyüme-küçülme (squash & stretch) dalgası
    const wave = a > 0 ? Math.sin((1 - a) * Math.PI * 3) * a * 0.28 : 0;
    const scaleX = 1 + wave;
    const scaleY = 1 - wave * 0.72;

    ctx.save();
    ctx.translate(b.x, b.y);

    // Sert alt gölge
    ctx.fillStyle = rgbStr(state.theme.shadow);
    ctx.beginPath();
    ctx.ellipse(0, 5.5, b.r * scaleX, b.r * 0.92 * scaleY, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.scale(scaleX, scaleY);

    // Dış yaylı lastik halka
    ctx.fillStyle = f > 0.1 ? '#ffffff' : '#ff5268';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.arc(0, 0, b.r, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Orta sarı yay kapağı
    ctx.fillStyle = f > 0.1 ? '#fff7b2' : '#ffd83b';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.arc(0, 0, b.r * 0.68, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Merkezde parlak beyaz yıldız simgesi
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.6;
    drawFourPointStar(b.r * 0.42);
    ctx.fill();
    ctx.stroke();

    ctx.restore();
  }

  // Hareketli delik yatay ray kanalı
  function drawMovingHoleTrack(hole, th) {
    if (!hole.moving) return;
    const leftX = hole.baseX - hole.moveAmp;
    const rightX = hole.baseX + hole.moveAmp;

    ctx.save();
    // Ray kanalı koyu dış çizgisi
    ctx.lineCap = 'round';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 11;
    ctx.beginPath();
    ctx.moveTo(leftX, hole.y);
    ctx.lineTo(rightX, hole.y);
    ctx.stroke();

    // Ray iç düz dolgu
    ctx.strokeStyle = rgbStr(th.shadow);
    ctx.lineWidth = 5.5;
    ctx.beginPath();
    ctx.moveTo(leftX, hole.y);
    ctx.lineTo(rightX, hole.y);
    ctx.stroke();

    // İki uçta küçük durdurucu noktalar
    ctx.fillStyle = '#ffd83b';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(leftX, hole.y, 4.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(rightX, hole.y, 4.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  // Bölüm içi sabit katman önbelleği (süsler + yavaşlatıcı havuzlar + engeller tek drawImage ile çizilir!)
  function getStageStaticCache(stage, stageTheme) {
    if (stage.staticCache) return stage.staticCache;
    if (typeof document === 'undefined' || !document.createElement) return null;

    const topY = Math.floor(stage.bounds.top - 24);
    const botY = Math.ceil(stage.bounds.bottom + 24);
    const h = Math.max(1, botY - topY);
    const cacheScale = Math.min(Math.max(state.dpr || 1.5, 1.5), 2);

    const off = document.createElement('canvas');
    off.width = Math.round(WORLD_W * cacheScale);
    off.height = Math.round(h * cacheScale);
    const offCtx = off.getContext('2d');
    if (!offCtx) return null;

    const prevCtx = ctx;
    ctx = offCtx;
    try {
      ctx.save();
      ctx.scale(cacheScale, cacheScale);
      ctx.translate(0, -topY);

      drawStageDecor(stage);

      const bunkers = stage.sandBunkers || [];
      for (let i = 0; i < bunkers.length; i++) {
        drawSandBunker(bunkers[i], stageTheme);
      }

      for (let i = 0; i < stage.obstacles.length; i++) {
        const ob = stage.obstacles[i];
        const savedFlash = ob.flash;
        ob.flash = 0;
        drawObstacle(ob, stageTheme.obstacleStyle, stageTheme);
        ob.flash = savedFlash;
      }

      ctx.restore();
    } finally {
      ctx = prevCtx;
    }

    stage.staticCache = { canvas: off, topY, h };
    return stage.staticCache;
  }

  function drawStage(stage, isActive) {
    const stageTheme = THEMES[stage.themeIdx] || state.theme;
    const alpha = stage.fadeAlpha ?? 1;

    // Tema geçişinde eski bölümün süs ve engelleri yumuşakça kaybolur
    if (alpha > 0.01) {
      ctx.save();
      ctx.globalAlpha = alpha;

      // 1-3) Süslemeler + kum/kar/karamel havuzları + statik engeller (önbellekten tek drawImage!)
      const cache = getStageStaticCache(stage, stageTheme);
      if (cache) {
        ctx.drawImage(cache.canvas, 0, cache.topY, WORLD_W, cache.h);
        // Çarpma anında parlayan engelleri yalnızca kısa flaş süresince üstüne çiz
        for (let i = 0; i < stage.obstacles.length; i++) {
          if (stage.obstacles[i].flash > 0.08) {
            drawObstacle(stage.obstacles[i], stageTheme.obstacleStyle, stageTheme);
          }
        }
      } else {
        drawStageDecor(stage);
        const bunkers = stage.sandBunkers || [];
        for (let i = 0; i < bunkers.length; i++) {
          drawSandBunker(bunkers[i], stageTheme);
        }
        for (let i = 0; i < stage.obstacles.length; i++) {
          drawObstacle(stage.obstacles[i], stageTheme.obstacleStyle, stageTheme);
        }
      }

      // 4) Zıplatıcı tamponlar (9. delikten itibaren)
      const bumpers = stage.bumpers || [];
      for (let i = 0; i < bumpers.length; i++) {
        drawBumper(bumpers[i]);
      }

      // 5) Hareketli delik rayı (12. delikten itibaren)
      if (stage.hole.moving && !stage.completed) {
        drawMovingHoleTrack(stage.hole, state.theme);
      }

      ctx.restore();
    }

    // 6) Hedef delik (bayraklı) — yeni başlangıç noktası olduğundan net kalır
    drawHole(stage.hole.x, stage.hole.y, isActive && !stage.completed, stage.completed);
  }

  // Buz teması için hafif, oyunu kapatmayan kar yağışı
  function drawAmbientWeather() {
    if (state.theme.ambient !== 'snow') return;
    ctx.save();
    for (let i = 0; i < snowFlakes.length; i++) {
      const sf = snowFlakes[i];
      const sx = clamp(
        sf.x + Math.sin(state.time * sf.swaySpd + sf.phase) * sf.swayAmp,
        PLAY_LEFT + 5,
        PLAY_RIGHT - 5
      );
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = '#6dbbe6';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(sx, sf.y, sf.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();
  }

  // 6) Kesikli Nişan Çizgisi (Kalın konturlu, yeşil zeminde net okunur)
  function drawAimGuide() {
    if (!state.drag.active || state.phase !== 'aim') return;

    const ball = state.ball;
    const stage = getCurrentStage();
    const { power, dirX, dirY, valid } = state.drag;

    if (!valid) {
      ctx.save();
      ctx.beginPath();
      ctx.arc(ball.x, ball.y, BALL_RADIUS + 9, 0, Math.PI * 2);
      ctx.strokeStyle = INK;
      ctx.lineWidth = 3;
      ctx.setLineDash([5, 5]);
      ctx.stroke();
      ctx.restore();
      return;
    }

    let aimColor;
    if (power < 0.45) {
      aimColor = '#ffffff';
    } else if (power < 0.8) {
      aimColor = '#ffd83b';
    } else {
      aimColor = '#ff5a5f';
    }

    // Aktif haritanın fiziksel sürtünmesine göre gerçek durma mesafesinin İLK ÜÇTE BİRİ (1/3)
    const predictedSpeed = computeLaunchSpeed(power);
    const physicalStopDist = computeStoppingDistance(predictedSpeed, stage);
    const maxPreviewDist = physicalStopDist / 3;
    const ray = castCircleRay(
      ball.x,
      ball.y,
      dirX,
      dirY,
      maxPreviewDist,
      stage.obstacles,
      stage.bounds,
      BALL_RADIUS,
      stage.bumpers || []
    );

    ctx.save();

    // 1) Top etrafında tombul güç halkası (koyu dış çizgi + canlı dolgu)
    const arcR = BALL_RADIUS + 11;
    const startA = -Math.PI * 0.5;
    const endA = startA + Math.PI * 2 * power;
    ctx.lineCap = 'round';

    ctx.beginPath();
    ctx.arc(ball.x, ball.y, arcR, startA, endA);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 7;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(ball.x, ball.y, arcR, startA, endA);
    ctx.strokeStyle = aimColor;
    ctx.lineWidth = 3.4;
    ctx.stroke();

    // 2) İlk sekme noktasına kadar kesikli nişan noktaları (konturlu)
    const startDist = BALL_RADIUS + 10;
    const totalLen = Math.max(0, ray.dist - startDist);
    const step = 15;
    const animOffset = (state.time * 42) % step;

    for (let d = animOffset; d < totalLen; d += step) {
      const px = ball.x + dirX * (startDist + d);
      const py = ball.y + dirY * (startDist + d);
      const t = d / Math.max(1, totalLen);
      const dotR = lerp(4.2, 2.7, t);

      ctx.fillStyle = aimColor;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(px, py, dotR, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    // 3) Sekme noktasında net nişangâh ve yansıma yönü
    if (ray.hit) {
      ctx.beginPath();
      ctx.arc(ray.x, ray.y, BALL_RADIUS, 0, Math.PI * 2);
      ctx.strokeStyle = INK;
      ctx.lineWidth = 4.2;
      ctx.stroke();
      ctx.strokeStyle = aimColor;
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.fillStyle = aimColor;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(ray.x, ray.y, 4.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Kısa yansıma yönü çizgisi (toplam önizleme yolun ilk 1/3'ünü aşmaz)
      const dot = dirX * ray.nx + dirY * ray.ny;
      const rx = dirX - 2 * dot * ray.nx;
      const ry = dirY - 2 * dot * ray.ny;
      const stubLen = Math.min(28, Math.max(0, maxPreviewDist - ray.dist));

      if (stubLen > 5) {
        ctx.lineCap = 'round';
        ctx.setLineDash([5, 6]);
        ctx.strokeStyle = INK;
        ctx.lineWidth = 4.8;
        ctx.beginPath();
        ctx.moveTo(ray.x, ray.y);
        ctx.lineTo(ray.x + rx * stubLen, ray.y + ry * stubLen);
        ctx.stroke();

        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(ray.x, ray.y);
        ctx.lineTo(ray.x + rx * stubLen, ray.y + ry * stubLen);
        ctx.stroke();
        ctx.setLineDash([]);
      }
    }

    // 4) Geri çekme sapan kolu
    const backLen = power * 42;
    const bx = ball.x - dirX * backLen;
    const by = ball.y - dirY * backLen;

    ctx.strokeStyle = INK;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(ball.x, ball.y);
    ctx.lineTo(bx, by);
    ctx.stroke();

    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(ball.x, ball.y);
    ctx.lineTo(bx, by);
    ctx.stroke();

    ctx.fillStyle = aimColor;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(bx, by, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.restore();
  }

  // 7) Görevlerle Açılan 12 Farklı Tombul Çizgi Film Topu Çizicisi
  function drawBallSkin(c, cx, cy, r, skinId, isFire) {
    c.save();

    if (skinId === 'soccer') {
      // Futbol Topu (beyaz gövde + koyu beşgen yamalar ve dikişler)
      c.fillStyle = '#ffffff';
      c.beginPath();
      c.arc(cx, cy, r, 0, Math.PI * 2);
      c.fill();

      c.save();
      c.beginPath();
      c.arc(cx, cy, r, 0, Math.PI * 2);
      c.clip();

      // Hafif alt gölge hilali
      c.fillStyle = '#dbe4ee';
      c.beginPath();
      c.arc(cx + r * 0.34, cy + r * 0.38, r * 0.96, 0, Math.PI * 2);
      c.fill();

      // 5 dikiş çizgisi + kenar siyah yamaları
      c.strokeStyle = INK;
      c.lineWidth = Math.max(1.2, r * 0.13);
      for (let i = 0; i < 5; i++) {
        const ang = -Math.PI * 0.5 + (Math.PI * 2 * i) / 5;
        const px = cx + Math.cos(ang) * r * 0.42;
        const py = cy + Math.sin(ang) * r * 0.42;
        const ex = cx + Math.cos(ang) * r * 1.05;
        const ey = cy + Math.sin(ang) * r * 1.05;
        c.beginPath();
        c.moveTo(px, py);
        c.lineTo(ex, ey);
        c.stroke();

        // Kenar yama
        c.fillStyle = '#2b282c';
        c.beginPath();
        c.arc(cx + Math.cos(ang) * r * 1.02, cy + Math.sin(ang) * r * 1.02, r * 0.34, 0, Math.PI * 2);
        c.fill();
      }

      // Merkez siyah beşgen
      c.fillStyle = '#2b282c';
      c.beginPath();
      for (let i = 0; i < 5; i++) {
        const ang = -Math.PI * 0.5 + (Math.PI * 2 * i) / 5;
        const vx = cx + Math.cos(ang) * r * 0.44;
        const vy = cy + Math.sin(ang) * r * 0.44;
        if (i === 0) c.moveTo(vx, vy);
        else c.lineTo(vx, vy);
      }
      c.closePath();
      c.fill();
      c.restore();
    } else if (skinId === 'basketball') {
      // Basketbol Topu (canlı turuncu + karakteristik kavisli çizgiler)
      c.fillStyle = '#ff7e29';
      c.beginPath();
      c.arc(cx, cy, r, 0, Math.PI * 2);
      c.fill();

      c.save();
      c.beginPath();
      c.arc(cx, cy, r, 0, Math.PI * 2);
      c.clip();

      c.fillStyle = '#d95514';
      c.beginPath();
      c.arc(cx + r * 0.35, cy + r * 0.38, r * 0.96, 0, Math.PI * 2);
      c.fill();

      c.strokeStyle = INK;
      c.lineWidth = Math.max(1.4, r * 0.15);
      // Yatay ve dikey ana çizgiler
      c.beginPath();
      c.moveTo(cx - r, cy);
      c.lineTo(cx + r, cy);
      c.moveTo(cx, cy - r);
      c.lineTo(cx, cy + r);
      c.stroke();

      // Sol ve sağ yan kavisler
      c.beginPath();
      c.arc(cx - r * 0.95, cy, r * 0.72, -1.1, 1.1);
      c.stroke();
      c.beginPath();
      c.arc(cx + r * 0.95, cy, r * 0.72, Math.PI - 1.1, Math.PI + 1.1);
      c.stroke();

      // Üst parlama
      c.fillStyle = '#ffb56b';
      c.beginPath();
      c.ellipse(cx - r * 0.3, cy - r * 0.34, r * 0.24, r * 0.14, -0.5, 0, Math.PI * 2);
      c.fill();
      c.restore();
    } else if (skinId === 'eightball') {
      // 8 Numara Bilardo Topu
      c.fillStyle = '#332f38';
      c.beginPath();
      c.arc(cx, cy, r, 0, Math.PI * 2);
      c.fill();

      c.save();
      c.beginPath();
      c.arc(cx, cy, r, 0, Math.PI * 2);
      c.clip();
      c.fillStyle = '#1b181f';
      c.beginPath();
      c.arc(cx + r * 0.32, cy + r * 0.36, r * 0.96, 0, Math.PI * 2);
      c.fill();

      // Üst küçük parlama
      c.fillStyle = '#6c6675';
      c.beginPath();
      c.ellipse(cx - r * 0.36, cy - r * 0.42, r * 0.26, r * 0.15, -0.6, 0, Math.PI * 2);
      c.fill();
      c.restore();

      // Beyaz orta daire + 8 yazısı
      c.fillStyle = '#ffffff';
      c.beginPath();
      c.arc(cx, cy + r * 0.04, r * 0.5, 0, Math.PI * 2);
      c.fill();

      c.fillStyle = INK;
      c.font = `900 ${Math.max(8, Math.round(r * 0.92))}px "Trebuchet MS", "Segoe UI", sans-serif`;
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.fillText('8', cx, cy + r * 0.09);
    } else if (skinId === 'lava') {
      // Lav Topu (koyu bazalt kabuk + parlak magma çatlakları)
      c.fillStyle = '#403038';
      c.beginPath();
      c.arc(cx, cy, r, 0, Math.PI * 2);
      c.fill();

      c.save();
      c.beginPath();
      c.arc(cx, cy, r, 0, Math.PI * 2);
      c.clip();

      c.fillStyle = '#291d24';
      c.beginPath();
      c.arc(cx + r * 0.32, cy + r * 0.36, r * 0.95, 0, Math.PI * 2);
      c.fill();

      // Kalın turuncu magma damarları
      c.lineCap = 'round';
      c.lineJoin = 'round';
      c.strokeStyle = '#ff5719';
      c.lineWidth = Math.max(2.6, r * 0.3);
      c.beginPath();
      c.moveTo(cx - r * 0.85, cy - r * 0.25);
      c.lineTo(cx - r * 0.15, cy + r * 0.08);
      c.lineTo(cx + r * 0.25, cy - r * 0.35);
      c.lineTo(cx + r * 0.85, cy - r * 0.12);
      c.moveTo(cx - r * 0.15, cy + r * 0.08);
      c.lineTo(cx - r * 0.28, cy + r * 0.85);
      c.moveTo(cx + r * 0.18, cy - r * 0.1);
      c.lineTo(cx + r * 0.55, cy + r * 0.72);
      c.stroke();

      // İç parlak sarı kor çizgisi
      c.strokeStyle = '#ffd83b';
      c.lineWidth = Math.max(1.2, r * 0.13);
      c.beginPath();
      c.moveTo(cx - r * 0.82, cy - r * 0.25);
      c.lineTo(cx - r * 0.15, cy + r * 0.08);
      c.lineTo(cx + r * 0.25, cy - r * 0.35);
      c.lineTo(cx + r * 0.82, cy - r * 0.12);
      c.moveTo(cx - r * 0.15, cy + r * 0.08);
      c.lineTo(cx - r * 0.28, cy + r * 0.8);
      c.stroke();
      c.restore();
    } else if (skinId === 'eye') {
      // Tek Göz (sevimli çizgi film gözü)
      c.fillStyle = '#ffffff';
      c.beginPath();
      c.arc(cx, cy, r, 0, Math.PI * 2);
      c.fill();

      c.save();
      c.beginPath();
      c.arc(cx, cy, r, 0, Math.PI * 2);
      c.clip();
      c.fillStyle = '#e5eef5';
      c.beginPath();
      c.arc(cx + r * 0.34, cy + r * 0.38, r * 0.96, 0, Math.PI * 2);
      c.fill();

      // Kırmızı ince yan damar çizgileri
      c.strokeStyle = '#ff6b81';
      c.lineWidth = Math.max(1.1, r * 0.1);
      c.lineCap = 'round';
      c.beginPath();
      c.moveTo(cx - r * 0.92, cy - r * 0.18);
      c.lineTo(cx - r * 0.58, cy - r * 0.06);
      c.moveTo(cx + r * 0.92, cy + r * 0.2);
      c.lineTo(cx + r * 0.58, cy + r * 0.08);
      c.stroke();
      c.restore();

      // Turkuaz iris
      c.fillStyle = '#1cc9b7';
      c.strokeStyle = INK;
      c.lineWidth = Math.max(1.4, r * 0.15);
      c.beginPath();
      c.arc(cx, cy, r * 0.52, 0, Math.PI * 2);
      c.fill();
      c.stroke();

      // Göz bebeği
      c.fillStyle = INK;
      c.beginPath();
      c.arc(cx, cy, r * 0.27, 0, Math.PI * 2);
      c.fill();

      // Parlak beyaz göz ışıltısı
      c.fillStyle = '#ffffff';
      c.beginPath();
      c.arc(cx - r * 0.17, cy - r * 0.17, r * 0.15, 0, Math.PI * 2);
      c.fill();
    } else if (skinId === 'crown') {
      // Kraliyet Elması (mor elmas yüzeyler + altın kraliyet tacı amblemi)
      c.fillStyle = '#9b4dff';
      c.beginPath();
      c.arc(cx, cy, r, 0, Math.PI * 2);
      c.fill();

      c.save();
      c.beginPath();
      c.arc(cx, cy, r, 0, Math.PI * 2);
      c.clip();

      // Alt koyu mor kesim
      c.fillStyle = '#6521c9';
      c.beginPath();
      c.arc(cx + r * 0.34, cy + r * 0.38, r * 0.96, 0, Math.PI * 2);
      c.fill();

      // Parlak lavanta elmas faseti
      c.fillStyle = '#d8b4ff';
      c.beginPath();
      c.moveTo(cx - r, cy - r * 0.15);
      c.lineTo(cx, cy - r);
      c.lineTo(cx + r * 0.45, cy - r);
      c.lineTo(cx - r * 0.45, cy + r * 0.2);
      c.closePath();
      c.fill();
      c.restore();

      // Altın kraliyet tacı amblemi
      c.fillStyle = '#ffd83b';
      c.strokeStyle = INK;
      c.lineWidth = Math.max(1.3, r * 0.15);
      c.lineJoin = 'round';
      c.beginPath();
      c.moveTo(cx - r * 0.46, cy + r * 0.3);
      c.lineTo(cx - r * 0.52, cy - r * 0.22);
      c.lineTo(cx - r * 0.18, cy + r * 0.02);
      c.lineTo(cx, cy - r * 0.4);
      c.lineTo(cx + r * 0.18, cy + r * 0.02);
      c.lineTo(cx + r * 0.52, cy - r * 0.22);
      c.lineTo(cx + r * 0.46, cy + r * 0.3);
      c.closePath();
      c.fill();
      c.stroke();
    } else if (skinId === 'gold') {
      // Altın Top
      c.fillStyle = '#ffd83b';
      c.beginPath();
      c.arc(cx, cy, r, 0, Math.PI * 2);
      c.fill();

      c.save();
      c.beginPath();
      c.arc(cx, cy, r, 0, Math.PI * 2);
      c.clip();
      c.fillStyle = '#e09b00';
      c.beginPath();
      c.arc(cx + r * 0.34, cy + r * 0.38, r * 0.95, 0, Math.PI * 2);
      c.fill();
      // Parlak diyagonal altın yansıma
      c.fillStyle = '#fff5b8';
      c.beginPath();
      c.moveTo(cx - r, cy + r * 0.1);
      c.lineTo(cx + r * 0.1, cy - r);
      c.lineTo(cx + r * 0.52, cy - r);
      c.lineTo(cx - r, cy + r * 0.52);
      c.closePath();
      c.fill();
      c.restore();
    } else if (skinId === 'watermelon') {
      // Karpuz Top
      c.fillStyle = '#52c443';
      c.beginPath();
      c.arc(cx, cy, r, 0, Math.PI * 2);
      c.fill();

      c.save();
      c.beginPath();
      c.arc(cx, cy, r, 0, Math.PI * 2);
      c.clip();
      c.strokeStyle = '#1f6e27';
      c.lineWidth = Math.max(2, r * 0.28);
      c.beginPath();
      c.arc(cx - r * 0.72, cy, r * 0.9, -1.1, 1.1);
      c.stroke();
      c.beginPath();
      c.arc(cx + r * 0.72, cy, r * 0.9, Math.PI - 1.1, Math.PI + 1.1);
      c.stroke();
      c.beginPath();
      c.moveTo(cx, cy - r);
      c.lineTo(cx, cy + r);
      c.stroke();
      c.restore();

      c.fillStyle = '#ffffff';
      c.beginPath();
      c.ellipse(cx - r * 0.32, cy - r * 0.32, r * 0.24, r * 0.16, -0.6, 0, Math.PI * 2);
      c.fill();
    } else if (skinId === 'ice') {
      // Buz Küresi
      c.fillStyle = '#7de2ff';
      c.beginPath();
      c.arc(cx, cy, r, 0, Math.PI * 2);
      c.fill();

      c.save();
      c.beginPath();
      c.arc(cx, cy, r, 0, Math.PI * 2);
      c.clip();
      c.fillStyle = '#38a9e8';
      c.beginPath();
      c.arc(cx + r * 0.36, cy + r * 0.36, r * 0.96, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = '#e8fbff';
      c.beginPath();
      c.ellipse(cx - r * 0.28, cy - r * 0.28, r * 0.36, r * 0.24, -0.5, 0, Math.PI * 2);
      c.fill();
      c.restore();
    } else if (skinId === 'donut') {
      // Şeker Donut
      c.fillStyle = '#e8a452';
      c.beginPath();
      c.arc(cx, cy, r, 0, Math.PI * 2);
      c.fill();

      // Pembe glazür
      c.fillStyle = '#ff6ea8';
      c.beginPath();
      c.arc(cx, cy, r * 0.84, 0, Math.PI * 2);
      c.fill();

      // Renkli şeker serpintileri
      const spCols = ['#ffd83b', '#4dc9ff', '#ffffff', '#69db7c'];
      for (let i = 0; i < 4; i++) {
        const ang = i * 1.55 + 0.4;
        c.fillStyle = spCols[i];
        c.beginPath();
        c.arc(cx + Math.cos(ang) * r * 0.56, cy + Math.sin(ang) * r * 0.56, Math.max(1.3, r * 0.13), 0, Math.PI * 2);
        c.fill();
      }

      // Orta küçük donut deliği
      c.fillStyle = '#fff9e6';
      c.strokeStyle = INK;
      c.lineWidth = Math.max(1.5, r * 0.18);
      c.beginPath();
      c.arc(cx, cy, r * 0.26, 0, Math.PI * 2);
      c.fill();
      c.stroke();
    } else if (skinId === 'planet') {
      // Uzay Gezegeni (altın halkalı)
      c.fillStyle = '#8b5cf6';
      c.beginPath();
      c.arc(cx, cy, r * 0.92, 0, Math.PI * 2);
      c.fill();

      c.save();
      c.beginPath();
      c.arc(cx, cy, r * 0.92, 0, Math.PI * 2);
      c.clip();
      c.fillStyle = '#5b34b8';
      c.beginPath();
      c.arc(cx + r * 0.32, cy + r * 0.34, r * 0.9, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = '#7ae4ff';
      c.fillRect(cx - r, cy - r * 0.28, r * 2, r * 0.24);
      c.restore();

      c.lineWidth = Math.max(2.2, r * 0.25);
      c.strokeStyle = INK;
      c.beginPath();
      c.arc(cx, cy, r * 0.92, 0, Math.PI * 2);
      c.stroke();

      // Altın gezegen halkası
      c.save();
      c.translate(cx, cy);
      c.rotate(-0.35);
      c.strokeStyle = INK;
      c.lineWidth = Math.max(3.6, r * 0.38);
      c.beginPath();
      c.ellipse(0, 0, r * 1.28, r * 0.34, 0, 0.15, Math.PI - 0.15);
      c.stroke();
      c.strokeStyle = '#ffd83b';
      c.lineWidth = Math.max(1.8, r * 0.18);
      c.beginPath();
      c.ellipse(0, 0, r * 1.28, r * 0.34, 0, 0.15, Math.PI - 0.15);
      c.stroke();
      c.restore();
      c.restore();
      return;
    } else {
      // Klasik Golf Topu
      c.fillStyle = isFire ? '#fff4b8' : '#ffffff';
      c.beginPath();
      c.arc(cx, cy, r, 0, Math.PI * 2);
      c.fill();

      c.save();
      c.beginPath();
      c.arc(cx, cy, r, 0, Math.PI * 2);
      c.clip();
      c.fillStyle = isFire ? '#ffc947' : '#d6e4f0';
      c.beginPath();
      c.arc(cx + r * 0.34, cy + r * 0.38, r * 0.95, 0, Math.PI * 2);
      c.fill();
      c.restore();

      c.fillStyle = '#ffffff';
      c.beginPath();
      c.ellipse(cx - r * 0.32, cy - r * 0.32, r * 0.28, r * 0.19, -0.6, 0, Math.PI * 2);
      c.fill();
    }

    // Kalın koyu dış kontur
    c.lineWidth = Math.max(2.4, r * 0.26);
    c.strokeStyle = INK;
    c.beginPath();
    c.arc(cx, cy, r, 0, Math.PI * 2);
    c.stroke();

    c.restore();
  }

  // Top desenlerini tek seferde önbelleğe al (her karede ctx.clip & font çizimini sıfırlar!)
  const ballSpriteCache = new Map();
  const BALL_SPRITE_SIZE = 96;
  const BALL_SPRITE_R = 26;

  function getBallSprite(skinId, isFire) {
    const key = `${skinId}:${isFire ? 1 : 0}`;
    if (ballSpriteCache.has(key)) return ballSpriteCache.get(key);
    if (typeof document === 'undefined' || !document.createElement) return null;
    const off = document.createElement('canvas');
    off.width = BALL_SPRITE_SIZE;
    off.height = BALL_SPRITE_SIZE;
    const oCtx = off.getContext('2d');
    if (!oCtx) return null;
    drawBallSkin(oCtx, BALL_SPRITE_SIZE * 0.5, BALL_SPRITE_SIZE * 0.5, BALL_SPRITE_R, skinId, isFire);
    ballSpriteCache.set(key, off);
    return off;
  }

  function drawBallAndTrail() {
    const ball = state.ball;
    const th = state.theme;
    const isFire = state.combo >= 2;
    const isRainbow = state.combo >= 5;

    // 1) İncelen düz çizgi film izi (trail)
    const trail = ball.trail;
    if (trail.length >= 2) {
      ctx.save();
      for (let i = 1; i < trail.length; i++) {
        const t = i / trail.length;
        const pt = trail[i];
        const tr = Math.max(1.5, BALL_RADIUS * 0.72 * t);

        if (isRainbow) {
          const rainbow = ['#ffd83b', '#ff5a5f', '#4dc9ff', '#ff70a6', '#a3e635'];
          ctx.fillStyle = rainbow[i % rainbow.length];
        } else if (isFire) {
          ctx.fillStyle = t > 0.55 ? '#ffd83b' : '#ff6b35';
        } else {
          ctx.fillStyle = '#ffffff';
        }

        ctx.globalAlpha = 0.25 + t * 0.65;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, tr, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    if (ball.scale <= 0.02) return;

    const r = BALL_RADIUS * ball.scale;
    ctx.save();

    // 2) Altta sert zemin gölgesi
    ctx.fillStyle = rgbStr(th.shadow);
    ctx.beginPath();
    ctx.ellipse(ball.x, ball.y + r * 0.52 + 2.5, r * 0.98, r * 0.68, 0, 0, Math.PI * 2);
    ctx.fill();

    // 3) Kombo aktifse (x2+) topun arkasında tombul düz çizgi film alev taçları
    if (isFire && state.phase !== 'sinking') {
      const wobble = Math.sin(state.time * 18) * 2;
      ctx.save();
      ctx.translate(ball.x, ball.y);

      ctx.fillStyle = isRainbow ? '#ff5a5f' : '#ff5722';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.arc(0, 0, r + 3.2, 0.2, Math.PI - 0.2);
      ctx.quadraticCurveTo(-r - 4, -r * 0.6, wobble, -r - 11);
      ctx.quadraticCurveTo(r + 4, -r * 0.6, r + 3.2, 1);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#ffd83b';
      ctx.beginPath();
      ctx.arc(0, 0, r + 0.5, 0.2, Math.PI - 0.2);
      ctx.quadraticCurveTo(-r, -r * 0.4, wobble * 0.5, -r - 6);
      ctx.quadraticCurveTo(r, -r * 0.4, r + 0.5, 0);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    // 4) Seri x3+ iken yörüngede dönen yıldızlar (en fazla 3 adet — akıcı performans)
    if (state.combo >= 3 && state.phase !== 'sinking') {
      const orbitCount = state.combo >= 5 ? 3 : 2;
      const orbitR = r + 9;
      for (let o = 0; o < orbitCount; o++) {
        const ang = state.time * 3.8 + (Math.PI * 2 * o) / orbitCount;
        ctx.save();
        ctx.translate(ball.x + Math.cos(ang) * orbitR, ball.y + Math.sin(ang) * orbitR);
        ctx.rotate(ang);
        ctx.fillStyle = o % 2 === 0 ? '#ffd83b' : '#ffffff';
        ctx.strokeStyle = INK;
        ctx.lineWidth = 1.6;
        drawFourPointStar(4.4);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }
    }

    // 5) Seçili top görünümünü önbellekten tek drawImage ile çiz (iOS 60 FPS!)
    const ballSprite = getBallSprite(state.profile.selectedBall, isFire);
    if (ballSprite) {
      const drawHalf = (BALL_SPRITE_SIZE * 0.5 * r) / BALL_SPRITE_R;
      ctx.drawImage(ballSprite, ball.x - drawHalf, ball.y - drawHalf, drawHalf * 2, drawHalf * 2);
    } else {
      drawBallSkin(ctx, ball.x, ball.y, r, state.profile.selectedBall, isFire);
    }
    ctx.restore();
  }

  // 8) Dünya Efektleri (Düz Renkli, Konturlu Çizgi Film Efektleri)
  function drawWorldEffects() {
    // Zafer güneş ışınları (düz renkli, net kenarlı)
    for (let i = 0; i < state.sunbursts.length; i++) {
      const sb = state.sunbursts[i];
      const prog = 1 - sb.life / sb.maxLife;
      const alpha = (1 - prog) * 0.45;
      const curR = lerp(HOLE_RADIUS, sb.maxR, easeOutCubic(prog));

      ctx.save();
      ctx.translate(sb.x, sb.y);
      ctx.rotate(sb.rot);
      ctx.globalAlpha = alpha;
      ctx.fillStyle = sb.color;
      const wedge = (Math.PI * 2) / (sb.rays * 2);
      for (let r = 0; r < sb.rays; r++) {
        const a0 = r * wedge * 2;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.arc(0, 0, curR, a0, a0 + wedge);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
    }

    // Genişleyen halkalar
    for (let i = 0; i < state.rings.length; i++) {
      const ring = state.rings[i];
      const alpha = clamp(ring.life / ring.maxLife, 0, 1);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.strokeStyle = INK;
      ctx.lineWidth = Math.max(1.5, ring.lineWidth * alpha + 2.5);
      ctx.beginPath();
      ctx.arc(ring.x, ring.y, ring.r, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = ring.color;
      ctx.lineWidth = Math.max(1, ring.lineWidth * alpha);
      ctx.beginPath();
      ctx.arc(ring.x, ring.y, ring.r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // Konfeti şeritleri (koyu ince konturlu)
    for (let i = 0; i < state.confetti.length; i++) {
      const c = state.confetti[i];
      const alpha = clamp((c.life / c.maxLife) * 1.6, 0, 1);
      const scaleY = Math.cos(c.flip);

      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(c.x, c.y);
      ctx.rotate(c.rot);
      ctx.scale(1, Math.abs(scaleY) < 0.2 ? 0.2 : scaleY);
      ctx.fillStyle = c.color;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.6;
      ctx.fillRect(-c.w * 0.5, -c.h * 0.5, c.w, c.h);
      ctx.strokeRect(-c.w * 0.5, -c.h * 0.5, c.w, c.h);
      ctx.restore();
    }

    // Parçacıklar (küçük sönen parçacıklarda kontur atlanarak 60 FPS korunur)
    for (let i = 0; i < state.particles.length; i++) {
      const p = state.particles[i];
      const alpha = clamp((p.life / p.maxLife) * 1.4, 0, 1);
      const sz = p.size * (0.4 + 0.6 * (p.life / p.maxLife));
      const drawOutline = sz >= 3.6 && alpha >= 0.4;

      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(p.x, p.y);
      if (p.shape !== 'circle') ctx.rotate(p.rot);
      ctx.fillStyle = p.color;
      if (drawOutline) {
        ctx.strokeStyle = INK;
        ctx.lineWidth = 1.6;
      }

      if (p.shape === 'star') {
        drawFourPointStar(sz);
        ctx.fill();
        if (drawOutline) ctx.stroke();
      } else if (p.shape === 'circle') {
        ctx.beginPath();
        ctx.arc(0, 0, sz * 0.6, 0, Math.PI * 2);
        ctx.fill();
        if (drawOutline) ctx.stroke();
      } else if (p.shape === 'diamond') {
        ctx.beginPath();
        ctx.moveTo(0, -sz * 0.85);
        ctx.lineTo(sz * 0.62, 0);
        ctx.lineTo(0, sz * 0.85);
        ctx.lineTo(-sz * 0.62, 0);
        ctx.closePath();
        ctx.fill();
        if (drawOutline) ctx.stroke();
      } else if (p.shape === 'triangle') {
        ctx.beginPath();
        ctx.moveTo(0, -sz * 0.8);
        ctx.lineTo(sz * 0.72, sz * 0.62);
        ctx.lineTo(-sz * 0.72, sz * 0.62);
        ctx.closePath();
        ctx.fill();
        if (drawOutline) ctx.stroke();
      } else {
        ctx.fillRect(-sz * 0.5, -sz * 0.5, sz, sz);
        if (drawOutline) ctx.strokeRect(-sz * 0.5, -sz * 0.5, sz, sz);
      }
      ctx.restore();
    }

    // Uçan bildirim yazıları (kalın koyu konturlu çizgi film yazısı)
    for (let i = 0; i < state.floatingTexts.length; i++) {
      const ft = state.floatingTexts[i];
      if (ft.delay > 0) continue;

      const prog = 1 - ft.life / ft.maxLife;
      const alpha = prog < 0.14 ? prog / 0.14 : 1 - (prog - 0.14) / 0.86;
      const scale = prog < 0.18 ? lerp(0.55, 1.15, easeOutBack(prog / 0.18)) : 1;

      ctx.save();
      ctx.globalAlpha = clamp(alpha, 0, 1);
      ctx.translate(ft.x, ft.y);
      ctx.scale(scale, scale);
      ctx.font = `900 ${ft.size}px "Trebuchet MS", "Segoe UI", sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.lineJoin = 'round';
      ctx.lineWidth = 5;
      ctx.strokeStyle = INK;
      ctx.strokeText(ft.text, 0, 0);
      ctx.fillStyle = ft.color;
      ctx.fillText(ft.text, 0, 0);
      ctx.restore();
    }
  }

  // 9) Ekran Üstü Çizgi Film Rozetleri (Zafer + Tema Adı — Opak, Sert Gölgeli)
  function drawScreenOverlays() {
    // Zafer / Seri Rozeti
    const vb = state.victoryBanner;
    if (vb) {
      const prog = 1 - vb.life / vb.maxLife;
      let scale = 1;
      let alpha = 1;
      let yOffset = 0;

      if (prog < 0.16) {
        const p = prog / 0.16;
        scale = lerp(0.55, 1.06, easeOutBack(p));
        alpha = clamp(p * 1.4, 0, 1);
      } else if (prog > 0.78) {
        const p = (prog - 0.78) / 0.22;
        alpha = 1 - p;
        yOffset = -12 * p;
      }

      const cx = WORLD_W * 0.5;
      const cy = 54 + yOffset;
      const pillW = 224;
      const pillH = 54;

      ctx.save();
      ctx.globalAlpha = clamp(alpha, 0, 1);
      ctx.translate(cx, cy);
      ctx.scale(scale, scale);

      // Sert alt gölge
      ctx.fillStyle = INK;
      drawRoundedRect(-pillW * 0.5, -pillH * 0.5 + 5, pillW, pillH, 18);
      ctx.fill();

      // Ana kart
      ctx.fillStyle = vb.bgColor;
      drawRoundedRect(-pillW * 0.5, -pillH * 0.5, pillW, pillH, 18);
      ctx.fill();

      ctx.lineWidth = 3.5;
      ctx.strokeStyle = INK;
      ctx.stroke();

      ctx.font = '900 18px "Trebuchet MS", "Segoe UI", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = INK;
      ctx.fillText(vb.title, 0, -7);

      ctx.font = '900 11px "Trebuchet MS", "Segoe UI", sans-serif';
      ctx.fillStyle = '#3b3336';
      ctx.fillText(vb.subtitle, 0, 12);
      ctx.restore();
    }

    // Tema Geçişinde 2 Saniye Görünen Tema Adı (oyunu kapatmadan üstte)
    const tb = state.themeBanner;
    if (tb) {
      const prog = 1 - tb.life / tb.maxLife;
      let alpha = 1;
      let ySlide = 0;
      if (prog < 0.12) {
        const p = prog / 0.12;
        ySlide = lerp(-28, 0, easeOutBack(p));
        alpha = p;
      } else if (prog > 0.82) {
        const p = (prog - 0.82) / 0.18;
        ySlide = -18 * p;
        alpha = 1 - p;
      }

      const hasSub = Boolean(tb.subtitle);
      const cx = WORLD_W * 0.5;
      const cy = (state.victoryBanner ? 118 : 38) + ySlide;
      ctx.font = '900 14px "Trebuchet MS", "Segoe UI", sans-serif';
      const wMain = ctx.measureText(tb.name).width;
      ctx.font = '900 10px "Trebuchet MS", "Segoe UI", sans-serif';
      const wSub = hasSub ? ctx.measureText(tb.subtitle).width : 0;
      const pillW = clamp(Math.max(wMain, wSub) + 38, 160, 336);
      const pillH = hasSub ? 46 : 36;

      ctx.save();
      ctx.globalAlpha = clamp(alpha, 0, 1);
      ctx.translate(cx, cy);

      ctx.fillStyle = INK;
      drawRoundedRect(-pillW * 0.5, -pillH * 0.5 + 4, pillW, pillH, 18);
      ctx.fill();

      ctx.fillStyle = rgbStr(state.theme.bannerBg);
      drawRoundedRect(-pillW * 0.5, -pillH * 0.5, pillW, pillH, 18);
      ctx.fill();

      ctx.lineWidth = 3;
      ctx.strokeStyle = INK;
      ctx.stroke();

      ctx.font = '900 14px "Trebuchet MS", "Segoe UI", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = INK;
      ctx.fillText(tb.name, 0, hasSub ? -7 : 1);

      if (hasSub) {
        ctx.font = '900 10px "Trebuchet MS", "Segoe UI", sans-serif';
        ctx.fillStyle = '#4a4044';
        ctx.fillText(tb.subtitle, 0, 10);
      }
      ctx.restore();
    }
  }

  function render() {
    ctx.save();
    ctx.scale(state.scale * state.dpr, state.scale * state.dpr);

    drawBackground();

    const activeStage = getCurrentStage();

    // Dünya uzayı (zemin süslemeleri, engeller, delik, bayrak, top, efektler)
    ctx.save();
    ctx.translate(state.shake.offsetX, -state.camera.y + state.shake.offsetY);

    for (let i = 0; i < state.stages.length; i++) {
      drawStage(state.stages[i], i === state.currentStageIdx);
    }

    drawAimGuide();
    drawBallAndTrail();
    drawWorldEffects();

    ctx.restore();

    // Yan banketler ve sınır çizgileri (engellerin/süslemelerin dış kenarını temiz çerçeveler)
    drawArenaBorders(activeStage);

    // Buz teması hafif kar yağışı
    drawAmbientWeather();

    drawScreenOverlays();
    ctx.restore();
  }

  // --------------------------------------------------------------------------
  // Canvas Yeniden Boyutlandırma (Orta Oyun Alanına Tam Oturur)
  // --------------------------------------------------------------------------
  function resizeCanvas() {
    const rect = canvasWrap.getBoundingClientRect();
    const cssW = Math.max(1, rect.width);
    const cssH = Math.max(1, rect.height);
    // 2x Retina keskinlik + yüksek komboda 60 FPS akıcılık
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    canvas.width = Math.round(cssW * dpr);
    canvas.height = Math.round(cssH * dpr);

    state.dpr = dpr;
    state.scale = cssW / WORLD_W;
    state.viewW = WORLD_W;
    state.viewH = cssH / state.scale;

    const active = getCurrentStage();
    if (active && !state.camera.scrolling) {
      state.camera.y = active.start.y - state.viewH * BALL_ANCHOR_RATIO;
      state.camera.targetY = state.camera.y;
    }
  }

  // --------------------------------------------------------------------------
  // Dokunmatik (Touch) & Masaüstü Fare (Mouse) Olayları (Dokunulmadı)
  // --------------------------------------------------------------------------
  function clientToLogical(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: (clientX - rect.left) / state.scale,
      y: (clientY - rect.top) / state.scale,
    };
  }

  function lockPortraitOrientation() {
    try {
      if (screen.orientation && typeof screen.orientation.lock === 'function') {
        screen.orientation.lock('portrait').catch(() => {});
      }
    } catch {
      // Masaüstü veya desteklemeyen tarayıcılarda sessiz geç
    }
  }

  function beginDrag(clientX, clientY, pointerId) {
    sound.unlock();
    lockPortraitOrientation();

    // Parmak ekrana değdiği anda "SONSUZ GOLF" başlangıç kartı kaybolsun
    if (!state.hasInteracted) {
      state.hasInteracted = true;
      startHintEl.classList.add('fade-out');
    }

    if (state.phase === 'gameover') {
      if (performance.now() - state.gameOverAt > 360) {
        resetGame();
      }
      return;
    }

    if (state.phase !== 'aim') return;

    const pt = clientToLogical(clientX, clientY);
    state.drag.active = true;
    state.drag.pointerId = pointerId;
    state.drag.startX = pt.x;
    state.drag.startY = pt.y;
    state.drag.currX = pt.x;
    state.drag.currY = pt.y;
    state.drag.pullDist = 0;
    state.drag.power = 0;
    state.drag.valid = false;
  }

  function moveDrag(clientX, clientY, pointerId) {
    if (!state.drag.active || state.drag.pointerId !== pointerId) return;

    const pt = clientToLogical(clientX, clientY);
    state.drag.currX = pt.x;
    state.drag.currY = pt.y;

    const pullX = state.drag.startX - pt.x;
    const pullY = state.drag.startY - pt.y;
    const dist = Math.hypot(pullX, pullY);

    state.drag.pullDist = dist;
    if (dist >= MIN_PULL_DIST) {
      state.drag.valid = true;
      state.drag.dirX = pullX / dist;
      state.drag.dirY = pullY / dist;
      state.drag.power = clamp(
        (dist - MIN_PULL_DIST) / (MAX_PULL_DIST - MIN_PULL_DIST),
        0.06,
        1
      );
    } else {
      state.drag.valid = false;
      state.drag.power = 0;
    }
  }

  function endDrag(pointerId) {
    if (!state.drag.active || state.drag.pointerId !== pointerId) return;

    const shouldLaunch = state.drag.valid && state.phase === 'aim';
    const { dirX, dirY, power } = state.drag;

    state.drag.active = false;
    state.drag.pointerId = null;
    state.drag.valid = false;

    if (!shouldLaunch) return;

    const launchSpeed = computeLaunchSpeed(power);
    state.ball.vx = dirX * launchSpeed;
    state.ball.vy = dirY * launchSpeed;
    state.ball.trail = [{ x: state.ball.x, y: state.ball.y }];

    state.shotsLeft = Math.max(0, state.shotsLeft - 1);
    state.shotsTakenOnHole += 1;
    state.bouncesThisShot = 0;
    state.phase = 'moving';

    sound.playLaunch(power);
    updateHUD();
  }

  canvas.addEventListener(
    'touchstart',
    (e) => {
      e.preventDefault();
      if (state.drag.active) return;
      const touch = e.changedTouches[0];
      if (!touch) return;
      beginDrag(touch.clientX, touch.clientY, touch.identifier);
    },
    { passive: false }
  );

  window.addEventListener(
    'touchmove',
    (e) => {
      if (!state.drag.active) return;
      e.preventDefault();
      for (let i = 0; i < e.changedTouches.length; i++) {
        const touch = e.changedTouches[i];
        if (touch.identifier === state.drag.pointerId) {
          moveDrag(touch.clientX, touch.clientY, touch.identifier);
          break;
        }
      }
    },
    { passive: false }
  );

  window.addEventListener(
    'touchend',
    (e) => {
      if (!state.drag.active) return;
      for (let i = 0; i < e.changedTouches.length; i++) {
        const touch = e.changedTouches[i];
        if (touch.identifier === state.drag.pointerId) {
          endDrag(touch.identifier);
          break;
        }
      }
    },
    { passive: false }
  );

  window.addEventListener(
    'touchcancel',
    () => {
      state.drag.active = false;
      state.drag.valid = false;
      state.drag.pointerId = null;
    },
    { passive: false }
  );

  canvas.addEventListener('mousedown', (e) => {
    if (e.button !== 0) return;
    beginDrag(e.clientX, e.clientY, 'mouse');
  });

  window.addEventListener('mousemove', (e) => {
    if (!state.drag.active || state.drag.pointerId !== 'mouse') return;
    moveDrag(e.clientX, e.clientY, 'mouse');
  });

  window.addEventListener('mouseup', () => {
    if (!state.drag.active || state.drag.pointerId !== 'mouse') return;
    endDrag('mouse');
  });

  if (restartBtn) {
    restartBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      sound.unlock();
      if (state.phase === 'gameover' && performance.now() - state.gameOverAt > 250) {
        resetGame(false);
      }
    });
  }

  if (gameOverMenuBtn) {
    gameOverMenuBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      sound.unlock();
      showMainMenu();
    });
  }

  if (playBtn) {
    playBtn.addEventListener('click', () => {
      startNewRunFromMenu();
    });
  }

  if (ballsBtn) {
    ballsBtn.addEventListener('click', () => {
      sound.unlock();
      renderBallsModal();
      if (ballsModalEl) ballsModalEl.classList.remove('hidden');
    });
  }

  if (ballsCloseBtn) {
    ballsCloseBtn.addEventListener('click', () => {
      if (ballsModalEl) ballsModalEl.classList.add('hidden');
    });
  }

  if (langBtn) {
    langBtn.addEventListener('click', () => {
      sound.unlock();
      renderLangModal();
      if (langModalEl) langModalEl.classList.remove('hidden');
    });
  }

  if (langCloseBtn) {
    langCloseBtn.addEventListener('click', () => {
      if (langModalEl) langModalEl.classList.add('hidden');
    });
  }

  if (menuMusicBtn) {
    menuMusicBtn.addEventListener('click', () => {
      sound.unlock();
      sound.setMusicMuted(!sound.musicMuted);
      applyLanguage();
    });
  }

  if (menuSfxBtn) {
    menuSfxBtn.addEventListener('click', () => {
      sound.unlock();
      sound.setMuted(!sound.muted);
      applyLanguage();
    });
  }

  musicBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    sound.unlock();
    sound.setMusicMuted(!sound.musicMuted);
    applyLanguage();
  });
  musicBtn.addEventListener(
    'touchstart',
    (e) => {
      e.stopPropagation();
    },
    { passive: true }
  );

  muteBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    sound.unlock();
    sound.setMuted(!sound.muted);
    applyLanguage();
  });
  muteBtn.addEventListener(
    'touchstart',
    (e) => {
      e.stopPropagation();
    },
    { passive: true }
  );

  // Uygulama arka plana geçince müziği durdur, dönünce devam ettir
  document.addEventListener('visibilitychange', () => {
    sound.handleVisibilityChange(document.hidden);
  });
  window.addEventListener('pagehide', () => {
    sound.handleVisibilityChange(true);
  });
  window.addEventListener('pageshow', () => {
    sound.handleVisibilityChange(document.hidden);
  });

  window.addEventListener('keydown', (e) => {
    if ((e.key === 'r' || e.key === 'R' || e.key === ' ') && state.phase === 'gameover') {
      resetGame();
    }
  });

  window.addEventListener('resize', resizeCanvas);
  window.addEventListener('orientationchange', () => {
    setTimeout(resizeCanvas, 120);
  });
  if (typeof ResizeObserver === 'function' && canvasWrap) {
    new ResizeObserver(resizeCanvas).observe(canvasWrap);
  }

  // --------------------------------------------------------------------------
  // Ana Oyun Döngüsü
  // --------------------------------------------------------------------------
  let lastTime = performance.now();

  function loop(now) {
    const rawDt = (now - lastTime) / 1000;
    lastTime = now;
    const dt = Math.min(rawDt, 0.05);

    update(dt);
    render();
    requestAnimationFrame(loop);
  }

  loadLanguage();
  loadBestScore();
  loadProfile();
  sound.loadAudioPreferences();
  resetGame(true);
  applyLanguage();
  showMainMenu();
  resizeCanvas();
  setTimeout(resizeCanvas, 200);
  initNativeAndroidBridge();
  requestAnimationFrame(loop);
})();
