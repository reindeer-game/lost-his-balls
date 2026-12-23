// Level data. World units are pixels at zoom 1. Rects are [x, y, w, h].
// solids: {r:rect, H:height, k:kind, c:wall colour}   water blocks walking unless a floor covers it.
const B = (x, y, w, h, H, c, k) => ({ r: [x, y, w, h], H, c, k: k || 'house' });
const SAND = '#c9a878', ROSE = '#c79a80', CREAM = '#d8c6a0', GREY = '#8f939c', BLUE = '#7f98ad';

const LEVELS = [
{ name: "Martyrs' Square", W: 1800, H: 1320, time: 75, balls: 3, dark: .66, ground: 'plaza', start: [900, 900],
  joke: "Rudolf woke up feeling strangely light. Somewhere around the big tree, his balls are waiting to be handled with care.",
  twist: "Sweep the nose light over carts, tables, taxis and bushes. Anything that wobbles is worth a closer look.",
  solids: [B(110,150,430,190,70,'#d9bd86','mosque'), B(640,170,210,170,80,'#d4b483','church'), B(1010,150,250,170,90,SAND), B(1300,150,360,170,70,ROSE),
    B(60,1180,300,110,50,CREAM), B(420,1180,340,110,60,SAND), B(1000,1180,300,110,50,ROSE), B(1370,1180,340,110,60,CREAM), B(1590,480,150,220,80,BLUE), B(1590,800,150,200,70,SAND), B(40,560,130,300,60,ROSE)],
  props: [['cart',420,480],['cafe',690,460],['taxi',1440,440],['taxi',1440,900],['bush',330,1010],['fountain',1180,640],['cafe',1130,430],['gifts',640,930],['pot',250,700],['crate',1500,1080],['bush',1060,1040],['cart',860,1080],['bin',1300,1040]],
  trees: [['xmas',560,740,1.7],['olive',1160,900,1],['olive',330,520,1]],
  lamps: [[300,440],[760,420],[980,480],[1300,560],[440,900],[760,1110],[1240,1110],[1340,820],[230,960]],
  statue: [900,690], road: [1380,340,160,980,'v'],
  crew: [['w',1180,480],['b',300,820],['w',1240,1000],['y',820,440]] },

{ name: "Nejmeh Square", W: 1800, H: 1500, time: 85, balls: 4, dark: .7, ground: 'star', start: [900, 900],
  joke: "The clock tower never lies: it's time to grow a pair. Or at least to go and find one. Or four.",
  twist: "Arsonists now sneak up to the trees. Headbutt them before the fire catches, or you lose the tree and 12 seconds.",
  solids: [B(870,700,60,56,150,CREAM,'clock'),
    B(120,190,300,190,70,SAND), B(500,190,280,190,80,CREAM), B(120,480,260,180,70,ROSE), B(470,470,170,150,60,SAND),
    B(1020,190,280,190,80,ROSE), B(1390,190,290,190,70,CREAM), B(1160,470,170,150,60,CREAM), B(1420,480,260,180,70,SAND),
    B(120,880,260,190,70,CREAM), B(470,930,170,150,60,ROSE), B(120,1190,300,180,70,SAND), B(500,1190,280,180,60,ROSE),
    B(1160,930,170,150,60,SAND), B(1420,880,260,190,70,ROSE), B(1020,1190,280,180,60,CREAM), B(1390,1190,290,180,70,SAND)],
  props: [['cafe',720,560],['cafe',1080,1000],['cart',900,1090],['pot',430,430],['crate',70,770],['bin',430,1130],['taxi',900,1430],['gifts',1360,430],['pot',1370,770],['bush',1700,770],['cafe',690,1130],['crate',1360,1130],['cart',900,440],['bin',70,1430],['fountain',1080,820],['gifts',1740,430]],
  trees: [['xmas',700,840,1.4],['olive',430,770,1],['olive',900,1220,1],['olive',1370,870,.9]],
  lamps: [[660,680],[1140,680],[660,920],[1140,900],[900,340],[440,780],[1370,700],[840,1330],[960,1110],[450,1420],[1340,1420],[60,430],[1740,1120]],
  crew: [['w',900,460],['b',430,900],['y',1370,560],['w',900,1300]] },

{ name: "Zaitunay Bay", W: 2000, H: 1440, time: 90, balls: 5, dark: .7, ground: 'dock', start: [1000, 920],
  joke: "All the yachts here cost more than Rudolf's entire sleigh. His jewels are still the finest in the marina.",
  twist: "The docks are narrow and there's nowhere to dodge. Lower the antlers and go through.",
  water: [[0,0,2000,800]], floors: [[600,120,480,80],[240,440,480,80],[1320,360,480,80],[240,200,120,600],[600,120,120,680],[960,120,120,680],[1320,120,120,680],[1680,200,120,600]],
  solids: [B(60,1120,300,130,60,CREAM), B(440,1120,280,130,50,BLUE), B(800,1120,400,130,60,'#b9c0c6'), B(1280,1120,280,130,50,CREAM), B(1640,1120,300,130,60,BLUE)],
  props: [['crate',338,240],['crate',698,420],['gifts',1056,168],['crate',982,460],['bin',1418,168],['crate',1778,240],['cafe',160,1010],['cafe',560,1020],['pot',760,860],['cafe',1240,1020],['cart',1500,900],['cafe',1820,1010],['taxi',400,1370],['taxi',1240,1370],['bush',1740,1360],['gifts',262,680]],
  trees: [['xmas',1000,1060,1.3],['olive',400,900,1],['olive',1620,1040,1],['olive',760,1300,.9]],
  yachts: [[145,360,1],[475,640,1],[480,300,.9],[830,380,1.25],[890,650,1],[1200,320,1.1],[1210,600,1.3],[1560,250,.9],[1580,620,1.1],[1900,400,1.1],[130,620,.9]],
  lamps: [[246,810],[606,810],[966,810],[1326,810],[1794,810],[246,500],[606,190],[1326,420],[1794,460],[1076,320],[560,1080],[1260,1080],[100,880],[1900,900]],
  crew: [['w',680,300],['y',1400,600],['b',1500,1040],['b',320,560],['w',1220,1330]] },

{ name: "Bliss Street", W: 2400, H: 1200, time: 105, balls: 5, dark: .66, ground: 'bliss', start: [1200, 650], arson: 26, mid: 505,
  joke: "Rudolf enrolled at AUB to find himself. He'd settle for finding his balls. He's already failing Anatomy for missing parts.",
  twist: "The crew is smashing up the street. Headbutt them before they finish: every broken bench, sign or bus stop costs 4 seconds. Stand next to a wreck to fix it. The first fix of each one wins you 15 seconds. The campus cats are on your side, when they feel like it.",
  solids: [B(20,252,340,28,44,'#d8c39a','wall'), B(440,252,690,28,44,'#d8c39a','wall'), B(1130,246,30,38,120,'#d8c39a','pillar'), B(1240,246,30,38,120,'#d8c39a','pillar'), B(1270,252,730,28,44,'#d8c39a','wall'), B(2080,252,300,28,44,'#d8c39a','wall'),
    B(560,60,300,110,70,'#d9bd86','college'),
    { ...B(40,780,300,150,80,SAND,'bar'), sign: ['MANAKISH', '#ffb14a'] }, { ...B(360,780,260,150,70,ROSE,'bar'), sign: ['كتب', '#5fe3ff'] }, { ...B(740,780,280,150,80,CREAM,'bar'), sign: ['JUICE', '#7dff9a'] }, { ...B(1040,780,260,150,70,BLUE,'bar'), sign: ['فلافل', '#ffb14a'] },
    { ...B(1420,780,300,150,80,ROSE,'bar'), sign: ['COFFEE', '#ff5fa8'] }, { ...B(1740,780,240,150,70,SAND,'bar'), sign: ['PHOTOCOPY', '#c79bff'] }, { ...B(2100,780,260,150,80,CREAM,'bar'), sign: ['كعك', '#7dff9a'] }],
  props: [['cart',330,660],['cafe',880,655],['cart',1420,660],['crate',90,665],['taxi',1960,665],['bin',1580,665],['gifts',2280,650],['bush',180,150],['pot',960,150],['gifts',1400,120],['bush',1880,140],['crate',2280,150],['cafe',430,1050],['bin',1080,1090],['bush',1680,1070],['crate',2230,1090],['cart',1980,350]],
  trees: [['xmas',1200,140,1.2],['banyan',400,140,1.5],['banyan',1660,150,1.5],['olive',760,1070,1],['olive',2040,1070,1]],
  lamps: [[120,310],[620,310],[960,310],[1100,310],[1300,310],[1640,310],[1900,310],[2320,310],[200,610],[540,610],[1020,610],[1300,610],[1640,610],[2100,610],[680,990],[1360,990],[2040,960],[60,1080],[1000,60],[2120,140]],
  lanes: [[475,1],[535,-1]],
  street: [['bench',250,350],['shelter',760,395],['sign',1040,410],['light',1360,412],['bench',1530,350],['planter',1790,350],['shelter',2180,395],['bench',650,660],['planter',1160,680],['sign',1760,650]],
  cats: [[330,395],[930,385],[1240,330],[1680,400],[2060,410],[560,690],[1330,690]],
  students: [[480,345],[840,360],[1090,370],[1470,640],[1010,680],[2060,650],[220,640],[1300,190]],
  crew: [['w',500,380],['b',900,1040],['y',1860,380],['w',1540,620],['b',2100,350],['y',250,1060]] },

{ name: "Mar Mikhael", W: 2400, H: 1320, time: 100, balls: 5, dark: .66, ground: 'mar', start: [1260, 810], arson: 20, cut: [15, 7], mid: 680, scoot: 1,
  joke: "Everybody loses something on a night out in Mar Mikhael. Usually it's a phone or a jacket. Rudolf has to be different.",
  twist: "The electricity company is right here, so naturally the power keeps cutting. When the street goes black your nose is the only light, but the henchmen can't see far either. At least the pub crowd is on your side.",
  solids: [B(60,320,220,170,90,SAND,'bar'), B(300,320,240,170,80,ROSE,'bar'), B(700,320,220,170,80,BLUE,'bar'), B(940,320,240,170,90,CREAM,'bar'), B(1340,320,220,170,90,ROSE,'bar'), B(1580,320,240,170,80,SAND,'bar'), B(1980,320,360,170,120,GREY,'edl'),
    B(60,920,300,150,60,CREAM), B(380,920,260,150,60,BLUE,'bar'), B(760,920,280,150,60,SAND,'bar'), B(1060,920,260,150,60,ROSE), B(1440,920,300,150,60,CREAM,'bar'), B(1760,920,240,150,60,SAND), B(2120,920,220,150,60,ROSE,'bar'),
    B(1480,1180,400,46,44,'#7d2f2a','train')],
  props: [['cafe',250,180],['crate',1000,170],['bin',1560,170],['gifts',1900,190],['cart',2200,160],['cafe',230,560],['cart',1060,560],['cafe',1480,560],['pot',1960,550],['cafe',420,825],['bin',980,830],['cart',1800,825],['gifts',2240,830],['crate',280,1240],['bush',860,1150],['crate',1300,1270],['taxi',2080,1250]],
  trees: [['xmas',1400,190,1.1],['olive',480,170,1],['olive',780,575,.9],['xmas',1560,835,1],['olive',560,1190,1]],
  lamps: [[140,590],[460,590],[860,590],[1180,590],[1380,590],[1740,590],[2060,590],[2320,590],[260,790],[660,790],[1120,790],[1420,790],[1980,790],[2360,790],[620,220],[1260,150],[1820,150],[420,1150],[1100,1160],[1960,1150]],
  lanes: [[645,1],[715,-1]],
  folk: [[150,530],[400,540],[850,540],[1120,530],[1420,540],[1690,530],[530,840],[880,840],[1650,850],[2180,845]],
  crew: [['w',700,820],['b',1700,560],['y',300,820],['b',1000,220],['w',2040,820],['y',1200,1220]] },

{ name: "The Corniche", W: 2600, H: 1240, time: 100, balls: 5, dark: .7, ground: 'corniche', arson: 19, start: [400, 380],
  joke: "Some come to the Corniche to jog, some to fish, some to smoke argileh. Rudolf is the only one here for his balls.",
  twist: "Beirut traffic does not stop for reindeer. The palm strip in the middle of the road is safe.",
  water: [[0,0,2600,250]], floors: [],
  solids: [B(2120,340,64,54,230,'#e8e8e8','lighthouse'), B(40,1040,300,150,50,SAND), B(420,1040,260,150,60,GREY), B(760,1040,300,150,50,ROSE), B(1420,1040,320,150,60,CREAM), B(1820,1040,280,150,50,BLUE), B(2180,1040,340,150,60,SAND)],
  props: [['cart',240,340],['bin',640,300],['cart',980,410],['pot',1300,300],['crate',1640,400],['cart',1950,310],['bush',2420,400],['bush',560,620],['bush',1500,620],['cafe',210,900],['taxi',700,890],['gifts',1100,890],['cafe',1560,900],['taxi',1960,890],['pot',2440,900],['bush',2140,620]],
  trees: [['olive',800,360,1],['xmas',1480,360,1.2],['olive',2300,330,1],['olive',380,930,1],['xmas',1780,930,1]],
  lamps: [[120,280],[460,280],[800,280],[1140,280],[1480,280],[1820,280],[2220,280],[2520,280],[300,960],[620,960],[1000,960],[1400,960],[1700,980],[2060,960],[2360,980]],
  palms: [150,350,750,950,1150,1320,1700,1900,2340,2520], wheel: [1240,1000,105], lanes: [[528,1],[576,1],[688,-1],[736,-1]],
  crew: [['w',900,320],['b',1600,320],['y',1300,900],['y',2000,420],['b',700,900],['w',2350,900]] },

{ name: "Raouché", W: 2000, H: 1500, time: 95, balls: 6, dark: .74, ground: 'raouche', arson: 17, start: [1000, 1080],
  joke: "The Pigeon Rocks. A big one and a small one, side by side. Rudolf finds this deeply relatable.",
  twist: "The Big Snip is here, he has scissors, and he wants to finish the job. Headbutt him, then run.",
  water: [[0,0,2000,980]], rocks: [[540,400,270,140],[1140,340,150,95],[1640,470,190,120]],
  floors: [[640,480,80,520],[760,320,280,80],[1240,360,280,80],[1600,560,80,440]],
  solids: [B(60,1290,320,140,60,CREAM), B(460,1290,300,140,50,GREY), B(1160,1290,320,140,60,ROSE), B(1560,1290,360,140,50,SAND)],
  props: [['bush',380,360],['crate',560,330],['bush',720,440],['gifts',1140,300],['bush',1200,380],['crate',1560,440],['bush',1740,520],['cart',240,1050],['cafe',480,1180],['taxi',820,1390],['cart',1300,1060],['pot',1520,1180],['cafe',1840,1090],['bin',1060,1410],['gifts',160,1200]],
  trees: [['olive',470,440,1],['olive',1690,430,1],['xmas',1000,1200,1.5],['olive',330,1180,1],['olive',1680,1190,1]],
  lamps: [[160,1010],[500,1010],[860,1010],[1200,1010],[1500,1010],[1820,1010],[600,1230],[1400,1240],[680,700],[1640,760],[900,350],[1380,390]],
  crew: [['boss',1500,1100],['w',540,380],['y',1640,540],['b',400,1100],['y',1200,1180],['b',1140,360]] }
];
const MAIN = 7; // levels in the real run; any added after them show up as try-outs

const FOUND = ["Got one! Mind the fingers, it's cold out here.", "Yalla! One more back in the sack.", "Handle with care, habibi. They're delicate.", "Look at the shine on that. He polishes them daily.",
  "That took balls. Well, that took one ball.", "Rudolf stands a little prouder.", "Still warm. Somebody was just holding it.", "Sahtein! That's a big one.", "A bit dusty, but nothing a good rub won't fix.", "It hangs a little lower than he remembers."];
const DECOYS = [
  { k: 'kibbeh', food: 1, t: "A kibbeh ball. Not his, but now his headbutt is a wrecking ball." }, { k: 'falafel', food: 1, t: "Falafel. Wrong balls, right time. Run!" },
  { k: 'labneh', food: 1, t: "A labneh ball. Too soft, but swimming in the best Lebanese olive oil. Slippery!" }, { k: 'cat', t: "A Beirut street cat. It has seen everything and judges you." },
  { k: 'disco', t: "A disco ball from Gemmayzeh. Flashy, but not his." }, { k: 'foot', t: "A football. Someone else has lost theirs too." }, { k: 'olive', food: 1, t: "One very large olive. Easy mistake. It's shielding a tree now." }];
const CAUGHT = ["Right in the tinsel! 5 seconds lost.", "Khalas, he got you. 5 seconds lost.", "That hit where his balls used to be. 5 seconds lost."];
