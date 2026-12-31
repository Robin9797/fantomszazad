// ===== FANTOMSZÁZAD – ADATOK =====
// Itt lehet mindent könnyen módosítani. Távolság: 1 egység = kb. egy katona magassága. Idő: másodperc.
(function (root) {
  'use strict';
  // ---- TEMPÓ ---- speed: a játék alapsebessége (1 = régi, gyors); waveDelay: ennyi mp szünet minden hullám első ellensége előtt
  const PACE = { speed: 0.8, waveDelay: 2, gap: 22 };
  // ---- RITKASÁG ----
  const RAR = {
    c: { name: 'Közönséges', col: '#a9b88a' },
    r: { name: 'Ritka', col: '#4aa8f0' },
    e: { name: 'Epikus', col: '#c06af0' },
    l: { name: 'Legendás', col: '#ffb52e' }
  };
  // ---- KÁRTYASZINTEK ---- per: szintenként ennyivel nő a sebzés/életerő; marks: mérföldkövek
  const CARD = {
    per: 0.15,
    marks: {
      3: { range: 1.06, t: '+6% hatótáv' },
      5: { rate: 0.92, t: '8%-kal gyorsabb' },
      7: { cost: 0.88, t: '12%-kal olcsóbb a csatában' }
    }
  };
  // ---- TORNYOK ---- (4 fokozat: a tömbök 1., 2., 3., 4. eleme)
  // pro, con: miben nagyon jó és miben nagyon gyenge; vs: ennyiszeres a sebzése a célpont fajtája szerint
  // (inf gyalogos, veh jármű, air repülő, boss főellenség: ez a fajtája helyett számít); ami hiányzik, az 1
  const TOWERS = {
    bar: {
      name: 'Laktanya',
      rar: 'c',
      card: 'Laktanya-kártya',
      role: 'Három katonája feltartja a gyalogosokat',
      cost: [70, 80, 110, 150],
      hp: [85, 125, 180, 250],
      dmg: [8, 13, 20, 30],
      respawn: 7.5,
      range: [4.3, 4.4, 4.6, 4.9],
      pro: 'megállítja a gyalogosokat',
      con: 'járművet és repülőt átenged',
      names: ['Őrposzt', 'Laktanya', 'Erőd', 'Kommandós bázis'],
      skills: ['gren', 'med']
    },
    gun: {
      name: 'Gépágyú',
      rar: 'c',
      card: 'Gépágyú-kártya',
      role: 'Gyors és olcsó, repülőt is lő',
      cost: [75, 95, 130, 190],
      dmg: [5, 8, 12, 17],
      rate: [0.24, 0.21, 0.18, 0.15],
      range: [4.4, 4.7, 5, 5.4],
      pierce: 0,
      pro: 'repülők és gyors ellenfelek',
      con: 'páncélosok',
      vs: { air: 2.4, veh: 0.7, boss: 0.8 },
      names: ['Géppuskafészek', 'Gépágyú', 'Ikerágyú', 'Vihar gépágyú'],
      skills: ['ap', 'over']
    },
    rocket: {
      name: 'Rakétavető',
      rar: 'c',
      card: 'Rakéta-kártya',
      role: 'Lassú, de nagyot robban, viszi a páncélt',
      cost: [115, 140, 190, 260],
      dmg: [34, 58, 88, 125],
      rate: [2.9, 2.7, 2.5, 2.2],
      range: [5.4, 5.8, 6.2, 6.8],
      splash: [1.25, 1.4, 1.55, 1.75],
      pierce: 0.75,
      pro: 'járművek és csoportok',
      con: 'repülőt alig sebez, lassú',
      vs: { veh: 1.4, air: 0.35, boss: 1.1 },
      names: ['Rakétavető', 'Ikervető', 'Sorozatvető', 'Villám üteg'],
      skills: ['fire', 'clus']
    },
    radar: {
      name: 'Radarállomás',
      rar: 'r',
      card: 'Radar-kártya',
      role: 'Bemér: a célpont többet sebződik és lassul',
      cost: [85, 90, 120, 170],
      mark: [0.22, 0.31, 0.4, 0.5],
      slow: [0.2, 0.25, 0.3, 0.36],
      range: [6.6, 7.2, 7.8, 8.6],
      pro: 'minden más tornyot erősít',
      con: 'maga egyáltalán nem sebez',
      names: ['Megfigyelő', 'Radarállomás', 'Zavaróállomás', 'Vezérlőközpont'],
      skills: ['emp', 'arty']
    },
    dock: {
      name: 'Dróndokk',
      rar: 'r',
      card: 'Dróndokk-kártya',
      role: 'Harci drónok nagy hatótávval',
      cost: [130, 150, 190, 250],
      dmg: [5, 8, 12, 17],
      rate: [0.45, 0.42, 0.38, 0.34],
      range: [6.8, 7.4, 8, 9],
      drones: [2, 2, 3, 3],
      pierce: 0.25,
      pro: 'óriási távolság, repülők',
      con: 'páncélosok',
      vs: { air: 2.1, veh: 0.65, boss: 0.7 },
      names: ['Drónállás', 'Dróndokk', 'Drónraj', 'Darázsfészek'],
      skills: ['more', 'bomb']
    },
    flame: {
      name: 'Lángszóró',
      rar: 'r',
      card: 'Lángszóró-kártya',
      role: 'Mindenkit felperzsel, aki a lángba lép, és égve hagyja az utat',
      cost: [95, 110, 150, 215],
      dmg: [15, 25, 39, 58],
      tick: 0.12,
      range: [3.8, 4, 4.3, 4.7],
      arc: 0.5,
      pierce: 0.55,
      burn: [6, 10, 16, 24],
      pro: 'gyalogos tömeg',
      con: 'repülőt nem ér el, a járműnek alig árt',
      vs: { inf: 1.35, veh: 0.3, boss: 0.3 },
      trail: { every: 1.5, l: 2.6, r: 0.8, k: 0.9 }, // az úton maradó láng: ennyi mp-enként, ennyi ideig, ekkora, az égés ennyiszerese
      names: ['Lángszóró', 'Tűzokádó', 'Sárkányfészek', 'Pokolkapu'],
      skills: ['napalm', 'melt']
    },
    cryo: {
      name: 'Fagyágyú',
      rar: 'r',
      card: 'Fagyágyú-kártya',
      role: 'Jeges lövedéke csoportokat lassít, minden harmadik megfagyaszt',
      cost: [90, 105, 140, 200],
      dmg: [6, 10, 15, 22],
      rate: [1.9, 1.75, 1.6, 1.45],
      range: [5.2, 5.5, 5.9, 6.4],
      splash: [1.45, 1.55, 1.7, 1.85],
      pierce: 0.4,
      slow: [0.42, 0.47, 0.53, 0.6],
      chill: 2.2,
      freeze: 1.1,
      every: 3, // minden ennyiedik lövés meg is fagyaszt,
      pro: 'egész csoportokat lelassít',
      con: 'keveset sebez, a főellenség és a jeti állja',
      names: ['Fagyágyú', 'Jégvető', 'Gleccser', 'Abszolút nulla'],
      skills: ['deep', 'shatter']
    },
    mine: {
      name: 'Aknarakó',
      rar: 'r',
      card: 'Aknarakó-kártya',
      role: 'Aknákat szór az útra; csak az ellenség lép rájuk',
      cost: [85, 95, 130, 185],
      dmg: [48, 80, 125, 185],
      rate: [4.4, 4, 3.6, 3.1],
      range: [4.3, 4.6, 5, 5.5],
      splash: [1.05, 1.15, 1.25, 1.4],
      cap: [4, 5, 6, 8],
      pierce: 0.5,
      pro: 'járművek és tömött sorok',
      con: 'repülőnek semmit sem árt',
      vs: { veh: 1.4 },
      names: ['Aknarakó', 'Aknavető', 'Aknaszóró', 'Halálmező'],
      skills: ['jump', 'emine']
    },
    // blk: ennyi ellenséget tart fel egyszerre (járművet is)
    tank: {
      name: 'Tank',
      rar: 'e',
      card: 'Tank-kártya',
      role: 'Az útra áll, és egyszerre több ellenséget is feltart',
      cost: [140, 150, 205, 285],
      hp: [300, 460, 700, 1060],
      dmg: [16, 25, 36, 55],
      rate: [1.7, 1.6, 1.5, 1.4],
      splash: [1, 1.1, 1.2, 1.4],
      blk: [3, 3, 4, 5],
      respawn: 11,
      range: [5, 5.3, 5.6, 6],
      pierce: 0.4,
      pro: 'járművet is megállít',
      con: 'repülőt és főellenséget nem tart fel',
      names: ['Kis tank', 'Közepes tank', 'Nehéz tank', 'Óriástank'],
      skills: ['plate', 'salvo']
    },
    tesla: {
      name: 'Tesla-torony',
      rar: 'e',
      card: 'Tesla-kártya',
      role: 'Villáma ellenségről ellenségre ugrik, a járműveket megbénítja',
      cost: [135, 155, 210, 290],
      dmg: [34, 53, 78, 110],
      rate: [1.5, 1.4, 1.3, 1.15],
      range: [4.3, 4.6, 4.9, 5.3],
      chain: [3, 4, 5, 6],
      pierce: 0.55,
      pro: 'sok ellenség egyszerre, repülők is',
      con: 'egyetlen nagy célponton gyenge',
      vs: { boss: 0.45, air: 1.2 },
      names: ['Szikrakeltő', 'Tesla-torony', 'Villámfa', 'Viharmag'],
      skills: ['storm', 'keep']
    },
    rail: {
      name: 'Sínágyú',
      rar: 'e',
      card: 'Sínágyú-kártya',
      role: 'Hatalmas hatótáv, mindenkit átlő, aki a vonalban áll',
      cost: [165, 185, 250, 340],
      dmg: [98, 162, 250, 370],
      rate: [3.6, 3.4, 3.2, 2.9],
      range: [8.6, 9.2, 9.9, 10.8],
      pierce: 0.9,
      pro: 'páncélosok és főellenségek',
      con: 'gyors gyalogosokra pazarlás',
      vs: { veh: 1.05, boss: 1.4, inf: 0.5, air: 0.7 },
      names: ['Sínágyú', 'Mágneságyú', 'Áttörő', 'Végső érv'],
      skills: ['dbl', 'tag']
    },
    sat: {
      name: 'Műholdlézer',
      rar: 'l',
      card: 'Műhold-kártya',
      role: 'Az űrből érkező sugár végigpásztázza az utat',
      cost: [195, 235, 320, 450],
      dmg: [165, 240, 335, 460],
      rate: [6.8, 6.5, 6.2, 5.8],
      range: [9, 10, 11, 12.5],
      beam: [2.4, 2.6, 2.8, 3.2],
      splash: [0.85, 0.9, 0.95, 1.05],
      pierce: 0.7,
      pro: 'nagy erő bárhol a pályán',
      con: 'a repülők kisiklanak alóla, lassan tölt',
      vs: { air: 0.35 },
      names: ['Célkereszt', 'Műholdlézer', 'Égi ítélet', 'Napkitörés'],
      skills: ['twin', 'scorch']
    }
  };
  // ---- KÉPESSÉGEK ---- (a 4. fokozatú torony vásárolhatja meg csata közben)
  const SKILLS = {
    gren: { name: 'Kézigránát', cost: 140, d: 'A katonák 8 mp-enként gránátot dobnak.' },
    med: { name: 'Elsősegély', cost: 120, d: 'Gyorsabban gyógyulnak és térnek vissza.' },
    plate: { name: 'Rátétpáncél', cost: 170, d: 'A tank 40%-kal kevesebb sebzést kap.' },
    salvo: { name: 'Repeszgránát', cost: 190, d: '8 mp-enként nagyot robbant maga körül, és el is kábít.' },
    jump: { name: 'Ugróakna', cost: 160, d: 'Az aknák 50%-kal nagyobb területen robbannak.' },
    emine: { name: 'Bénító akna', cost: 170, d: 'A robbanás 1,5 mp-re megállít mindenkit.' },
    ap: { name: 'Volfrámlövedék', cost: 150, d: 'A páncél felét átüti.' },
    over: { name: 'Túlpörgetés', cost: 160, d: '9 mp-enként 3 mp-ig dupla tempóban lő.' },
    fire: { name: 'Gyújtótöltet', cost: 160, d: 'A becsapódás helye tovább ég.' },
    clus: { name: 'Kazettás fej', cost: 190, d: 'Minden rakéta három kis bombára esik szét.' },
    emp: { name: 'Zavaró impulzus', cost: 150, d: '7 mp-enként megállítja a járműveket.' },
    arty: { name: 'Tüzérség', cost: 180, d: '10 mp-enként lövedék csapódik a legerősebb ellenségbe.' },
    more: { name: 'Tartalék drón', cost: 170, d: '+1 drón a levegőben.' },
    bomb: { name: 'Bombavetés', cost: 180, d: 'A drónok 6 mp-enként bombát dobnak.' },
    napalm: { name: 'Napalm', cost: 160, d: 'A láng után égő folt marad az úton.' },
    melt: { name: 'Olvasztás', cost: 150, d: 'A lángban álló ellenség páncélja feleződik.' },
    deep: { name: 'Mélyhűtés', cost: 160, d: 'Kétszer annyi ideig tart a fagyás.' },
    shatter: { name: 'Jégtörés', cost: 170, d: 'A megfagyott ellenség +50% sebzést kap.' },
    storm: { name: 'Elektromos vihar', cost: 200, d: '9 mp-enként mindenkibe belecsap a hatótávon belül.' },
    keep: { name: 'Szupravezető', cost: 180, d: 'A villám ugráskor sem gyengül.' },
    dbl: { name: 'Dupla töltet', cost: 200, d: 'Minden harmadik lövés duplán sebez.' },
    tag: { name: 'Nyomkövető', cost: 170, d: 'A telibe kapott ellenség 4 mp-ig +25% sebzést kap.' },
    twin: { name: 'Ikersugár', cost: 260, d: 'Egyszerre két sugár pásztáz.' },
    scorch: { name: 'Perzselt föld', cost: 220, d: 'A sugár nyomán ég az út.' }
  };
  // ---- TORONYMODULOK ---- (minden toronyba egy építhető be, acélból)
  const MODS = {
    cso: { name: 'Hosszított cső', d: '+12% hatótáv', st: { range: 1.12 }, steel: 50 },
    nehez: { name: 'Nehéz töltet', d: '+15% sebzés', st: { dmg: 1.15 }, steel: 70 },
    gyors: { name: 'Gyorstöltő', d: '12%-kal gyorsabb', st: { rate: 0.88 }, steel: 70 },
    olcso: { name: 'Raktári szerződés', d: '12%-kal olcsóbb építeni', st: { cost: 0.88 }, steel: 60 },
    mernok: { name: 'Mérnöki munka', d: '+8% sebzés és hatótáv', st: { dmg: 1.08, range: 1.08 }, steel: 110, works: 2 }, // works: ilyen szintű Műhely kell
    mester: { name: 'Mestermunka', d: '+12% sebzés, 10%-kal gyorsabb', st: { dmg: 1.12, rate: 0.9 }, steel: 180, works: 4 }
  };
  // festések: csak a kinézetet változtatják
  const PAINTS = {
    alap: { name: 'Eredeti', col: null, money: 0 },
    homok: { name: 'Homok', col: '#cfa65a', money: 80 },
    varos: { name: 'Városi', col: '#8d98a3', money: 80 },
    ejkek: { name: 'Éjkék', col: '#3f6a9a', money: 120 },
    voros: { name: 'Vörös', col: '#b8443a', money: 120 },
    lila: { name: 'Lila', col: '#7a4fa0', money: 160 },
    arany: { name: 'Arany', col: '#e8b02e', money: 400 },
    csillag: { name: 'Csillagfény', col: '#2f8fe0', money: 0, star: 15 }, // star: ennyi csillagnál nyílik meg a Csillagúton
    legenda: { name: 'Legenda', col: '#2b2f45', money: 0, star: 36 }
  };
  // ---- PARANCSOK ----
  const CMDS = {
    squad: { name: 'Erősítés', cd: 18, d: 'Két katona ugrik le, és feltartja az ellenséget.', target: 1 },
    air: { name: 'Légicsapás', cd: 45, d: 'Bombasor a kijelölt útszakaszra.', target: 1 },
    drop: { name: 'Utánpótlás', cd: 70, d: 'Láda esik a hősöd mellé. Koppints rá, mielőtt eltűnik!', target: 0 },
    arty: { name: 'Tüzérségi tűz', cd: 60, d: 'Tizenkét lövedék hullik a kijelölt környékre, és el is kábít.', target: 1 }
  };
  // ---- ELLENSÉGEK ---- hp: élet, spd: sebesség, armor: 0–1, bounty: érte járó pénz, lives: ennyi életet visz el
  const ENEMIES = {
    merc: {
      name: 'Zsoldos',
      hp: 44,
      spd: 0.85,
      armor: 0,
      bounty: 6,
      dmg: 5,
      lives: 1,
      kind: 'inf',
      r: 0.3,
      d: 'Kevés a zsoldja, de sokan vannak.'
    },
    runner: {
      name: 'Futár',
      hp: 34,
      spd: 1.75,
      armor: 0,
      bounty: 6,
      dmg: 4,
      lives: 1,
      kind: 'inf',
      r: 0.3,
      d: 'Gyors, és nem szívesen áll meg.'
    },
    shield: {
      name: 'Pajzsos',
      hp: 135,
      spd: 0.62,
      armor: 0.45,
      bounty: 13,
      dmg: 9,
      lives: 1,
      kind: 'inf',
      r: 0.36,
      d: 'Pajzsa felfogja a golyók javát.'
    },
    medic: {
      name: 'Szanitéc',
      hp: 75,
      spd: 0.75,
      armor: 0,
      bounty: 14,
      dmg: 4,
      lives: 1,
      kind: 'inf',
      r: 0.3,
      d: 'Gyógyítja a körülötte lévőket.'
    },
    bike: {
      name: 'Motoros',
      hp: 80,
      spd: 1.9,
      armor: 0.1,
      bounty: 11,
      dmg: 8,
      lives: 1,
      kind: 'veh',
      block: 1,
      r: 0.5,
      d: 'Átszáguld, ha nem állják útját.'
    },
    jeep: {
      name: 'Terepjáró',
      hp: 260,
      spd: 1.1,
      armor: 0.3,
      bounty: 24,
      dmg: 14,
      lives: 2,
      kind: 'veh',
      r: 0.75,
      d: 'A katonák nem tudják feltartani.'
    },
    drone: {
      name: 'Rajdrón',
      hp: 60,
      spd: 1.15,
      armor: 0,
      bounty: 10,
      dmg: 0,
      lives: 1,
      kind: 'air',
      r: 0.4,
      d: 'Átrepül a katonák felett.'
    },
    mortar: {
      name: 'Aknavetős',
      hp: 95,
      spd: 0.62,
      armor: 0.1,
      bounty: 15,
      dmg: 4,
      lives: 1,
      kind: 'inf',
      r: 0.3,
      d: 'Messziről lövi a katonáidat, ha egy helyben állnak.',
      tip: 'A gépágyú és a mesterlövés a legjobb ellene. A katonákat ne küldd a közelébe.'
    },
    heli: {
      name: 'Helikopter',
      hp: 330,
      spd: 0.85,
      armor: 0.2,
      bounty: 32,
      dmg: 9,
      lives: 2,
      kind: 'air',
      r: 0.6,
      d: 'Átrepül a katonák felett, és közben lövi őket.'
    },
    bomber: {
      name: 'Robbantó',
      hp: 70,
      spd: 1.35,
      armor: 0,
      bounty: 12,
      dmg: 55,
      lives: 1,
      kind: 'inf',
      r: 0.3,
      d: 'Berohan a katonáid közé, és felrobban.',
      tip: 'Lődd le messziről, mielőtt odaér!'
    },
    sniper: {
      name: 'Orvlövész',
      hp: 80,
      spd: 0.66,
      armor: 0,
      bounty: 15,
      dmg: 26,
      lives: 1,
      kind: 'inf',
      r: 0.3,
      d: 'Messziről a hősödre és a katonákra lő.'
    },
    apc: {
      name: 'Csapatszállító',
      hp: 430,
      spd: 0.7,
      armor: 0.45,
      bounty: 34,
      dmg: 10,
      lives: 3,
      kind: 'veh',
      r: 0.9,
      crew: 4,
      d: 'Ha kilövöd, négy zsoldos ugrik ki belőle.'
    },
    tank: {
      name: 'Harckocsi',
      hp: 720,
      spd: 0.48,
      armor: 0.6,
      bounty: 60,
      dmg: 34,
      lives: 4,
      kind: 'veh',
      r: 0.95,
      d: 'Vastag páncél: rakéta kell rá.'
    },
    viper: {
      name: 'Vipera őrnagy',
      hp: 560,
      spd: 0.72,
      armor: 0.2,
      bounty: 90,
      dmg: 11,
      lives: 3,
      kind: 'inf',
      r: 0.36,
      hero: 1,
      d: 'Buldó jobbkeze, Sólyom örök második riválisa. Olyan hangosan vezényel, hogy a közelében gyorsabbak a zsoldosok.'
    },
    boss: {
      name: 'Buldó',
      hp: 1600,
      spd: 0.3,
      armor: 0.45,
      bounty: 250,
      dmg: 60,
      lives: 20,
      kind: 'veh',
      r: 1.4,
      boss: 1,
      d: 'Buldó ezredes páncélos buldózere. Tornyokat bénít.',
      tip: 'Radar, rakéta és légicsapás együtt. Tartogasd rá a mesterlövést is!'
    },
    para: {
      name: 'Ejtőernyős',
      hp: 88,
      spd: 0.95,
      armor: 0.05,
      bounty: 11,
      dmg: 9,
      lives: 1,
      kind: 'inf',
      r: 0.3,
      d: 'Az út közepére pottyan. A kapudhoz közelebb, mint szeretnéd.',
      tip: 'Tarts egy-két tornyot az út közepénél is, és lődd le a gépüket a kifutón!'
    },
    raider: {
      name: 'Vadászgép',
      hp: 150,
      spd: 1.75,
      armor: 0.1,
      bounty: 17,
      dmg: 10,
      lives: 1,
      kind: 'air',
      r: 0.55,
      d: 'Cápát festettek az orrára, és azóta harapni is próbál.',
      tip: 'Gyors és repül: gépágyú, dróndokk vagy tesla kell ellene.'
    },
    plane: {
      name: 'Szállítógép',
      hp: 360,
      spd: 1.4,
      armor: 0.15,
      bounty: 48,
      dmg: 0,
      lives: 0,
      kind: 'veh',
      r: 1.2,
      d: 'A kifutón gyorsul. Ha felszáll, onnantól minden hullámban visszajön, egyre erősebb csapattal.',
      tip: 'Építs a kifutó mellé, vagy állítsd meg az irányítótoronnyal!'
    },
    cargo: {
      name: 'Visszatérő gép',
      hp: 400,
      spd: 1.9,
      armor: 0.1,
      bounty: 40,
      dmg: 0,
      lives: 0,
      kind: 'air',
      r: 1.1,
      d: 'Felszállt, és most már a levegőből szórja a katonákat. Az utolsó hullámban elitet dob.',
      tip: 'Gépágyúval és drónokkal a levegőben is lelőheted, és akkor többé nem jön vissza.'
    },
    comm: {
      name: 'Elit ejtőernyős',
      hp: 620,
      spd: 0.95,
      armor: 0.35,
      bounty: 16,
      dmg: 16,
      lives: 3,
      kind: 'inf',
      r: 0.36,
      d: 'Buldó legjobbjai. Gépből ugranak, és alig fog rajtuk a golyó.',
      tip: 'Ne várd meg őket: lődd le a gépet, mielőtt ideér!'
    },
    ski: {
      name: 'Síző zsoldos',
      hp: 62,
      spd: 1.95,
      armor: 0,
      bounty: 9,
      dmg: 6,
      lives: 1,
      kind: 'inf',
      r: 0.3,
      hop: 1,
      d: 'Gyors, és egyszer átugratja az útját állókat.',
      tip: 'Tegyél egymás mögé két akadályt: a másodikat már nem ugorja át.'
    },
    gen: {
      name: 'Pajzskocsi',
      hp: 420,
      spd: 0.62,
      armor: 0.3,
      bounty: 42,
      dmg: 0,
      lives: 2,
      kind: 'veh',
      r: 0.85,
      aura: 2.4,
      d: 'Energiaburát von a társai köré: a benne lévők 40%-kal kevesebbet sebződnek.',
      tip: 'Magát nem védi. Ezt lődd ki elsőnek!'
    },
    yeti: {
      name: 'Jeti',
      hp: 640,
      spd: 0.52,
      armor: 0.1,
      bounty: 55,
      dmg: 30,
      lives: 3,
      kind: 'inf',
      r: 0.6,
      cold: 1,
      stomp: { cd: 5.5, r: 1.6, d: 26 },
      d: 'Rossz szerződést írt alá. A hidegre tojik, a katonákat szétdobja.',
      tip: 'A fagyágyú nem lassítja. Lángszóró, tesla és sínágyú való rá.'
    },
    jumbo: {
      name: 'Kövér Berta',
      hp: 1700,
      spd: 0.3,
      armor: 0.45,
      bounty: 340,
      dmg: 60,
      lives: 20,
      kind: 'veh',
      r: 1.6,
      boss: 1,
      face: 'buldo',
      drops: 'para',
      rage: 1.45,
      d: 'Buldó óriásgépe. Sosem szállt fel, de gurulni nagyon tud. Félholtan begyorsul.',
      tip: 'Vastag a páncélja: rakéta, sínágyú és radar kell. A végére tartalékolj kábítást!'
    },
    fort: {
      name: 'Lánctalpas erőd',
      hp: 5600,
      spd: 0.29,
      armor: 0.5,
      bounty: 300,
      dmg: 70,
      lives: 20,
      kind: 'veh',
      r: 1.7,
      boss: 1,
      face: 'buldo',
      drops: ['merc', 'ski'],
      salvo: 2,
      // fagyasztó hullám: cd mp-enként n torony befagy sec mp-re, r távolságon belül; phase: ennyi életnél erősítést hív (call), és mindent befagyaszt maga körül
      frost: { cd: 9, n: 2, sec: 10, r: 8 },
      phase: [0.7, 0.35],
      call: [
        [
          ['ski', 6],
          ['yeti', 1]
        ],
        [
          ['shield', 4],
          ['raider', 3],
          ['yeti', 1]
        ]
      ],
      next: 'buldo2',
      d: 'Egy vár, amelyik utánad jön. Egyszerre két tornyot is megbénít, és jeget fúj a tornyaidra.',
      tip: 'Ha felrobban, Buldó kiszáll belőle. Hagyj a végére egy mesterlövést!'
    },
    buldo2: {
      name: 'Buldó ezredes',
      hp: 2000,
      spd: 0.58,
      armor: 0.25,
      bounty: 400,
      dmg: 24,
      lives: 20,
      kind: 'inf',
      r: 0.5,
      boss: 1,
      hero: 1,
      face: 'buldo',
      stomp: { cd: 6.5, r: 1.8, d: 34 },
      d: 'Autó nélkül is veszélyes: akkora villáskulcsa van, mint egy lámpaoszlop.',
      tip: 'Párbajozik a hősöddel. Térj ki az ütései elől, és vágj vissza!'
    },
    vulture: {
      name: 'Dögkeselyű',
      hp: 1750,
      spd: 0.36,
      armor: 0.3,
      bounty: 300,
      dmg: 26,
      lives: 20,
      kind: 'air',
      r: 1.3,
      boss: 1,
      face: 'viper',
      drops: 'merc',
      d: 'Vipera zsákmányolt óriáshelikoptere. Zsoldosokat dob le, és tornyokat bénít.',
      tip: 'Repül, ezért a katonák nem érik el. Sok gépágyú, dróndokk és radar kell.'
    },
    spider: {
      name: 'Acélpók',
      hp: 1575,
      spd: 0.34,
      armor: 0.5,
      bounty: 320,
      dmg: 70,
      lives: 20,
      kind: 'veh',
      r: 1.4,
      boss: 1,
      face: 'buldo',
      drops: 'drone',
      d: 'Buldó hatlábú csodája. Drónokat keltet, és tornyokat bénít.',
      tip: 'Vastag páncél: rakéta, sínágyú vagy tesla kell rá.'
    }
  };
  // ---- HADJÁRATTÉRKÉP ---- [név, x, y] a világtérképen (1200 × 560); amelyikhez nincs pálya, az „Hamarosan”
  const WORLD = [
    ['Zöld völgy', 215, 372],
    ['Olajmező', 445, 225],
    ['Romváros', 640, 352],
    ['Reptér', 850, 215],
    ['Buldó erődje', 1040, 345]
  ];
  const WTRAIN = ['Kiképzés', 104, 262]; // a gyakorlópálya helye a térképen
  // ---- KIKÉPZÉS ---- gyakorlópálya az alapokhoz; a lépések logikája a train.js-ben, a szövegek itt
  // node: a csomópont (itt fut össze a két út); a toronyhelyek sorban: laktanya, rakéta, gépágyú, a többi szabad
  const TRAIN = {
    id: 0,
    train: 1,
    name: 'Kiképzőtábor',
    theme: 'green',
    tpad: [0, 1],
    need: 1,
    up: {},
    hp: 1,
    cash: 80,
    prize: 100, // az első elvégzésért járó zsold
    final: 260, // ennyi pénze legyen legalább az utolsó hullám előtt
    w: 12.2,
    h: 6.4,
    node: [-1.3, -0.3],
    paths: [
      [
        [-13.7, -3.6],
        [-10.4, -3.5],
        [-7.2, -3.7],
        [-4.2, -2.6],
        [-1.3, -0.3],
        [2, 0],
        [5.2, -0.4],
        [8.4, 0.2],
        [13.7, 0.2]
      ],
      [
        [-13.7, 2.9],
        [-10.4, 3],
        [-7.2, 3.1],
        [-4.2, 2.1],
        [-1.3, -0.3],
        [2, 0],
        [5.2, -0.4],
        [8.4, 0.2],
        [13.7, 0.2]
      ]
    ],
    pads: [
      [0.4, -2.1],
      [-4.9, -0.2],
      [0.5, 2.1],
      [4.4, -2.4],
      [4.6, 1.8],
      [-8.2, -0.3]
    ],
    waves: [
      [
        ['merc', 4, 1, 0, 0],
        ['merc', 4, 1, 0.5, 1]
      ],
      [
        ['drone', 4, 1, 0, 0],
        ['runner', 4, 0.9, 1.5, 1]
      ],
      [
        ['shield', 2, 1.6, 0, 0],
        ['shield', 1, 1, 0.8, 1]
      ],
      [
        ['jeep', 1, 1, 0, 0],
        ['merc', 3, 1, 0, 1]
      ],
      [
        ['merc', 8, 0.5, 0, 0],
        ['merc', 5, 0.6, 1, 1]
      ],
      [
        ['shield', 3, 1.6, 0, 0],
        ['merc', 8, 0.7, 0, 1],
        ['drone', 4, 1, 5, 0],
        ['runner', 4, 0.8, 8, 1],
        ['jeep', 1, 1, 10, 0]
      ]
    ],
    lastText: 'Most mutassa meg, mit tanult!',
    props: [
      ['tent', -3.2, -5.2, 0],
      ['tent', 6.9, 4.4, 1],
      ['fire', 5.2, 4.7, 0],
      ['crates', 8.7, -2.2, 0],
      ['barrels', 9.6, 2.6, 1],
      ['bags', 7.4, 2.2, 0],
      ['sign', -9.4, -4.9, 0],
      ['log', -7.6, 1.2, 0],
      ['wire', 9.6, -3.4, 0],
      ['tower', 10.2, 5.2, 0],
      ['truck', 3, 5, 0],
      ['stump', -6.4, 5, 0],
      ['rock', -10.4, 0.2, 0]
    ],
    sheep: [
      [7.4, -4.6],
      [8.8, -4.9]
    ],
    txt: {
      hello: 'Üdv a kiképzőtáborban, százados! Az ellenség balról jön, két úton. Ha eléri jobbra a bázist, szívet veszítünk.',
      node: 'Ez a hely aranyat ér: itt fut össze a két út. Aki a csomópontot tartja, mindkét utat tartja.',
      bar: 'Építsen ide laktanyát! A három katonája megállítja a gyalogos egységeket.',
      rocket: 'Akiket a katonák megfognak, azok egy kupacban állnak. Oda kell a rakéta: lassú, de egyszerre sokat talál el.',
      wave1: 'Koppintson a koponyára: megmutatja, kik jönnek. Még egy koppintás, és indul a hullám.',
      see1: 'Figyelje: a katonák feltartják őket, a rakéta a tömegbe vág. Jobb felül, a két nyíllal gyorsíthat.',
      gun: 'Szép munka! Most egy gépágyú: gyorsan lő, jó a futárok ellen, és repülőket is eléri. A rakéta repülő egységre nem tud lőni.',
      wave2: 'Drónok és futárok jönnek. Indítsa a hullámot!',
      see2: 'A drón átrepül a katonák fölött. Őt csak a gépágyú és a hős éri el.',
      wave3: 'Pajzsosok! A gépágyú lövéseinek csaknem a fele lepattan a páncélról. A rakéta átüti. Indítsa a hullámot!',
      see3: 'Nézze az életcsíkjukat: a rakéta nagyot harap belőle, a gépágyú csak apránként.',
      up: 'Páncél ellen jól jön egy erősebb rakéta. Koppintson a rakétavetőre, aztán kétszer a nyílra!',
      hero: 'Ő a hősünk. Koppintson az arcképére, aztán az útra, a katonák mögé!',
      jeep: 'Terepjáró közeledik. Páncélja van, és a gyalogságon is átgázol. Készüljön!',
      skill: 'Most jön a hős képessége! {A}: {D} Nyomja meg!',
      see4: 'Ez az! A képesség magától újratöltődik. Használja, amikor csak lehet!',
      many: 'Most sokan jönnek egyszerre. Van két parancsa is erre az esetre.',
      squad: 'Erősítés: két katona ugrik le, és feltartja őket. Nyomja meg, aztán koppintson az útra, az ellenség elé!',
      hold: 'Jól van, feltorlódnak. Várjuk meg, míg sokan lesznek egy helyen.',
      air: 'Légicsapás: bombasor az útra. Nyomja meg, aztán koppintson a legnagyobb tömegre!',
      see5: 'Telitalálat! A légicsapás lassan töltődik, tartogassa a nagy tömegekre.',
      sum: 'Ennyi a titok: csomópontba laktanya, mellé rakéta, aztán gépágyú. Ha van pénze, fejlessze őket!',
      last: 'Az utolsó hullám az öné. Építsen, fejlesszen, ahogy jónak látja, aztán indítsa el!',
      wrong: 'Most a kijelölt helyre van szükség, százados.'
    }
  };
  // ---- PÁLYÁK ----
  // hp: ellenségek életének szorzója; bonus: hullámonként ennyi pénz jár [alap, + hullámonként]
  // need: ajánlott kártyaszint Normálon; up: az ellenségek életének szorzója fokozatonként (ezzel lehet egy pályát nehezíteni); item: [felszerelés, esély]; gift: az első győzelem biztos ajándéka; drops: mi eshet belőle [torony, legkevesebb, legtöbb, esély]; weather: [időjárás, esély hullámonként]; gim: különleges, koppintható dolgok
  // paths: az utak töréspontjai [x, z]; pads: toronyhelyek; waves: [típus, darab, köz, késleltetés, út]
  const LEVELS = [
    {
      id: 1,
      name: 'Zöld völgy',
      theme: 'green',
      tpad: [2, 3],
      need: 1,
      up: { easy: 1.04, norm: 1.2, hard: 1.55 },
      lastText: 'Jön Buldó ezredes!',
      hp: 1,
      weather: [
        ['rain', 0.2],
        ['storm', 0.12],
        ['wind', 0.12]
      ],
      bonus: [14, 4],
      sur: { from: 3, ch: 0.4, pool: { gold: 3, thief: 3, help: 2, para: 1, elite: 1 }, elite: ['merc', 'shield'] },
      cash: 280,
      w: 19,
      h: 10.4,
      text: 'Buldó ezredes zsoldosai a hídfőnk felé tartanak. Védd a völgyet!',
      paths: [
        [
          [-20.5, -3.4],
          [-15, -3.5],
          [-10.5, -4.6],
          [-5.6, -3.3],
          [-0.6, -4.7],
          [4, -3.7],
          [6.9, -0.5],
          [9.8, 2.1],
          [14.6, 1.7],
          [20.5, 1.6]
        ],
        [
          [-20.5, 5.2],
          [-15.4, 5.3],
          [-10.6, 3.7],
          [-5.6, 5],
          [-0.8, 6.1],
          [3.6, 4.8],
          [6.9, 2.7],
          [9.8, 2.1],
          [14.6, 1.7],
          [20.5, 1.6]
        ]
      ],
      pads: [
        [-12.27, -2.18],
        [-8.04, -1.79],
        [-2.9, -1.89],
        [1.23, -2.71],
        [-8.18, 2.19],
        [-2.88, 3.84],
        [3.1, 2.76],
        [-5.02, -5.26],
        [3.88, -5.9],
        [9.88, -0.4],
        [11.95, 3.93],
        [-13.26, 6.76],
        [1.53, 7.67]
      ],
      loot: { steel: 45, money: 150 },
      drops: [
        ['gun', 4, 6, 1],
        ['bar', 4, 6, 1],
        ['rocket', 2, 4, 1],
        ['flame', 1, 3, 0.5],
        ['radar', 1, 3, 0.4],
        ['mine', 1, 3, 0.4],
        ['tesla', 1, 2, 0.1]
      ],
      first: ['flame', 'radar', 'mine'],
      gift: 'w_carb',
      item: [
        ['w_carb', 0.1],
        ['e_boots', 0.1],
        ['a_vest', 0.08],
        ['h_beret', 0.08],
        ['w_gatl', 0.03]
      ],
      gim: [
        { k: 'sluice', x: -9.1, z: -7.2, cd: 55 },
        { k: 'hay', x: 12.6, z: -5.2, once: 1 }
      ],
      waves: [
        [['merc', 6, 1, 0, 0]],
        [
          ['merc', 6, 0.9, 0, 1],
          ['merc', 4, 0.9, 5, 0]
        ],
        [
          ['merc', 9, 0.7, 0, 0],
          ['runner', 4, 1, 4, 1]
        ],
        [
          ['shield', 3, 2, 0, 1],
          ['merc', 9, 0.6, 1, 0]
        ],
        [
          ['drone', 6, 1, 0, 0],
          ['merc', 9, 0.6, 1, 1]
        ],
        [
          ['bike', 4, 1.8, 0, 1],
          ['shield', 3, 1.6, 2, 0],
          ['runner', 5, 0.8, 7, 0]
        ],
        [
          ['viper', 1, 1, 2, 0],
          ['merc', 12, 0.6, 0, 0],
          ['jeep', 1, 5, 6, 1],
          ['medic', 1, 3, 3, 1]
        ],
        [
          ['drone', 8, 0.9, 0, 1],
          ['shield', 5, 1.4, 1, 0],
          ['bike', 3, 1.8, 8, 0]
        ],
        [
          ['tank', 1, 1, 0, 1],
          ['merc', 13, 0.6, 2, 0],
          ['medic', 2, 4, 3, 0]
        ],
        [
          ['jeep', 3, 3.5, 0, 0],
          ['runner', 10, 0.6, 2, 1],
          ['drone', 6, 0.9, 6, 0]
        ],
        [
          ['tank', 2, 9, 0, 0],
          ['shield', 6, 1.3, 1, 1],
          ['medic', 2, 4, 3, 1],
          ['bike', 4, 1.4, 13, 1]
        ],
        [
          ['boss', 1, 1, 0, 0],
          ['viper', 1, 1, 9, 1],
          ['merc', 14, 1, 3, 1],
          ['shield', 4, 2.4, 10, 1],
          ['drone', 8, 1.2, 16, 0],
          ['jeep', 2, 5, 22, 1]
        ]
      ],
      // Díszlet: [mi, x, z, változat]. A fák, bokrok, kövek egy részét a játék magától szórja szét.
      props: [
        ['wreck', -4.4, 0.9, 0],
        ['tent', 5.8, -7.5, 0],
        ['tent', 8.2, -6.8, 1],
        ['fire', 7, -5.7, 0],
        ['crates', 9.6, -5.6, 0],
        ['barrels', 0.6, 0.7, 0],
        ['bags', 5.9, -5.5, 0],
        ['log', -13.6, 1.3, 0],
        ['crater', 1.2, -0.4, 0],
        ['rock', -6.2, 1.1, 1],
        ['sign', -16.4, -5.5, 0],
        ['stump', -1, 0.3, 0],
        ['helmet', 5, 0.7, 0],
        ['mush', -13.8, 2.3, 0],
        ['wire', 13.8, -1.2, 0],
        ['wire', 13.8, 4.3, 1],
        ['barrels', 9.7, 6.6, 1],
        ['crates', 8.6, 6.3, 1],
        ['bags', 15.6, 3.6, 1],
        ['log', 5.4, 7.6, 1],
        ['rock', -3.4, 8.7, 0],
        ['mill', 15.4, -5.7, 0],
        ['house', 11.9, -7.6, 0],
        ['fence', 13.4, -3.6, 0],
        ['fence', 15.1, -3.55, 0],
        ['fence', 16.8, -3.6, 0],
        ['hay', 12.6, -5.2, 0],
        ['hay', 17.6, -4.9, 1],
        ['ruin', -16.3, 0.9, 0],
        ['tower', 16.6, 6.1, 0],
        ['truck', 13, 7.4, 0],
        ['pole', -15.6, -7.3, 0],
        ['pole', -7.2, -7.7, 0],
        ['pole', 1.2, -8, 0],
        ['tent', -17, 8, 1],
        ['reeds', -9.2, -7.7, 0],
        ['reeds', -11.4, 0.7, 0],
        ['reeds', -9.5, 1.6, 1],
        ['reeds', -12, 8.9, 1],
        ['boat', -11, 8.9, 0]
      ],
      cliffs: [
        [-2.6, -8.2, 2.1],
        [-16.4, -0.4, 1.4],
        [6.4, 9.1, 2.2],
        [17.4, 8.6, 1.4],
        [2.7, 0.6, 1.1]
      ], // sziklafalak: [x, z, fél szélesség]
      wash: [
        [-10.2, -4.6, 0.9],
        [-10.7, 3.8, 1.8]
      ], // a zsilip árhulláma itt söpör át az úton: [x, z, mp múlva]
      river: [
        [-8.6, -11.5],
        [-9.3, -8],
        [-10.2, -4.6],
        [-10.35, -1.4],
        [-10.2, 1.4],
        [-10.7, 3.8],
        [-11, 6.6],
        [-10.7, 8.8],
        [-11.6, 11.5]
      ], // a patak töréspontjai, a hidakat a játék teszi rá
      fields: [[15.4, -7.6, 3, 0.9]], // szántóföldek: [x, z, fél szélesség, fél magasság]
      tnt: [
        [-13.6, -5.1],
        [4.9, -4.9],
        [-4.6, 3.2],
        [10, 3.7]
      ], // robbanóhordók az út szélén (koppintásra robbannak)
      sheep: [
        [13.6, -4.6],
        [14.9, -4.2],
        [16.4, -4.5]
      ]
    }, // birkák (koppints rájuk)
    {
      id: 2,
      name: 'Olajmező',
      theme: 'sand',
      tpad: [1, 2],
      lastText: 'Vipera a levegőből támad!',
      need: 2,
      up: { easy: 1.25, norm: 1.5, hard: 1.8 },
      weather: [['sand', 0.4]],
      animal: 'camel',
      bugs: 0,
      hp: 1.32,
      bonus: [16, 5],
      sur: { from: 3, ch: 0.45, pool: { thief: 3, gold: 2, help: 2, rush: 2, shell: 2, elite: 2 }, elite: ['shield', 'bike'] },
      cash: 330,
      w: 19,
      h: 10.4,
      text: 'Vipera kezére játszották a kutakat. Ha elveszítjük az olajat, gyalog megyünk haza.',
      dlg: { viper: 'v2in', boss: 'v2boss' },
      paths: [
        [
          [-20.5, -5.2],
          [-14, -5.4],
          [-8, -4.2],
          [-2, -5.2],
          [4, -5.6],
          [9.5, -4.4],
          [11.6, -1.6],
          [8.6, 0.6],
          [3, 0.4],
          [-3, -0.2],
          [-8.6, 0.8],
          [-10.6, 3.4],
          [-7, 5.8],
          [-1, 5.4],
          [5, 6],
          [11, 5],
          [15, 3.4],
          [20.5, 3.2]
        ],
        [
          [-20.5, 2.6],
          [-15.4, 2.9],
          [-10.6, 3.6],
          [-7, 5.8],
          [-1, 5.4],
          [5, 6],
          [11, 5],
          [15, 3.4],
          [20.5, 3.2]
        ]
      ],
      pads: [
        [-11.43, -2.88],
        [-5.63, -2.57],
        [-0.24, -3.59],
        [4.61, -3.75],
        [13.78, -2.2],
        [0.24, 1.91],
        [5.4, 2.4],
        [-5.48, 1.87],
        [-3.37, 3.85],
        [9.09, 3.59],
        [-14.03, 1.32],
        [-13.41, 4.89],
        [1.41, -7.27],
        [7.93, 7.55],
        [-3, 7.39]
      ],
      loot: { steel: 70, money: 220 },
      drops: [
        ['rocket', 4, 7, 1],
        ['gun', 4, 6, 1],
        ['bar', 2, 4, 1],
        ['cryo', 2, 4, 0.6],
        ['dock', 2, 4, 0.55],
        ['rail', 1, 2, 0.16],
        ['flame', 1, 3, 0.4],
        ['tank', 1, 2, 0.2],
        ['tesla', 1, 2, 0.12]
      ],
      first: ['cryo', 'dock', 'tesla'],
      gift: 'a_light',
      item: [
        ['a_light', 0.1],
        ['e_med', 0.1],
        ['w_shot', 0.1],
        ['h_cow', 0.05],
        ['w_long', 0.05],
        ['w_gatl', 0.05]
      ],
      gim: [
        { k: 'valve', x: 1.2, z: -7.6, cd: 50, px: 1, pz: -5.5 },
        { k: 'pump', x: -6, z: -7.6, cd: 40 },
        { k: 'pump', x: 8.6, z: -7.4, cd: 40 },
        { k: 'pump', x: 15.4, z: -6.4, cd: 40 }
      ],
      waves: [
        [['merc', 7, 1, 0, 0]],
        [
          ['runner', 4, 1.2, 0, 1],
          ['merc', 7, 0.9, 2, 0]
        ],
        [
          ['merc', 8, 0.7, 0, 1],
          ['drone', 5, 1, 4, 0]
        ],
        [
          ['mortar', 3, 2.2, 0, 0],
          ['merc', 9, 0.7, 0, 0],
          ['bike', 3, 1.6, 6, 1]
        ],
        [
          ['heli', 1, 1, 0, 0],
          ['shield', 4, 1.6, 1, 1],
          ['runner', 6, 0.8, 5, 0]
        ],
        [
          ['viper', 1, 1, 3, 1],
          ['merc', 12, 0.6, 0, 1],
          ['mortar', 2, 3, 4, 0]
        ],
        [
          ['jeep', 2, 8, 0, 0],
          ['drone', 5, 1.5, 9, 1],
          ['medic', 2, 3, 3, 0],
          ['merc', 8, 0.8, 3, 0]
        ],
        [
          ['heli', 2, 7, 0, 0],
          ['shield', 5, 1.6, 1, 1],
          ['bike', 4, 1.6, 10, 1]
        ],
        [
          ['tank', 1, 1, 0, 0],
          ['mortar', 4, 2, 2, 1],
          ['merc', 12, 0.6, 3, 0]
        ],
        [
          ['jeep', 3, 3.5, 0, 1],
          ['heli', 2, 5, 3, 0],
          ['runner', 12, 0.6, 5, 0]
        ],
        [
          ['tank', 2, 8, 0, 0],
          ['shield', 6, 1.3, 1, 1],
          ['medic', 2, 4, 3, 1],
          ['mortar', 3, 3, 6, 0],
          ['drone', 6, 1, 12, 1]
        ],
        [
          ['vulture', 1, 1, 4, 0],
          ['merc', 12, 1, 0, 1],
          ['jeep', 3, 5, 10, 1],
          ['shield', 5, 2.2, 14, 0],
          ['bike', 5, 1.6, 22, 1]
        ]
      ],
      props: [
        ['pumpj', -6, -7.6, 0],
        ['pumpj', 8.6, -7.4, 0],
        ['pumpj', 15.4, -6.4, 0],
        ['oiltank', 14.6, -8, 0],
        ['oiltank', 17, -7.4, 1],
        ['flare', 11.9, -8, 0],
        ['oasis', -15.6, -1.2, 0],
        ['palm', -17.4, -1.4, 0],
        ['palm', -13.9, -0.4, 1],
        ['palm', -16.2, -2.2, 2],
        ['skull', -2.4, 2.4, 0],
        ['bones', 14.6, 0.6, 0],
        ['wreck', 5.8, -1.9, 0],
        ['barrels', 17, -4.6, 0],
        ['crates', 12.4, -5.9, 0],
        ['truck', 14.2, 7.2, 0],
        ['tower', 16.8, 5.8, 0],
        ['tent', -14.4, 7.6, 1],
        ['tent', -11.6, 8.6, 1],
        ['fire', -13, 8.9, 0],
        ['crater', -0.6, -2.6, 0],
        ['wire', 14.4, -1.8, 0],
        ['sign', -16.6, -7.2, 0],
        ['ruin', -4.6, 8.6, 0],
        ['pole', -17.6, -8.6, 0],
        ['pole', -9.6, -8.4, 0],
        ['pole', -1.6, -8.7, 0],
        ['pole', 6.2, -8.8, 0],
        ['bags', 12.6, 7, 0],
        ['barrels', -8, 8.4, 1]
      ],
      cliffs: [
        [4.4, -8.9, 1.5],
        [9.6, 8.9, 2],
        [-17, 6.6, 1.3],
        [16.8, -0.4, 1.3]
      ],
      pipes: [
        [
          [-6.2, -7.2],
          [-3, -7.3],
          [2.6, -7.5],
          [8.4, -7.1],
          [14.4, -7.4]
        ]
      ],
      tnt: [
        [-11.6, -3.7],
        [6.9, -6.9],
        [5.6, 2.1],
        [-8.6, 3.2],
        [2.6, 7.4]
      ],
      sheep: [
        [-14.6, 0.8],
        [-17, 0.6]
      ]
    },
    {
      id: 3,
      name: 'Romváros',
      theme: 'ruin',
      tpad: [1, 2],
      need: 3,
      up: { easy: 1.3, norm: 1.55, hard: 1.85 },
      lastText: 'Csörömpöl valami nagy…',
      animal: 'cat',
      bugs: 0,
      hp: 1.06,
      bonus: [18, 6],
      sur: { from: 3, ch: 0.5, pool: { para: 3, shell: 3, thief: 2, elite: 2, gold: 2, help: 2, rush: 1 }, elite: ['shield', 'mortar'] },
      cash: 390,
      w: 19,
      h: 10.4,
      text: 'A romok közt minden saroknál lapulhat valaki. Legalább a kávéautomata még működik.',
      weather: [
        ['fog', 0.28],
        ['rain', 0.2],
        ['storm', 0.1]
      ],
      dlg: { viper: 'v3in', boss: 'v3boss' },
      paths: [
        [
          [-20.5, -5],
          [-14, -5],
          [-10, -4.7],
          [-8.6, -2.2],
          [-8.1, 0.8],
          [-5.6, 2.3],
          [-1.6, 2.2],
          [1.2, 0.7],
          [2, -2.2],
          [4.2, -4.7],
          [8.4, -5.1],
          [11.2, -3.6],
          [11.9, -0.6],
          [13.4, 2.2],
          [16, 2.8],
          [20.5, 2.8]
        ],
        [
          [-20.5, 6.3],
          [-14, 6.2],
          [-6, 6.7],
          [0, 6.4],
          [5.4, 6.6],
          [10, 5.6],
          [13.2, 3.4],
          [16, 2.8],
          [20.5, 2.8]
        ]
      ],
      pads: [
        [-14.5, -3.28],
        [-6.5, -2.97],
        [-10.58, -0.59],
        [-5.89, 0.14],
        [-4.21, 4.17],
        [-1.48, 0.18],
        [-0.13, -2.94],
        [4.75, -2.33],
        [7.6, -3.42],
        [9.52, -1.17],
        [13.96, -1.44],
        [4.57, -6.73],
        [-8.6, 4.88],
        [1.6, 4.76],
        [7.61, 4.45],
        [-12.02, 8.07],
        [2.99, 8.33]
      ],
      loot: { steel: 95, money: 340 },
      drops: [
        ['rocket', 5, 8, 1],
        ['bar', 5, 8, 1],
        ['gun', 3, 5, 1],
        ['radar', 3, 5, 0.65],
        ['cryo', 2, 5, 0.6],
        ['rail', 1, 3, 0.25],
        ['mine', 2, 4, 0.5],
        ['dock', 2, 4, 0.5],
        ['tank', 2, 3, 0.35],
        ['tesla', 2, 3, 0.25],
        ['sat', 1, 1, 0.05]
      ],
      first: ['tank'],
      gift: 'h_tac',
      item: [
        ['w_nail', 0.1],
        ['h_tac', 0.06],
        ['a_com', 0.06],
        ['e_coffee', 0.06],
        ['e_clover', 0.05],
        ['w_flam', 0.05],
        ['w_glove', 0.05],
        ['w_xbow', 0.02],
        ['a_exo', 0.02],
        ['h_gold', 0.02]
      ],
      gim: [
        { k: 'block', x: -3.7, z: -0.1, px: -3.6, pz: 2.3, once: 1 },
        { k: 'block', x: 7.2, z: -7.4, px: 7.2, pz: -5.1, once: 1 },
        { k: 'coffee', x: 15.6, z: 4.8, cd: 45 }
      ],
      waves: [
        [['merc', 8, 0.9, 0, 0]],
        [
          ['runner', 4, 1.2, 0, 1],
          ['merc', 8, 0.8, 2, 0]
        ],
        [
          ['bomber', 3, 2.4, 0, 0],
          ['merc', 10, 0.7, 1, 1]
        ],
        [
          ['sniper', 3, 2.4, 0, 0],
          ['shield', 4, 1.6, 1, 1],
          ['drone', 5, 1, 6, 0]
        ],
        [
          ['apc', 1, 1, 0, 0],
          ['merc', 10, 0.7, 2, 1],
          ['runner', 5, 0.8, 6, 1]
        ],
        [
          ['viper', 1, 1, 3, 0],
          ['shield', 5, 1.4, 0, 0],
          ['bomber', 4, 2, 4, 1]
        ],
        [
          ['heli', 2, 5, 0, 1],
          ['medic', 2, 3, 2, 0],
          ['merc', 13, 0.6, 1, 0]
        ],
        [
          ['apc', 2, 7, 0, 1],
          ['sniper', 3, 2.5, 3, 0],
          ['bike', 4, 1.5, 9, 0]
        ],
        [
          ['tank', 1, 1, 0, 0],
          ['bomber', 5, 1.8, 3, 1],
          ['shield', 6, 1.3, 2, 1]
        ],
        [
          ['jeep', 3, 3.6, 0, 1],
          ['drone', 9, 0.8, 2, 0],
          ['mortar', 3, 2.5, 4, 0]
        ],
        [
          ['tank', 2, 10, 0, 1],
          ['apc', 1, 8, 4, 0],
          ['medic', 2, 4, 4, 0],
          ['runner', 9, 0.7, 8, 1]
        ],
        [
          ['spider', 1, 1, 3, 0],
          ['viper', 1, 1, 16, 1],
          ['merc', 14, 0.9, 0, 1],
          ['bomber', 4, 2.6, 9, 1],
          ['apc', 1, 9, 16, 1],
          ['heli', 2, 7, 24, 1]
        ]
      ],
      props: [
        ['bld', -16.6, -7.6, 0],
        ['bld', -12.6, -7.9, 1],
        ['bld', -5, -6.3, 2],
        ['bld', -0.6, -7.7, 0],
        ['bld', 12.4, -7.6, 1],
        ['bld', 16.4, -7.4, 2],
        ['bld', -17.2, 0.7, 1],
        ['bld', 17.2, -1.9, 0],
        ['bld', 8, 0.7, 2],
        ['bld', -13, 1.6, 2],
        ['bld', 5, 2.9, 1],
        ['tram', -15.4, -1.5, 0],
        ['wreck', -1.4, 4.6, 0],
        ['wreck', 15.2, -4.6, 0],
        ['lamp', -11.6, -3, 0],
        ['lamp', 3.8, 1, 0],
        ['lamp', 9.8, -6.6, 0],
        ['lamp', -8.4, 8.4, 1],
        ['lamp', 7.6, 8.4, 0],
        ['lamp', 15.2, 0.9, 0],
        ['fount', 6.1, -0.6, 0],
        ['barr', -17, 3.6, 0],
        ['barr', 14.6, 8, 0],
        ['rubble', -10.8, 4.1, 0],
        ['rubble', 1.8, 4.2, 1],
        ['rubble', 10.2, 8.4, 0],
        ['rubble', -16, 8.6, 1],
        ['rubble', 9, -2.4, 1],
        ['crater', -1.6, -1.4, 0],
        ['crater', 9.8, 2.6, 0],
        ['sign2', -6.6, -4.4, 0],
        ['bags', 15.8, 4.2, 0],
        ['tower', 17.6, 5.4, 0],
        ['tent', 17, 8.2, 0],
        ['crates', 12.6, 7.4, 1],
        ['bin', 0.1, 3.8, 0],
        ['bin', 15.4, -0.4, 0],
        ['fire', -15.4, 4, 0]
      ],
      tnt: [
        [-11.8, -6.3],
        [3.4, -2.4],
        [-3.4, 0.8],
        [5.8, 5],
        [12.6, 5.4]
      ],
      sheep: [
        [-2.6, -4.6],
        [3.4, 8.3]
      ]
    },
    // rw: a kifutó útja (a gépek itt gurulnak); runway: [z, fél szélesség] a rajzhoz; slabs: betonlapok [x, z, fél szél., fél mag.]
    // a hullámokban az út lehet még: 'rw' = kifutó, 'd0' = ejtőernyővel a 0. út közepére, 'd1' = az 1. út közepére
    {
      id: 4,
      name: 'Reptér',
      theme: 'air',
      tpad: [4, 8],
      need: 4,
      up: { easy: 1.8, norm: 2, hard: 2.4 },
      lastText: 'Berta begurul!',
      animal: 'bunny',
      hp: 1.12,
      bonus: [20, 7],
      sur: { from: 2, ch: 0.5, pool: { para: 3, shell: 3, rush: 2, elite: 2, thief: 2, gold: 2, help: 2 }, elite: ['shield', 'medic'] },
      cash: 430,
      w: 19,
      h: 10.4,
      text: 'Buldó gépei felszállásra várnak. Amelyik felszáll, az minden hullámban visszajön, a végén elit katonákkal. Lődd ki őket a kifutón!',
      weather: [
        ['wind', 0.25],
        ['rain', 0.15],
        ['fog', 0.15],
        ['storm', 0.1]
      ],
      dlg: { viper: 'v4in', boss: 'v4boss' },
      runway: [-1.85, 1.2],
      // sky: a felszállt gépek útja a pálya fölött
      sky: [
        [-22, 3.4],
        [-11, 2.6],
        [0, 1.4],
        [11, 2.2],
        [22, 1]
      ],
      rw: [
        [-20, -1.85],
        [-10, -1.85],
        [0, -1.85],
        [10, -1.85],
        [21, -1.85]
      ],
      slabs: [
        [-12.6, -9.2, 2.3, 0.65],
        [-6, -9.2, 2.1, 0.65],
        [3.6, -9.3, 2.1, 0.6],
        [15.4, -7.6, 3.4, 1.1],
        [-12.7, 0.55, 4.4, 0.62]
      ],
      paths: [
        [
          [-20.5, -6.9],
          [-14.5, -7],
          [-9, -6],
          [-3.5, -6.9],
          [1.8, -7.1],
          [6.6, -6],
          [8.9, -3.6],
          [9.2, -0.8],
          [7.6, 1.7],
          [3.6, 2.7],
          [-1, 2.3],
          [-5.2, 3.3],
          [-7, 5.4],
          [-4, 7.2],
          [1, 7.3],
          [6.4, 6.6],
          [11, 6.9],
          [15.2, 5.9],
          [20.5, 5.6]
        ],
        [
          [-20.5, 2.8],
          [-16, 3],
          [-12.6, 4.4],
          [-7, 5.4],
          [-4, 7.2],
          [1, 7.3],
          [6.4, 6.6],
          [11, 6.9],
          [15.2, 5.9],
          [20.5, 5.6]
        ]
      ],
      pads: [
        [-11.54, -4.44],
        [-5.57, -4.58],
        [-0.62, -5.39],
        [4.25, -4.78],
        [11.24, -3.75],
        [11.24, 0.28],
        [6.4, 0.1],
        [1.79, 0.79],
        [-3.2, 0.79],
        [-9.9, 3.1],
        [1.85, 4.43],
        [-2.65, 5.35],
        [6.16, 4.25],
        [10.16, 5.0],
        [-10.53, 6.61],
        [3.78, 8.8],
        [14.08, 4.0]
      ],
      loot: { steel: 125, money: 480 },
      drops: [
        ['gun', 6, 10, 1],
        ['rocket', 5, 8, 1],
        ['bar', 3, 6, 1],
        ['dock', 4, 7, 0.65],
        ['radar', 4, 7, 0.6],
        ['mine', 3, 6, 0.6],
        ['tank', 2, 4, 0.4],
        ['rail', 2, 4, 0.35],
        ['tesla', 2, 4, 0.3],
        ['sat', 1, 1, 0.08]
      ],
      first: ['dock', 'rail'],
      gift: 'h_pilot',
      item: [
        ['h_pilot', 0.08],
        ['w_long', 0.06],
        ['w_gatl', 0.06],
        ['w_glove', 0.06],
        ['w_flam', 0.06],
        ['e_med', 0.1],
        ['w_cann', 0.025],
        ['a_exo', 0.025],
        ['w_xbow', 0.025]
      ],
      // cart: a poggyászvonat a p. úton megy visszafelé s0-tól s1-ig
      gim: [
        { k: 'ctower', x: 13.7, z: -4.3, cd: 60 },
        { k: 'cart', x: 13.1, z: 8.5, cd: 50, p: 1, s0: 33.5, s1: 11, px: 1, pz: 7.3 }
      ],
      waves: [
        [['merc', 9, 0.9, 0, 0]],
        [
          ['runner', 5, 1.1, 0, 1],
          ['merc', 8, 0.8, 2, 0]
        ],
        [
          ['plane', 1, 1, 1, 'rw'],
          ['merc', 10, 0.7, 0, 0]
        ],
        [
          ['para', 5, 0.5, 5, 'd0'],
          ['shield', 4, 1.6, 0, 1],
          ['merc', 6, 0.8, 2, 0]
        ],
        [
          ['raider', 3, 1.8, 2, 1],
          ['bike', 4, 1.6, 0, 0],
          ['merc', 8, 0.8, 4, 1]
        ],
        [
          ['viper', 1, 1, 3, 1],
          ['plane', 2, 10, 1, 'rw'],
          ['merc', 12, 0.6, 0, 1]
        ],
        [
          ['apc', 1, 1, 0, 1],
          ['para', 6, 0.5, 7, 'd0'],
          ['drone', 7, 1, 3, 0],
          ['medic', 2, 4, 3, 1]
        ],
        [
          ['raider', 5, 1.4, 6, 0],
          ['plane', 2, 11, 2, 'rw'],
          ['shield', 6, 1.5, 0, 1]
        ],
        [
          ['tank', 1, 1, 0, 1],
          ['sniper', 3, 2.4, 4, 0],
          ['bomber', 5, 1.8, 2, 0],
          ['para', 5, 0.5, 10, 'd0']
        ],
        [
          ['plane', 3, 9, 1, 'rw'],
          ['jeep', 3, 3.4, 2, 1],
          ['runner', 11, 0.6, 4, 0]
        ],
        [
          ['tank', 2, 9, 0, 1],
          ['heli', 2, 6, 4, 0],
          ['medic', 2, 4, 3, 1],
          ['para', 8, 0.45, 11, 'd0'],
          ['raider', 4, 1.6, 15, 1]
        ],
        [
          ['jumbo', 1, 1, 4, 1],
          ['merc', 14, 0.9, 0, 0],
          ['plane', 2, 14, 6, 'rw'],
          ['para', 6, 0.5, 16, 'd0'],
          ['apc', 1, 1, 14, 0],
          ['raider', 5, 1.8, 22, 0]
        ]
      ],
      props: [
        ['hangar', -12.8, -8.9, 0],
        ['hangar', -6.2, -8.8, 1],
        ['hangar', 3.4, -8.9, 2],
        ['term', 15.4, -7.4, 0],
        ['parked', 9.9, -8.7, 1],
        ['parked', -14.9, 0.7, 0],
        ['fuelt', -10.6, 0.7, 0],
        ['cones', -17.6, -3.6, 0],
        ['cones', 5.6, -3.7, 0],
        ['cones', 16.8, 0.1, 0],
        ['sock', 17.4, -4, 0],
        ['sock', -17.7, 0.4, 0],
        ['rdish', -15.4, 6.1, 0],
        ['cfence', -17, 8.6, 0],
        ['cfence', -13.6, 8.8, 0],
        ['luggage', 12.2, 1.9, 0],
        ['luggage', 11.4, 8.9, 0],
        ['barrels', -5.9, 0.6, 0],
        ['crates', -12.7, 0.6, 1],
        ['luggage', 4.4, 0.5, 0],
        ['tower', 17, 2.6, 0],
        ['tent', -7.7, 8.9, 1],
        ['tent', -5.4, 8.8, 0],
        ['fire', -6.6, 9.4, 0],
        ['crater', 8.4, 8.8, 0],
        ['wreck', 15.6, 1.2, 0],
        ['bags', 16.2, 7.9, 0],
        ['rock', 0, 5.2, 0],
        ['sign', -17.4, -5.4, 0],
        ['crates', 7.9, 9, 0]
      ],
      tnt: [
        [-13.3, -5.6],
        [1.6, -5.8],
        [-8.6, 4.1],
        [8.4, 5.4],
        [-1.2, 8.7]
      ],
      sheep: [
        [-11.6, 8.4],
        [-10.1, 8.9],
        [-1, 4.4]
      ]
    },
    {
      id: 5,
      name: 'Buldó erődje',
      theme: 'snow',
      tpad: [2, 3],
      need: 5,
      up: { easy: 2.5, norm: 2.9, hard: 3.7 },
      lastText: 'Az erőd… elindult?!',
      lastWx: 'snow', // az utolsó hullámmal ez az időjárás is megérkezik
      animal: 'penguin',
      bugs: 0,
      hp: 1.12,
      bonus: [22, 7],
      sur: { from: 2, ch: 0.6, pool: { frost: 4, shell: 3, para: 2, rush: 2, elite: 3, thief: 2, gold: 2, help: 2 }, elite: ['shield', 'ski'] },
      cash: 480,
      w: 19,
      h: 10.4,
      text: 'Itt lakik Buldó. Fagyás, jégcsapok és egy jeti, aki rossz szerződést írt alá. Végezzük ki!',
      weather: [
        ['snow', 0.45],
        ['wind', 0.12]
      ],
      dlg: { viper: 'v5in', boss: 'v5boss', boss2: 'v5boss2' },
      paths: [
        [
          [-20.5, -5.4],
          [-15.4, -5.4],
          [-11.6, -3.9],
          [-8.8, -1.6],
          [-5, -1],
          [-2.4, -2.9],
          [0.2, -5.4],
          [4.4, -6.3],
          [8.2, -5.2],
          [9.4, -2.4],
          [7.4, 0.1],
          [3.6, 0.8],
          [0.6, 2.6],
          [1.4, 5.2],
          [5, 6.6],
          [9.2, 6.5],
          [13.2, 5],
          [16.4, 3.4],
          [20.5, 3.2]
        ],
        [
          [-20.5, 6.2],
          [-15.4, 6.3],
          [-11, 5.2],
          [-6.4, 6],
          [-3, 4.6],
          [0.6, 2.6],
          [1.4, 5.2],
          [5, 6.6],
          [9.2, 6.5],
          [13.2, 5],
          [16.4, 3.4],
          [20.5, 3.2]
        ]
      ],
      pads: [
        [-13.51, -2.58],
        [-9.23, -4.78],
        [-6.4, 0.82],
        [-4.8, -3.61],
        [-0.05, -2.1],
        [2.13, -4.06],
        [6.92, -3.29],
        [11.57, -3.4],
        [4.24, -1.12],
        [10.15, 0.73],
        [5.13, 2.33],
        [-2.24, 1.65],
        [-8.53, 3.74],
        [-3.44, 7.2],
        [3.82, 4.35],
        [9.16, 4.61],
        [-13.11, 7.76],
        [2.19, 7.91],
        [11.6, 7.9]
      ],
      river: [
        [13.4, -11.5],
        [14, -8],
        [13.2, -4.6],
        [14.4, -1.4],
        [13.7, 1.6],
        [14.1, 4.6],
        [14.9, 7.4],
        [14.2, 11.5]
      ],
      loot: { steel: 150, money: 640 },
      drops: [
        ['bar', 6, 10, 1],
        ['rocket', 6, 10, 1],
        ['gun', 6, 10, 1],
        ['flame', 5, 9, 0.7],
        ['cryo', 5, 9, 0.7],
        ['mine', 5, 9, 0.7],
        ['tank', 3, 5, 0.45],
        ['rail', 3, 5, 0.4],
        ['tesla', 3, 5, 0.4],
        ['sat', 1, 2, 0.12]
      ],
      first: ['rail', 'sat'],
      gift: 'a_snow',
      item: [
        ['a_snow', 0.08],
        ['w_cann', 0.05],
        ['w_storm', 0.05],
        ['w_xbow', 0.05],
        ['a_exo', 0.05],
        ['h_gold', 0.05],
        ['e_coffee', 0.08],
        ['e_clover', 0.08],
        ['w_long', 0.08],
        ['w_glove', 0.08],
        ['w_flam', 0.08]
      ],
      gim: [
        { k: 'aval', x: 0.2, z: -8.3, px: 0.4, pz: -5.5, once: 1 },
        { k: 'aval', x: 7.3, z: -8.3, px: 7.4, pz: -5.6, once: 1 },
        { k: 'cannon', x: 7.4, z: 3.0, cd: 40 }
      ],
      waves: [
        [['merc', 10, 0.8, 0, 0]],
        [
          ['ski', 5, 1.2, 0, 1],
          ['merc', 8, 0.8, 2, 0]
        ],
        [
          ['shield', 5, 1.5, 0, 0],
          ['ski', 6, 1, 4, 1]
        ],
        [
          ['gen', 1, 1, 1, 0],
          ['merc', 13, 0.6, 0, 0],
          ['runner', 5, 0.9, 6, 1]
        ],
        [
          ['yeti', 1, 1, 0, 1],
          ['drone', 7, 1, 4, 0],
          ['merc', 9, 0.7, 2, 1]
        ],
        [
          ['viper', 1, 1, 3, 0],
          ['bomber', 5, 1.8, 3, 1],
          ['shield', 5, 1.4, 0, 0]
        ],
        [
          ['para', 7, 0.5, 6, 'd0'],
          ['ski', 8, 0.8, 2, 1],
          ['sniper', 3, 2.4, 0, 0]
        ],
        [
          ['gen', 2, 9, 1, 1],
          ['apc', 1, 1, 2, 1],
          ['merc', 13, 0.6, 0, 1],
          ['mortar', 3, 2.4, 6, 0]
        ],
        [
          ['yeti', 2, 8, 0, 0],
          ['medic', 2, 4, 2, 0],
          ['bike', 6, 1.4, 6, 1]
        ],
        [
          ['raider', 6, 1.4, 4, 1],
          ['heli', 2, 6, 0, 0],
          ['ski', 10, 0.6, 6, 0]
        ],
        [
          ['tank', 2, 9, 0, 0],
          ['gen', 1, 1, 1, 0],
          ['bomber', 6, 1.6, 6, 1],
          ['medic', 2, 4, 3, 0]
        ],
        [
          ['yeti', 2, 9, 0, 1],
          ['apc', 2, 8, 4, 1],
          ['para', 8, 0.45, 12, 'd0'],
          ['shield', 6, 1.4, 2, 0]
        ],
        [
          ['viper', 1, 1, 5, 1],
          ['tank', 2, 9, 0, 0],
          ['gen', 2, 10, 2, 0],
          ['ski', 12, 0.6, 9, 1],
          ['raider', 5, 1.5, 14, 0],
          ['yeti', 1, 1, 8, 0]
        ],
        [
          ['fort', 1, 1, 5, 0],
          ['merc', 15, 0.9, 0, 1],
          ['gen', 1, 1, 6, 0],
          ['yeti', 2, 14, 12, 0],
          ['shield', 6, 2, 16, 0],
          ['raider', 5, 2, 26, 0],
          ['apc', 1, 1, 30, 0]
        ]
      ],
      props: [
        ['fwall', -16.8, 0.5, 1],
        ['ftower', -18.4, 0.7, 0],
        ['ftower', -14.6, 0.7, 1],
        ['fwall', -17.2, -8.4, 0],
        ['fwall', -14.7, -8.4, 0],
        ['ftower', -12.9, -8.3, 0],
        ['brazier', -17.9, -3.9, 0],
        ['brazier', -17.9, 3.7, 0],
        ['brazier', -15.3, 1.9, 0],
        ['barr', -11.2, 1.1, 0],
        ['tent', -10.4, 0.8, 1],
        ['igloo', 11.1, -7.9, 0],
        ['igloo', -5.6, 9.1, 0],
        ['snowman', 16.9, -0.4, 0],
        ['snowman', -7.6, 8.9, 0],
        ['icecream', 16.8, -4.7, 0],
        ['crys', 3.8, -8.8, 0],
        ['crys', -8.4, -8.6, 0],
        ['crys', 17.7, -7.2, 0],
        ['crys', -11.6, 3.2, 0],
        ['sled', 10.7, 2.9, 0],
        ['sled', -10.6, 9.2, 0],
        ['crates', 6.6, 9, 1],
        ['barrels', 8.6, 9, 0],
        ['truck', 16.6, 6.9, 0],
        ['tower', 17.4, 1.2, 0],
        ['bags', 12.7, 0.9, 0],
        ['wreck', -1.2, -0.2, 0],
        ['wire', -13.4, 3.6, 1],
        ['wire', -11.4, -6.6, 0],
        ['stump', -4.4, 2.6, 0],
        ['log', 2, 0.1, 0],
        ['crater', 11.2, -0.6, 0],
        ['fire', 15.9, 8.9, 0]
      ],
      cliffs: [
        [-4.6, -7.9, 1.4],
        [16.9, -8.2, 1.3],
        [-1.4, 9.3, 1.6]
      ],
      tnt: [
        [-12.4, -5.4],
        [-3.4, 0.1],
        [6, -7.4],
        [-6.2, 4.4],
        [7.6, 5.2]
      ],
      sheep: [
        [17.2, -2.6],
        [16, -2.1],
        [18, -1.7],
        [5.4, 9.2]
      ]
    }
  ];
  // ---- BESZÓLÁSOK ---- (szövegbuborékok csata közben)
  const TALK = {
    start: ['Kávé kész, sátor áll. Jöhetnek!', 'Senki nem lép a fűre!', 'Ma is szép nap a hídfőn.'],
    leak: ['Hé! A kávém!', 'Ki engedte ezt át?', 'Ez a széf felé megy!'],
    mid: ['Szép munka, fiúk!', 'Tartsátok a vonalat!', 'Ezt beírom a naplóba.'],
    hero: ['Úton vagyok.', 'Értettem.', 'Fedezzetek!'],
    snipe: ['Talált.', 'Egy lövés talált.'],
    dodge: ['Lassú vagy!', 'Majdnem!', 'Ezt neked!'],
    ouch: ['Au!', 'Ez fájt…'],
    viper: ['Utánam, futólépés!', 'Hol van az a sálas?', 'Foglyot nem ejtünk, csak zsákmányt!'],
    viperHit: ['Fél szemmel is eltalállak!', 'Rozsdásodsz, Sólyom!', 'Ezt nem tanítják az akadémián!'],
    viperWin: ['Végre! ELSŐ vagyok!', 'Írják be a naplóba: győztem!'],
    bunny: ['Ropp-ropp.', 'Hopp!', '…?!'],
    penguin: ['Kvak!', 'Kvaa?', 'KVAK!'],
    jumbo: ['Berta, taposs a gázra!', 'Kérem, kapcsolják be az öveiket!'],
    jumboHurt: ['Berta most dühös lett!'],
    fort: ['Tűz! Mind a két ágyú!', 'Ez az erőd GURUL!'],
    fortFrost: ['Fagyjatok meg!', 'Nyitva hagytam a hűtőt!', 'Brrr! Ugye milyen friss?'],
    fortPhase: ['Ide mindenki! Védjétek a váramat!', 'Elég volt! Jöjjön az összes jeti!'],
    thief: ['Az enyém! Mind az enyém!'],
    thiefOff: ['Viszlát, balekok!'],
    fortHurt: ['Ezt a falat tavaly meszeltettem!'],
    buldo2Hit: ['Ezt az autómért kaptad!', 'Villáskulcs, a legjobb barátom!'],
    buldo2Win: ['Na, ki a főnök?!'],
    sheep: ['Bee!', 'Beee?', 'BEE!!'],
    camel: ['Mrrrgh.', 'Pfff!', 'Mööh?'],
    cat: ['Miau.', 'Prrr…', 'Miáú?!'],
    spider: ['Hat lábbal taposlak el!'],
    spiderHurt: ['Ez a lábam volt a legdrágább!'],
    bolt: ['Ezt kapod az égtől!'],
    bika: ['Megyek már!', 'Na, jöjjenek!', 'Utat a Bikának!'],
    szikra: ['Megyek!', 'Bzzt, vettem!'],
    boss: ['Letolom az egészet!', 'Utat a Buldónak!'],
    vulture: ['Bombák le!', 'Innen fentről olyan kicsik vagytok!'],
    vultureHurt: ['Ez a gép még részletre van!'],
    bossHurt: ['A fényezésem!!'],
    win: ['Győztünk!', 'Hazamehetünk!'],
    bang: ['BUMM!', 'DURR!', 'BAMM!'],
    punch: ['PUFF!', 'BUNYÓ!', 'PAFF!']
  };
  // ---- ERŐSÍTŐKÁRTYÁK ---- (a megadott hullámok előtt 3 közül választhatsz 1-et; hatásuk a sim.js „perk” részében)
  const PERK_WAVES = [3, 6, 9];
  // ---- MEGLEPETÉSEK ---- véletlen események hullám közben (a pályák „sur” sora mondja meg, hol mi jöhet; a hatásuk a sim.js surprise() részében)
  // pályánként – from: ettől a hullámtól, ch: esély hullámonként (két üres hullám után biztos), pool: melyik mennyire gyakori, elite: kiből lehet vezér
  // good: a játékosnak kedvez (zöld felirat); n: hány darab; t: hány mp-ig tart; hp, spd: szorzók
  const SURP = {
    thief: { name: 'Aranytolvaj!', d: 'Egy zsák pénzzel rohan. Kapd el, mielőtt kijut!', good: 1, hp: 2.6, spd: 1.35, pay: 45, payW: 9 },
    gold: { name: 'Aranyláz!', d: '15 mp-ig minden legyőzött ellenség dupla pénzt ér.', good: 1, t: 15 },
    help: { name: 'Megjött az erősítés!', d: 'Barátaink ejtőernyővel érkeznek segíteni.', good: 1 },
    para: { name: 'Rajtaütés!', d: 'Ejtőernyősök ereszkednek az út közepére!', n: 3 },
    elite: { name: 'Vezér érkezik!', d: 'Nagyobb és erősebb a többinél. Ládát hagy maga után.', hp: 5, spd: 0.85, pay: 5 },
    shell: { name: 'Ágyútűz!', d: 'Koppints a hulló bombákra, mielőtt a tornyaidra esnek!', n: 3, fall: 4.2, off: 7 },
    rush: { name: 'Roham!', d: 'Az ellenség 10 mp-ig sokkal gyorsabb.', t: 10, spd: 1.4 },
    frost: { name: 'Fagyhullám!', d: 'Befagytak a tornyaid. Koppints rájuk, és kiolvadnak!', n: 3, t: 12 }
  };
  // ---- FELSZÁLLT GÉPEK ---- (Reptér) n: ennyit dob, hullámonként per-rel többet; elit: ettől a hullámtól minden harmadik elit; last: az utolsó hullámban gépenként ennyi elit + annyiszor lastPer, ahány gép felszállt (legfeljebb lastMax); ennyi gép fölött (two) kétszer is visszafordulnak; max: egyszerre legfeljebb ennyi gép jön
  const SKYDROP = { first: 4, n: 2, per: 0.4, elit: 6, last: 1, lastPer: 2, lastMax: 7, two: 3, max: 6, endless: 3 };
  // ---- KÉSZENLÉTI SÁTOR ---- a bázis épülete: szintenként hány mp-enként hány katona indul az út végéről visszafelé
  const TROOP = { cd: [0, 40, 36, 34, 30, 28], n: [0, 2, 2, 3, 3, 4], hp: [0, 60, 90, 130, 180, 240], dmg: [0, 8, 12, 17, 24, 32], med: 2, storm: 4 };
  const PERKS = {
    gun: { name: 'Friss tölténysor', d: 'Gépágyúk: +20% sebzés', ic: 'over', need: 'gun' },
    rocket: { name: 'Nagyobb durranás', d: 'Rakéták: +25% robbanási sugár', ic: 'clus', need: 'rocket' },
    bar: { name: 'Dupla ebéd', d: 'Katonák: +35% életerő', ic: 'med', need: 'bar' },
    radar: { name: 'Új antenna', d: 'Radarok: +15% hatótáv és bemérés', ic: 'emp', need: 'radar' },
    dock: { name: 'Tartalék akku', d: 'Minden dróndokk +1 drónt kap', ic: 'more', need: 'dock' },
    tank: { name: 'Vastag lemez', d: 'Tankok: +30% életerő', ic: 'plate', need: 'tank' },
    troop: { name: 'Toborzóplakát', d: 'A Készenléti sátor katonái 25%-kal sűrűbben jönnek', ic: 'squad', troop: 1 },
    mine: { name: 'Aknaraktár', d: 'Aknarakók: +2 akna egyszerre', ic: 'jump', need: 'mine' },
    cash: { name: 'Rejtett kassza', d: 'Azonnal +150 pénz', ic: 'cash' },
    sale: { name: 'Raktári akció', d: 'Fejlesztés 12%-kal olcsóbb', ic: 'sale' },
    life: { name: 'Homokzsákok', d: '+3 élet', ic: 'life' },
    crit: { name: 'Szerencsés lövések', d: '10% eséllyel dupla sebzés', ic: 'arty' },
    cd: { name: 'Gyors híradó', d: 'Képességeid 25%-kal gyorsabban töltődnek', ic: 'ap' },
    hero: { name: 'Erős kávé', d: 'A hősöd: +30% sebzés, teljes gyógyulás', ic: 'fire' },
    flame: { name: 'Extra gázpalack', d: 'Lángszórók: +25% sebzés', ic: 'fire', need: 'flame' },
    cryo: { name: 'Folyékony nitrogén', d: 'Fagyágyúk: +30% terület', ic: 'cryo', need: 'cryo' },
    tesla: { name: 'Magasfeszültség', d: 'Teslák: +2 ugrás', ic: 'over', need: 'tesla' },
    rail: { name: 'Új mágnesek', d: 'Sínágyúk: +25% sebzés', ic: 'ap', need: 'rail' },
    sat: { name: 'Tiszta égbolt', d: 'Műhold: 25%-kal gyakoribb sugár', ic: 'arty', need: 'sat' },
    bounty: { name: 'Fejpénz', d: 'Minden ellenség +20% pénzt ad', ic: 'cash' }
  };
  // ---- HŐSÖK ---- (win: melyik pálya megnyerése nyitja meg; w: kezdő fegyver)
  const HEROES = {
    solyom: {
      name: 'Sólyom százados',
      short: 'Sólyom',
      role: 'Mesterlövész',
      hp: 230,
      dmg: 11,
      range: 4.6,
      rate: 0.6,
      spd: 2.3,
      w: 'w_sn',
      win: 0,
      ab: { k: 'snipe', name: 'Mesterlövés', cd: 20, d: 'Óriási sebzés a legerősebb ellenségnek, bárhol legyen.' },
      abd: ['+25% sebzés', '+50% sebzés', '+75% sebzés, két célpont'],
      story: [
        'Sólyom és Vipera együtt végezték az akadémiát. Sólyom lett az első, Vipera a második. Az őrnagy az ezüstérmét azóta is hordja, és azt mondja róla, hogy arany, csak rossz a fény.',
        'A narancs sálat a nagymamája kötötte. Golyó még sosem érte.'
      ]
    },
    bika: {
      name: 'Bika őrmester',
      short: 'Bika',
      role: 'Nehézfegyveres',
      hp: 390,
      dmg: 6.5,
      range: 3.1,
      rate: 0.28,
      spd: 1.95,
      w: 'w_mini',
      win: 2,
      ab: { k: 'slam', name: 'Földrengés', cd: 18, d: 'A földre csap: mindenkit sebez és elkábít maga körül.' },
      abd: ['+25% sebzés', 'Nagyobb terület', 'Kétszer olyan hosszú kábítás'],
      story: [
        'Bika őrmester egyszer megemelt egy terepjárót, mert alágurult az uzsonnája.',
        'Lassú, hangos, és mindig elöl áll. A katonái szerint mellette olyan, mintha fal mögött lennének.'
      ]
    },
    szikra: {
      name: 'Szikra hadnagy',
      short: 'Szikra',
      role: 'Műszaki',
      hp: 200,
      dmg: 8,
      range: 3.9,
      rate: 0.5,
      spd: 2.5,
      w: 'w_taser',
      win: 3,
      ab: { k: 'turret', name: 'Mini torony', cd: 24, d: 'Letesz maga mellé egy kis géppuskatornyot 16 másodpercre.' },
      abd: ['+30% sebzés', '6 mp-cel tovább marad', 'Egyszerre két torony'],
      story: [
        'Szikra hadnagy bármit megjavít, még azt is, ami nem romlott el.',
        'A tábornok kávégépét ő tartja életben. Ezért a századnál senki sem mer vele vitatkozni.'
      ]
    }
  };
  const HERO_SKILLS = {
    ab: { max: 3, ic: 'arty' },
    duel: { name: 'Párbajmester', max: 3, ic: 'ap', d: ['Visszavágás +30%', 'Több idő kitérni', 'Kitérés után gyógyul'] },
    squad: { name: 'Ejtőernyősök', max: 3, ic: 'med', d: ['+30% életerő', 'Három katona érkezik', 'Gránátot is dobnak'] },
    air: { name: 'Légicsapás', max: 3, ic: 'clus', d: ['+25% sebzés', 'Kettővel több bomba', 'A becsapódás helye ég'] },
    tough: {
      name: 'Kemény fából faragva',
      max: 3,
      ic: 'life',
      d: ['Harcon kívül gyorsan gyógyul', '5 mp-cel hamarabb visszatér', 'Egyszer túlél egy végzetes ütést']
    }
  };
  // ---- FELSZERELÉS ---- slot: weapon (fegyver), armor (ruha), head (fejfedő), extra (kiegészítő)
  // st: szorzók: hp életerő, dmg sebzés, range hatótáv, rate újratöltés (kisebb = gyorsabb), spd sebesség, cd képesség töltése; crit: esély; regen: gyógyulás; splash/burn/chain: a lövés különleges hatása
  // look: hogyan néz ki a figurán (draw.js LOOK mezői)
  const ITEMS = {
    w_sn: {
      name: 'Szolgálati puska',
      slot: 'weapon',
      hero: 'solyom',
      rar: 'c',
      st: {},
      look: { gun: 'sniper' },
      d: 'Megbízható, mint a szabályzat.'
    },
    w_carb: {
      name: 'Gyorstüzelő karabély',
      slot: 'weapon',
      hero: 'solyom',
      rar: 'r',
      st: { dmg: 0.75, rate: 0.52, range: 0.92 },
      look: { gun: 'carb' },
      d: 'Kisebbet üt, de szinte sosem áll meg.'
    },
    w_gatl: {
      name: 'Minigun',
      slot: 'weapon',
      hero: 'solyom',
      rar: 'e',
      st: { dmg: 0.36, rate: 0.21, range: 0.7 },
      look: { gun: 'mini' },
      d: 'Elképesztően gyorsan lő, de messzire nem jó.'
    },
    w_long: {
      name: 'Messzehordó',
      slot: 'weapon',
      hero: 'solyom',
      rar: 'e',
      st: { dmg: 2.1, rate: 1.7, range: 1.45 },
      look: { gun: 'longsn' },
      d: 'A szomszéd völgyből is telibe talál.'
    },
    w_xbow: {
      name: 'Robbanó számszeríj',
      slot: 'weapon',
      hero: 'solyom',
      rar: 'l',
      st: { dmg: 1.7, rate: 1.5 },
      splash: 0.95,
      look: { gun: 'xbow' },
      d: 'A becsapódás körül mindenkit megsebez.'
    },
    w_mini: { name: 'Nehézgéppuska', slot: 'weapon', hero: 'bika', rar: 'c', st: {}, look: { gun: 'mini' }, d: 'Nehéz. Nagyon nehéz.' },
    w_shot: {
      name: 'Fűrészelt sörétes',
      slot: 'weapon',
      hero: 'bika',
      rar: 'r',
      st: { dmg: 3.4, rate: 3, range: 0.8 },
      splash: 0.8,
      look: { gun: 'shotgun' },
      d: 'Közelről az egész sort elsöpri.'
    },
    w_flam: {
      name: 'Hordozható lángszóró',
      slot: 'weapon',
      hero: 'bika',
      rar: 'e',
      st: { dmg: 1.1, rate: 0.9, range: 0.85 },
      burn: 9,
      look: { gun: 'flameg' },
      d: 'Akit eltalál, tovább ég.'
    },
    w_taser: { name: 'Villanypisztoly', slot: 'weapon', hero: 'szikra', rar: 'c', st: {}, look: { gun: 'taser' }, d: 'Bzzt.' },
    w_nail: {
      name: 'Szegbelövő',
      slot: 'weapon',
      hero: 'szikra',
      rar: 'r',
      st: { dmg: 0.7, rate: 0.45, range: 0.95 },
      look: { gun: 'nail' },
      d: 'Másodpercenként több szeg, mint egy ácsműhelyben.'
    },
    w_glove: {
      name: 'Tesla-kesztyű',
      slot: 'weapon',
      hero: 'szikra',
      rar: 'e',
      st: { dmg: 1.5, rate: 1.5 },
      chain: 3,
      look: { gun: 'glove' },
      d: 'Három ellenségre ugrik át a szikra.'
    },
    w_cann: {
      name: 'Kézi ágyú',
      slot: 'weapon',
      hero: 'bika',
      rar: 'l',
      st: { dmg: 6.2, rate: 4.4, range: 1.05 },
      splash: 1.15,
      look: { gun: 'cann' },
      d: 'Hajóra tervezték. Bika szerint hátizsákba is elfér.'
    },
    w_storm: {
      name: 'Viharvető',
      slot: 'weapon',
      hero: 'szikra',
      rar: 'l',
      st: { dmg: 1.7, rate: 1.3, range: 1.1 },
      chain: 5,
      look: { gun: 'storm' },
      d: 'Zsebre vágott zivatar: öt ellenségre ugrik át.'
    },
    a_base: { name: 'Szolgálati ruha', slot: 'armor', rar: 'c', st: {}, look: {}, d: 'Vasalni kell, de senki sem teszi.' },
    a_light: {
      name: 'Felderítőruha',
      slot: 'armor',
      rar: 'r',
      st: { hp: 0.95, spd: 1.22 },
      look: { body: '#c9a45c', pants: '#8a6a3a', vest: '#a8783a' },
      d: 'Könnyű és gyors.'
    },
    a_vest: {
      name: 'Kerámia mellény',
      slot: 'armor',
      rar: 'r',
      st: { hp: 1.28, spd: 0.94 },
      look: { vest: '#39404b', pad: '#39404b' },
      d: 'Vastagabb, mint a tábornok kávéja.'
    },
    a_com: {
      name: 'Kommandós egyenruha',
      slot: 'armor',
      rar: 'e',
      st: { hp: 1.24, dmg: 1.08, spd: 1.06 },
      look: { body: '#2f3c44', pants: '#22282e', vest: '#4a5a64', pad: '#d23a2a' },
      d: 'Éjszaka láthatatlan. Nappal csak menő.'
    },
    a_exo: {
      name: 'Külsővázas páncél',
      slot: 'armor',
      rar: 'l',
      st: { hp: 1.6, dmg: 1.12 },
      look: { body: '#8d98a3', pants: '#5a6472', vest: '#ffc928', pad: '#ffc928', exo: 1 },
      d: 'Zümmög, világít, és nem fáradsz el benne.'
    },
    a_snow: {
      name: 'Hóálca',
      slot: 'armor',
      rar: 'e',
      st: { hp: 1.18, dmg: 1.06, spd: 1.12 },
      look: { body: '#eef4f8', pants: '#cfdbe4', vest: '#8fa6b6', pad: '#ffffff' },
      d: 'Hóban láthatatlan, homokban röhejes.'
    },
    h_base: { name: 'Megszokott fejfedő', slot: 'head', rar: 'c', st: {}, look: {}, d: 'Kicsit horpadt.' },
    h_beret: {
      name: 'Bordó svájcisapka',
      slot: 'head',
      rar: 'r',
      st: { cd: 0.9 },
      look: { beret: '#8f2230', helm: null, star: 0, cap: null },
      d: 'A képességed 10%-kal gyorsabban tölt.'
    },
    h_cow: {
      name: 'Cowboykalap',
      slot: 'head',
      rar: 'e',
      st: { dmg: 1.1, range: 1.06 },
      look: { cow: '#a86f36', star: 0 },
      d: 'Naplementéhez kötelező.'
    },
    h_tac: {
      name: 'Taktikai sisak',
      slot: 'head',
      rar: 'e',
      st: { hp: 1.14, cd: 0.94 },
      look: { helm: '#39404b', star: 0, tac: 1 },
      d: 'Beépített iránytű és rádió.'
    },
    h_pilot: {
      name: 'Pilótasisak',
      slot: 'head',
      rar: 'e',
      st: { cd: 0.92, spd: 1.1 },
      look: { helm: '#8a5a34', star: 0, gog: '#7ff2ff' },
      d: 'Elöl szemüveg, hátul „törékeny” matrica.'
    },
    h_gold: {
      name: 'Aranysisak',
      slot: 'head',
      rar: 'l',
      st: { hp: 1.12, dmg: 1.12, range: 1.05 },
      look: { helm: '#ffc928', star: 1 },
      d: 'Feltűnő. Pont ez a cél.'
    },
    e_none: { name: 'Üres zseb', slot: 'extra', rar: 'c', st: {}, look: {}, d: 'Ide jöhetne valami.' },
    e_boots: { name: 'Futóbakancs', slot: 'extra', rar: 'r', st: { spd: 1.18 }, look: {}, d: 'Friss talp, gyors láb.' },
    e_med: {
      name: 'Elsősegélycsomag',
      slot: 'extra',
      rar: 'r',
      st: { hp: 1.05 },
      regen: 1,
      look: { cross2: 1 },
      d: 'Harc közben is lassan gyógyulsz.'
    },
    e_coffee: { name: 'A tábornok kávéja', slot: 'extra', rar: 'e', st: { cd: 0.85 }, look: {}, d: 'Ne mondd meg neki, hogy nálad van.' },
    e_clover: { name: 'Négylevelű lóhere', slot: 'extra', rar: 'e', st: {}, crit: 0.14, look: {}, d: '14% eséllyel dupla sebzés.' }
  };
  const SLOTS = { weapon: 'Fegyver', armor: 'Ruha', head: 'Fejfedő', extra: 'Kiegészítő' },
    ITEM_MAX = 5,
    ITEM_PER = 0.07,
    DUP_STEEL = { c: 15, r: 35, e: 80, l: 180 };
  // cards: ennyi kártya kell a tárgyból a következő szinthez (ritkábból kevesebb); ICARD: egy zsákmányban hány darab járhat [legkevesebb, legtöbb]
  const ITEM_CARDS = [0, 3, 6, 10, 16],
    IC_MUL = { c: 1, r: 0.8, e: 0.6, l: 0.4 },
    ICARD = { c: [2, 4], r: [1, 3], e: [1, 2], l: [1, 1] };
  const itemCost = (l, id) => ({
    cards: Math.max(1, Math.round(ITEM_CARDS[l] * (id ? IC_MUL[ITEMS[id].rar] : 1))),
    steel: [0, 40, 80, 140, 220][l],
    money: [0, 60, 130, 240, 380][l]
  }); // l. szintről a következőre
  const SCARVES = ['#f07a1e', '#d23a2a', '#3f8fd0', '#7be04a', '#b05ae0', '#fff3d8', '#2b2b33'];
  // ---- KITÜNTETÉSEK ---- (stat: melyik számlálót figyeli, n: mennyi kell, money/steel: jutalom)
  const MEDALS = [
    { id: 'first', name: 'Tűzkeresztség', d: 'Nyerj meg egy csatát', stat: 'wins', n: 1, money: 60 },
    { id: 'three', name: 'Hibátlan védelem', d: 'Szerezz 3 csillagot', stat: 'three', n: 1, money: 80 },
    { id: 'kill1', name: 'Zsoldosriasztó', d: 'Győzz le 200 ellenséget', stat: 'kills', n: 200, money: 80 },
    { id: 'kill2', name: 'Egyszemélyes hadsereg', d: 'Győzz le 1500 ellenséget', stat: 'kills', n: 1500, steel: 200 },
    { id: 'dodge', name: 'Táncoló Sólyom', d: 'Térj ki 10 nagy ütés elől', stat: 'dodges', n: 10, steel: 60 },
    { id: 'duel', name: 'Régi számla', d: 'Nyerj 3 párbajt Vipera ellen', stat: 'duels', n: 3, steel: 80 },
    { id: 'bolt', name: 'Mennydörgő', d: 'Csapass le 5 villámot viharfelhőből', stat: 'bolts', n: 5, money: 90 },
    { id: 'gim', name: 'Kíváncsi kéz', d: 'Használd 10-szer a pályák különleges elemeit', stat: 'gims', n: 10, money: 70 },
    { id: 'cards', name: 'Gyűjtő', d: 'Szerezz meg 8-féle tornyot', stat: 'towers', n: 8, steel: 120 },
    { id: 'tnt', name: 'Figyelem, robban!', d: 'Robbants fel 10 ellenséget hordóval', stat: 'tnt', n: 10, money: 70 },
    { id: 'crate', name: 'Légiposta', d: 'Nyiss ki 8 ládát', stat: 'crates', n: 8, money: 60 },
    { id: 'early', name: 'Türelmetlen', d: 'Hívj korán 15 hullámot', stat: 'early', n: 15, money: 80 },
    { id: 'max', name: 'Csúcstechnika', d: 'Építs ki 5 negyedik szintű tornyot', stat: 'maxed', n: 5, steel: 60 },
    { id: 'sheep', name: 'Birkapásztor', d: 'Köszönj az állatoknak 10-szer', stat: 'sheep', n: 10, money: 30 },
    { id: 'hard', name: 'Acélidegek', d: 'Nyerj Nehéz fokozaton', stat: 'hard', n: 1, steel: 150 },
    { id: 'planes', name: 'Légtérzár', d: 'Lőj ki 12 szállítógépet a kifutón', stat: 'planes', n: 12, steel: 140 },
    { id: 'yeti', name: 'Hegyi barátság', d: 'Győzz le 10 jetit', stat: 'yetis', n: 10, money: 160 },
    { id: 'final', name: 'Béke és kávé', d: 'Győzd le Buldó ezredest', stat: 'final', n: 1, steel: 400 },
    { id: 'endless', name: 'Végtelen türelem', d: 'Érd el a 15. hullámot végtelen módban', stat: 'endless', n: 15, steel: 150 }
  ];
  // ---- PÁRBAJ ---- (Sólyom és Vipera)
  const DUEL = { every: 3.4, windup: 1.25, hit: 62, counter: 95, flee: 0.35, aura: 0.2 }; // ennyi mp-enként nagy ütés, ennyi idő van kitérni, sebzés ha betalál, visszavágás ha kitérsz, ennyi életnél menekül, ennyivel gyorsítja társait
  // ---- PÁRBESZÉDEK ---- [ki, mit mond]; ki: hero (Sólyom), viper, cmdr (Dobos tábornok), boss (Buldó)
  const DIALOG = {
    start: [
      ['cmdr', 'Százados! Buldó ezredes zsoldosai a hídfőnk felé tartanak. És megittam az utolsó jó kávét.'],
      ['hero', 'Akkor gyorsan végzünk, tábornok úr. Melyik úton jönnek?'],
      ['cmdr', 'Mindkettőn.']
    ],
    viper1: [
      ['viper', 'Sólyom! Még mindig azt a borzalmas narancs sálat hordod?'],
      ['hero', 'Vipera. Múltkor nem a másik szemeden volt a kötés?'],
      ['viper', 'Az NEM tartozik ide! Támadás!']
    ],
    flee: [
      ['viper', 'Ez nem menekülés! Ez taktikai hátraarc, futólépésben!'],
      ['hero', 'Szép tempó, őrnagy.']
    ],
    viper2: [
      ['boss', 'Elég a játszadozásból! Letolom az egész völgyet!'],
      ['viper', 'A század az öné, ezredes, a százados az enyém! Az akadémián egyetlen ponttal vert meg.'],
      ['hero', 'Kettővel.'],
      ['viper', 'MÁSFÉLLEL! Támadás!']
    ],
    start2: [
      ['cmdr', 'Százados, a sivatagban negyven fok van. A kávém magától forr.'],
      ['hero', 'Olajmező, két út, sok homok. Láttam már rosszabbat.'],
      ['cmdr', 'Vigyázzon az aknavetősökre és a helikopterekre! A katonák nem érik fel őket.']
    ],
    v2in: [
      ['viper', 'Negyven fok, teljes menetfelszerelés, és egy lépést sem lassítottam. Ez a fegyelem!'],
      ['hero', 'Most öntöttél ki egy vödör homokot a csizmádból.'],
      ['viper', 'Az TAKTIKAI homok volt!']
    ],
    v2boss: [
      ['viper', 'Elég a gyaloglásból! Bemutatom a Dögkeselyűt. Magam zsákmányoltam!'],
      ['cmdr', 'Az a gép drágább, mint az egész századunk!'],
      ['viper', 'Ezért loptam el azt, és nem a századukat.'],
      ['hero', 'Akkor kár lesz érte.']
    ],
    start3: [
      ['cmdr', 'Ez volt valaha a város. Volt benne egy remek kávézó is.'],
      ['hero', 'Sajnálom, tábornok úr.'],
      ['cmdr', 'Az automatájuk még működik. Azt védjük meg mindenáron!']
    ],
    v3in: [
      ['viper', 'Ez a város most az én akadálypályám, Sólyom. Itt nem előzöl meg!'],
      ['hero', 'Az akadémián is ezt mondtad. Aztán beleestél az árokba.'],
      ['viper', 'Az az árok NEM volt rajta a térképen!']
    ],
    v3boss: [
      ['boss', 'Hat láb, tizenkét motor, nulla kompromisszum. Bemutatom az Acélpókot!'],
      ['cmdr', 'Utálom a pókokat.'],
      ['hero', 'Akkor ne nézzen oda, tábornok úr.']
    ],
    start4: [
      ['cmdr', 'Buldó elfoglalta a repteret. A poggyászom is ott van. Benne a tartalék kávém.'],
      ['hero', 'Értettem. Mi a terv?'],
      ['cmdr', 'Ha egy gépük felszáll, ejtőernyősöket dob a nyakunkba. Lője ki őket még a kifutón!'],
      ['hero', 'És ha mégis felszállnak?'],
      ['cmdr', 'Akkor nézzen fölfelé, százados.']
    ],
    v4in: [
      ['viper', 'Elsőbbségi beszállás, Sólyom! Végre egy sor, ahol én vagyok az első.'],
      ['hero', 'És a kardot átengedték a kapunál?'],
      ['viper', 'Azt mondtam nekik, hogy sétabot.']
    ],
    v4boss: [
      ['boss', 'Hölgyeim és uraim, a kapitány beszél! Bemutatom Kövér Bertát!'],
      ['cmdr', 'Ez a gép soha az életben nem fog felszállni.'],
      ['boss', 'Nem is kell neki. MÁR GURUL!']
    ],
    start5: [
      ['cmdr', 'Itt vagyunk, százados. Buldó erődje. Mínusz húsz fok, és a kávém megfagyott a bögrében.'],
      ['hero', 'Akkor ez most már személyes ügy.'],
      ['cmdr', 'Pontosan. Ott fent hópárkányok lógnak, és zsákmányoltunk egy ágyút is. Használja mindet!']
    ],
    v5in: [
      ['viper', 'Mínusz húsz fok. Az igazi katona nem fázik, Sólyom!'],
      ['hero', 'Kék a szád, őrnagy.'],
      ['viper', 'Az ÁLCAFESTÉK! …Mondd csak, az a sál gyapjú?'],
      ['hero', 'Nagymama kötötte.'],
      ['viper', 'Persze hogy kötötte. Védd magad!']
    ],
    v5boss: [
      ['boss', 'Azt hittétek, az erődöm a hegyen marad? Tévedtetek! Lánctalpat szereltem rá!'],
      ['cmdr', 'Az erőd elindult felénk. Ismétlem: AZ ERŐD ELINDULT FELÉNK!'],
      ['hero', 'Tábornok úr, mindent láttam már. Vagyis eddig azt hittem.']
    ],
    v5boss2: [
      ['boss', 'A váram! Az autóm! A kedvenc székem! Most mérges vagyok!'],
      ['hero', 'Végre szemtől szemben, ezredes.'],
      ['boss', 'Van egy villáskulcsom, és nem félek használni!']
    ],
    end5: [
      ['boss', 'Elég! Feladom! Hideg van, éhes vagyok, és soha senki nem kérdezte meg, hogy vagyok.'],
      ['cmdr', '…Hogy van, ezredes?'],
      ['boss', 'Rosszul! Tíz éve nem ittam már egy rendes kávét.'],
      ['cmdr', 'Százados. Hozza a jó bögrét.'],
      ['kv', 'Hmm. Ez… ez tényleg jó. Ezért csináltuk az egészet?'],
      ['hero', 'Ezért, ezredes. Pontosan ezért.']
    ],
    base: [
      ['cmdr', 'Százados! Kaptunk egy üres telket, három sátrat és egy működő rádiót.'],
      ['hero', 'És mi a feladat?'],
      ['cmdr', 'Csináljon belőle bázist! Zsold és acél a csatákból jön. A kávéfőző helyét már kijelöltem.']
    ],
    viperEnd: [
      ['viper', 'Megint második… Jól van, nyertél. De a sál akkor is borzalmas.'],
      ['hero', 'Nagymama neked is köt egyet, ha szépen kéred.'],
      ['viper', '…Terepszínűben is van?']
    ]
  };
  // ---- IDŐJÁRÁS ---- szorzók: range tornyok hatótávja, spd ellenségek sebessége (inf / air: külön a gyalogosoké, repülőké), fire tűz sebzése, cryo fagyágyú ereje
  // chain: ennyivel több célpont a teslának; radar: a radar körül nincs hatótáv-csökkenés; miss: pontatlan rakéta, lassú drón; spread: a tűz átterjed
  // clouds: koppintható viharfelhő, charge: ennyi mp-re tölti fel a közeli teslát; weeds: ördögszekér; ice: ennyi mp-ig fagy be egy torony; first: az első találat szorzója
  const WEATHER = {
    rain: {
      name: 'Eső',
      d: 'A gyalogosok beleragadnak a sárba. A tesla erősebb, a tűz gyengébb.',
      range: 1,
      spd: 1,
      inf: 0.9,
      fire: 0.6,
      chain: 1
    },
    storm: {
      name: 'Zivatar',
      d: 'Koppints a viharfelhőre, és lecsap a villám! A tűz gyengébb.',
      range: 1,
      spd: 1,
      inf: 0.9,
      fire: 0.6,
      chain: 1,
      clouds: 1,
      charge: 8
    },
    wind: {
      name: 'Szélvihar',
      d: 'A tűz átterjed, de a rakéták mellémennek, és a repülők gyorsabbak.',
      range: 1,
      spd: 0.92,
      air: 1.15,
      fire: 1.15,
      spread: 1,
      miss: 1
    },
    sand: {
      name: 'Homokvihar',
      d: 'A tornyok közelebb látnak, a radar segít. Koppints az ördögszekérre!',
      range: 0.86,
      spd: 1,
      fire: 1,
      radar: 1,
      weeds: 1
    },
    snow: {
      name: 'Hóvihar',
      d: 'A fagyágyú erősebb, de a tornyok befagyhatnak. Koppintásokkal kiolvadnak!',
      range: 0.9,
      spd: 0.9,
      fire: 0.75,
      cryo: 1.25,
      ice: 12,
      iceEvery: 6
    },
    fog: {
      name: 'Köd',
      d: 'Az ellenség elbújik, de az első találat duplán sebez. A radar segít.',
      range: 0.86,
      spd: 1,
      fire: 1,
      radar: 1,
      first: 2
    }
  };
  // az időjárás-ablak sorai: [cím, magyarázat]; a {n} helyére a fenti számokból kerül az érték
  const WXINFO = {
    clouds: ['Villámfelhők', 'Koppints rájuk: a villám sebez és kábít, a közeli Tesla-tornyot pedig {n} mp-re feltölti, addig kétszer gyorsabb.'],
    weeds: ['Ördögszekér', 'Néha átgurul a pályán. Koppints rá, zsákmány akadt bele!'],
    first: ['Meglepetés', 'Minden ellenségen az első találat {n}× akkorát sebez, mert nem számítanak rá.'],
    cryo: ['Erősebb fagyágyú: +{n}%', 'Többet sebez, és jobban lassít.'],
    fireUp: ['Erősebb tűz: +{n}%', 'Minden tűz jobban sebez, és átterjed a szomszédos ellenségre.'],
    inf: ['Sár: −{n}%', 'A gyalogosok lassabbak. A járműveket és a repülőket nem zavarja.'],
    spd: ['Lassabb ellenség: −{n}%', 'Mindenki lassabban halad.'],
    ground: ['Ellenszél: −{n}%', 'A gyalogosok és a járművek lassabbak.'],
    chain: ['Erősebb Tesla-torony', 'A villáma eggyel több ellenségre ugrik át.'],
    radar: ['A radar átlát rajta', 'A radarállomás és a hatókörében álló tornyok ugyanolyan messzire látnak, mint máskor.'],
    range: ['Rövidebb hatótáv: −{n}%', 'Minden torony csak közelebbről veszi észre az ellenséget.'],
    hide: ['Rejtőző ellenség', 'Távolról alig látszik, csak a tornyaid és az embereid közelében bukkan elő.'],
    ice: ['Befagyó tornyok', 'Koppints a jégre 3–5-ször, és kiolvad. Magától {n} mp után enged ki.'],
    fireDn: ['Gyengébb tűz: −{n}%', 'A lángszóró, az égő olaj és minden más tűz kevesebbet sebez.'],
    air: ['Gyorsabb repülők: +{n}%', 'Hátszéllel jönnek.'],
    miss: ['Rakéták és drónok', 'A rakéták kicsit mellémennek, a drónok lassabban érnek célba.']
  };
  // ---- NEHÉZSÉG ---- hp: ellenségek élete, loot: zsold és acél szorzója, n: kártyák száma, ch: a ritka (r), epikus (e), legendás (l) kártyák esélye, item: a felszerelések esélyének szorzója
  const MODES = {
    easy: { name: 'Könnyű', hp: 0.82, loot: 0.8, n: 0.7, ch: { c: 1, r: 0.6, e: 0.4, l: 0 }, item: 0.6 },
    norm: { name: 'Normál', hp: 1.08, mob: 1.14, loot: 1, n: 1, ch: { c: 1, r: 1, e: 1, l: 1 }, item: 1 },
    hard: { name: 'Nehéz', hp: 1.36, mob: 1.14, loot: 1.5, n: 1.6, ch: { c: 1, r: 1.6, e: 2.5, l: 3 }, item: 1.8 }
  };
  // ---- FEJLŐDÉS ----
  // ---- BÁZIS ---- minden épület 0–5. szintű; a Parancsnokság szintje a felső határ a többinek.
  // cost: ennyiszeres az ár a BCOST táblához képest; marks: melyik szinten mi nyílik meg
  const BUILD = {
    hq: { name: 'Parancsnokság', cost: 1.35, d: 'Innen indul minden parancs. A többi épület legfeljebb ilyen szintű lehet.', marks: {} },
    works: {
      name: 'Műhely',
      cost: 1,
      d: 'Itt minden megjavul. Vagy legalább hangosabb lesz.',
      marks: { 2: 'új modul: Mérnöki munka', 4: 'új modul: Mestermunka' }
    },
    camp: {
      name: 'Kiképzőtábor',
      cost: 1,
      d: 'Aki épp nem harcol, az itt izzad.',
      marks: { 2: 'képességpontok újraosztása', 4: 'Erősítés: +25% életerő' }
    },
    comms: {
      name: 'Rádióállomás',
      cost: 1,
      d: 'Új parancsok a csatába. A vonal túlsó végén mindig recseg valami.',
      marks: { 2: 'Utánpótlás', 3: 'Tüzérségi tűz', 5: 'harmadik parancs a csatában' }
    },
    store: { name: 'Raktár', cost: 1, d: 'Lassan magától is gyűlik benne egy kis zsold és acél.', marks: {} },
    tent: {
      name: 'Készenléti sátor',
      cost: 1.1,
      d: 'Csata közben időnként katonák indulnak innen, és az út végétől végigmennek a pályán.',
      marks: { 2: 'szanitéc is jön velük', 4: 'rohamosztagos is jön velük' }
    }
  };
  const BMAX = 5,
    BCOST = { money: [130, 260, 480, 800, 1250], steel: [45, 95, 175, 290, 440] },
    STORE_H = 10,
    BTIME = [1, 5, 20, 60, 180],
    BWIN = 15; // STORE_H: ennyi órányi termelés fér a raktárba; BTIME: építési idő percben; BWIN: egy győzelem ennyi percet hoz
  const CMD_LVL = { squad: 1, air: 1, drop: 2, arty: 3 }; // hányas Rádióállomás kell hozzá
  const buildCost = (k, l) => ({
    money: Math.round((BCOST.money[l] * BUILD[k].cost) / 10) * 10,
    steel: Math.round((BCOST.steel[l] * BUILD[k].cost) / 5) * 5
  }); // l. szintről a következőre
  // a bázis összes hatása egy helyen
  function baseFx(b) {
    return {
      lives: Math.max(0, b.hq - 1),
      disc: 0.04 * b.works,
      mdisc: 0.06 * b.works,
      idisc: 0.06 * b.works,
      rest: 0.15 * b.camp,
      xp: 0.05 * b.camp,
      squad: b.camp >= 4 ? 1.25 : 1,
      respec: b.camp >= 2,
      cdf: 1 - 0.04 * Math.max(0, b.comms - 1),
      slots: b.comms >= 5 ? 3 : 2,
      eMax: 18 + 3 * b.store,
      eMin: 5.5 - 0.5 * b.store,
      money: 8 * b.store,
      steel: 3 * b.store,
      troop: b.tent || 0
    };
  }
  const cmdsOf = s => Object.keys(CMDS).filter(k => s.base.comms >= CMD_LVL[k]); // megnyílt parancsok
  function fixCmds(s) {
    const ok = cmdsOf(s),
      n = baseFx(s.base).slots;
    s.cmds = (s.cmds || []).filter((k, i, a) => ok.includes(k) && a.indexOf(k) === i).slice(0, n);
    for (const k of ok) if (s.cmds.length < n && !s.cmds.includes(k)) s.cmds.push(k);
  }
  function giveXp(s, n, out) {
    const f = baseFx(s.base),
      m = Math.round(n * (1 + f.xp));
    s.heroes[s.hero].xp += m;
    out.push({ k: 'xp', n: m });
    if (f.rest) for (const h in s.heroes) if (h !== s.hero) s.heroes[h].xp += Math.round(n * f.rest);
  }
  const needOf = (L, mode) =>
    Math.max(1, L.need + (L.id === 1 ? { easy: 0, norm: 0, hard: 1.5 } : { easy: -1, norm: 0, hard: 1.5 })[mode || 'norm']); // ajánlott kártyaszint a választott fokozaton
  const energyMin = l => Math.max(3, 6 - l * 0.5),
    energyMax = l => 15 + l * 3;
  const towerCost = l => ({ cards: [0, 3, 6, 10, 16, 25, 36, 50][l] || 70, money: [0, 70, 140, 250, 420, 700, 1100, 1700][l] || 2400 });
  const MAXT = 8,
    ENERGY_COST = 5,
    DECK = 5;
  // évad: ha nő, mindenki tiszta lappal indul; a korábbi évad mentése félrekerül (keep.js), nem vész el
  const ERA = 2;
  function freshSave() {
    return {
      v: 1,
      era: ERA,
      rev: 0,
      money: 150,
      steel: 30,
      elec: 0,
      energy: 18,
      eAt: 0,
      stars: {},
      ms: {},
      deck: ['bar', 'gun', 'rocket'],
      cmds: ['squad', 'air'],
      towers: { bar: { l: 1, c: 0, m: [] }, gun: { l: 1, c: 0, m: [] }, rocket: { l: 1, c: 0, m: [] } },
      base: { hq: 1, works: 0, camp: 0, comms: 1, store: 0, tent: 0 },
      hero: 'solyom',
      heroes: { solyom: { xp: 0, sk: {}, eq: {}, scarf: 0 } },
      items: {},
      itc: {},
      duel: { w: 0, l: 0 },
      cnt: {},
      med: {},
      best: {},
      seen: {},
      mode: 'norm',
      tut: 0,
      road: 0, // Csillagút: eddig a csillagszámig vette át a jutalmakat
      trn: 0, // kiképzés: 0 még nem ajánlottuk fel, 1 elvégezte, 2 már felajánlottuk
      mute: 0
    };
  }
  // a Hátsó tábor megszűnt: ami bele volt fektetve, visszajár, a kártyái az Aknarakóhoz kerülnek, és ingyen felépül a Készenléti sátor
  function rearOff(s) {
    const t = s.towers.rear,
      o = { cards: 1 + (t.c || 0), money: 0, steel: 0 };
    for (let l = 1; l < (t.l || 1); l++) {
      const c = towerCost(l);
      o.cards += c.cards;
      o.money += c.money;
    }
    for (const m of t.mods || (t.mod ? [t.mod] : [])) o.steel += (MODS[m] || {}).steel || 0;
    for (const p of t.pts || []) o.money += (PAINTS[p] || {}).money || 0;
    s.money = (s.money || 0) + o.money;
    s.steel = (s.steel || 0) + o.steel;
    if (s.towers.mine) s.towers.mine.c += o.cards;
    else s.towers.mine = { l: 1, c: o.cards - 1, m: [] };
    s.base = s.base || {};
    s.base.tent = Math.max(1, s.base.tent || 0);
    delete s.towers.rear;
    s.rearMsg = o; // a térképen egyszer elmondjuk
  }
  // régi mentések átalakítása az új felépítésre
  function migrate(s) {
    if (s.hero && typeof s.hero === 'object') {
      const h = s.hero,
        sk = { ...(h.sk || {}) };
      if (sk.snipe) {
        sk.ab = sk.snipe;
        delete sk.snipe;
      }
      const g = s.gear || {};
      s.items = {};
      s.heroes = { solyom: { xp: h.xp || 0, sk, eq: {}, scarf: 0 } };
      s.hero = 'solyom';
      s.items.w_sn = 1 + Math.min(4, g.rifle || 0);
      if (g.vest) {
        s.items.a_vest = Math.min(5, g.vest);
        s.heroes.solyom.eq.armor = 'a_vest';
      }
      if (g.boots) {
        s.items.e_boots = Math.min(5, g.boots);
        s.heroes.solyom.eq.extra = 'e_boots';
      }
    }
    if (Array.isArray(s.items) || !s.items) s.items = {};
    s.heroes = s.heroes || { solyom: { xp: 0, sk: {}, eq: {}, scarf: 0 } };
    if (!HEROES[s.hero]) s.hero = 'solyom';
    s.ms = s.ms || {};
    for (const id in s.stars) if (!s.ms[id]) s.ms[id] = { norm: s.stars[id] };
    if (s.towers.rear) rearOff(s);
    for (const k of Object.keys(s.towers)) if (!TOWERS[k]) delete s.towers[k];
    s.road = s.road || 0;
    for (const k of ['bar', 'gun', 'rocket']) if (!s.towers[k]) s.towers[k] = { l: 1, c: 0, m: [] };
    s.deck = s.deck.filter(k => s.towers[k]);
    delete s.gear;
    s.base = { hq: 0, works: 0, camp: 0, comms: 1, store: 0, tent: 0, ...(s.base || {}) };
    for (const k in s.base) s.base[k] = Math.min(BMAX, Math.max(k === 'hq' || k === 'comms' ? 1 : 0, s.base[k] || 0));
    if (!s.itc) {
      s.itc = {};
      for (const id in s.items) s.itc[id] = 3;
    }
    s.stAt = s.stAt || Date.now();
    fixCmds(s);
    for (const L of LEVELS) if (s.stars && s.stars[L.id]) for (const t of L.first) if (!s.towers[t]) s.towers[t] = { l: 1, c: 0, m: [] };
    /* utólag bekerült jutalomtornyok */ return s;
  }
  // végtelen mód: egyre erősebb, véletlen hullámok a pálya ellenségeiből
  function endlessLevel(L) {
    const pool = [
        'merc',
        'runner',
        'shield',
        'medic',
        'drone',
        'bike',
        'jeep',
        'tank',
        'mortar',
        'heli',
        'bomber',
        'sniper',
        'apc',
        'para',
        'raider',
        'plane',
        'ski',
        'gen',
        'yeti'
      ].filter(k => ENEMIES[k] && L.waves.some(w => w.some(q => q[0] === k))),
      cost = {
        merc: 1,
        runner: 1.1,
        shield: 2.4,
        medic: 2,
        drone: 1.5,
        bike: 2,
        jeep: 5,
        tank: 13,
        mortar: 3,
        heli: 6,
        bomber: 2,
        sniper: 3,
        apc: 8,
        para: 1.8,
        raider: 3.2,
        plane: 6,
        ski: 1.6,
        gen: 6,
        yeti: 10
      },
      np = L.paths.length,
      waves = [];
    for (let w = 1; w <= 99; w++) {
      let bud = 5 + w * 3.4 + w * w * 0.16;
      const o = [];
      for (let i = 0; i < 4 && bud > 1; i++) {
        const ok = pool.filter(k => cost[k] <= bud && (cost[k] < 4 || w > 5) && (k !== 'tank' || w > 7)),
          k = ok[(w * 7 + i * 5 + ((w * i) % 3)) % ok.length],
          n = Math.max(
            1,
            Math.min(
              k === 'medic' ? 3 : k === 'gen' ? 2 : k === 'plane' ? 4 : k === 'tank' || k === 'yeti' ? 5 : 20,
              Math.floor((bud * (i < 3 ? 0.5 : 1)) / cost[k])
            )
          );
        bud -= n * cost[k];
        o.push([k, n, Math.max(0.35, Math.min(6, cost[k] * 0.75)), i * 3, k === 'plane' ? 'rw' : k === 'para' ? 'd0' : (w + i) % np]);
      }
      if (w % 10 === 0) o.push(['viper', 1, 1, 6, w % np]);
      waves.push(o);
    }
    return { ...L, waves, endless: 1, up: null, hp: Math.min(L.hp, 1.1), cash: L.cash + 60 };
  }
  const heroLevel = xp => Math.min(20, 1 + Math.floor(Math.sqrt(xp / 40)));
  // ---- STATISZTIKÁK ---- egy helyen számolva: ezt használja a csata és a kártyák lapja is
  // k: torony, tier: csatabeli fokozat (0–3), l: kártyaszint, mod: beépített modul
  function towerStats(k, tier, l, mod) {
    const T = TOWERS[k],
      up = 1 + CARD.per * (l - 1),
      m = (MODS[mod] || {}).st || {},
      mk = {};
    for (const q in CARD.marks) if (l >= +q) Object.assign(mk, CARD.marks[q]);
    const o = { range: T.range[tier] * (mk.range || 1) * (m.range || 1), cost: Math.round(T.cost[tier] * (mk.cost || 1) * (m.cost || 1)) };
    if (T.dmg) o.dmg = T.dmg[tier] * up * (m.dmg || 1);
    if (T.hp) o.hp = T.hp[tier] * up * (m.dmg || 1);
    if (T.rate) o.rate = T.rate[tier] * (mk.rate || 1) * (m.rate || 1);
    else o.rmul = (mk.rate || 1) * (m.rate || 1);
    for (const q of ['splash', 'slow', 'chain', 'drones', 'beam', 'blk', 'cap']) if (T[q]) o[q] = T[q][tier];
    if (T.mark) o.mark = T.mark[tier] * (0.7 + 0.3 * up) * (m.dmg || 1);
    if (T.burn) o.burn = T.burn[tier] * up * (m.dmg || 1);
    o.pierce = T.pierce || 0;
    return o;
  }
  // hősstatisztika: alap × szint × felszerelés
  function heroStats(s, id, eq) {
    id = id || s.hero;
    const H = HEROES[id],
      me = s.heroes[id] || { xp: 0, sk: {}, eq: {} },
      l = heroLevel(me.xp),
      lv = 1 + 0.07 * (l - 1);
    eq = { weapon: H.w, armor: 'a_base', head: 'h_base', extra: 'e_none', ...me.eq, ...(eq || {}) };
    const o = {
      id,
      lvl: l,
      hp: H.hp * lv,
      dmg: H.dmg * lv,
      range: H.range,
      rate: H.rate,
      spd: H.spd,
      cd: 1,
      crit: 0,
      regen: 0,
      splash: 0,
      burn: 0,
      chain: 0,
      sk: { ...me.sk },
      ab: H.ab,
      eq
    };
    for (const q in eq) {
      const I = ITEMS[eq[q]];
      if (!I) continue;
      const n = (s.items[eq[q]] || 1) - 1,
        up = 1 + ITEM_PER * n;
      for (const a in I.st) o[a] *= I.st[a];
      if (q === 'weapon') o.dmg *= up;
      if (q === 'armor') o.hp *= up;
      if (q === 'head') {
        o.hp *= 1 + ITEM_PER * 0.5 * n;
        o.dmg *= 1 + ITEM_PER * 0.5 * n;
      }
      if (q === 'extra') o.spd *= 1 + ITEM_PER * 0.4 * n;
      for (const a of ['crit', 'regen', 'splash', 'burn', 'chain']) if (I[a]) o[a] += I[a] * (a === 'crit' || a === 'burn' ? up : 1);
    }
    o.hp = Math.round(o.hp);
    return o;
  }
  function loadout(s) {
    const towers = {};
    for (const k of s.deck) if (s.towers[k]) towers[k] = { lvl: s.towers[k].l, mod: s.towers[k].mod || null };
    return {
      towers,
      hp: (MODES[s.mode] || MODES.norm).hp,
      mob: (MODES[s.mode] || MODES.norm).mob || 1,
      mode: s.mode,
      cmds: s.cmds.slice(),
      hero: heroStats(s),
      ...(({ lives, cdf, squad, troop }) => ({ lives, cdf, squad, troop }))(baseFx(s.base))
    };
  }
  // ---- ZSÁKMÁNY ---- dropTable: pontosan azt mutatja, ami eshet; a grant ebből sorsol
  function dropTable(L, mode) {
    const M = MODES[mode] || MODES.norm;
    return L.drops
      .map(([t, a, b, ch]) => {
        const q = TOWERS[t].rar;
        return { t, rar: q, a: Math.max(1, Math.round(a * M.n)), b: Math.max(1, Math.round(b * M.n)), ch: Math.min(1, ch * M.ch[q]) };
      })
      .filter(d => d.ch > 0);
  }
  function addCard(s, t, n, out) {
    if (!s.towers[t]) {
      s.towers[t] = { l: 1, c: n - 1, m: [] };
      out.push({ k: 'unlock', t, rar: TOWERS[t].rar });
      if (s.deck.length < DECK) s.deck.push(t);
      if (n > 1) out.push({ k: 'card', t, n: n - 1, rar: TOWERS[t].rar });
    } else {
      s.towers[t].c += n;
      out.push({ k: 'card', t, n, rar: TOWERS[t].rar });
    }
  }
  function addItem(s, id, out) {
    const I = ITEMS[id];
    if (s.items[id]) addICard(s, id, ICARD[I.rar][1] + 1, out);
    else {
      s.items[id] = 1;
      out.push({ k: 'item', id, rar: I.rar });
    }
  }
  function addICard(s, id, n, out) {
    s.itc[id] = (s.itc[id] || 0) + n;
    const o = out.find(q => q.k === 'icard' && q.id === id);
    if (o) o.n += n;
    else out.push({ k: 'icard', id, n, rar: ITEMS[id].rar });
  }
  // meglévő tárgyak, amikhez kártya eshet (a viselt tárgyak háromszor akkora eséllyel)
  function ownItems(s) {
    const o = [];
    for (const id in ITEMS) {
      const I = ITEMS[id];
      if (id === 'e_none' || (I.hero && !s.heroes[I.hero]) || !(s.items[id] || I.rar === 'c') || (s.items[id] || 1) >= ITEM_MAX) continue;
      const worn = Object.keys(s.heroes).some(h => {
        const e = { weapon: HEROES[h].w, armor: 'a_base', head: 'h_base', ...s.heroes[h].eq };
        return Object.values(e).includes(id);
      });
      if (I.slot === 'weapon' && I.rar === 'c' && !worn) continue;
      o.push(id);
      if (worn) o.push(id, id);
    }
    return o;
  }
  const ICPICK = { easy: 1, norm: 2, hard: 3 }; // győzelmenként ennyi tárgyhoz jár kártya
  function itemCards(s, n, out, R) {
    for (let i = 0; i < n; i++) {
      const o = ownItems(s);
      if (!o.length) return;
      const id = o[Math.floor(R() * o.length)],
        [a, b] = ICARD[ITEMS[id].rar];
      addICard(s, id, a + Math.floor(R() * (b - a + 1)), out);
    }
  }
  const itemTable = (s, L, mode) =>
    L.item
      .filter(q => !ITEMS[q[0]].hero || s.heroes[ITEMS[q[0]].hero])
      .map(q => ({ id: q[0], rar: ITEMS[q[0]].rar, ch: Math.min(1, q[1] * (MODES[mode] || MODES.norm).item), own: !!s.items[q[0]] }));
  // Egy fokozat első 3 csillaga: egyszeri kártyacsomag a pakli két leggyengébb tornyának (a ritkábbakból kevesebb jár)
  const STAR3 = { easy: 0.5, norm: 1, hard: 2 },
    STAR3R = { c: 1, r: 1, e: 0.5, l: 0.25 };
  const starGift = (L, mode, rar) => Math.max(1, Math.round((4 + 2 * L.id) * (STAR3[mode] || 1) * STAR3R[rar || 'c']));
  const starCards = (s, L, mode, out) => weakCards(s, k => starGift(L, mode, TOWERS[k].rar), out);
  function weakCards(s, cnt, out) {
    const weak = s.deck
      .filter(k => s.towers[k] && s.towers[k].l < MAXT)
      .sort((a, b) => s.towers[a].l - s.towers[b].l || s.towers[a].c - s.towers[b].c)
      .slice(0, 2);
    for (const k of weak) {
      const n = cnt(k),
        o = out.find(o => o.k === 'card' && o.t === k);
      if (o) {
        s.towers[k].c += n;
        o.n += n;
      } else addCard(s, k, n, out);
    }
  }
  // A pálya i. csillagának színe: a legnehezebb fokozat, amin ez a csillag megvan ('' = még nincs meg)
  function starMode(s, L, i) {
    const m = s.ms[L.id] || {};
    for (const k of ['hard', 'norm', 'easy']) if ((m[k] || 0) >= i) return k;
    return (s.stars[L.id] || 0) >= i ? 'norm' : '';
  }
  // ---- CSILLAGÚT ---- egy fokozat 3 csillaga az összes könnyebbét is éri: Könnyű 3, Normál 6, Nehéz 9 pályánként (összesen 45)
  function starPts(s, L) {
    const m = s.ms[L.id] || {},
      h = m.hard || 0,
      n = Math.max(m.norm || 0, h);
    return Math.max(m.easy || 0, n) + n + h;
  }
  const starSum = s => LEVELS.reduce((a, L) => a + starPts(s, L), 0);
  // jutalmak: money, steel; weak: ennyi kártya a pakli két leggyengébb tornyának; card: [torony, darab]; item: felszerelés; paint: festés minden toronyhoz
  const ROAD = [
    { n: 3, money: 200, steel: 60 },
    { n: 6, weak: 10 },
    { n: 9, item: 'h_cow' },
    { n: 12, money: 400, steel: 150 },
    { n: 15, paint: 'csillag' },
    { n: 18, weak: 16 },
    { n: 21, item: 'a_com' },
    { n: 24, card: ['tesla', 12] },
    { n: 27, card: ['sat', 4] },
    { n: 30, money: 900, steel: 350 },
    { n: 33, item: 'a_exo' },
    { n: 36, paint: 'legenda' },
    { n: 39, weak: 30 },
    { n: 42, card: ['sat', 10] },
    { n: 45, item: 'h_gold', money: 2000 }
  ];
  const roadNext = s => ROAD.find(q => q.n > (s.road || 0)) || null;
  // a soron következő jutalom átvétele; a visszaadott lista ugyanolyan, mint a zsákmányé
  function roadTake(s) {
    const q = roadNext(s),
      out = [];
    if (!q || starSum(s) < q.n) return null;
    s.road = q.n;
    for (const k of ['money', 'steel'])
      if (q[k]) {
        s[k] += q[k];
        out.push({ k, n: q[k] });
      }
    if (q.weak) weakCards(s, () => q.weak, out);
    if (q.card) addCard(s, q.card[0], q.card[1], out);
    if (q.item) addItem(s, q.item, out);
    if (q.paint) out.push({ k: 'paint', p: q.paint, rar: 'e' });
    return out;
  }
  function grant(s, L, stars, first, mode, R) {
    R = R || Math.random;
    const M = MODES[mode] || MODES.norm,
      out = [],
      mul = (0.8 + 0.1 * stars) * M.loot * (first ? 1.5 : 1);
    for (const k of ['money', 'steel']) {
      const n = Math.round(L.loot[k] * mul);
      s[k] += n;
      out.push({ k, n });
    }
    giveXp(s, Math.round(20 * M.loot), out);
    if (first) for (const t of L.first || []) if (!s.towers[t]) addCard(s, t, 1, out);
    for (const d of dropTable(L, mode)) if (R() < d.ch) addCard(s, d.t, d.a + Math.floor(R() * (d.b - d.a + 1)), out);
    if (first) addItem(s, L.gift, out);
    else for (const d of itemTable(s, L, mode)) if (R() < d.ch) addItem(s, d.id, out);
    if (stars === 3 && ((s.ms[L.id] || {})[mode] || 0) < 3) starCards(s, L, mode, out);
    itemCards(s, ICPICK[mode] || 2, out, R);
    if (first)
      for (const h in HEROES)
        if (HEROES[h].win === L.id && !s.heroes[h]) {
          s.heroes[h] = { xp: 0, sk: {}, eq: {}, scarf: 0 };
          out.push({ k: 'hero', h, rar: 'l' });
        }
    return out;
  }
  // Végtelen mód zsákmánya az elért hullám után
  function endlessLoot(s, L, w) {
    const out = [],
      n = w * 9,
      st = w * 3;
    s.money += n;
    s.steel += st;
    out.push({ k: 'money', n }, { k: 'steel', n: st });
    giveXp(s, 5 + w, out);
    const T = L.drops.filter(d => w >= 10 || TOWERS[d[0]].rar === 'c');
    for (let i = 0; i < 1 + Math.floor(w / 8); i++) {
      const t = T[Math.floor(Math.random() * T.length)][0];
      addCard(s, t, Math.max(1, Math.round(w / (TOWERS[t].rar === 'c' ? 3 : 7))), out);
    }
    itemCards(s, 1 + Math.floor(w / 10), out, Math.random);
    if (w >= 12) for (const d of itemTable(s, L, 'hard')) if (Math.random() < (d.ch * w) / 15) addItem(s, d.id, out);
    return out;
  }
  // Vigasz vesztéskor: a túlélt hullámok után jár egy kevés
  function consolation(s, L, wave) {
    if (wave < 4) return [];
    const out = [],
      n = Math.round(wave * L.loot.money * 0.05),
      c = wave >= 9 ? 3 : 2;
    s.money += n;
    out.push({ k: 'money', n });
    for (const d of L.drops) if (d[3] === 1) addCard(s, d[0], c, out);
    giveXp(s, 8, out);
    if (wave >= 6) itemCards(s, 1, out, Math.random);
    return out;
  }
  // egy torony sebzésének szorzója az adott ellenségre
  const vsOf = (k, E) => {
    const v = k && TOWERS[k] && TOWERS[k].vs;
    return v ? (E.boss && v.boss) || v[E.kind] || 1 : 1;
  };
  root.D = {
    vsOf,
    SKYDROP,
    TROOP,
    ROAD,
    starPts,
    starSum,
    roadNext,
    roadTake,
    needOf,
    ITEM_CARDS,
    ICARD,
    ICPICK,
    ownItems,
    BTIME,
    BWIN,
    BUILD,
    BMAX,
    STORE_H,
    CMD_LVL,
    buildCost,
    baseFx,
    cmdsOf,
    fixCmds,
    PACE,
    RAR,
    CARD,
    TOWERS,
    SKILLS,
    MODS,
    PAINTS,
    CMDS,
    ENEMIES,
    WORLD,
    WTRAIN,
    TRAIN,
    LEVELS,
    TALK,
    PERKS,
    PERK_WAVES,
    SURP,
    HEROES,
    HERO_SKILLS,
    ITEMS,
    SLOTS,
    ITEM_MAX,
    ITEM_PER,
    DUP_STEEL,
    itemCost,
    SCARVES,
    MEDALS,
    DUEL,
    DIALOG,
    WEATHER,
    WXINFO,
    MODES,
    energyMin,
    energyMax,
    towerCost,
    MAXT,
    ENERGY_COST,
    DECK,
    ERA,
    freshSave,
    migrate,
    endlessLevel,
    heroLevel,
    towerStats,
    heroStats,
    loadout,
    dropTable,
    itemTable,
    grant,
    endlessLoot,
    consolation,
    starGift,
    starMode
  };
})(typeof window === 'undefined' ? module.exports : window);
