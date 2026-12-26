/* HALA PASADA — all names, words, bikes, barangays, TODA colors and missions live here, so they are easy to correct. */
'use strict';
const TODA = {
  r4: { no: 4, name: 'Poblacion', col: '#7a4cc0', trim: '#fbfaff', area: 'Purple and white · Poblacion · Capitol Site · ASU · Roxas Ave Ext' },
  r1: { no: 1, name: 'Route 1', col: '#17984a', trim: '#f6f6f1', area: 'Green · Estancia · Tinigaw · Mobo · Tigayon · Linabuan Norte' },
  r2: { no: 2, name: 'Route 2', col: '#1f62c9', trim: '#f6f6f1', area: 'Blue · New Buswang · Old Buswang · Bachaw Sur · Bachaw Norte' },
  r3: { no: 3, name: 'Route 3', col: '#f26a1b', trim: '#f6f6f1', area: 'Orange · Andagao · Caano · Pook · Nalook · Mabilo · Briones' }
};
/* which tricycles fill the road: each barangay sees mostly its own route's color, with some from town */
const STREET = { r4: ['r4', 'r4', 'r4', 'r4', 'r4', 'r4', 'r1', 'r2', 'r3', 'r3'], r1: ['r1', 'r1', 'r1', 'r1', 'r1', 'r4'], r2: ['r2', 'r2', 'r2', 'r2', 'r2', 'r4'], r3: ['r3', 'r3', 'r3', 'r3', 'r3', 'r4'] };
/* the 16 barangays of Kalibo: route, name, one true thing to know */
const BRGY = {
  pob: { r: 'r4', n: 'Poblacion', f: 'Pastrana Park and the Kalibo Cathedral stand here, at the center of town.' },
  est: { r: 'r1', n: 'Estancia', f: 'The Provincial Capitol of Aklan is in Estancia.' },
  tin: { r: 'r1', n: 'Tinigaw', f: 'Tinigaw is one of the riverside barangays that grow vegetables for the town.' },
  mob: { r: 'r1', n: 'Mobo', f: 'Mobo is an island barangay on the Aklan River. Its old name was Tinigao Bongoe.' },
  tig: { r: 'r1', n: 'Tigayon', f: 'Tigayon Hill is the highest point of Kalibo. It has limestone caves and a view of the Aklan River.' },
  lin: { r: 'r1', n: 'Linabuan Norte', f: 'Linabuan National High School is here, in a barangay of rice and vegetables by the river.' },
  bol: { r: 'r2', n: 'Buswang Old', f: 'The Regional Science High School for Region VI is in Old Buswang.' },
  bne: { r: 'r2', n: 'Buswang New', f: 'Bakhawan Eco-Park is here. People planted this mangrove forest on a muddy shore, starting around 1990.' },
  bas: { r: 'r2', n: 'Bachaw Sur', f: 'Bachaw Sur lies along the Aklan River and helps fill the town’s vegetable baskets.' },
  ban: { r: 'r2', n: 'Bachaw Norte', f: 'Bachaw Norte lies along the Aklan River. High tides and floods can reach the fishponds near the coast.' },
  and: { r: 'r3', n: 'Andagao', f: 'Andagao has the most people of all 16 barangays, and an Aklan State University campus.' },
  caa: { r: 'r3', n: 'Caano', f: 'Caano is part of the rice bowl of Kalibo, nine barangays that grow the town’s rice.' },
  poo: { r: 'r3', n: 'Pook', f: 'Pook has a jetty port, and Kalibo International Airport is on its tricycle route.' },
  nal: { r: 'r3', n: 'Nalook', f: 'Nalook National High School is here, in the middle of rice country.' },
  mab: { r: 'r3', n: 'Mabilo', f: 'Mabilo is one of the nine rice bowl barangays of Kalibo.' },
  bri: { r: 'r3', n: 'Briones', f: 'Briones is at the far end of the orange route, in the rice bowl of Kalibo.' }
};
const BIKES = {
  karag: { name: 'Rutshi karag-karag', tag: 'Rusty, loud, never gives up', top: 25.5, acc: 7.5, han: .86, tough: .30, com: .55, price: 0, snd: 0 },
  rusi: { name: 'Rutshi bag-o', tag: 'Fresh from the casa', top: 29, acc: 9.5, han: .96, tough: .50, com: .70, price: 1500, snd: 1 },
  yam: { name: 'Yamahal', tag: 'Mahal, but light and quick through traffic', top: 31.5, acc: 12, han: 1.16, tough: .50, com: .75, price: 3500, snd: 1 },
  tmx: { name: 'Hongda TM-Ekis', tag: 'The tricycle driver’s workhorse', top: 33, acc: 11, han: 1.0, tough: .85, com: .85, price: 6000, snd: 2 },
  bar: { name: 'Kawasabi Barakoy', tag: 'Big torque, a little spicy. Carries everyone', top: 36, acc: 13.5, han: .98, tough: .75, com: .80, price: 9500, snd: 3 }
};
const UPS = [{ k: 'Makina', en: 'Engine: top speed and pull', cost: [300, 700, 1400] }, { k: 'Preno', en: 'Brakes and tires: stop and steer', cost: [250, 600, 1200] }, { k: 'Suspensyon', en: 'Suspension: happier passengers, less damage', cost: [250, 600, 1200] }];
const HORNS = [{ n: 'Beep-beep', c: 0 }, { n: 'Fiesta horn', c: 400 }, { n: 'Truck horn', c: 700 }];
const RANKS = [[0, 'Bag-ong Drayber'], [6, 'Regular sa Terminal'], [15, 'Suki it Pasahero'], [27, 'Beterano'], [40, 'Hari it Karsada'], [56, 'Huwarang Drayber']];
/* Akeanon shouts used while driving. Correct any of these freely. */
const WORDS = {
  hop: ['Sakay eon!', 'Dali eon!'], drop: ['Saeamat gid!', 'Mayad gid nga drayber!'], bump: ['Hoy, hinay-hinay eang!', 'Agoy!', 'Ay, ro ueo ko!'], fast: ['Dasiga pa!', 'Hala Bira!'], miss: 'SINGIT!', walk: ['Hoy!', 'Tan-awa ro daean!'], go: 'HALA PASADA!', para: 'Para! Iya eang!', wait: 'Hueat anay!', palay: 'Ro paeay ko!'
};
/* Track sections: [zone, metres, bend in degrees (right is +), climb in metres].
   Zones: K = town center, S = houses and shops, R = rice fields, G = vegetable farms beside the river, M = mangroves. */
const KAL = [['K', 260, 0], ['K', 200, 38], ['K', 220, 0], ['K', 170, -46], ['K', 200, 0], ['K', 190, 30], ['K', 200, -24]];
const KAL2 = [['K', 200, 0], ['K', 160, -40], ['K', 190, 22], ['K', 200, 0], ['K', 170, 44], ['K', 230, -14]];
const ROAD = {
  est: [['S', 260, 0], ['S', 220, 34], ['S', 240, 0], ['S', 200, -46], ['S', 260, 20], ['S', 220, 0]],
  tin: [['S', 260, 0], ['S', 220, -38], ['G', 260, 0], ['G', 240, 40], ['G', 260, -18], ['S', 240, 0]],
  mob: [['G', 280, 0], ['G', 240, -44], ['G', 240, 30], ['R', 240, 0], ['G', 260, 38], ['S', 240, -10]],
  tig: [['R', 240, 0], ['R', 260, -40, 4], ['R', 240, 46, 5], ['R', 260, -30, -4], ['R', 240, 24, -5], ['G', 260, 0], ['R', 220, -36, 3], ['R', 260, 18, -3], ['S', 240, -20]],
  lin: [['S', 220, 0], ['R', 260, -42], ['R', 240, 18], ['G', 240, 40], ['R', 260, -26], ['S', 260, 0]],
  bol: [['S', 260, 0], ['S', 220, 40], ['R', 220, 0], ['S', 240, -44], ['S', 240, 16]],
  bne: [['S', 280, 0], ['S', 200, -36], ['M', 260, 0], ['M', 260, 44], ['M', 260, -30], ['M', 260, 12]],
  bas: [['S', 240, 0], ['G', 240, 36], ['G', 240, 0], ['S', 220, -40], ['G', 260, 22], ['S', 240, 0]],
  ban: [['G', 240, 0], ['M', 260, -38], ['M', 240, 26], ['R', 240, 0], ['M', 240, 40], ['S', 260, -16]],
  and: [['S', 260, 0], ['S', 220, 42], ['K', 240, 0], ['K', 200, -38], ['S', 260, 20], ['S', 220, 0]],
  caa: [['S', 200, 0], ['R', 260, 44], ['R', 260, -24], ['R', 240, 0], ['R', 260, -46], ['R', 240, 20]],
  poo: [['S', 240, 0], ['R', 240, -34], ['R', 260, 40], ['S', 240, 0], ['S', 220, -20], ['S', 260, 0]],
  nal: [['R', 280, 0], ['R', 240, 38], ['R', 260, -20], ['R', 240, -44], ['S', 280, 0]],
  mab: [['R', 260, 0], ['R', 260, -46], ['R', 240, 30]],
  bri: [['R', 260, 0], ['R', 260, 48], ['R', 260, -26, 2], ['R', 260, -50, -2], ['R', 260, 30], ['R', 240, 0], ['R', 260, -44], ['R', 260, 36], ['R', 260, -12]]
};
const S = {
  disp: 'Manong Ondoy, dispatcher', ina: 'Nanay Pacing', turi: 'Tourist', stu: 'Estudyante', gab: 'Gabby, Route 3 TODA', dod: 'Dodong, Route 1 TODA', nob: 'Nobya', me: 'You'
};
/* br = barangay, tr = route color on the road, help = roadside side quest, lm = landmarks [sprite, metres, metres from the road edge, room it needs] */
const MISSIONS = [
  /* ---------- Poblacion, Route 4, purple and white ---------- */
  { id: 'm1', ch: 0, name: 'Unang Pasada', en: 'First trip', br: 'pob', tr: 'r4', env: 'umaga', secs: KAL, dens: .45, type: 'pasada', stops: [[330, 'pick', 'student', 1, { enc: 'kueang' }], [700, 'pick', 'nanay', 1], [1180, 'drop', '', 2]], time: 115, pay: 300, tut: 1, mn: 1, help: 'tawiran', rules: { zebra: 1 },
    brief: 'Pick up two passengers on Toting Reyes St and bring them to Pastrana Park.', goals: ['Deliver both passengers', 'Finish within 78 s', 'One crash at most'], g: [r => r.done, r => r.t <= 78, r => r.done && r.hits <= 1],
    story: [['s1', S.disp, 'Mayad nga agahon! Bag-o ka iya sa terminal?', 'Good morning! You are new here at the terminal?'], ['s1', S.disp, 'Karag-karag man ro motor mo, basta mabaskog ro buot.', 'Your motor may be a rattler, as long as your will is strong.'], ['s1', S.disp, 'Dali eon! Abo eon ro pasahero.', 'Come on! There are many passengers already.']] },
  { id: 'm2', ch: 0, name: 'Merkado Rush', en: 'Market run', br: 'pob', tr: 'r4', env: 'tanghali', secs: KAL2, dens: .8, type: 'pasada', stops: [[250, 'pick', 'nanay', 2, { enc: 'sako' }], [1020, 'drop', '', 2]], time: 82, pay: 420, cargo: 1, mn: 1, help: 'nahueog', rules: { zebra: 1 },
    brief: 'Nanay Pacing has eggs and tomatoes from the Public Market. Heavy traffic, but no hard bumps.', goals: ['Deliver the market goods', 'Mood at 55% or better', 'Finish within 64 s'], g: [r => r.done, r => r.done && r.mood >= 55, r => r.done && r.t <= 64],
    story: [['s1', S.ina, 'Noy, may itlog ako iya. Hinay-hinay eang ha!', 'Son, I have eggs here. Go gently, okay!']] },
  { id: 'b1', ch: 0, im: 7, name: 'Si Lola Auring', en: 'Elders first', br: 'pob', tr: 'r4', env: 'umaga', secs: KAL, dens: .5, type: 'pasada', mn: 1, help: 'bulag', rules: { zebra: 2 }, stops: [[300, 'pick', 'lola', 1, { enc: 'lola', tr: 'lola', ride: 'selpon' }], [1180, 'drop', '', 1, { enc: 'senior' }]], time: 125, pay: 420,
    brief: 'Lola Auring is going to church. She is afraid of speed, so stay under 30 km/h and let people cross.', goals: ['Bring Lola to church', 'Respeto at 90 or better', 'Mood at 90% or better'], g: [r => r.done, r => r.done && r.resp >= 90, r => r.done && r.mood >= 90],
    story: [['s7', 'Lola Auring', 'Noy, hinay-hinay eang. Nahadlok ako it madasig.', 'Son, go slowly. I am afraid of speed.'], ['s7', S.me, 'Huo, La. Ako ro bahaea.', 'Yes, Lola. I will take care of you.']] },
  { id: 'm3', ch: 0, name: 'Boundary', en: 'Earn your boundary', br: 'pob', tr: 'r4', env: 'tanghali', secs: [...KAL, ...KAL2], dens: .85, type: 'boundary', target: 300, time: 130, pay: 450, auto: 1, mn: 1, help: 'truck', rules: { zebra: 1, hinto: 1, post: 2 }, col: .4, cv: .78,
    brief: 'Earn ₱300 before time runs out. Kind drivers get better tips, and a colorum may try to take your passengers.', goals: ['Earn ₱300', 'Earn ₱420', 'Earn ₱550'], g: [r => r.earn >= 300, r => r.earn >= 420, r => r.earn >= 550],
    story: [['s1', S.disp, 'Tatlong gatos ro boundary makaron.', 'Today’s boundary is three hundred.'], ['s1', S.disp, 'Buligan ka it barya sa karsada!', 'Coins on the road will help you!']] },
  { id: 'b4', ch: 0, im: 6, name: 'TTMD sa Karsada', en: 'Know the rules', br: 'pob', tr: 'r4', env: 'tanghali', secs: [...KAL2, ...KAL.slice(0, 5)], dens: .55, type: 'pasada', mn: 1, help: 'plat', rules: { hinto: 2, zebra: 2, school: 1, check: 1, post: 1 }, stops: [[230, 'pick', 'nanay', 1, { trap: 1 }], [390, 'pick', 'nanay', 1, { enc: 'sako' }], [980, 'drop', '', 1], [1140, 'pick', 'studentb', 1, { enc: 'kueang' }], [1900, 'drop', '', 1]], time: 180, pay: 850,
    brief: 'Enforcers are everywhere today. Stop for HINTO, yield at the crossing, slow down in the school zone, and load only at the Sakayan.', goals: ['Finish both trips', 'No tickets', 'Respeto at 95 or better'], g: [r => r.done, r => r.done && !r.tix.length, r => r.done && r.resp >= 95],
    story: [['s6', 'TTMD enforcer', 'Mayad nga adlaw, mga drayber. Sundon ro mga karatula.', 'Good day, drivers. Follow the signs.'], ['s6', S.me, 'Huo, Sir!', 'Yes, Sir!']] },
  { id: 'm4', ch: 0, name: 'Karera sa Kalibo', en: 'Kalibo TODA race', br: 'pob', tr: 'r4', env: 'hapon', secs: [...KAL2, ...KAL], dens: .6, type: 'race', rivals: ['r4', 'r2', 'r3', 'r1', 'r4'], rtop: 22.3, pay: 700, flags: .7,
    brief: 'All four Kalibo routes line up. Weave through traffic and finish in the top three.', goals: ['Finish 3rd or better', 'Finish 1st', 'Four crashes at most'], g: [r => r.pos <= 3, r => r.pos === 1, r => r.pos <= 3 && r.hits <= 4],
    story: [['s1', S.disp, 'Berde, asul, orens ag bayolet. Sin-o ro pinakamadasig?', 'Green, blue, orange and violet. Who is the fastest?']] },
  /* ---------- Route 1, green ---------- */
  { id: 'est', req: 'b1', ch: 1, name: 'Byahe sa Kapitolyo', en: 'Papers at the Capitol', br: 'est', tr: 'r1', env: 'umaga', secs: ROAD.est, dens: .55, type: 'pasada', mn: 1, help: 'helmet', rules: { zebra: 1, hinto: 1 }, stops: [[270, 'pick', 'tatay', 1, { enc: 'pwd' }], [700, 'pick', 'lola', 1, { enc: 'lola', tr: 'lola' }], [1200, 'drop', 'capitol', 2, { enc: 'senior' }]], time: 118, pay: 600,
    brief: 'Two passengers need papers from the Provincial Capitol. One has crutches, one is a grandmother. Be patient with both.', goals: ['Bring both to the Capitol', 'Respeto at 90 or better', 'Mood at 80% or better'], g: [r => r.done, r => r.done && r.resp >= 90, r => r.done && r.mood >= 80],
    story: [['s9', 'Tatay Berting', 'Noy, sa Kapitolyo kami.', 'Son, we are going to the Capitol.'], ['s9', S.me, 'Sakay eon, Tay. Hinay-hinay eang kita.', 'Get on, Tay. We will go gently.']] },
  { id: 'b3', ch: 1, name: 'Barkada sa Likod', en: 'Rowdy passengers', br: 'tin', tr: 'r1', env: 'hapon', secs: ROAD.tin, dens: .45, type: 'pasada', mn: 1, help: 'tawiran', rules: { zebra: 1, school: 1 }, stops: [[260, 'pick', 'teen', 3, { enc: 'barkada', tr: 'barkada', ride: 'barkada2' }], [1260, 'drop', '', 3, { enc: 'basura' }]], time: 115, pay: 650,
    brief: 'Three noisy friends make your tricycle sway. Hold your line and keep your cool.', goals: ['Bring the barkada home', 'Respeto at 80 or better', 'Two crashes at most'], g: [r => r.done, r => r.done && r.resp >= 80, r => r.done && r.hits <= 2],
    story: [['s9', S.dod, 'May pagka kaeas-kaeas eang sanda, pero mabuot mat-a.', 'They are just a bit rowdy, but they are good kids.'], ['s9', S.dod, 'Indi ka eang magpadaea sa init it ueo.', 'Just do not let your head get hot.']] },
  { id: 'mob', ch: 1, name: 'Preska sa Merkado', en: 'Fresh from the farm', br: 'mob', tr: 'r1', env: 'umaga', secs: ROAD.mob, dens: .4, type: 'pasada', mn: 1, help: 'lubak', cargo: 1, rules: { zebra: 1 }, stops: [[270, 'pick', 'nanay', 1, { enc: 'sako' }], [760, 'pick', 'tatay', 1, { enc: 'manok' }], [1310, 'drop', '', 2]], time: 112, pay: 650,
    brief: 'Vegetables, two live chickens and a riverside road. Everything must reach the market fresh and in one piece.', goals: ['Reach the market side', 'Mood at 65% or better', 'Finish within 84 s'], g: [r => r.done, r => r.done && r.mood >= 65, r => r.done && r.t <= 84],
    story: [['s9', S.ina, 'Preska ra tanan, Noy. Hinay-hinay eang ha!', 'All of this is fresh, son. Go gently, okay!']] },
  { id: 'tig', ch: 1, name: 'Karera sa Tigayon', en: 'Hill race', br: 'tig', tr: 'r1', env: 'hapon', secs: ROAD.tig, dens: .10, type: 'race', rivals: ['r1', 'r4', 'r1', 'r1', 'r1'], rtop: 21.8, pay: 900, lm: [['s_tigayon_R', 900, 78, 50, 1.9]],
    brief: 'A closed-road race around the highest point of Kalibo. Up, over, down, and along the river.', goals: ['Finish 3rd or better', 'Finish 1st', 'Three crashes at most'], g: [r => r.pos <= 3, r => r.pos === 1, r => r.pos <= 3 && r.hits <= 3],
    story: [['s9', S.dod, 'Berde ro hari it bukid!', 'Green is the king of the hill!'], ['s9', S.me, 'Kitaan ta sa finish line!', 'See you at the finish line!']] },
  { id: 'm7', ch: 1, name: 'Eskwela Express', en: 'Beat the school bell', br: 'lin', tr: 'r1', env: 'umaga', secs: ROAD.lin, dens: .4, type: 'pasada', mn: 1, help: 'bulag', rules: { zebra: 1, school: 1 }, stops: [[250, 'pick', 'student', 1], [640, 'pick', 'studentb', 1], [980, 'pick', 'student', 1, { enc: 'bata' }], [1340, 'drop', 'hs', 3]], time: 112, pay: 750,
    brief: 'Three students, one flag ceremony. Go straight there, but keep the school zone at 20 km/h.', goals: ['Everyone at school before the bell', 'Finish within 84 s', 'No tickets'], g: [r => r.done, r => r.done && r.t <= 84, r => r.done && !r.tix.length],
    story: [['s9', S.stu, 'Manong, ma-late eon kami sa flag ceremony!', 'Sir, we will be late for the flag ceremony!']] },
  /* ---------- Route 2, blue ---------- */
  { id: 'bol', req: 'b1', ch: 2, name: 'Bulkan sa Likod', en: 'Science fair day', br: 'bol', tr: 'r2', env: 'umaga', secs: ROAD.bol, dens: .5, type: 'pasada', mn: 1, help: 'nawala', rules: { zebra: 1, school: 1 }, stops: [[260, 'pick', 'studentb', 1, { enc: 'bulkan' }], [620, 'pick', 'student', 1, { enc: 'kueang' }], [1080, 'drop', 'hs', 2]], time: 104, pay: 600,
    brief: 'A homemade volcano is riding with you to the science fair. Bumps are the enemy.', goals: ['Deliver the volcano', 'Mood at 80% or better', 'No tickets'], g: [r => r.done, r => r.done && r.mood >= 80, r => r.done && !r.tix.length],
    story: [['s2', S.stu, 'Manong, hinay-hinay eang. Basi maguba ro bulkan ko!', 'Sir, gently please. My volcano might break!']] },
  { id: 'bne', ch: 2, name: 'Bakhawan Tour', en: 'Into the mangroves', br: 'bne', tr: 'r2', env: 'hapon', secs: ROAD.bne, dens: .4, type: 'pasada', mn: 1, help: 'bote', rules: { zebra: 1 }, lm: [['s_ecogate', 500, 0, 0]], stops: [[250, 'pick', 'turista', 1, { enc: 'turista' }], [660, 'pick', 'dalaga', 1], [1300, 'drop', '', 2]], time: 104, pay: 700,
    brief: 'Bring visitors through the mangrove forest. There is no room beside the road, so hold your lane.', goals: ['Reach the end of the mangroves', 'Respeto at 80 or better', 'One crash at most'], g: [r => r.done, r => r.done && r.resp >= 80, r => r.done && r.hits <= 1],
    story: [['s2', S.turi, 'I want to see the mangroves! Is it far?', ''], ['s2', S.me, 'Maeapit eang. Sakay eon!', 'It is near. Get on!']] },
  { id: 'b2', ch: 2, im: 8, name: 'Agaw-Pasahero', en: 'Colorum trouble', br: 'bas', tr: 'r2', env: 'tanghali', secs: [...ROAD.bas, ...ROAD.bol.slice(0, 4)], dens: .45, type: 'agaw', mn: 1, rules: { post: 4, hinto: 1 }, col: 1, cv: .84, time: 170, pay: 750, stops: [[250, 'pick', 'student', 1], [500, 'drop', '', 1], [740, 'pick', 'nanay', 1], [980, 'drop', '', 1], [1210, 'pick', 'dalaga', 1], [1450, 'drop', '', 1], [1690, 'pick', 'tatay', 1], [1920, 'drop', '', 1], [2080, 'pick', 'studentb', 1], [2310, 'drop', '', 1]],
    brief: 'A colorum has no franchise, but it is after your passengers. Get there first. Near an enforcer, tap Isumbong to report it. Never ram it.', goals: ['Carry 3 of the 5 passengers', 'Report a colorum to an enforcer', 'Respeto at 80 or better'], g: [r => r.served >= 3, r => r.served >= 3 && r.reps >= 1, r => r.served >= 3 && r.resp >= 80],
    story: [['s8', S.disp, 'May colorum eon man! Owa imaw it franchise.', 'There is a colorum again! It has no franchise.'], ['s8', S.disp, 'Indi pag-awaya. Isumbong sa TTMD.', 'Do not fight with him. Report it to the TTMD.']],
    after: [['s8', 'Colorum driver', 'Pasensya, kauban. Makuha eon ako it franchise.', 'Sorry, friend. I am getting a franchise now.'], ['s1', S.disp, 'Mayad! Bukas ro TODA para kimo.', 'Good! The TODA is open to you.']] },
  { id: 'ban', ch: 2, name: 'Isda sa Agahon', en: 'Morning catch', br: 'ban', tr: 'r2', env: 'umaga', secs: ROAD.ban, dens: .4, type: 'pasada', mn: 1, help: 'baha', cargo: 1, rules: { zebra: 1, check: 1 }, stops: [[240, 'pick', 'tatay', 1, { enc: 'isda' }], [700, 'pick', 'nanay', 1, { enc: 'maeapit' }], [1310, 'drop', '', 2, { enc: 'sukli' }]], time: 110, pay: 750,
    brief: 'The fish are fresh for one more hour. Be quick through the mangroves, and have your papers ready for the checkpoint.', goals: ['Deliver the morning catch', 'Finish within 82 s', 'No tickets'], g: [r => r.done, r => r.done && r.t <= 82, r => r.done && !r.tix.length],
    story: [['s2', 'Tatay Isko, fisherman', 'Preska pa ro isda. Dali eon sa merkado!', 'The fish are still fresh. Come on, to the market!']] },
  /* ---------- Route 3, orange ---------- */
  { id: 'and', req: 'b1', ch: 3, name: 'Klase it Alas Siete', en: 'Campus rush', br: 'and', tr: 'r3', env: 'umaga', secs: ROAD.and, dens: .75, type: 'pasada', mn: 1, help: 'truck', rules: { zebra: 1, hinto: 1, post: 1 }, col: .5, cv: .78, stops: [[260, 'pick', 'dalaga', 1, { tr: 'apurado' }], [640, 'pick', 'studentb', 1, { enc: 'selpon2' }], [1190, 'drop', 'univ', 2, { enc: 'wallet' }]], time: 120, pay: 700,
    brief: 'Rush hour in the biggest barangay. Your passengers are late for class, and everybody wants the same road.', goals: ['Reach the campus in time', 'Finish within 88 s', 'Respeto at 80 or better'], g: [r => r.done, r => r.done && r.t <= 88, r => r.done && r.resp >= 80],
    story: [['s3', 'College student', 'Manong, alas siete ro klase ko! Ma-late eon ako!', 'Sir, my class is at seven! I will be late!'], ['s3', S.me, 'Kapti it mayad.', 'Hold on tight.']] },
  { id: 'm8', ch: 3, name: 'Kasal sa Caano', en: 'The bride’s ride', br: 'caa', tr: 'r3', env: 'tanghali', secs: ROAD.caa, dens: .4, type: 'pasada', mn: 1, help: 'lasing', cargo: 2, rules: { zebra: 1 }, stops: [[210, 'pick', 'bride', 1, { ride: 'selpon' }], [1300, 'drop', 'chapel', 1]], time: 96, pay: 850,
    brief: 'The bride rides a tricycle to the chapel. Fast is good. Smooth is better.', goals: ['Bring the bride to the chapel', 'Mood at 70% or better', 'Finish within 70 s'], g: [r => r.done, r => r.done && r.mood >= 70, r => r.done && r.t <= 70],
    story: [['s3', S.nob, 'Hinay-hinay, basi maguba ro buhok ko!', 'Gently, my hair might come undone!'], ['s3', S.me, 'Ako ro bahaea, Day.', 'Leave it to me, miss.']] },
  { id: 'm6', ch: 3, name: 'Uean sa Gab-i', en: 'Rainy night flight', br: 'poo', tr: 'r3', env: 'uean', secs: ROAD.poo, dens: .5, type: 'pasada', mn: 1, help: 'baha', rules: { zebra: 1 }, rain: 1, night: .75, plane: 1, stops: [[230, 'pick', 'turista', 1, { enc: 'turista' }], [1260, 'drop', 'airport', 1]], time: 98, pay: 850,
    brief: 'A tourist must catch the last flight. Wet road, low light. Leave more space than usual.', goals: ['Reach the airport', 'Finish within 72 s', 'Two crashes at most'], g: [r => r.done, r => r.done && r.t <= 72, r => r.done && r.hits <= 2],
    story: [['s3', S.turi, 'Airport, please! My flight leaves soon.', ''], ['s3', S.me, 'Madanlog ro daean, pero kaya naton ra.', 'The road is slippery, but we can do this.']] },
  { id: 'nal', ch: 3, name: 'Palay sa Karsada', en: 'Harvest season', br: 'nal', tr: 'r3', env: 'tanghali', secs: ROAD.nal, dens: .32, type: 'pasada', mn: 1, help: 'nahueog', palay: .03, rules: { zebra: 1, school: 1 }, stops: [[270, 'pick', 'nanay', 1, { enc: 'manok' }], [680, 'drop', '', 1], [820, 'pick', 'student', 1, { enc: 'bata' }], [1190, 'drop', 'hs', 1]], time: 114, pay: 750,
    brief: 'Farmers are drying rice on the road. It is months of work, so steer around every grain.', goals: ['Finish both trips', 'Do not run over the palay', 'Respeto at 80 or better'], g: [r => r.done, r => r.done && r.palay === 0, r => r.done && r.resp >= 80],
    story: [['s3', 'Farmer', 'Noy, may palay sa karsada. Hinay-hinay eang, palihog.', 'Son, there is rice on the road. Slowly, please.']] },
  { id: 'b5', ch: 3, name: 'Sa Ospital!', en: 'A mother in a hurry', br: 'mab', tr: 'r3', env: 'gabi', secs: [...ROAD.mab, ['S', 240, -24], ['S', 220, 30], ...KAL.slice(0, 3)], cath: 1, dens: .45, type: 'pasada', mn: 1, help: 'disgrasya', rules: { zebra: 2, amb: 1 }, stops: [[210, 'pick', 'buntis', 1, { enc: 'buntis', tr: 'buntis' }], [1760, 'drop', 'ospital', 1]], time: 118, pay: 950,
    brief: 'Nanay Lorna’s baby is coming, and the hospital is in town. Be quick and smooth. Give way if an ambulance comes.', goals: ['Reach the hospital in time', 'Mood at 60% or better', 'No tickets'], g: [r => r.done, r => r.done && r.mood >= 60, r => r.done && !r.tix.length],
    story: [['s3', 'Nanay Lorna', 'Manong, sa ospital! Palihog!', 'Sir, to the hospital! Please!'], ['s3', S.me, 'Kapti, Nay. Hinay-hinay eang ro ginhawa.', 'Hold on, Nay. Breathe slowly.']],
    after: [['s5', 'Nanay Lorna', 'Saeamat gid, Noy. Ginngaeanan namon imaw sa imo!', 'Thank you so much. We named the baby after you!']] },
  { id: 'm9', ch: 3, name: 'Briones Derby', en: 'Open road race', br: 'bri', tr: 'r3', env: 'hapon', secs: ROAD.bri, dens: .10, type: 'race', rivals: ['r3', 'r3', 'r3', 'r3', 'r3'], rtop: 22.8, pay: 1200,
    brief: 'A closed-road race with long bends and full throttle. Gabby knows every curve.', goals: ['Finish 3rd or better', 'Finish 1st', 'Two crashes at most'], g: [r => r.pos <= 3, r => r.pos === 1, r => r.pos <= 3 && r.hits <= 2],
    story: [['s3', S.gab, 'Taga-Briones ako. Kilaea ko ro tanan nga liko.', 'I am from Briones. I know every curve.'], ['s3', S.gab, 'Dasiga, kon kaya mo!', 'Go fast, if you can!']] },
  /* ---------- the whole town ---------- */
  { id: 'b6', req: ['m7', 'ban', 'b5'], ch: 4, im: 10, name: 'Huwarang Drayber', en: 'Model driver of the year', br: 'pob', to: 'Mobo', tr: 'r4', env: 'umaga', secs: [...KAL.slice(0, 4), ...ROAD.est.slice(0, 3), ...ROAD.tin.slice(1, 5), ...ROAD.mob.slice(0, 2)], cath: 1, arch: [[880, 'est'], [1600, 'tin'], [2560, 'mob']], dens: .5, type: 'pasada', mn: 1, rules: { zebra: 2, hinto: 2, school: 1, check: 1, post: 1, amb: 1 }, col: .5, cv: .82, stops: [[220, 'pick', 'sungit', 1, { enc: 'sungit', tr: 'sungit', ride: 'tugtog' }], [560, 'drop', '', 1, { enc: 'sukli' }], [730, 'pick', 'turista', 1, { enc: 'turista' }], [1130, 'drop', '', 1], [1290, 'pick', 'tatay', 1, { enc: 'pwd' }], [2030, 'drop', '', 1, { enc: 'wallet' }], [2190, 'pick', 'teen', 3, { enc: 'barkada', tr: 'barkada', ride: 'barkada2' }], [2900, 'drop', '', 3, { enc: 'basura' }]], time: 260, pay: 2200,
    brief: 'One full day from Poblacion to Mobo: cranky, lost, noisy and kind passengers, enforcers, a colorum and an ambulance. Show them what a good driver is.', goals: ['Finish all four trips', 'Respeto at 95 or better', 'No tickets'], g: [r => r.done, r => r.done && r.resp >= 95, r => r.done && !r.tix.length],
    story: [['s10', 'Ma’am Tess', 'Makaron pilion ro huwarang drayber it Kalibo.', 'Today they choose the model driver of Kalibo.'], ['s1', S.disp, 'Owa sa kadasig. Una sa mabaskog nga buot.', 'It is not about speed. It is about a strong will.']],
    after: [['s5', S.disp, 'Ikaw ro Huwarang Drayber! Palakpakan!', 'You are the Model Driver! Applause!'], ['s5', S.me, 'Para sa tanan nga drayber ra.', 'This is for every driver.']] },
  { id: 'm10', ch: 4, name: 'Hala Pasada Grand Prix', en: 'All four routes, festival night', br: 'pob', to: 'Poblacion', tr: 'r4', env: 'gabi', secs: [...KAL2.slice(0, 3), ...ROAD.and.slice(0, 2), ...ROAD.caa.slice(1, 4), ...ROAD.bne.slice(2, 4), ...ROAD.tin.slice(3, 5), ...KAL.slice(0, 5)], cath: 1, arch: [[560, 'and'], [1050, 'caa'], [1810, 'bne'], [2330, 'tin'], [2830, 'pob']], dens: .42, type: 'race', rivals: ['r1', 'r2', 'r3', 'r4', 'r1', 'r3'], rtop: 24.4, pay: 2500, parol: 1, flags: .9,
    brief: 'Town streets, rice fields, mangroves, the riverside, and home again under the lights of Kalibo. One winner.', goals: ['Finish 3rd or better', 'Win the Grand Prix', 'Win with three crashes at most'], g: [r => r.pos <= 3, r => r.pos === 1, r => r.pos === 1 && r.hits <= 3],
    story: [['s4', S.disp, 'Ap-at nga kolor, sambilog eang ro banwa.', 'Four colors, but only one town.'], ['s4', S.gab, 'Kitaan ta sa finish line!', 'See you at the finish line!'], ['s4', S.me, 'Hala Bira! Hala Pasada!', '']],
    after: [['s5', S.gab, 'Daog ka! Pero sa masunod, kami eon.', 'You won! But next time, it is our turn.'], ['s5', S.disp, 'Berde, asul, orens ukon bayolet, sambilog eang kita nga pamilya sa karsada.', 'Green, blue, orange or violet, we are one family on the road.']] }
];
const CHAPTERS = [{ n: 'Poblacion', d: 'Route 4, purple and white. The heart of town', r: 'r4' }, { n: 'Berde', d: 'Route 1, green. Estancia to Linabuan Norte', r: 'r1' }, { n: 'Asul', d: 'Route 2, blue. Buswang and Bachaw', r: 'r2' }, { n: 'Orens', d: 'Route 3, orange. Andagao to Briones', r: 'r3' }, { n: 'Bilog nga Kalibo', d: 'All four routes, the whole town', r: '' }];
/* order of the chapters on the map */
const ORDER = [0, 1, 2, 3, 4];
const ENVS = {
  umaga: { n: 'Morning', top: '#5aa2e2', mid: '#a9d3ee', hor: '#fff0d2', fog: '#e6e6da', amb: [1.03, 1.0, .95], pano: [255, 248, 232], fogd: .0030, sun: [.5, .30, '#fff2c8', 90] },
  tanghali: { n: 'Noon', top: '#2c84dc', mid: '#7fc0ee', hor: '#dff0f4', fog: '#cfe3ea', amb: [1.05, 1.04, 1.02], pano: [255, 255, 255], fogd: .0026, sun: null },
  hapon: { n: 'Sunset', top: '#4a78bd', mid: '#f0b98a', hor: '#ffd98f', fog: '#f3c998', amb: [1.12, .96, .80], pano: [255, 208, 160], fogd: .0032, sun: [-.35, .13, '#ffdf9a', 130] },
  uean: { n: 'Rainy night', top: '#28323f', mid: '#465564', hor: '#74828c', fog: '#56636e', amb: [.50, .56, .66], pano: [105, 118, 132], fogd: .0052, sun: null, night: .75 },
  gabi: { n: 'Night', top: '#0c1436', mid: '#22306a', hor: '#54508c', fog: '#252c58', amb: [.42, .43, .62], pano: [58, 64, 112], fogd: .0036, sun: [.4, .34, '#e9ecff', 46], night: 1 }
};
