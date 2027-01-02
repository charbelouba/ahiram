// Ahiram's Curse — numbers of the game: weapons, perks, drops, rounds. No graphics here; the host's rules and every player's screen read the same file.
export const VER = 72;

// cls decides the model, the sound and how it fires. dmg is per bullet (per pellet for shotguns); head multiplies it on a head hit.
// up = what the Forge of Kothar turns it into (dmg is a multiplier there).
export const WPN = {
  cedar9:   { name: 'Cedar 9', cls: 'pistol', dmg: 20, head: 3.5, rpm: 450, mag: 8, res: 80, rel: 1.5, spread: 0.014, ads: 0.004, zoom: 1.2, kick: 0.016, pen: 1, up: { name: 'Layla & Majnoun', dmg: 1, mag: 12, res: 96, dual: 1, boom: 3.0, boomDmg: 900 } },   // forged: a pair, each shot a shell that bursts on whatever it touches
  qadisha:  { name: 'Qadisha 54', cls: 'rifle', dmg: 75, head: 2.6, rpm: 300, mag: 8, res: 96, rel: 2.3, spread: 0.01, ads: 0.0015, zoom: 1.6, kick: 0.03, pen: 2, cost: 500, up: { name: 'Holy Valley', dmg: 2.4, mag: 16, res: 192 } },
  twin12:   { name: 'Twin 12', cls: 'dbl', dmg: 42, head: 1.4, rpm: 240, mag: 2, res: 38, rel: 2.2, spread: 0.075, ads: 0.06, zoom: 1.15, kick: 0.07, pen: 1, pellets: 8, range: 9, cost: 500, up: { name: 'Gemini', dmg: 2.2, mag: 2, res: 60 } },
  souk45:   { name: 'Souk-45', cls: 'smg', dmg: 28, head: 2.2, rpm: 760, auto: 1, mag: 30, res: 180, rel: 2.0, spread: 0.022, ads: 0.008, zoom: 1.3, kick: 0.011, pen: 1, cost: 1000, up: { name: 'Bazaar Fever', dmg: 2.3, mag: 45, res: 360 } },
  viper:    { name: 'Viper', cls: 'smg2', dmg: 30, head: 2.2, rpm: 930, auto: 1, mag: 40, res: 200, rel: 2.2, spread: 0.026, ads: 0.01, zoom: 1.3, kick: 0.01, pen: 1, cost: 1200, up: { name: 'King Cobra', dmg: 2.3, mag: 60, res: 420 } },
  pump:     { name: 'Harbor Pump', cls: 'pump', dmg: 48, head: 1.4, rpm: 75, mag: 6, res: 54, rel: 0.55, shell: 1, spread: 0.06, ads: 0.045, zoom: 1.15, kick: 0.08, pen: 1, pellets: 8, range: 11, cost: 1500, up: { name: 'Tidal Wave', dmg: 2.3, mag: 8, res: 80 } },
  sannine:  { name: 'Sannine AR', cls: 'ar', dmg: 42, head: 2.4, rpm: 640, auto: 1, mag: 30, res: 240, rel: 2.4, spread: 0.014, ads: 0.004, zoom: 1.5, kick: 0.014, pen: 2, cost: 1500, up: { name: 'Snowcap', dmg: 2.4, mag: 40, res: 400 } },
  // only from the relic chest
  litani:   { name: 'Litani MG', cls: 'lmg', dmg: 52, head: 2.2, rpm: 620, auto: 1, mag: 100, res: 300, rel: 4.6, spread: 0.02, ads: 0.008, zoom: 1.35, kick: 0.013, pen: 3, box: 1, up: { name: 'The Flood', dmg: 2.3, mag: 125, res: 500 } },
  longshot: { name: 'Longshot 86', cls: 'sniper', dmg: 520, head: 3, rpm: 55, mag: 5, res: 50, rel: 2.9, spread: 0.05, ads: 0.0004, zoom: 3.4, kick: 0.09, pen: 5, box: 1, up: { name: 'Horizon', dmg: 2.6, mag: 8, res: 80 } },
  sixshot:  { name: 'Six-Shot', cls: 'revolver', dmg: 130, head: 3, rpm: 190, mag: 6, res: 84, rel: 2.6, spread: 0.012, ads: 0.003, zoom: 1.3, kick: 0.06, pen: 3, box: 1, cost: 1750, up: { name: 'Seventh Sign', dmg: 2.6, mag: 7, res: 126 } },
  riot12:   { name: 'Riot-12', cls: 'autoshot', dmg: 38, head: 1.4, rpm: 300, auto: 1, mag: 10, res: 70, rel: 2.8, spread: 0.07, ads: 0.055, zoom: 1.15, kick: 0.05, pen: 1, pellets: 7, range: 10, box: 1, cost: 2000, up: { name: 'Curfew', dmg: 2.3, mag: 16, res: 112 } },
  lobber:   { name: 'Lobber', cls: 'launcher', dmg: 0, head: 1, rpm: 60, mag: 1, res: 20, rel: 2.4, spread: 0.008, ads: 0.004, zoom: 1.2, kick: 0.08, pen: 0, boom: 4.2, boomDmg: 900, box: 1, up: { name: 'Earthquake', dmg: 2.5, mag: 3, res: 36 } },
  // wonder weapons
  thunder:  { name: "Baal's Thunder", cls: 'thunder', dmg: 1100, head: 1, rpm: 50, mag: 3, res: 12, rel: 3.2, spread: 0, ads: 0, zoom: 1.2, kick: 0.05, pen: 0, chain: 7, box: 1, wonder: 1, up: { name: 'Wrath of Baal', dmg: 1.8, mag: 4, res: 20, chain: 10 } },
  murex:    { name: 'Murex Ray', cls: 'ray', dmg: 750, head: 1, rpm: 180, mag: 20, res: 100, rel: 2.4, spread: 0.008, ads: 0.003, zoom: 1.25, kick: 0.02, pen: 0, boom: 1.8, box: 1, wonder: 1, up: { name: 'Murex Rex', dmg: 1.8, mag: 30, res: 150, boom: 2.4 } },
  derbake:  { name: 'Dubstep Derbake', cls: 'dub', dmg: 110, head: 1, rpm: 280, auto: 1, mag: 48, res: 144, rel: 2.8, spread: 0, ads: 0, zoom: 1.1, kick: 0.005, pen: 0, cone: 0.42, reach: 15, box: 1, wonder: 1, up: { name: 'Drop the Beat', dmg: 2.1, mag: 64, res: 192 } },
  scepter:  { name: 'Scepter of Ahiram', cls: 'scepter', dmg: 850, head: 1, rpm: 105, mag: 8, res: 48, rel: 2.6, spread: 0.004, ads: 0.002, zoom: 1.3, kick: 0.03, pen: 4, splash: 2.4, splashDmg: 260, wonder: 1, quest: 1, up: { name: 'Voice of the King', dmg: 1.65, mag: 11, res: 66, splash: 2.8 } },
  // relics of the tomb: never in the chest, never on a wall, never named on a help page. The king offers them once his guards are beaten;
  // a player lays one back to take another, so everyone ends up with the kind they like: staff, bow, great gun, blade or pistol.
  resheph:  { name: "Resheph's Bow", cls: 'bow', dmg: 850, head: 1, rpm: 80, mag: 1, res: 45, rel: 0.62, spread: 0.003, ads: 0.001, zoom: 1.35, kick: 0.02, pen: 0, boom: 2.5, wonder: 1, quest: 1, up: { name: 'Plague Wind', dmg: 1.3, mag: 1, res: 60, boom: 3.2, fan: 3 } },
  lotan:    { name: 'Lotan', cls: 'lotan', dmg: 78, head: 2, rpm: 1000, auto: 1, mag: 120, res: 360, rel: 4.2, spread: 0.03, ads: 0.014, zoom: 1.2, kick: 0.006, pen: 3, wonder: 1, quest: 1, up: { name: 'Seven Heads', dmg: 1.9, mag: 150, res: 450 } },
  tanit:    { name: "Tanit's Crescent", cls: 'blade', dmg: 850, head: 1, rpm: 100, mag: 10, res: 40, most: 4, rel: 1.25, spread: 0, ads: 0, zoom: 1.05, kick: 0, pen: 0, reach: 3.3, arc: 0.25, wonder: 1, quest: 1, up: { name: 'Moon of Carthage', dmg: 1.65, mag: 14, res: 56, reach: 3.7, most: 6 } },
  tyrian:   { name: 'The Tyrian', cls: 'hand', dmg: 640, head: 1.8, rpm: 165, mag: 7, res: 49, rel: 1.8, spread: 0.004, ads: 0.001, zoom: 1.3, kick: 0.05, pen: 3, splash: 1.7, splashDmg: 230, wonder: 1, quest: 1, up: { name: 'Purple of Kings', dmg: 1.65, mag: 9, res: 72, splash: 2.4 } },
};
export const START_WPN = 'cedar9';
// an ordinary gun can go through the forge a second time. dmg: times the harm of the forged one, mag, res: times its rounds; whoever dies of it bursts: r how far (metres), part of a life it takes from the others, deep how often that goes on, wait seconds before it
export const TWICE = { dmg: 3, mag: 1.5, res: 1.5, r: 3.4, part: 0.5, deep: 2, wait: 0.11, names: { cedar9: 'Till Death', qadisha: 'Thousand Bells', twin12: 'Twin Graves', souk45: 'Everything Must Go', viper: "Cleopatra's Goodbye", pump: 'The Drowned City', sannine: 'Avalanche', litani: 'The River Takes All', longshot: 'Beyond the Horizon', sixshot: 'The Eighth Sign', riot12: 'Nobody Goes Home', lobber: 'Baalbek Falls' } };
// ---------------- nearly impossible ----------------
// Every night is a new try. n: the round to reach (or how many in a row); solo: only for somebody who is alone all night; team: only with friends; hidden: nobody is told before it is done.
export const TRIALS = [
  { id: 'pistol', n: 20, solo: 1, name: 'One old pistol', text: 'Alone, reach round 20 and never hold any gun but the one you start with.' },
  { id: 'blade', n: 10, solo: 1, name: 'Only the blade', text: 'Alone, reach round 10 and kill with nothing but your knife.' },
  { id: 'dry', n: 20, solo: 1, name: 'Bone dry', text: 'Alone, reach round 20 without a single drink.' },
  { id: 'dark', n: 18, solo: 1, name: 'Leave it dark', text: 'Alone, reach round 18 and never switch on the power.' },
  { id: 'shut', n: 15, solo: 1, name: 'Nobody opens', text: 'Alone, reach round 15 without clearing a single way.' },
  { id: 'stand', n: 25, name: 'Never on the floor', text: 'Reach round 25 without going down once.' },
  { id: 'crew', n: 25, team: 1, name: 'All of us', text: 'With friends, reach round 25 and nobody dies.' },
  { id: 'eyes', n: 50, row: 1, name: 'Between the eyes', text: 'Fifty kills in a row, every one of them a head shot.' },
  { id: 'twice', n: 1, once: 1, name: 'Twice through the fire', text: 'Forge the same gun a second time. It costs 100,000 points.' },
  { id: 'forty', n: 40, name: 'Forty', text: 'Reach round 40.' },
  { id: 'fifty', n: 50, name: 'No page for this', text: 'Reach round 50.' },
  { id: 'dawn', n: 12, once: 1, hidden: 1, name: 'Before the town wakes', text: 'The whole night, to its very end, by round 12.' },
  { id: 'calm', n: 1, once: 1, hidden: 1, name: 'Dry feet', text: 'You sent it back into the sea and never went down.' },
  { id: 'jailer', n: 1, once: 1, hidden: 1, name: 'Eye to eye', text: 'You beat the jailer and never went down.' },
];
export const RELICS = ['scepter', 'resheph', 'lotan', 'tanit', 'tyrian'];
// one night, one secret: besides the king's own gift the town hides ONE of these, another one every night. There is one of it, for whoever gets there first
export const NIGHTS = ['lotan', 'tanit', 'tyrian', 'resheph'], ODD = ['thunder', 'murex', 'derbake'];   // and of the three strange things in the chest, one a night
export const LATE = { cat: [3, 5, 7], lamp: 7, moon: 9, shell: 8, odd: 6, sign: 4, cap: 14, elite: 8 };   // the round from which: each cat comes down, the lamps burn, the moon looks back, the purple things lie about, the chest may hold something strange, the signs glow; where the strength of relics stops growing; the bearers come
// what a relic can do once it has been through the forge: rounds it costs, seconds until it can be done again, size, seconds it lasts, harm (parts of the health one of the dead has in this round)
export const POWER = {   // hit: the first blow, tick: every half second after it, crack: when the ice breaks, back: on the way back (all as parts of the life of an ordinary dead man of this round); stun: seconds they cannot move
  scepter: { name: 'Sandstorm', cost: 16, cd: 0.9, r: 6.5, life: 6, hit: 0.75, tick: 0.3 }, resheph: { name: 'East wind', cost: 12, cd: 0.9, r: 16, hit: 1.15, push: 9, stun: 2.4 }, lotan: { name: 'Frozen sea', cost: 120, cd: 0.9, r: 11, life: 4.2, hit: 0.7, crack: 0.9 },
  tanit: { name: 'Flying crescent', cost: 13, cd: 0.9, r: 20, wide: 3.2, hit: 1.2, back: 1.0, stun: 1.6 }, tyrian: { name: 'Purple tide', cost: 16, cd: 0.9, r: 5, life: 6, hit: 0.65, tick: 0.32 },
};

// ---------------- the story of this night ----------------
// It is told only by playing: the tablets, the sarcophagus, the king, and six things left on walls around the town. Nothing of it is in a menu.
// Ahiram was not cursed. He was a jailer, buried on top of a door, and the warning on his coffin was there to keep people out.
export const STORY = {
  start: ["Jbeil. Tonight.", "People have been dying in this town for seven thousand years. Tonight, somebody opened the door they have been waiting behind."],
  again: ["Jbeil. The same night.", "Jbeil. The same night. You do not remember the last time. The stones do."],
  endt: ["The first door is open", "For the first time in three thousand years, somebody came for the dead of Jbeil. There are footprints in the sand, going east. His. And next to them, yours."],
  eye: ["The Eye", "Black glass, cut like the head of a jackal. The eyes are warm. You turn it away from you. It is still looking at you."],
  heart: ["The Heart", "Red stone, winged in gold, as big as a fist. It is beating. After a while you notice that it beats in time with yours."],
  key: ["The Key", "Bronze, green with age, shaped like the sign for life. There are teeth on the wrong end. It was made to be turned from the inside."],
  whole: ["Three things", "«He sees. He weighs. He opens.» The same words are cut into all three. The first kings did not hide them from thieves. They hid them from their owner."],
  look: ["The sarcophagus of Ahiram", "Along the edge, three thousand years old: «Whoever uncovers this coffin, may peace leave this city.» In the lid are three hollows: an eye, a heart, a key. There is dust everywhere, except in the hollows."],
  name: ["Fresh letters", "Under the old words there are new ones. The dust from the chisel is still on them. They spell your name: {NAME}."],
  all: "That is every piece of this night.",
};
// Spoken lines: who says it, and the words. watch = the dig's night watchman, on the radio; king = Ahiram; keeper = the thing under the stairs; him = the one behind the door; close = a voice at your ear; dead = the dead, when something is picked up.
export const SAY = {
  w_n1: ["watch", "You are breathing. I can hear it from here. Nobody in this town has been breathing since ten past eleven. Stay. Please. Stay where I can hear you."],
  w_n2: ["watch", "There you are. You said you would never come back. You said that last time, too."],
  w_n3: ["watch", "Left at the fountain. Then you run. Then you fall. That is how you did it yesterday. Try something new. He is getting bored."],
  w_n4: ["watch", "Do you ever wonder how you got here? You never remember a road. A car. A morning. Not now! Behind you!"],
  w_n5: ["watch", "I was afraid of you, at first. You are the only one down here who keeps getting up. He says that is not normal."],
  w_r2: ["watch", "Count them as they fall. Go on. Now count the ones lying there. It is never the same number."],
  w_r3: ["watch", "They are not angry with you. They are tired. Three thousand years they waited for somebody to come and fetch them. Nobody came. Then they heard you."],
  w_r5: ["watch", "I cut the bolts myself. Seven bolts. Somebody on the other side was counting them with me."],
  w_r7: ["watch", "You shot me, you know. In the third round. Left shoulder. It did not hurt. That is how I found out."],
  w_r9: ["watch", "I found my name in my own book. In my own writing. Eleven minutes past eleven. Found dead. I do not remember writing that. I do not remember writing that!"],
  w_r12: ["watch", "Do you know what I miss? The weight. When you are alive, everything weighs something. Down here nothing does. Except what they took from him."],
  w_r15: ["watch", "You could stop. Put it down. It is warm, you know. Everybody is so quiet, afterwards. No? Good. He hates the ones who stop."],
  w_r20: ["watch", "Twenty. The last one who got to twenty is standing behind you. Do not turn around. He is very proud of it."],
  w_r25: ["watch", "There is no number at the end. I looked. He is not counting them. He is counting you."],
  w_r30: ["watch", "There is no page for thirty. I am writing this on my arm."],
  w_power: ["watch", "No! No, leave it off! He did not know which way was up. Now he does."],
  w_dogs: ["watch", "Those are not dogs. Dogs do not stop to count how many of you are left."],
  w_down: ["watch", "Get up. Get up! Do you know how long I waited for somebody who gets up?"],
  w_knock: ["watch", "Did you hear it knock? Good. Then it is not only me. There is no door there."],
  w_tall: ["watch", "Something is standing up there. Do not look at it for long. It likes to be looked at."],
  w_eye: ["watch", "What did you pick up? Cover it! Cover it with your hand! It is not looking at you. It is looking at who is behind you."],
  w_heart: ["watch", "I can hear two hearts on the radio now. Only one of them is yours."],
  w_key: ["watch", "That key fits no lock in Jbeil. I tried them all. Then I heard something on the other side. Trying it too."],
  w_two: ["watch", "Stop. Listen to me. That is two. Put one back. Please put one back. I should never have told you they were there."],
  w_all: ["watch", "All three. I could not do it myself. The dead cannot carry anything that weighs something. Take them down to the king. Quickly. Before you start to think about it."],
  w_guards: ["watch", "Do not listen to him! You are so close! Keep them off you! Keep them off me."],
  w_stairs: ["watch", "Stairs. Three thousand years, and now there are stairs. Go down. Go and say good evening to the jailer."],
  w_wake: ["watch", "Oh. Oh no. He is so much bigger than his voice."],
  w_end: ["watch", "He took my hand. He weighed me. It was so quick. He says thank you. He says he will weigh you last."],
  k_set: ["king", "No. No. Not together. Who told you to bring them together?"],
  k_gift: ["king", "I put my own sons in the ground to keep those three apart. You brought them together in one night. Take this. It is the only thing here that can hurt him."],
  k_last: ["king", "You did not close it. Do you understand? He was not the danger. He was the lock. Six doors are left, and now he walks. Go east. My brother keeps the next one, in the City of the Sun."],
  k_wake: ["keeper", "Three thousand years I have held this door. Who are you, that I should let go?"],
  k_rage: ["keeper", "Fool! I was not put here to keep him in. I was put here to keep you out!"],
  k_end: ["keeper", "Then you hold it."],
  h_eye: ["him", "I see you."],
  h_heart: ["him", "Mine."],
  h_key: ["him", "Open."],
  h_closer: ["him", "Closer."],
  h_again: ["him", "Again."],
  h_heavy: ["him", "Heavier than yesterday."],
  h_not: ["him", "Not yet."],
  h_name: ["him", "I know your name."],
  h_end: ["him", "Six more."],
  b_turn: ["close", "Turn around."],
  b_dont: ["close", "Do not turn around."],
  b_hold: ["close", "Hold still. It is smelling you."],
  w_cat1: ["watch", "The cats know what he is. In the old days they sat on every door, all night long. I chased them away. I did not like how they looked at me."],
  w_cat3: ["watch", "Now all three are staring at the same place. There is nothing there. Is there?"],
  w_eat1: ["watch", "That was a wall. That was a wall this morning! She is hungry. She was hungry before there was bread."],
  w_part: ["watch", "That is a piece of something. Do not ask me of what. And wash your hands."],
  w_shield: ["watch", "Good. Cover your back. No. I mean now. Cover it now."],
  w_purple: ["watch", "They killed ten thousand snails to colour one coat. Think what they would do for a gun."],
  w_signal: ["watch", "Five lights. That is how the harbour says, a ship is coming in. Who did you just tell that we are here?"],
  w_sea: ["watch", "That is not a ship! Get away from the water! Get away from the water!"],
  w_seaend: ["watch", "It went down with its mouth open. Listen. The sea has stopped. It never stops."],
  w_moon: ["watch", "You shot the moon. You shot the moon! Something fell off it. By the fountain."],
  w_lair: ["watch", "I cannot come with you. I tried it once. Count the steps going down. And count them again coming up. If it is not the same number, do not come up."],
  w_x1: ["watch", "Somebody left flowers for you at the harbour. With a card. It has today's date on it. The flowers are very old."],
  w_x2: ["watch", "I can hear your friend breathing, too. You did come alone. Did you not?"],
  w_x3: ["watch", "The bell rang thirteen times. There is no bell in that church. They melted it. For him."],
  w_x4: ["watch", "If the telephone rings, do not pick it up. It is me."],
  w_x5: ["watch", "You keep looking at the windows. Good. They keep looking at you."],
  w_x6: ["watch", "My mother used to call me in for dinner, from that balcony. She is calling now. That is not how she says my name."],
  w_x7: ["watch", "Tell me something only you would know. No? That is what he said, too."],
  w_x8: ["watch", "There were four hundred of us in this town. I have counted six hundred tonight."],
  e_wake: ["eater", "Hungry."],
  e_more: ["eater", "More."],
  e_full: ["eater", "Take it back. It is not dead. I only eat the dead."],
  h_take: ["him", "Take it."],
  h_good: ["him", "Good."],
  h_moon: ["him", "That was my eye."],
  h_run: ["him", "Run."],
  k_call: ["keeper", "Up! All of you!"],
  p_three: ["watch", "Three things were carried up out of that tomb. One eye. One heart. One key. He is not looking for you. He is looking for them."],
  p_cat1: ["watch", "There are three cats out tonight with gold around their necks. They do not like to be followed. Follow them."],
  p_cat2: ["watch", "Every cat has its own stone. They have forgotten which one. Walk behind them. They will remember."],
  p_door1: ["watch", "Three walls in this town are hollow. Round, like a mouth. I never knocked. You look like somebody who would knock."],
  p_door2: ["watch", "She does not come out. She is too old to hunt. Let them fall where she can reach them."],
  p_part1: ["watch", "They broke the key in three, so that no one man could carry it. Bronze does not rot. It is still lying where they dropped it."],
  p_part2: ["watch", "You are carrying pieces. They are only pieces. There is a bench in the depot. Somebody left the light on for you."],
  p_power: ["watch", "The king does not speak in the dark. There is a big handle on the wall. I told you not to touch it. Touch it."],
  p_tomb: ["watch", "They are heavy, are they not? They want to go down. Do not make them wait."],
  p_down: ["watch", "Something is breathing under the stairs. It knows you are standing up there."],
  p_lamp: ["watch", "There are five green lamps on the walls of this town. They blink. I thought it was the wind. The wind cannot count to five."],
  p_moon: ["watch", "The moon looked at me again. My grandfather would have shot at it. He was a better man than me."],
  p_bench: ["watch", "A shell. A brass pipe. The door of a car. You would not believe what a frightened man can build."],
  w_y1: ["watch", "I left my shoes by the door. They are walking up and down by themselves now. They sound like they are waiting."],
  w_y2: ["watch", "Do you see the light in the third window? I put it out. I have put it out nine times."],
  w_y3: ["watch", "Somebody is humming on this channel. Is that you? Then stop moving your lips."],
  w_y4: ["watch", "They all fall the same way. Did you see? With their heads to the east. Like they are bowing to somebody."],
  w_y5: ["watch", "I wrote your name down, so that I would not forget it. The ink is still wet. I wrote it a year ago."],
  w_y6: ["watch", "I can see you from here. You look tired. Not you. The other one."],
  w_y7: ["watch", "There is a photograph of this street on my wall. It is a hundred years old. You are in it."],
  w_y8: ["watch", "Do not count the doors. I counted them, once. One of them was counting me."],
  w_y9: ["watch", "This radio is not plugged in. I only saw it now."],
  w_y10: ["watch", "If you hear a child laughing, that is only the wind. If you hear the wind, run."],
  w_y11: ["watch", "My watch stopped at eleven minutes past eleven. So I wound it up. It is running backwards. It sounds happy."],
  w_y12: ["watch", "Somebody is knocking on my door. Three times. Then nothing. Then three times. I am outside."],
  w_r35: ["watch", "Thirty five. He has stopped laughing."],
  w_r40: ["watch", "Forty. I can feel my hands again. What are you doing to this place?"],
  w_r50: ["watch", "Fifty. He asked me what your name is. I gave him a wrong one. Please. Let that be the wrong one."],
  w_chest: ["watch", "Do not put your arm in that box! Something in there is choosing for you."],
  w_drink: ["watch", "My wife used to make that drink. She died in the spring. That cooler was empty this morning."],
  w_forge: ["watch", "What goes in there does not come back. Something comes back. You will like it more. That is what worries me."],
  w_gone: ["watch", "He is not gone. He is only standing on the other side now. When he comes back, look at his hands first."],
  h_w1: ["him", "Almost."],
  h_w2: ["him", "Bring them to me."],
  h_w3: ["him", "You are lighter tonight."],
  h_w4: ["him", "You have been here before."],
  h_w5: ["him", "Seven doors."],
  b_w1: ["close", "It is behind the wall."],
  b_w2: ["close", "Breathe slower."],
  b_w3: ["close", "That was not the wind."],
  b_w4: ["close", "He heard that."],
  b_w5: ["close", "Do not tell it your name."],
  k_t1: ["keeper", "Kneel."],
  k_t2: ["keeper", "I have buried better than you."],
  k_t3: ["keeper", "Every night you come. Every night I send you back."],
  k_t4: ["keeper", "You smell of him already."],
  k_t5: ["keeper", "Listen. He is laughing at us."],
  e_x1: ["eater", "They taste of dust."],
  e_x2: ["eater", "Bring me the loud ones."],
  f_2a: ["watch", "Twice? Nobody puts it in twice. It remembers the first time."],
  f_2c: ["watch", "That is not a gun. Not any more. It is looking around."],
  c_1: ["watch", "You did it. Nobody does that. He will want to know how."],
  c_2: ["king", "In seven thousand years, nobody has done that."],
  c_3: ["watch", "I am writing this one down. Nobody will believe me. Nobody is left to."],
  f_2b: ["watch", "A hundred thousand. This whole town was sold for less than that, once. I met the man who bought it."],
  c_4: ["watch", "Wait. Listen to that. Somebody is clapping. It's coming from below."],
  c_5: ["watch", "That was the last line on my list. I have crossed out every single one. So who has just added another? And why is it your name?"],
  t_any: ["watch", "That's a fine tattoo. We buried a man with the very same one, back in the spring. He would like it back."],
  t_words: ["watch", "Those letters on your arm. Do you know what they say? They're from the lid of his coffin. It's a warning, to whoever opens it. You are wearing the last line."],
  t_curse: ["watch", "That mark on your arm, the one that glows. Did you draw that yourself? No. I didn't think so. You didn't have it when you arrived."],
  t_eye: ["watch", "A blue eye, on your hand. My mother painted one over every door in the house. It is supposed to look back at whatever is looking at you. Yours is looking behind you."],
  z_ammo: ["dead", "FULL AMMO!"],
  z_one: ["dead", "ONE HIT KILLS!"],
  z_double: ["dead", "DOUBLE POINTS!"],
  z_blast: ["dead", "NUKE!"],
  z_boards: ["dead", "BARRICADES!"],
  z_bazaar: ["dead", "BAZAAR!"],
};
// The boss of this map: the Keeper. Woken on purpose at the stairs in the royal tomb, once the king has given a relic.
export const STAIRS = { x: -35.6, z: -56.6 };
export const BOSS = { name: 'THE KEEPER', scale: 2.9, hp: (n, pl) => Math.round(Math.max(19000, zHp(n) * 48) * (0.55 + 0.45 * pl)), speed: 3.6, rage: 5.2, turn: 2.3, reach: 4.4, dmg: 55, windup: 0.78, cool: 0.7,
  perHit: 0.027, perSec: 0.0102, burst: 0.046, lines: [0.75, 0.45, 0.18], guards: pl => 6 + 2 * pl,   // the most one hit and one second can take from him (parts of his health); where he calls his guards; how many
  rise: 5.8, first: 1.0, gap: [1.7, 1.15, 0.65], quick: [0, 0.18, 0.36],   // seconds between two attacks, in the three parts of the fight
  slam: { w: 1.15, rest: 0.85, cd: 4.5, n: [3, 5, 6], v: 16.5, len: 22, half: 0.95, up: 0.3, dmg: 50, near: 60, tell: 'The floor breaks towards you. Step aside.' },
  beam: { w: 1.25, cd: 8, d: [3.2, 3.6, 4.0], v: [4.6, 5.0, 5.4], r: 0.85, dmg: 16, tick: 0.2, burn: 8, fire: 2.6, heads: 4, tell: 'His eyes burn. Hide behind a pillar, or hit his head before he fires.' },
  sweep: { w: 0.8, d: 0.48, cd: 5, r: 9.8, arc: 2.1, dmg: 50, tell: 'The chain comes low. Jump.' },
  hook: { w: 0.8, cd: 8, fly: 0.3, len: 17, r: 0.8, dmg: 15, pull: 0.8, d: 0 },
  leap: { w: 0.65, d: 1.0, cd: 6, max: 18, r: 3.5, dmg: 65, wave: 10, waveR: 14, waveDmg: 35, again: 0.6, tell: 'Watch for his shadow.' },
  rush: { w: 0.75, d: 2.4, cd: 6.5, v: 11.2, turn: 0.85, r: 1.9, dmg: 60, daze: 2.8, tired: 1.0, tell: 'He cannot stop. Let him run into a pillar.' },
  callFirst: 14, callEvery: 15, callT: 1.6, callN: pl => 3 + pl, addsMax: pl => 6 + 2 * pl, reward: 5000 };
// The Keeper's second life. His first life is over, his skin comes off, and somebody else stands up in him.
export const INSIDE = { name: 'THE ONE INSIDE', hp: 0.92, shed: 11.2, kneel: 1.3, knock: [3.7, 4.55, 5.2, 5.7, 6.05], tear: 5.9, swap: 7.7, burst: 8.1, ammo: 2.6,   // seconds: he falls, something knocks in him, he is torn open, the other one stands there
  speed: 5.3, rage: 6.5, at: 0.45, turn: 3.0, gap: [0.72, 0.32], quick: [0.34, 0.55], windup: 0.58,
  perHit: 0.026, perSec: 0.0096, soak: 0.05, shut: 0.55, open: 1, man: 1.55,   // how much of a hit counts: on the ribs, into the open chest, on the man himself
  storm: { w: 1.2, d: 6.2, cd: 12, v: [4.9, 5.9], acc: 7, r: 2.3, dmg: 17, tick: 0.34, pull: 11, force: 15, dizzy: 2.7, kids: [0, 3], kd: 5, tell: 'The wind pulls you in. Run, or stand behind a pillar.' },
  smash: { w: 0.95, each: 0.66, lock: 0.36, last: 0.62, n: [3, 5], len: 15, half: 0.85, dmg: 52, cd: 5.5, tell: 'The chains come down where you stand. Step aside, then jump.' },
  bolts: { w: 1.0, n: [14, 24], gap: 0.13, v: 25, r: 0.72, dmg: 16, cd: 7.5, lead: 0.6, burn: 1.5, tell: 'He spits fire. Keep running to the side.' },
  star: { w: 1.35, d: 4.8, n: [5, 6], v: [0.5, 0.62], len: 27, r: 0.5, dmg: 18, tick: 0.25, cd: 14, tell: 'Walk with the light, or stand behind a pillar.' },
  drop: { w: 0.65, up: 0.6, hunt: [2.3, 1.8], chase: 7.5, lock: 0.78, fall: 0.26, rest: 0.9, more: [1, 2], r: 3.3, dmg: 62, cd: 11, tell: 'He is over you. Watch where the sand comes down.' },
  eat: { w: 0.6, pull: 0.55, d: 2.3, heal: 0.05, need: 0.018, cd: 16, daze: 2.4, tell: 'He eats his dead to heal. Shoot the one inside!' },
  bite: { w: 0.62, reach: 4.2, dmg: 65, cool: 0.7, cd: 5 },
  callFirst: 7, callEvery: 17, callN: pl => 1 + Math.ceil(pl / 2), callMax: pl => 2 + pl };
// where the beams of the star point, t seconds after they began; and the way of the little winds
export const starAt = (q, t) => { const r = Math.min(t, 0.5), u = r * r / 1.0 + Math.max(0, t - 0.5), h = q.back || 1e9, v = u < h ? u : 2 * h - u; return q.a + q.dir * q.v * v; };
export const kidAt = (q, t) => { const r = 1.6 + 3.6 * t, a = q.a + q.w * t * 0.55; return [q.x + Math.cos(a) * r, q.z + Math.sin(a) * r]; };
// full ammo in the big fights: many for those who come early, one for those who come late, none for those who had all the time to get ready. fall: at which parts of his life; wait: or after so many seconds without
export const AMMOFALL = n => n <= 8 ? { fall: [0.88, 0.68, 0.45, 0.28, 0.12], wait: 55 } : n <= 11 ? { fall: [0.75, 0.45, 0.18], wait: 80 } : n <= 14 ? { fall: [0.6, 0.25], wait: 120 } : n <= 17 ? { fall: [0.4], wait: 1e9 } : { fall: [], wait: 1e9 };
export const LORE = [
  { id: 'radio', kind: 'radio', x: 24, z: 26.3, n: [0, 1], verb: 'Listen to the radio', title: "A fishing boat's radio", text: "All boats, all boats. We pulled up the net. It is full of hands. No, not bodies! Hands! They were holding the net! They were pulling it down.", who: 'boat' },
  { id: 'shop', kind: 'note', x: -12, z: 2, n: [0, 1], verb: 'Read the note', title: 'A note taped to the wall', text: "Closed tonight. Somebody is knocking under my floor. I knocked back, for a joke. Now it only knocks when I stop.", who: 'paper' },
  { id: 'notice', kind: 'poster', x: 55, z: 21.7, n: [0, -1], verb: 'Read the notice', title: 'A notice from the dig', text: "Finds of the day. One eye. One heart. One key. Carried out by three men. The three men have not come back for their wages. Do not bring them together.", who: 'paper' },
  { id: 'watch', kind: 'book', x: 19, z: -35.6, n: [0, -1], verb: "Read the watchman's book", title: "The night watchman's book", text: "Twenty two fifty five. Singing from below. Twenty three ten. Quiet. Twenty three eleven. Night watchman found dead at his desk. Signed. The night watchman.", who: 'watch' },
  { id: 'foreman', kind: 'note', x: -38, z: -50, n: [0, 1], verb: 'Read the note', title: "The foreman's note", text: "It was never a lid. Nobody bolts a lid from the outside. We cut seven bolts. At the seventh, somebody underneath said thank you.", who: 'paper' },
  { id: 'slip', kind: 'slip', x: -62.9, z: 15.5, n: [1, 0], verb: 'Read the delivery slip', title: 'A delivery slip', text: "To the museum. One bronze mirror, from the City of the Sun. The sender says: keep it covered. It still shows the man who broke it.", who: 'paper' },
  { id: 'child', kind: 'child', x: 8, z: 21.4, n: [0, -1], verb: 'Look at the drawing', title: "A child's drawing", text: "This is our house. This is mama. This is papa. This is me. And this is the tall man with the dog's head. He holds my hand when it is dark.", who: 'child' },
];
export const KNIFE = { dmg: 150, khanjar: 1000, reach: 2.1, cd: 0.7 };
export const NADE = { dmg: 320, radius: 5, fuse: 2.6, start: 2, max: 4 };
export const DECOY = { life: 7.5, dmg: 1200, radius: 6 };   // the dabke box: plays loud, the dead come dancing, then it blows up

// perks: drinks from a cooler, once the power is on (Roh Tanye works without power)
export const PERK = {
  roh:    { name: 'Roh Tanye', sub: 'second soul', cost: 1500, costSolo: 500, col: '#6fd3ff', text: 'Alone: you get back up by yourself (3 times). Together: you revive friends twice as fast.', nopower: 1 },
  hadid:  { name: 'Qahwa Hadid', sub: 'iron coffee', cost: 2500, col: '#ff5a4a', text: 'Much more health.' },
  yalla:  { name: 'Yalla Cola', sub: 'hurry up', cost: 3000, col: '#59e06c', text: 'Reload twice as fast, and board up windows faster.' },
  taktak: { name: 'Tak-Tak Tonic', sub: 'double shot', cost: 2000, col: '#ffb23d', text: 'Guns fire faster and every bullet counts double.' },
  jallab: { name: 'Jallab Rush', sub: 'never tired', cost: 2000, col: '#c98bff', text: 'Sprint much longer and recover at once.' },
};
export const MAX_PERKS = 4;
export const DROPS = { ammo: 'FULL AMMO', one: 'ONE-HIT KILLS', double: 'DOUBLE POINTS', blast: 'NUKE', boards: 'BARRICADES', bazaar: 'BAZAAR' };
export const COST = { chest: 950, chestSale: 10, forge: 5000, forgeRelic: 12000, forge2: 100000, ammo: 0.5, ammoUp: 4500, ammoUp2: 9000, khanjar: 3000, plank: 10 };
export const PLAYER = { hp: 100, hpHadid: 250, regenWait: 4.5, walk: 4.3, jog: 5.5, sprint: 6.4, stamina: 4, staminaJallab: 9, bleed: 30, crawl: 1.2, crouch: 2.3, soloDown: 7, reviveT: 3.2, startPts: 500 };

// rounds
export const zCount = (n, pl) => Math.min(Math.round((5 + n * 2.1 + n * n * 0.16) * (0.55 + 0.45 * pl)), 24 + n * 9 * pl);
export const zHp = n => Math.round((n < 10 ? 150 + 100 * (n - 1) : 950 * Math.pow(1.1, n - 9)) * (1 + 0.39 * Math.min(1, Math.max(0, (n - 1) / 7))));   // a quarter more life from round 8 on
export const zGap = n => Math.max(0.3, 2.1 * Math.pow(0.93, n - 1));
export const zMaxAlive = (pl, n = 1) => pl <= 4 ? Math.min(24, 14 + pl * 4 + 2 * Math.floor(n / 5)) : Math.min(32, 24 + 2 * (pl - 4));   // five to eight players: two more on their feet per extra player
export const zTough = pl => 1 + 0.12 * Math.max(0, pl - 4);   // and each player past the fourth makes every one of the dead 12% tougher (eight players: +48%)
// share of runners / joggers in a round (the rest shuffle)
export const zSpeeds = n => ({ rush: Math.min(0.25, Math.max(0, (n - 12) * 0.035)), run: Math.min(0.9, Math.max(0, (n - 4) * 0.1)), jog: Math.min(1, Math.max(0, (n - 1) * 0.2)) });   // from round 5 some of them run; by round 13 nearly all; from then on a few are a little faster than you walk
export const zElites = n => n < LATE.elite ? 0 : Math.min(6, 1 + Math.floor((n - LATE.elite) / 3));   // bearers in one round: the king's own men, slow to fall
export const ELITE = { hp: 4.2, speed: 3.0, dmg: 60, pts: 150 }, GUARDHP = 2.1;
export const Z = { walk: 1.1, jog: 2.25, run: 3.75, rush: 4.6, reach: 1.25, dmg: 50, windup: 0.4, cool: 0.5, tear: 1.15, vault: 0.9, rise: 1.7, grab: 1.8, grabN: 4, grabDmg: 35, grabWind: 0.5, grabGap: 1.5 };
export const PLANK = { t: 1.2, fast: 0.72, hits: [0.42, 0.65, 0.88], reach: 1.45 };   // seconds for one plank (with Yalla Cola); when the hammer falls; how near the window you must be
export const JACKAL = { first: 5, every: 5, speed: 5.6, hp: n => 340 + n * 110, dmg: 35, count: (n, pl) => Math.min(8 + n, 24) * (0.5 + 0.5 * pl) | 0, jump: { min: 2.5, max: 5.2, w: 0.32, f: 0.4, r: 1.0, dmg: 35, s: 0.4, gap: [2.4, 5], h: 0.75 } };
// the first of the dogs comes only with some packs (chance), never with the first one; it is strong, it leaps far and knocks you over, and it calls nobody
export const HOUND = { name: "THE KING'S HOUND", chance: 0.45, hp: (n, pl) => Math.round(JACKAL.hp(n) * 9 * (0.6 + 0.4 * pl)), speed: 5.0, dmg: 65, reach: 1.85, jump: { min: 3.4, max: 9, w: 0.6, f: 0.58, r: 1.6, dmg: 50, s: 1.15, gap: [2.6, 4.6], h: 1.25 }, howl: { h: 1.5, gap: [15, 21], t: 5, fast: 1.35 } };
// the king's men. 0 sword, 1 shield, 2 spears, 3 axe, 4 priest. first: the round from which a bearer may be one of them
export const ROLE = { first: [8, 8, 11, 13, 16], hp: [1.1, 1.1, 1.15, 1.35, 1], reach: [1.4, 1.35, 2.05, 1.65, 1.65],
  shield: { hp: 2.4, arc: 0.42, speed: 3.0, dmg: 40, push: 7 },
  spear: { min: 2.3, max: 6.4, w: 0.62, f: 0.3, dash: 4.8, r: 0.8, tip: 1.35, dmg: 45, push: 4, s: 0.85, gap: [2.0, 3.6] },
  axe: { min: 3.4, max: 8.6, w: 0.62, f: 0.62, r: 1.85, dmg: 55, s: 1.1, gap: [3.6, 6], h: 1.45 },
  priest: { near: 7, far: 16, r: 11, n: 5, w: 1.7, gap: [5.5, 8], ward: 6, cut: 0.3, up: 2, stop: 0.14, s: 1.2 },
  tell: { 1: 'A shield. Shoot his head, get behind him, or break it.', 2: 'A long spear. When he draws it back he is about to run you through. Step aside.', 3: 'When he crouches he is about to jump. Move.', 4: 'A priest. He wakes the dead and protects them. Shoot him while he prays.', hound: 'The first of his dogs. When it lies flat it is about to jump.' } };
export const PTS = { hit: 10, kill: 60, head: 100, knife: 130, plank: 10, revive: 100 };

// ---------- moments that make you jump: never two of a kind in a row, never in the first round ----------
export const OMENS = ['moon', 'knock', 'tall', 'dark', 'behind', 'moon', 'tall', 'dark', 'whisper'];
// where something very tall may be seen standing for a moment (x, height of its feet, z)
export const TALL = [[26, 7, 25.2], [-34, 7, 27], [58, 7, 26.5], [24, 9, -14.6], [52, 9, -40], [-8, 7, -66], [-84, 8, -30], [-40, 7, 41], [30, 0, 72], [-20, 0, 74], [84, 7, 0]];

// ---------- the puzzles of the first map ----------
export const CATQ = { near: 3.5, close: 1.7, walk: 3.0, run: 5.2, sit: 2.0, pull: 7 };           // how near you must come to push a cat, how fast it goes, when it jumps onto its stone
export const EATER = { r: 9, need: (n, full = 0) => 6 + 2 * n + 4 * full, first: 3.3, reach: 3.7, wide: 1.9, wind: [0.74, 0.62], lock: 0.14, hit: 1.15, dmg: 45, rest: [1.1, 2.3], snap: 2.3, sore: 260, stun: 3.4 };                         // the dead that fall this near an open door are hers; how many she wants: the more she has had, the hungrier
export const SHIELD = { hp: 850 };
export const PARTS = [['key', 'A ring of bronze'], ['key', 'A bar of bronze'], ['key', 'Bronze teeth'], ['shield', 'A car door'], ['shield', 'A chain'], ['shield', 'Two leather straps'], ['purple', 'A great sea shell'], ['purple', 'A brass pipe'], ['purple', 'A vial of purple'], ['key', 'A bronze stem'], ['purple', 'An ivory handle'], ['purple', 'A clock spring']];
// what belongs together, in the order it is shown
export const SETS = { key: [0, 1, 9, 2], shield: [3, 4, 5], purple: [6, 7, 8, 10, 11] };
export const BUILD = [['key', 'Put the bronze pieces together'], ['shield', 'Build a shield for your back'], ['purple', 'Build something purple']];
export const BENCH = { x: -57, z: 34.75 };

// ---------- the one who broke out: he comes some time in the night, picks one of you and follows him ----------
// first: the round he comes in for the first time (one of these); again: so many rounds after he was beaten; at: seconds into that round. What one hit and one second can take from him are parts of his health
export const GIANT = { name: 'THE FORGOTTEN', first: [8, 11], again: [6, 8], back: 2, at: [14, 34], warn: 6.2, fall: 0.8, hp: (n, pl) => Math.round(zHp(n) * 34 * (0.55 + 0.45 * pl)), perHit: 0.03, perSec: 0.0125, burst: 0.05, leak: 0.1,
  mask: 0.13, tears: 0.5, headOn: 0.5, headOff: 1.3,                                                       // the helmet: how much it stands; at half his life he tears it off himself; what a head shot does before and after
  speed: 2.7, rage: 3.7, turn: 2.7, gap: [1.5, 0.75], after: [14, 22], alive: 0.7, reward: 2000,          // alive: so many fewer of the ordinary dead are on their feet while he is there
  drop: { r: 3.0, dmg: 45, rest: 1.15 }, roar: { w: 2.0, first: 1.5, push: 4.6 }, bare: { w: 1.9, soft: 2.2 },
  swing: { w: 0.95, d: 0.85, turns: [1, 2], r: 4.5, dmg: 45, push: 8, cd: 4, tell: 'The ball comes low. Jump.' },
  fists: { w: 0.85, d: 0.6, at: 1.5, near: 2.5, dmg: 55, wave: 9.5, waveR: 8.5, waveDmg: 30, cd: 4.5, again: 0.5, tell: 'Both fists: the ground shakes. Jump, or get away from him.' },
  run: { w: 0.9, d: 1.7, v: 9.6, turn: 0.95, r: 1.55, dmg: 50, daze: 2.7, tired: 0.8, min: 4.2, max: 18, cd: 7, tell: 'He runs, and he cannot stop. Let him hit a wall.' },
  leap: { w: 0.8, d: 0.95, far: 0.016, h: 2.4, up: 0.2, max: 200, r: 2.9, dmg: 45, rest: 1.0, cd: 8, lost: 1.6, tell: 'No wall stops him.' } };
// where the ball is while it goes round: the angle from the way he looks, how far, how high (his own metres). k seconds since he began, w wind-up, d how long it goes round, n how often
const gez = v => { v = Math.max(0, Math.min(1, v)); return v * v * (3 - 2 * v); };
export const ballTurn = (k, w, d, n = 1) => k < w ? -1.9 - 0.5 * gez(k / w) : (u => -2.4 + (0.5 + 6.2832 * n) * (n > 1 ? u * (0.55 + u * (0.75 - 0.3 * u)) : u * u * (2.2 - 1.2 * u)))(Math.min(1, (k - w) / d));
export const ballAt = (k, w, d, n = 1) => { const u = Math.max(0, Math.min(1, (k - w) / d)), v = Math.min(1, k / w); return [ballTurn(k, w, d, n), k < w ? 3.2 + 0.5 * v : 3.7 + 0.4 * Math.sin(Math.min(1, u * 2 * n) * 1.5708), k < w ? 0.4 + 0.25 * gez(v * 2 - 1) : 0.65 + 0.12 * Math.sin(u * 3.1416) - 0.22 * u * u]; };
export const ballBody = (k, w, d, n = 1) => k < w ? -1.7 * gez(k / w * 1.2) : k < w + d ? ballTurn(k, w, d, n) + 0.7 : 6.2832 * n - 1.2 + 1.2 * gez((k - w - d) / 0.45);   // and how far he himself has turned
// ---------- the hall under the coffin ----------
export const LAIR = { in: [[109, -25], [109, -27.6], [109, -22.4], [107.4, -29], [107.4, -21], [111, -26.4], [111, -23.6], [111.4, -29.4]], out: [[-34.5, -53.4], [-33, -53.8], [-36, -53.8], [-37.6, -54.6], [-34.5, -55], [-32.6, -55.4], [-36.4, -55.4], [-38.4, -53.4]], boss: [146.2, -25], lamp: [138.4, -25], up: [106.2, -25], gate: 151.62 };
// ---------- what comes when somebody lights the five lanterns ----------
export const SEA = { name: 'LOTAN', hp: (n, pl) => Math.round(BOSS.hp(n, pl) * 0.6), perHit: 0.024, perSec: 0.0066, burst: 0.034, leak: 0.018, water: 60.6, rise: 2.8, speed: 5.4, turn: 2.6, reach: 3.3, dmg: 50, windup: 0.6, cool: 0.9, leapT: 1.5, warn: 0.8, leapR: 4.8, leapDmg: 60, land: 9, spits: 3, spitT: 1.35, spitR: 2.5, spitDmg: 35, reward: 3000,
  pause: [1.25, 0.95, 0.65],                                                                              // seconds between two of its moves, in the three parts of the fight
  snap: { w: 1.0, lock: 0.36, far: 18.5, r: 1.65, dmg: 60, stuck: 2.0, soft: 2.6, tell: 'It draws back like a snake. Get out of its way, then shoot while it is stuck.' },   // the head comes down; stuck in the stones it takes more
  cold: { w: 1.15, t: 3.1, arc: 0.78, len: 25, half: 0.085, dmg: 9, tick: 0.2, slow: 1.5, tell: 'Its breath freezes. Hide behind a wall, or stay ahead of it.' },
  tail: { w: 1.15, len: 13, half: 1.6, dmg: 50, rest: 1.3, tell: 'The other end of it. Not under it.' },
  wave: { w: 3.0, v: 12, dmg: 55, gap: 6.4, back: 27.2, h: 1.55, tell: 'The sea is coming. Run to where the wave is low.' },
  more: [0.66, 0.33], heads: 3, head: { hp: (n, pl) => Math.round(zHp(n) * 6 * (0.6 + 0.4 * pl)), rise: 1.4, wait: [2.6, 1.9], snap: 0.95, stuck: 1.5, dmg: 45, tell: 'More heads. Cut them off.' }, drown: pl => 3 + pl };
// The story told anew (version 32). Every line is used as soon as its own recording is there; until then the old one stays.
export const SAY2 = {
  f_2a: "Twice? Nobody feeds that thing twice. It remembers the first time.",
  f_2b: "A hundred thousand. This whole town was sold for less than that, once. I met the man who bought it.",
  f_2c: "That isn't a gun any more. It's looking around the room.",
  c_1: "Nobody does that. Eleven years I have been watching, and nobody does that. He will want to know how.",
  c_2: "In three thousand years, I have seen that done only once. And he was not a man, either.",
  c_3: "I'm writing this one down. Nobody is going to believe me. There is nobody left to believe me.",
  c_4: "Wait. Listen to that. Somebody is clapping. It's coming from below.",
  c_5: "That was the last line on my list. I have crossed out every single one. So who has just added another? And why is it your name?",
  t_any: "That's a fine tattoo. We buried a man with the very same one, back in the spring. He would like it back.",
  t_words: "Those letters on your arm. Do you know what they say? They're from the lid of his coffin. It's a warning, to whoever opens it. You are wearing the last line.",
  t_curse: "That mark on your arm, the one that glows. Did you draw that yourself? No. I didn't think so. You didn't have it when you arrived.",
  t_eye: "A blue eye, on your hand. My mother painted one over every door in the house. It is supposed to look back at whatever is looking at you. Yours is looking behind you.",
  st_start: "Jbeil. Seven thousand years of people, and every one of them is still here, right under your feet. Until tonight, they were quiet about it.",
  st_again: "Jbeil. The same street. The same night. You will tell yourself that you have never been here before. You always do.",
  w_n1: "If you can hear this, keep off the main street and keep your voice down. My name doesn't matter. I am the night watchman, up at the citadel. I was. There is something under this town that has been counting us, one by one, for a very long time. Tonight, it ran out of numbers.",
  w_n2: "So you came back. They all swear they won't. Catch your breath. Reload. And if you meet a man by the fountain who looks exactly like you, shoot first. He won't hesitate.",
  w_n3: "Third night. I have started keeping a list of the ways you die. Yesterday it was the stairs. The night before that, it was me. Forget I said that.",
  w_n4: "Do something for me. Try to remember how you got here. The road. The car. What you had for breakfast. No? None of the others could, either. Behind you.",
  w_n5: "I used to pray that you would stay down. Everybody else has the decency to stay down. But you keep getting up. And every time you do, something underneath us gets up with you.",
  w_r2: "Count them as they fall. Then count the bodies. If those two numbers ever match, run. It means that he has stopped taking them back.",
  w_r3: "They aren't hunting you. Look at their hands. They're reaching for you the way a drowning man reaches for a rope. Whatever happens, don't let them touch the rope.",
  w_r5: "I should confess something, while the line is still clear. The seventh bolt. The foreman refused to cut it. So I did. It was warm. And it was already turning.",
  w_r7: "You shot me, you know. Third round, left shoulder. I was waving at you. Don't apologise. It didn't hurt. That was the moment I began to worry.",
  w_r9: "I opened my logbook to write down the time, and the page was already full. My handwriting. My signature. Twenty three eleven. Watchman found dead at his desk. It is twenty three ten.",
  w_r12: "Shall I tell you what the dead miss? Not the sun. Not even the people. Weight. A coat on your shoulders. A child asleep on your arm. He took all of it. And you are carrying some of it in your pocket.",
  w_r15: "You could put the gun down, you know. It's warm in here, and nobody ever asks you for anything again. Come in, out of the cold. No! Don't listen to that! That wasn't... That wasn't me.",
  w_r20: "Twenty. Only one person ever reached twenty before you. He is standing right behind you. He has been standing there since the first round. He's terribly proud of you.",
  w_r25: "I crept down to see what he writes in that book of his. I thought he was counting the dead. He isn't. It's a single name, over and over, on every page. Yours.",
  w_r30: "There is no page for thirty. The paper simply ends. I am writing this on my arm. The ink keeps sinking in.",
  w_r35: "Thirty five. He has stopped laughing. I never thought I would miss it.",
  w_r40: "Forty. I can feel my fingers again. I can smell bread. What are you doing to this place? Don't stop! Whatever it is, for pity's sake, don't stop!",
  w_r50: "Fifty. He asked me for your name tonight. He asked politely. That's how I knew he was afraid. I gave him the wrong one. Pray that it was the wrong one.",
  w_power: "No, no! Leave it dark! He has been lying down there for three thousand years without knowing which way was up. Now he knows.",
  w_dogs: "Those aren't dogs. A dog runs after you because it's hungry. They only want to find out which of you is the slowest. And then they go and tell him.",
  w_down: "Get up. Get up! I have waited a hundred years for somebody who gets up. Don't you dare make a liar out of me.",
  w_knock: "Three knocks. You heard it too? Good. Then I'm not losing my mind. Only, there is no door on that wall.",
  w_tall: "On the roof. Don't turn your head. Something very tall is standing up there with its hands folded, like a guest who has arrived too early.",
  w_chest: "Don't put your arm in there! That isn't a box of guns. It's a box that has learned what people want.",
  w_drink: "My wife used to make that drink. The same bottle. The same label, in her own handwriting. We buried her in the spring. And that fridge was empty this morning.",
  w_forge: "What goes in there doesn't come back. Something comes back. It will feel lighter. It will feel almost fond of you. That's the part I would worry about.",
  w_gone: "He isn't gone. He's on the other side, standing just about where you are standing. When he comes back, and he will, look at his hands before you look at his face.",
  w_eye: "What have you got there? Cover it. Cover it with your hand! It isn't looking at you. It's looking over your shoulder. And it just blinked.",
  w_heart: "There are two heartbeats on this radio now. I know yours. It stumbles when you're frightened. The other one hasn't stumbled in three thousand years.",
  w_key: "I tried that key in every lock in Jbeil. It fits none of them. One night I held it against a bare wall, just to rest my arm. And it turned.",
  w_two: "Two of them? In the same pocket? Put one back. I mean it, put one back! They were kept apart by seven walls and two hundred graves, and you have just introduced them.",
  w_all: "All three. I've dreamt about that sound. Take them down to the king. Quickly, before you do the sensible thing, and ask me why I could never carry them myself.",
  w_guards: "He will tell you to stop. He will sound reasonable. Kings always do. Keep them off you! You are one breath away from letting me out. From ending this. I said, from ending this.",
  w_stairs: "There were no stairs there this morning. I have swept that floor for eleven years. Well, go on, then. It would be rude to keep the jailer waiting.",
  w_lair: "The radio won't follow you down there. Count the steps as you go. Count them again coming up. And if the number is different, then you're not the only one climbing.",
  w_wake: "Oh. Oh, no. I remembered him smaller.",
  w_end: "He took my hand. He laid it on the scales, and it weighed nothing at all. He asked me to thank you. He says that you will be the last. He says it as if it were a gift.",
  w_cat1: "The cats remember him. In the old days one of them sat on every doorstep, all night, staring at nothing. I used to chase them away. I thought they were begging. They were on guard.",
  w_cat3: "All three of them are staring at the same patch of air. I must have walked through that spot a thousand times. I never thought to apologise.",
  w_eat1: "That was a wall! I leaned on that wall this morning! She was hungry before there was bread. She was hungry before there were mouths. Stand well back, and let the dead go first.",
  w_part: "That belongs to something larger. Don't ask me to what. And don't let the pieces touch, until you're ready to see what they used to be.",
  w_shield: "Good. That will cover your back. No, I mean it. Put it on. Put it on now.",
  w_purple: "Ten thousand snails were boiled alive to dye one royal coat. That pistol drank the whole vat. And it's still thirsty.",
  w_signal: "Five lights, in that order. That's a harbour signal. It means, make room, a ship is coming in. The last ship that answered it went down two thousand years ago.",
  w_sea: "What is that? Is that a ship? That is not a ship! Get away from the water!",
  w_seaend: "It went down with its mouth open. Listen. The sea has stopped. Not calm. Stopped. Like somebody who has just heard his own name.",
  w_moon: "You shot the moon. Eleven years of watching that sky, and it never once occurred to me. Something came loose. I heard it land by the fountain.",
  p_three: "Three things were carried up out of that tomb. An eye, a heart, and a key. Nobody told the men what they were carrying. Nobody has seen the men since. Find all three, before they find each other.",
  p_cat1: "There are three cats out tonight with gold around their necks, older than any jeweller in this town. They hate to be followed. So follow them, until they remember where they used to sit.",
  p_cat2: "Every cat has a stone of its own. Walk behind it, gently, the way you would walk an old man home. It knows the way. It has only forgotten that it knows.",
  p_door1: "Three walls in this town are hollow. You'll know them when you see them. Round, like an open mouth. In eleven years, I never once knocked. You look like somebody who would.",
  p_door2: "She won't come out. She is far too old to hunt. So bring the hunt to her. Let them fall where she can reach them, and don't stand in between.",
  p_part1: "They broke that key into four pieces, so that no one man could ever carry it alone. Bronze doesn't rot. It is still lying exactly where four frightened men threw it away.",
  p_part2: "You're carrying pieces. Pieces are harmless. There is a workbench down at the depot. Somebody left the lamp burning for you. I would love to know who.",
  p_power: "The king won't speak in the dark, and he's the only one who knows how this ends. There is an iron handle on the wall. I told you never to touch it. Touch it.",
  p_tomb: "They are getting heavier, aren't they? That isn't your arm. They can feel how close they are. Take them down to the coffin, before they decide to walk.",
  p_down: "The stairs are open, and something at the bottom is holding its breath. It knows that you're standing there. I think it's trying to be polite.",
  p_lamp: "Five green lamps, up on the walls. They blink. I blamed the wind for years. But the wind can't count. And every one of them is counting to a different number.",
  p_moon: "The moon looked at me just now. I don't mean that it shone. I mean that it looked. My grandfather had a rule about things that stare. He aimed between the eyes.",
  p_bench: "A sea shell. A brass pipe. Purple, in a bottle. You wouldn't believe what a frightened man can build at four in the morning. Or what holds the lamp for him.",
  w_x1: "There are flowers for you, down at the harbour. Today's date is on the card. The petals turned to dust when I touched them. And the card is in your handwriting.",
  w_x2: "You told me that you came alone. Then who is that, breathing on your radio, in between your own breaths?",
  w_x3: "The bell just struck thirteen. I counted twice. They melted that bell down in the war. I could show you the cannon.",
  w_x4: "If the telephone rings, let it ring. It will sound like me. It will know things that only I know. Answer it.",
  w_x5: "You keep glancing at the windows. That's wise. From where I'm sitting, I can see them glancing back.",
  w_x6: "My mother used to call me in for supper from that balcony. She's calling now. She has the voice right. She has the words right. But my mother only ever had one name for me. And that isn't it.",
  w_x7: "Tell me something that only you could know. Quickly! Nothing? That's what the last one said. He had your face, too.",
  w_x8: "There were four hundred people in the old town last night. I have counted six hundred in the streets since then. Somebody has invited the relatives.",
  w_y1: "My shoes are walking up and down the corridor. I took them off an hour ago. They've just stopped. Outside my door.",
  w_y2: "The third window from the left. I've put out that light nine times tonight. The tenth time, somebody said, leave it. So I left it.",
  w_y3: "Somebody is humming on this channel. An old tune. The kind you sing to a child. Is that you? Then why did it stop, when you held your breath?",
  w_y4: "Look at how they fall. All of them, with their heads to the east. Nobody falls like that by accident. You fall like that when somebody walks past, and you bow.",
  w_y5: "I wrote your name on the wall, so that I wouldn't forget it. I'm looking at it now. The ink is still wet. And the date beside it is from before you were born.",
  w_y6: "I can see you from up here. You look exhausted. No. Not you. The one who is copying you.",
  w_y7: "There's a photograph of this street above my desk. Nineteen twenty four. A funeral. Everybody is looking at the coffin. Except for one man at the back, who is looking at me. You haven't aged a day.",
  w_y8: "Never count the doors in this town. I did it once, to help me sleep. I had got to forty one. And something on the other side said, forty two.",
  w_y9: "I have just noticed something rather awkward. This radio isn't plugged in.",
  w_y10: "If you hear a child laughing, that's only the wind. It does that here. If you hear the wind, run.",
  w_y11: "My watch stopped at eleven minutes past eleven. I wound it up again, and now it runs backwards. I don't mind. It's the first time in years that I've had something to look forward to.",
  w_y12: "Somebody is knocking at my door. Three knocks. A pause. Three knocks. Very patient. I'm not going to open it. I'm already outside.",
  k_set: "Fool. Those were never treasures. They were the only three pieces of him that I could cut off.",
  k_gift: "I put my own sons in the ground to keep those three apart, and you have brought them home in a single night. Take my sceptre. It will not save you. But it is the only thing in this tomb that he has ever been afraid of.",
  k_last: "You believe that you have killed the monster. You have killed the lock. Six doors are left, and he is already walking. Go east. My brother keeps the next one, in the City of the Sun. If he still remembers which side he is on.",
  k_wake: "Three thousand years I have stood with my back against this door. And you have come here to ask me to sit down?",
  k_rage: "Blind little fool! I was not put here to keep him in! I was put here to keep you out!",
  k_end: "Then you hold it.",
  k_call: "Rise! All of you! Once more!",
  k_t1: "Kneel. The floor is kinder than I am.",
  k_t2: "I have buried better than you. I have buried them twice.",
  k_t3: "Every night you come, and every night I carry you back up those stairs. Ask yourself who closes your eyes.",
  k_t4: "You smell of him already. He is only deciding when to put you on.",
  k_t5: "Listen. Under your feet. He is laughing at both of us.",
  l_radio: "All boats, all boats, do not come in! We pulled up the net, and it was full of hands! Not bodies! Hands! And they were pulling the other way!",
  l_shop: "Closed until further notice. Somebody has been knocking under my floor since Sunday. I knocked back, for a joke. Now it only stops when I answer.",
  l_notice: "Finds of the day. One eye. One heart. One key. Carried out by three men. The men have not come back for their wages. Their boots are still at the door. Do not store the finds in the same room.",
  l_watch: "Twenty two fifty five. Singing from below. Men's voices. Twenty three ten. Silence. Twenty three eleven. Watchman found dead at his desk. Signed, the watchman.",
  l_foreman: "It was never a lid. Nobody bolts a lid from the outside. We cut seven bolts today. When the last one fell, somebody underneath said thank you. In my mother's voice.",
  l_slip: "To the museum. One bronze mirror, from the City of the Sun. Keep it covered. It shows the room as it will be tomorrow. There is nobody in it.",
  l_child: "This is our house. This is Mama. This is Papa. This is me. And this is the tall man, with the head of a dog. He holds my hand when it is dark. He says you are coming, too.",
};
// the same story, third telling: spoken as soon as its recordings are here, until then the second one is
export const SAY3 = {
  st_start: "Jbeil. Seven thousand years of the dead, stacked like firewood beneath your feet. They kept one promise, all of them, all that time. They kept quiet. Tonight, somebody broke it.",
  st_again: "Jbeil. The same street. The same night. The same blood, still warm where you left it. You will swear that you have never been here before. You swore it beautifully, last time.",
  w_n1: "Hallo? Hallo! Somebody breathes! Wunderbar! Listen to me. Keep off the big street, and keep your mouth shut. I am the night watchman, up at the citadel. I was. There is something under this town that counts us, like a miser counts his coins. And tonight, my friend, it has run out of coins.",
  w_n2: "You came back! They all swear that they will not. They swear on their mothers! So. Load your gun. And if you meet a man at the fountain who wears your face, shoot him first. He will not be so polite.",
  w_n3: "The third night. I keep a little list of how you die. It is a hobby. Yesterday, the stairs. The night before, the dogs. And the night before that, me. Forget that I said that.",
  w_n4: "A question, please. How did you get here? The road. The car. Your breakfast! What was your breakfast? No? Nothing? None of the others could tell me either. Behind you.",
  w_n5: "I used to pray that you would stay down. Everybody else has the good manners to stay down! But you, you get up. And every time you get up, something very old turns over in its bed, and gets up with you.",
  w_r2: "Count them as they fall. Then count the corpses. If those two numbers ever agree, then run. It means he has stopped taking them back.",
  w_r3: "You think that they are hunting you? Nein! Look at the hands! Look at the hands! They reach for you as a drowning man reaches for a rope. And I would not wish to be the rope.",
  w_r5: "I must confess something, while the line is good. Seven bolts. The foreman cut six, and then he wept, and he would not touch the last one. So I took the saw from him. The seventh bolt was warm. And it was already turning.",
  w_r7: "You shot me, you know. Third round, left shoulder. I was waving at you! No, no, do not apologise. It did not hurt. It did not hurt at all. That was the moment when I began to worry.",
  w_r9: "I opened my logbook to write down the hour, and the page was full. My own handwriting. My own signature. Eleven minutes past eleven. Watchman found dead at his desk. It is ten past eleven.",
  w_r12: "Shall I tell you what the dead miss? Not the sun. Not love. Ach, nobody down here talks about love. Weight! A heavy coat in the rain. A child, asleep on your arm. He has taken all of it. And you carry a piece of it around in your pocket, like loose change.",
  w_r15: "You could lay down the gun. It is so warm in here. Nobody wants anything from you, ever again. Come inside, out of the cold. No! No, no, no! Do not listen to that voice! That was not me! That was not me.",
  w_r20: "Twenty! In all these years, one single person has reached twenty. He stands directly behind you. He has been standing there since the first round. He is terribly proud of you.",
  w_r25: "I crept down there, on my stockings, like a boy at Christmas, to see what he writes in that book of his. I thought that he counts the dead. He does not count anything. It is one name. One name, on every page, for three thousand years. Yours.",
  w_r30: "There is no page for thirty. The book just stops. So I write it on my arm now. But the ink, the ink keeps sinking in.",
  w_r35: "Thirty five. He has stopped laughing. I never thought that I would miss it.",
  w_r40: "Forty! I can feel my fingers! I can smell bread! Real bread! What are you doing to this place? Do not stop! Whatever it is, in God's name, do not stop!",
  w_r50: "Fifty. He asked me for your name tonight. He said please. In three thousand years he has never said please. That is how I knew that he is afraid. I gave him a wrong name. Pray that it was a wrong name.",
  w_power: "Nein! Leave it dark! Leave it dark, you lunatic! Three thousand years he has lain down there, and he did not know which way was up. And now you have given him a light.",
  w_dogs: "Those are no dogs. A dog runs after you because he is hungry. These only want to know who of you is the slowest. And then they go home, and they tell him.",
  w_down: "Up! Get up! Steh auf! A hundred years I have waited for somebody who gets up! Do not dare to make a liar out of me!",
  w_knock: "Three knocks. You heard that? You heard it too? Gott sei Dank, then I am not mad! Only, there is no door in that wall.",
  w_tall: "On the roof. Do not turn your head. Somebody very tall is standing up there, with folded hands, like an undertaker who came too early.",
  w_chest: "Take your arm out of there! You think that is a box full of guns? That is a box that has learned what people want. And it is never, never in a good mood.",
  w_drink: "My wife made that drink. The same bottle. The same label, in her own little handwriting. We buried her in the spring. And this morning, that fridge was empty.",
  w_forge: "What goes in there does not come back. Oh, something comes back! It will shine. It will lie in your hand like an old friend. But ask yourself who is holding whom.",
  w_gone: "Gone? He is not gone! He stands on the other side, exactly where you are standing now. And when he comes back, do not look at his face first. Look at his hands. Look what he brings with him.",
  w_eye: "What do you have there? Cover it! Put your hand over it, quick! It does not look at you, you fool. It looks over your shoulder. And it has just blinked.",
  w_heart: "I hear two hearts on this radio now. Yours I know. Yours stumbles, when you are frightened. The other one has not missed a beat in three thousand years.",
  w_key: "I tried that key in every lock of Jbeil. Every lock! It fits nowhere. Then, one night, I was tired, and I leaned it against the naked wall. And it turned.",
  w_two: "Two of them? In one pocket? Are you insane? Put one back! Seven walls and two hundred graves, only to keep those two apart. And you, you have introduced them!",
  w_all: "All three. I have dreamed of that sound. Take them down to the king. Quickly! Before you do something clever, and ask me why I never carried them myself.",
  w_guards: "He will tell you to stop. He will be so reasonable! Kings are always reasonable, when they are losing. Keep them off you! You are one breath away from letting me out! From ending this. I said, from ending this.",
  w_stairs: "This morning there were no stairs. Eleven years I have swept that floor, and there were no stairs! So, go down. Go, go. It is rude to keep the jailer waiting.",
  w_lair: "The radio does not go down there with you. So count the steps. Count them going down, and count them coming up. And if one step is missing, then do not look for it. It will be standing behind you.",
  w_wake: "Oh. Oh, nein. I remembered him smaller.",
  w_end: "He took my hand. He laid it upon his scales, and it weighed nothing. Nothing at all. He says that I may go home now. He says, thank you. And he says that he has kept the last page free. For you.",
  w_cat1: "The cats remember him! In the old days one sat on every doorstep, the whole night, and stared at nothing. I threw my shoes at them. I thought that they were begging. They were on guard.",
  w_cat3: "All three cats stare into the same empty air. I must have walked through that place a thousand times, whistling. I never thought to say, excuse me.",
  w_eat1: "That was a wall! This morning I leaned on that wall, and ate my apple! She was hungry before there was bread. She was hungry before there were mouths. Step back. Let the dead go first.",
  w_part: "That belongs to something bigger. Do not ask me to what. And keep the pieces apart, until you are ready to hear what they have to say to each other.",
  w_shield: "Sehr gut! That covers your back. No, no, I am not chatting with you. Put it on. Put it on now!",
  w_purple: "Ten thousand snails they boiled alive, to paint one coat for one king. That pistol drank the whole pot. And it licks its lips.",
  w_signal: "Five lights. In that order! You know what that says, in the harbour? It says, make room, a ship comes home. The last ship that answered went down two thousand years ago.",
  w_sea: "What is that? A ship? Is that a ship? That is no ship! Get away from the water! Weg! Get away from the water!",
  w_seaend: "It went down with its mouth open. Listen. The sea has stopped. Not calm. Stopped! Like a man in a crowd, who has just heard somebody whisper his name.",
  w_moon: "You shot the moon. You shot the moon! Eleven years I have glared at that thing, and it never came into my head! Something has fallen off it. I heard it land, by the fountain.",
  p_three: "Three things were carried up out of that grave. An eye. A heart. A key. Nobody told the workmen what they were carrying. And nobody has seen the workmen since. Find all three, before they find each other.",
  p_cat1: "Three cats are out tonight, with gold around their necks, older than every jeweller in this town. They hate it when somebody follows them. So follow them. Follow them, until they remember where they used to sit.",
  p_cat2: "Every cat has its own stone. Walk behind her, gently, as you would walk an old man home from the tavern. She knows the way. She has only forgotten that she knows it.",
  p_door1: "Three walls in this town are hollow. You will know them. Round, like a mouth that waits for the spoon. Eleven years, and I have never knocked. But you, you look like somebody who knocks.",
  p_door2: "She does not come out. She is much too old to hunt. So you must serve her at the table! Let them fall where she can reach them. And do not stand between the lady and her dinner.",
  p_part1: "They broke that key into four pieces, so that no man could ever carry it alone. Bronze does not rot. It still lies exactly where four frightened men have thrown it away. Running.",
  p_part2: "You carry pieces. Pieces are harmless. Like a clock, before somebody winds it. There is a workbench, down in the depot. Somebody left the lamp burning for you. I would so love to know who.",
  p_power: "The king does not speak in the dark. And he alone knows how this ends. There is an iron lever on the wall. I told you, never touch it! Touch it.",
  p_tomb: "They become heavier, do they not? That is not your arm. They feel how close they are. Bring them down to the coffin, before they decide to walk.",
  p_down: "The stairs are open. And at the bottom, something holds its breath. It knows that you stand up there. I think it wants to surprise you.",
  p_lamp: "Five green lamps, up on the walls. They blink. For years I said, that is the wind. But the wind cannot count! And each of them counts to a different number.",
  p_moon: "The moon has looked at me. I do not say that it shone! I say, it has looked! My grandfather had a rule for things that stare at you. He aimed between the eyes.",
  p_bench: "A sea shell. A brass pipe. Purple, in a bottle. You would not believe what a frightened man can build at four in the morning. Or what holds the lamp for him.",
  w_x1: "There are flowers for you, down at the harbour, with a card. Today's date! How charming. The petals fell to dust when I touched them. And the card is in your handwriting.",
  w_x2: "You told me that you came alone. Then who is that, please, on your radio? Who breathes, in the little pauses, when you do not?",
  w_x3: "The bell has just struck thirteen. I counted twice. They melted down that bell in the war. I can show you the cannon.",
  w_x4: "If the telephone rings, let it ring! It will sound like me. It will know things that only I can know. Answer it.",
  w_x5: "You always look up at the windows. That is wise. From here, I can see them look back.",
  w_x6: "My mother used to call me for supper, from that balcony. She is calling now. The voice is right. The words are right. But my mother had only one name for me. And it is not that one.",
  w_x7: "Tell me something that only you can know! Quickly, quickly! Nothing? That is what the last one said. And he also had your face.",
  w_x8: "Four hundred people lived in the old town yesterday. Since then I have counted six hundred in the streets. Somebody has invited the relatives!",
  w_y1: "My shoes are walking up and down in the corridor. I took them off an hour ago. Now they have stopped. In front of my door.",
  w_y2: "The third window from the left. Nine times tonight I have put out that light. Nine times! And the tenth time, somebody in the room said, ach, leave it. So I left it.",
  w_y3: "Somebody is humming on this channel. An old melody. One that you sing to a child, until it stops moving. Is that you? Then why did it stop, when you held your breath?",
  w_y4: "Look how they fall! Every one of them, with the head to the east. Nobody falls like that by accident. One falls like that only when somebody walks past. And one bows.",
  w_y5: "I have written your name on the wall, so that I do not forget it. The ink is still wet. But the date next to it, the date is from before you were born.",
  w_y6: "I can see you from up here. You look tired. No, not you. The one who copies you.",
  w_y7: "Over my desk hangs a photograph of this street. Nineteen twenty four. A funeral. They all look at the coffin. All, except one man at the back. He looks at me. You have not aged one day.",
  w_y8: "Never count the doors in this town! I did it once, to fall asleep. I came to forty one. And behind the next one, somebody said, forty two.",
  w_y9: "I notice something now, and it is rather embarrassing. This radio has no plug.",
  w_y10: "If you hear a child laughing, that is only the wind. The wind does that here. If you hear the wind, run.",
  w_y11: "My watch has stopped, at eleven minutes past eleven. I wound it up, and now it runs backwards! No, no, leave it. It is the first time in years that I have something to look forward to.",
  w_y12: "Somebody knocks at my door. Three times. A pause. Three times. So patient! So polite! I will not open. I am already outside.",
  f_2a: "Twice? You feed it twice? Nobody feeds it twice! It remembers the first time.",
  f_2b: "A hundred thousand! For less than that, they once sold this whole town. I have met the man who bought it. He is still waiting for the keys.",
  f_2c: "That is no gun any more. Look at it! It looks back.",
  c_1: "Nobody does that. Eleven years I sit here and watch, and nobody does that! He will want to know how.",
  c_2: "In three thousand years, I have seen it done once. And that one was not a man, either.",
  c_3: "I write this one down! Nobody will believe me. There is nobody left to believe me.",
  c_4: "Wait. Quiet! Do you hear it? Somebody claps his hands. It comes from below.",
  c_5: "That was the last line on my list. I have crossed out every one of them, with my own hand. So who has just written another? And why is it your name?",
  t_any: "A fine tattoo. In the spring we buried a man who had the very same one. He would like to have it back.",
  t_words: "The letters on your arm. Do you know what they say? They come from the lid of his coffin. It is a curse, for the one who opens it. You are wearing the last line.",
  t_curse: "That mark on your arm, that glows. Did you draw it yourself? No. I thought so. You did not have it when you arrived.",
  t_eye: "A blue eye, on your hand! My mother painted one over every door. It must stare down whatever stares at you. Yours has closed.",
  k_set: "Fool. Those were never treasures. They were the only three pieces of him that I could cut off.",
  k_gift: "I laid my own sons in the earth to keep those three apart. And you have carried them home in a single night. Take my sceptre. It will not save you. But of all the things in this tomb, it is the only one that ever made him bleed.",
  k_last: "You believe that you have slain the monster. You have slain the lock. Six doors remain, and he is already walking. Go east. My brother holds the next one, in the City of the Sun. If he still remembers on which side of it he stands.",
  k_wake: "Three thousand years have I stood with my back against this door. And you come to me, with your little lamp, and ask me to step aside?",
  k_rage: "Blind little worm! I was not set here to keep him in! I was set here to keep you out!",
  k_end: "Then you hold it.",
  k_call: "Rise! All of you! Once more, for your king!",
  k_t1: "Kneel. The floor is kinder than I am.",
  k_t2: "I have buried better than you. I have buried them twice.",
  k_t3: "Every night you come. Every night I carry you back up those stairs. Ask yourself who closes your eyes.",
  k_t4: "You reek of him already. He is only choosing the hour in which to put you on.",
  k_t5: "Listen. Beneath your feet. He is laughing at us both.",
  l_radio: "All boats, all boats, do not come in! We hauled up the net, and it was full of hands! Not bodies! Hands! And they were pulling the other way!",
  l_shop: "Closed until further notice. Since Sunday, somebody has been knocking beneath my floor. I knocked back, for a joke. Now it stops only when I answer.",
  l_notice: "Finds of the day. One eye. One heart. One key. Carried out by three men. The men have not come for their wages. Their boots are still standing at the door. Do not keep the finds in the same room.",
  l_watch: "Twenty two fifty five. Singing from below. Men's voices. Twenty three ten. Silence. Twenty three eleven. Watchman found dead at his desk. Signed, the watchman.",
  l_foreman: "It was never a lid. Nobody bolts a lid from the outside. We cut seven bolts today. And when the last one fell, somebody underneath said thank you. In my mother's voice.",
  l_slip: "To the museum. One bronze mirror, from the City of the Sun. Keep it covered. It shows the room as it will be tomorrow. There is nobody in it.",
  l_child: "This is our house. This is Mama. This is Papa. This is me. And this is the tall man, with the head of a dog. He holds my hand when it is dark. He says you are coming, too.",
};

// every download of pictures, bodies and sounds is counted here: n asked for, d done, b bytes
export const NET = { n: 0, d: 0, b: 0, last: 0, bad: [] };
if (typeof window !== 'undefined' && window.fetch && !window.__acNet) {
  window.__acNet = NET; const f0 = window.fetch.bind(window); NET.last = performance.now();
  window.fetch = (u, o) => {
    const s = String(u && u.url || u); if (!/\.(bin|webp|png|jpe?g|mp3|ogg|wav|json|hdr|txt|ktx2)(\?|$)/.test(s) || /live\.json/.test(s)) return f0(u, o); NET.n++; let over = 0; const end = b => { if (over) return; over = 1; NET.d++; NET.b += b || 0; NET.last = performance.now(); };
    return f0(u, o).then(r => { if (!r.ok) { NET.bad.push(s); end(0); return r; } for (const k of ['arrayBuffer', 'blob', 'text', 'json']) { const q = r[k].bind(r); r[k] = () => q().then(x => { end(x && (x.byteLength || x.size || x.length) || 0); return x; }, e => { end(0); throw e; }); } setTimeout(() => end(0), 90000); return r; }, e => { NET.bad.push(s); end(0); throw e; });
  };
}

export const HOLDT = {"0press":[0,0,[[0.004,0.03,0.082],[-0.03828,-0.28714,-0.95712],[0,-0.95783,0.28735],[[0.12,0.12,0.08],[0.1,0.12,0.08],[0.12,0.14,0.08],[0.16,0.16,0.1]],[-0.15,0.12,0.1],0.07],[[-0.016,0.066,0.074],[0.14886,-0.33495,-0.9304],[0.01881,-0.94072,0.33866],[[0.5,0.6,0.35],[0.5,0.65,0.35],[0.55,0.65,0.35],[0.6,0.6,0.35]],[0.1,0.25,0.2],0.06]],"0pistol":[1,0,[[0.01673,-0.08954,0.12177],[0.18791,0.16113,-0.96888],[-0.97967,-0.03986,-0.19663],[[0.02,0.26,0.08,0.02],[0.64,0.88,1.03,0.005],[0.73,0.66,0.82,0],[0.46,0.57,0.35,-0.1175]],[-0.23,0,0.34,-0.31],0.015],[[-0.06287,-0.08751,0.08548],[0.23635,0.10573,-0.9659],[0.96891,0.04915,0.24247],[[-0.25,0.02,0.38,0.12],[0.83,0.42,0.48,0],[0.81,0.5,0.2,0.165],[0.73,0.15,0.33,-0.115]],[0.375,0.37,0.29,-0.06],0.01]],"0khanjar":[0,1,[[0.0741,0.07689,0.02936],[-0.43453,-0.889,-0.14441],[-0.8996,0.43617,0.02181],[[0.345,1.2,0.73,0.5],[0.735,1.2,0.86,0.0975],[0.68,0.9,1.03,-0.01],[0.12,0.73,0.72,0.0525]],[-0.1,0,0.21,-0.4],0],0],"0smg":[0,0,[[0.02378,-0.07839,0.13722],[0.07949,0.00891,-0.9968],[-0.99656,-0.02291,-0.07968],[[-0.22,0.45,0.58,0.2075],[0.55,1.17,0.91,0.265],[0.66,0.88,0.92,0],[1.145,0.57,0.55,0.195]],[-0.135,0,0.72,-0.09],0.015],[[-0.03131,-0.06357,-0.13256],[-0.01576,-0.10577,-0.99427],[0.99987,-0.00442,-0.01538],[[-0.215,0,0,-0.01],[1.005,0.9,0.97,0],[0.83,0.9,0.67,-0.05],[1.405,0.72,0.68,0]],[-0.205,0,0.74,-0.07],0]],"0ar":[0,0,[[0.01709,-0.07713,0.15996],[0.1495,-0.04455,-0.98776],[-0.98801,-0.04562,-0.14748],[[-0.1,0.23,0.26,0.26],[0.415,1.17,0.78,0.3375],[0.42,1.02,0.43,0],[1.11,0.72,0.31,0.03]],[-0.34,0,0.58,-0.27],0.015],[[-0.08552,-0.04786,-0.24333],[0.82983,0.09493,-0.54989],[-0.07913,0.99548,0.05244],[[-0.25,0.21,0.9,0.02],[0.41,0.5,0.52,0.07],[0.705,0.29,0.25,-0.075],[0.64,0.15,0.57,0]],[0.125,0,0.02,-0.3],0.04]],"0pump":[0,0,[[0.03423,0.0459,0.16662],[0.00521,-0.67641,-0.73651],[-0.9987,0.03382,-0.03813],[[-0.4,0.86,0.77,-0.0825],[0.355,1.17,0.87,0],[0.76,0.88,0.84,0.095],[1.01,0.57,0.41,0.245]],[-0.28,0,0.13,-0.3],0.03],[[-0.08552,-0.05786,-0.28333],[0.82983,0.09493,-0.54989],[-0.07913,0.99548,0.05244],[[-0.22,0.33,0.79,-0.08],[0.24,0.9,0.41,0.005],[0.44,0.75,0.33,0.0775],[0.64,0,0.66,-0.0625]],[-0.01,0,-0.12,-0.3],0.04]],"0rifle":[0,0,[[0.02604,0.05039,0.17432],[0.02854,-0.7351,-0.67736],[-0.99802,0.017,-0.0605],[[-0.34,0.45,0.64,0.0875],[0.465,1.32,0.8,0],[0.69,1.17,0.72,0.445],[1.23,0.28,0.83,0]],[0.75,0.31,0.7,-0.03],0.03],[[-0.08485,-0.06623,-0.24377],[0.82983,0.09493,-0.54989],[-0.07913,0.99548,0.05244],[[-0.23,0.69,0.54,-0.08],[0.71,0.25,0.17,-0.04],[0.79,0.25,0.16,0.205],[0.83,0.15,0,0.2425]],[-0.265,0.6,0.61,0.15],0.04]],"0revolver":[1,0,[[0.03283,-0.06398,0.13121],[-0.00907,0.05399,-0.9985],[-0.99995,0.00371,0.00929],[[-0.39,0.92,0.01,-0.0625],[0.97,1.02,0.81,0.1275],[0.97,0.88,0.71,0.0025],[0.85,0.64,0.5,0]],[-0.34,0,0.72,-0.36],0.015],[[-0.06055,-0.07661,0.11866],[0.23635,-0.0689,-0.96922],[0.96891,0.09177,0.22976],[[0.64,0.45,0.34,0.1175],[0.79,0.32,0.69,0],[0.84,0.22,0.62,-0.0575],[1.13,0,0.57,-0.0075]],[0.435,0.15,0.4,0.03],0.01]],"0dbl":[0,0,[[0.03058,0.05652,0.15794],[0.07826,-0.81438,-0.57503],[-0.99394,-0.01908,-0.10826],[[-0.04,0.51,0.47,0.26],[0.73,0.88,0.94,-0.01],[0.97,0.58,0.93,0],[1.01,0.25,0.46,0]],[-0.17,0,0.18,-0.06],0.03],[[-0.08476,-0.05742,-0.21384],[0.82983,0.09493,-0.54989],[-0.07913,0.99548,0.05244],[[-0.26,0.24,0.75,-0.025],[0.24,0.75,0.29,0.13],[0.61,0.4,0.31,-0.07],[0.58,0.09,0.53,0.025]],[-0.29,0.6,0.7,0.24],0.04]],"0smg2":[0,0,[[0.00831,-0.10442,0.12546],[0.2389,0.14611,-0.95999],[-0.96891,-0.02962,-0.24562],[[0.02,0.15,0.06,0.2],[0.385,0.88,1.07,0.325],[0.37,0.88,0.66,0],[0.34,0.82,0.24,0]],[-0.26,0,0.44,-0.27],0.015],[[-0.02188,-0.13083,-0.1083],[-0.11208,0.61034,-0.78417],[0.99281,0.03538,-0.11437],[[-0.145,1.09,0.84,0],[1.145,0.9,0.86,0.2425],[1.23,0.6,0.88,-0.375],[1.45,0.88,0.55,-0.0125]],[-0.33,0,0.25,0],0]],"0autoshot":[0,0,[[0.00956,-0.09465,0.13726],[0.23154,0.11698,-0.96577],[-0.96891,-0.06121,-0.23971],[[-0.1,0.38,0.12,0],[0.31,0.58,0.27,0.12],[0.45,0.88,0.43,0],[0.67,0.85,0.6,0.2625]],[-0.32,0,0.43,-0.3],0.015],[[-0.01447,-0.07561,-0.1466],[-0.19062,0.01284,-0.98158],[0.98143,-0.01915,-0.19085],[[0.6,0.9,0.75,0.1525],[0.73,1.05,0.84,0],[0.595,0.9,0.78,0],[0.925,0.66,0.44,0.17]],[-0.26,0,0.52,-0.18],0]],"0lmg":[0,0,[[0.0106,-0.09364,0.17714],[0.22624,0.08718,-0.97016],[-0.96989,-0.07197,-0.23265],[[0.08,0,0.32,0.07],[0.46,0.88,1.07,0.105],[0.45,0.88,0.66,-0.025],[1.22,0.65,0.39,0.04]],[-0.28,0,0.41,-0.3],0.015],[[-0.08694,-0.02995,-0.27239],[0.82983,0.09493,-0.54989],[-0.07913,0.99548,0.05244],[[-0.235,0.88,0.86,-0.0925],[0.07,1.25,0.76,0],[0.53,1,0.53,-0.1375],[0.83,0.48,0.55,0]],[0.35,0.55,0.11,0.12],0.04]],"0sniper":[0,0,[[0.02125,0.04736,0.18233],[0.0819,-0.66089,-0.746],[-0.99504,-0.01186,-0.09874],[[-0.28,0.34,0.77,-0.22],[0.24,1.17,0.87,-0.03],[0.65,1.17,0.72,0.1325],[1.13,0.57,0.6,0.175]],[0.05,0,0.24,-0.015],0.03],[[-0.08343,-0.08415,-0.24472],[0.82983,0.09493,-0.54989],[-0.07913,0.99548,0.05244],[[0.085,0.22,0.62,0],[0.76,0.15,0.09,-0.05],[0.97,0,0.02,-0.0125],[0.9,0.06,0.02,0.005]],[-0.3,0,0.26,0],0.04]],"0launcher":[0,0,[[0.02937,-0.05816,0.14347],[0.03452,-0.1354,-0.99019],[-0.99939,-0.01034,-0.03343],[[-0.34,0.98,0.35,0.16],[0.58,1.17,0.91,0],[0.51,1.02,0.6,0],[0.62,0.85,0.64,0.3175]],[0.83,0.43,0.05,-0.03],0.015],[[-0.08523,-0.06145,-0.18352],[0.82983,0.09493,-0.54989],[-0.07913,0.99548,0.05244],[[-0.22,0.45,0.64,-0.235],[0.41,0.25,0.31,0.075],[0.61,0.1,0.29,0.185],[0.64,0.08,0.22,-0.0775]],[-0.265,0.6,0.7,0.18],0.04]],"0hammer":[0,0,[[0.031,-0.03081,0.10268],[0,0.19867,-0.98007],[-1,0,0],[[0.35429,1.2,0.7815,0.22],[0.81714,1.1625,1.0815,0],[0.50786,1.2,0.65025,-0.39],[0.26786,0.80833,0.68042,0.11]],[0.17917,0,0.21,-0.45],0],0],"0cap":[0,0,[[0.0187,-0.03,0.08677],[0,0,-1],[-1,0,0],[[1.4,1.05,0.53925,0.08],[1.4,1.48125,0.9125,-0.2],[1.45,1.3875,0.1815,-0.4],[1.45,1.39167,0.85458,0]],[-0.275,0.43667,0.54167,0],0],0],"0ray":[1,0,[[0.03597,-0.05634,0.13315],[-0.05148,-0.13126,-0.99001],[-0.99865,0.01386,0.05009],[[-0.34,0.68,0.46,0.5],[0.895,1.17,0.78,0],[0.59,1.17,0.69,0],[0.12,0.85,0.7,0.1575]],[-0.26,0,0.9,-0.33],0.015],[[-0.06055,-0.08713,0.11214],[0.23635,0.03792,-0.97093],[0.96891,0.06599,0.23844],[[0.45,0.53,0.76,-0.1625],[0.86,0.47,0.17,-0.26],[0.79,0.5,0.29,-0.18],[0.73,0,0.73,0.0075]],[0.27,0.4,0.44,0.24],0.01]],"0hand":[1,0,[[0.03493,-0.07036,0.13977],[-0.00543,0.05797,-0.9983],[-0.99998,0.00223,0.00557],[[-0.13,0.26,0.28,-0.05],[0.83,0.88,0.63,0],[0.91,0.68,0.98,0],[0.76,0.47,0.68,0]],[-0.35,0,0.58,-0.3],0.015],[[-0.06636,-0.07916,0.11828],[0.23635,-0.0689,-0.96922],[0.96891,0.09177,0.22976],[[0.83,0.23,0.4,0.0875],[0.95,0.27,0.11,0.0325],[1.06,0.06,0.06,0.09],[1.02,0.15,0,-0.035]],[0.44,0.37,-0.09,0],0.01]],"0dub":[0,0,[[0.02792,-0.07504,0.15419],[0.06036,-0.07138,-0.99562],[-0.99808,-0.01831,-0.05919],[[-0.34,0.9,0.54,0.0775],[0.54,1.17,0.78,0.4325],[0.73,0.66,1.08,0],[0.655,0.59,0.71,-0.01]],[-0.32,-0.03,0.9,-0.015],0.015],[[-0.01556,-0.07074,-0.0889],[-0.16424,-0.09436,-0.9819],[0.98642,-0.01803,-0.16326],[[0.74,0.9,0.79,0],[0.86,0.96,1.02,0],[0.56,0.9,0.9,-0.1],[0.145,0.88,0.49,0.235]],[-0.25,-0.05,0,-0.18],0]],"0thunder":[0,0,[[0.01303,-0.07985,0.16235],[0.233,0.04802,-0.97129],[-0.96941,-0.06784,-0.23591],[[0.05,0.9,0.69,0.08],[0.52,0.88,0.73,0.035],[0.65,0.58,0.78,-0.0425],[0.62,0.43,0.38,-0.04]],[-0.25,0,-0.01,-0.31],0.015],[[-0.02005,-0.07186,-0.10281],[-0.11701,0.1285,-0.98478],[0.99269,-0.01445,-0.11984],[[0.97,0.9,0.67,0.12],[1.155,0.9,0.92,0],[1.11,0.75,0.79,-0.0625],[1.32,0.4,0.31,0.02]],[-0.165,0,0.87,-0.195],0]],"0scepter":[0,0,[[0.09368,0.04284,0.06626],[-0.79363,-0.59442,-0.12968],[-0.60316,0.79662,0.03983],[[1.065,0.9,0.93,0.1075],[0.93,1.05,0.88,0],[0.98,0.9,0.73,-0.02],[0.53,0.73,0.89,-0.1]],[0,0,0.88,-0.285],0],[[-0.09639,0.00167,-0.16541],[0.93155,-0.12326,-0.34208],[0.1367,0.99049,0.01535],[[0.48,1.2,0.82,0.1025],[0.97,1.2,1.04,0.175],[0.92,1.05,0.9,0],[0.73,0.88,0.56,0]],[0.21,0,0.43,-0.45],0]],"0lotan":[0,0,[[0.02814,-0.10422,0.19103],[0.05571,0.07941,-0.99528],[-0.9982,-0.01772,-0.05729],[[-0.34,0.53,0.6,0.1],[0.4,1.17,0.75,0.3625],[0.66,0.78,0.94,0],[1.29,0.57,0.24,0]],[-0.19,0.12,0.12,0.06],0.015],[[-0.03021,-0.11018,-0.20556],[-0.02697,0.15146,-0.9881],[0.99961,-0.00335,-0.0278],[[0.93,0.79,0.71,0.0475],[1.07,0.9,0.75,0],[1.13,0.6,0.79,-0.0525],[1.22,0.39,0.45,0]],[-0.28,-0.09,0.51,-0.3],0]],"0blade":[0,1,[[0.02695,-0.03464,0.10715],[0.06424,-0.10627,-0.99226],[-0.99789,-0.01638,-0.06285],[[0.83,0.9,0.77,0.36],[1,0.9,0.76,0.02],[0.875,0.9,0.8,-0.3875],[0.34,0.73,0.61,-0.0375]],[-0.235,0.14,-0.14,0.03],0],0],"1pistol":[1,0,[[0.01944,-0.08626,0.10151],[0.18791,0.16113,-0.96888],[-0.97967,-0.03986,-0.19663],[[-0.01,0.18,0.06,0.12],[0.52,0.68,0.79,0.155],[0.7,0.34,0.86,0],[0.325,0.51,0.49,0.045]],[-0.26,-0.16,0.42,-0.28],0.015],[[-0.05217,-0.08503,0.06697],[0.23635,0.10573,-0.9659],[0.96891,0.04915,0.24247],[[-0.34,-0.06,0.16,0.17],[0.77,0.42,0.56,-0.0375],[0.75,0.5,0.38,-0.01],[0.67,0.15,0.33,-0.1025]],[0.45,0.37,0.17,0.12],0.01]],"1rifle":[0,0,[[0.02663,0.0352,0.16032],[0.02854,-0.7351,-0.67736],[-0.99802,0.017,-0.0605],[[-0.28,0.37,0.56,0.1],[0.27,1.16,0.62,0],[0.54,1.01,0.64,0.2325],[1.125,0.12,0.73,0]],[0.81,0.21,0.56,0.15],0.03],[[-0.0677,-0.06426,-0.25514],[0.82983,0.09493,-0.54989],[-0.07913,0.99548,0.05244],[[-0.26,0.69,0.42,-0.0675],[0.65,0.17,0.33,-0.065],[0.73,0.25,0.08,0.2675],[0.77,0.15,0.08,0.1425]],[-0.205,0.6,0.69,0.255],0.04]],"1dbl":[0,0,[[0.03101,0.03966,0.14592],[0.07826,-0.81438,-0.57503],[-0.99394,-0.01908,-0.10826],[[-0.1,0.51,0.53,0.26],[0.61,0.72,0.72,0.04],[0.94,0.34,0.85,0],[0.95,0.17,0.42,0]],[-0.125,-0.16,0.26,-0.06],0.03],[[-0.06751,-0.05665,-0.22527],[0.82983,0.09493,-0.54989],[-0.07913,0.99548,0.05244],[[-0.215,0.06,0.65,0],[0.18,0.67,0.31,0.03],[0.55,0.32,0.31,-0.07],[0.52,0.01,0.41,0.225]],[-0.17,0.6,0.7,0.3],0.04]],"1smg":[0,0,[[0.02542,-0.07821,0.11662],[0.07949,0.00891,-0.9968],[-0.99656,-0.02291,-0.07968],[[-0.235,0.23,0.44,0.32],[0.37,1.01,0.61,0.34],[0.555,0.72,0.68,0],[0.71,0.37,0.25,-0.205]],[-0.075,-0.16,0.88,0.135],0.015],[[-0.03044,-0.06576,-0.15313],[-0.01576,-0.10577,-0.99427],[0.99987,-0.00442,-0.01538],[[0.025,0.02,0.04,0.09],[0.945,0.7,0.73,0],[0.68,0.82,0.63,0],[0.94,0.38,0.3,0.125]],[-0.31,-0.08,0.78,0.02],0]],"1smg2":[0,0,[[0.01325,-0.1014,0.10562],[0.2389,0.14611,-0.95999],[-0.96891,-0.02962,-0.24562],[[-0.04,0.15,0.04,0.275],[0.28,0.72,0.71,0.375],[0.31,0.76,0.48,0],[0.1,0.96,0.38,0]],[-0.17,-0.16,0.78,-0.12],0.015],[[-0.02419,-0.11821,-0.12451],[-0.11208,0.61034,-0.78417],[0.99281,0.03538,-0.11437],[[-0.19,0.99,0.82,0.1125],[1.04,0.74,0.6,0.005],[1.14,0.44,0.76,-0.2375],[1.24,0.84,0.53,0.4]],[-0.42,-0.08,0.05,0.06],0]],"1pump":[0,0,[[0.03314,0.03196,0.15135],[0.00521,-0.67641,-0.73651],[-0.9987,0.03382,-0.03813],[[-0.415,0.62,0.59,0.055],[0.205,1.01,0.67,0.0125],[0.64,0.72,0.76,0.045],[0.89,0.49,0.23,0.12]],[-0.16,-0.16,0.29,-0.3],0.03],[[-0.06827,-0.0571,-0.29476],[0.82983,0.09493,-0.54989],[-0.07913,0.99548,0.05244],[[-0.25,0.21,0.77,-0.08],[0.12,0.82,0.31,-0.0325],[0.32,0.67,0.33,0.0025],[0.58,-0.08,0.52,0]],[0.05,-0.08,-0.16,-0.225],0.04]],"1ar":[0,0,[[0.02018,-0.07805,0.13954],[0.1495,-0.04455,-0.98776],[-0.98801,-0.04562,-0.14748],[[-0.115,0.21,0.02,0.335],[0.31,0.93,0.56,0.2625],[0.36,0.86,0.35,0],[0.81,0.52,0.31,0.005]],[-0.325,-0.14,0.9,-0.03],0.015],[[-0.06836,-0.0459,-0.2547],[0.82983,0.09493,-0.54989],[-0.07913,0.99548,0.05244],[[-0.235,0.03,0.86,0.02],[0.35,0.42,0.46,0.07],[0.66,0.19,0.39,-0.125],[0.58,0.07,0.43,0]],[0.185,-0.08,-0.08,-0.3],0.04]],"1lmg":[0,0,[[0.01527,-0.09184,0.15709],[0.22624,0.08718,-0.97016],[-0.96989,-0.07197,-0.23265],[[0.05,0,0.14,0.1575],[0.43,0.72,0.59,0.005],[0.33,0.8,0.46,0.2125],[0.755,0.27,0.49,-0.06]],[-0.07,-0.16,0.63,-0.195],0.015],[[-0.06979,-0.02798,-0.28376],[0.82983,0.09493,-0.54989],[-0.07913,0.99548,0.05244],[[-0.31,0.72,0.7,0.02],[-0.005,1.17,0.54,0],[0.47,0.92,0.43,-0.075],[0.71,0.32,0.63,-0.1125]],[0.305,0.55,0.23,0.12],0.04]],"1sniper":[0,0,[[0.02294,0.0337,0.16691],[0.0819,-0.66089,-0.746],[-0.99504,-0.01186,-0.09874],[[-0.295,0.26,0.55,-0.17],[0.09,1.01,0.73,-0.03],[0.53,1.01,0.44,-0.005],[0.95,0.33,0.68,0.25]],[0.215,-0.08,0.4,0.24],0.03],[[-0.06637,-0.08099,-0.25602],[0.82983,0.09493,-0.54989],[-0.07913,0.99548,0.05244],[[0.025,0.16,0.66,0],[0.7,0.15,0.13,-0.05],[0.91,0,0.12,0],[0.84,0.06,0.02,0.1425]],[-0.255,-0.08,0.22,0],0.04]],"1revolver":[1,0,[[0.03264,-0.06286,0.11057],[-0.00907,0.05399,-0.9985],[-0.99995,0.00371,0.00929],[[-0.435,0.76,0.05,0.0625],[0.82,0.86,0.61,0.14],[0.865,0.72,0.67,0.0025],[0.73,0.56,0.46,0]],[-0.34,-0.16,0.88,-0.27],0.015],[[-0.05682,-0.07814,0.09835],[0.23635,-0.0689,-0.96922],[0.96891,0.09177,0.22976],[[0.505,0.47,0.2,0.005],[0.685,0.24,0.55,0.25],[0.78,0.14,0.6,-0.12],[1.07,0,0.35,0.005]],[0.45,-0.09,0.5,0.27],0.01]],"1autoshot":[0,0,[[0.01434,-0.09224,0.1173],[0.23154,0.11698,-0.96577],[-0.96891,-0.06121,-0.23971],[[-0.16,0.38,0.04,0.0875],[0.37,0.82,0.43,-0.1175],[0.33,0.8,0.41,0],[0.325,1.05,0.66,0.15]],[-0.275,-0.16,0.71,-0.21],0.015],[[-0.01841,-0.07534,-0.16689],[-0.19062,0.01284,-0.98158],[0.98143,-0.01915,-0.19085],[[0.48,0.74,0.61,0.365],[0.625,0.89,0.54,0],[0.52,0.74,0.64,-0.2],[0.46,0.46,0.38,-0.13]],[-0.26,-0.16,0.62,-0.18],0]],"1launcher":[0,0,[[0.02889,-0.06097,0.12296],[0.03452,-0.1354,-0.99019],[-0.99939,-0.01034,-0.03343],[[-0.46,0.82,0.25,0.285],[0.46,1.01,0.55,0],[0.36,0.94,0.46,-0.25],[0.2,0.53,0.68,0.0675]],[0.8,0.43,-0.07,-0.045],0.015],[[-0.06798,-0.06068,-0.19495],[0.82983,0.09493,-0.54989],[-0.07913,0.99548,0.05244],[[-0.235,0.45,0.48,-0.21],[0.35,0.25,0.27,0.125],[0.61,0.1,0.23,0.135],[0.58,0.08,0.26,-0.0525]],[-0.13,0.6,0.54,0.3],0.04]],"1thunder":[0,0,[[0.01784,-0.07886,0.14227],[0.233,0.04802,-0.97129],[-0.96941,-0.06784,-0.23591],[[-0.07,0.74,0.57,0.18],[0.415,0.7,0.63,0.0225],[0.545,0.42,0.66,-0.005],[0.38,0.67,0.52,-0.04]],[-0.28,-0.08,-0.11,-0.25],0.015],[[-0.02485,-0.06917,-0.12288],[-0.11701,0.1285,-0.98478],[0.99269,-0.01445,-0.11984],[[0.85,0.74,0.47,0.27],[1.005,0.66,0.72,0],[0.99,0.59,0.63,0],[0.99,0.28,0.21,-0.005]],[-0.24,-0.16,0.87,-0.06],0]],"1ray":[1,0,[[0.0349,-0.05905,0.11268],[-0.05148,-0.13126,-0.99001],[-0.99865,0.01386,0.05009],[[-0.445,0.52,0.28,0.575],[0.715,1.01,0.64,0],[0.5,1.01,0.61,-0.2875],[0.06,0.77,0.46,-0.0175]],[-0.29,-0.16,0.9,-0.24],0.015],[[-0.0545,-0.08627,0.09236],[0.23635,0.03792,-0.97093],[0.96891,0.06599,0.23844],[[0.39,0.37,0.62,0],[0.8,0.39,0.25,0.0025],[0.7,0.5,0.37,0.0075],[0.7,0,0.53,-0.005]],[0.36,0.06,0.06,0.45],0.01]],"1dub":[0,0,[[0.02797,-0.07653,0.13354],[0.06036,-0.07138,-0.99562],[-0.99808,-0.01831,-0.05919],[[-0.46,0.74,0.42,0.215],[0.345,1.01,0.58,0.42],[0.655,0.5,0.82,0],[0.7,0.43,0.27,0.165]],[-0.11,-0.19,0.9,0.24],0.015],[[-0.02014,-0.07267,-0.109],[-0.16424,-0.09436,-0.9819],[0.98642,-0.01803,-0.16326],[[0.59,0.74,0.55,0],[0.68,0.66,1,-0.175],[0.5,0.66,0.8,-0.2375],[0.07,0.56,0.49,0.0475]],[-0.28,-0.15,0.64,-0.15],0]],"1scepter":[0,0,[[0.078,0.02959,0.06353],[-0.79363,-0.59442,-0.12968],[-0.60316,0.79662,0.03983],[[0.99,0.66,0.65,-0.005],[0.78,0.87,0.7,-0.1125],[0.86,0.74,0.45,0.0425],[0.5,0.45,0.85,-0.2375]],[-0.06,-0.16,0.88,-0.24],0],[[-0.07697,0.00031,-0.17246],[0.93155,-0.12326,-0.34208],[0.1367,0.99049,0.01535],[[0.36,1.04,0.72,0.315],[0.895,0.96,0.86,0],[0.89,0.89,0.64,0],[0.64,0.8,0.42,0]],[0.135,-0.08,0.37,-0.36],0]],"1lotan":[0,0,[[0.02929,-0.10258,0.17046],[0.05571,0.07941,-0.99528],[-0.9982,-0.01772,-0.05729],[[-0.28,0.61,0.68,0.05],[0.22,1.01,0.53,0.25],[0.54,0.62,0.62,0.25],[0.915,0.43,0.22,-0.1]],[-0.22,-0.04,0.56,0.15],0.015],[[-0.03316,-0.10704,-0.22592],[-0.02697,0.15146,-0.9881],[0.99961,-0.00335,-0.0278],[[0.81,0.63,0.53,0.26],[0.905,0.74,0.53,0],[0.95,0.44,0.83,-0.2525],[0.95,0.19,0.41,0]],[-0.31,-0.25,0.93,-0.15],0]],"1blade":[0,1,[[0.02468,-0.0369,0.08641],[0.06424,-0.10627,-0.99226],[-0.99789,-0.01638,-0.06285],[[0.785,0.82,0.57,0.485],[0.85,0.82,0.72,0.0825],[0.8,0.82,0.7,-0.2625],[0.415,0.69,0.55,-0.0875]],[-0.265,0.04,0.5,0.09],0],0],"1hand":[1,0,[[0.03362,-0.06916,0.11914],[-0.00543,0.05797,-0.9983],[-0.99998,0.00223,0.00557],[[-0.25,0.26,0.16,0.05],[0.71,0.8,0.47,0.0375],[0.895,0.44,0.74,0],[0.67,0.35,0.64,0]],[-0.35,-0.16,0.72,-0.3],0.015],[[-0.05915,-0.08036,0.0988],[0.23635,-0.0689,-0.96922],[0.96891,0.09177,0.22976],[[0.77,0.15,0.44,0.0875],[0.89,0.27,0.03,0.0075],[1,0.06,0.22,0.0775],[1.08,0.07,0.1,0.0025]],[0.455,0.15,0.29,0.21],0.01]],"1khanjar":[0,1,[[0.06403,0.05904,0.0264],[-0.43453,-0.889,-0.14441],[-0.8996,0.43617,0.02181],[[0.345,1.04,0.53,0.4875],[0.6,1.04,0.66,-0.115],[0.56,0.74,0.93,-0.385],[0.06,0.65,0.58,-0.0225]],[-0.16,-0.08,0.47,-0.28],0],0],"2pistol":[1,0,[[0.013,-0.09178,0.13474],[0.18791,0.16113,-0.96888],[-0.97967,-0.03986,-0.19663],[[0.02,0.34,0.18,-0.055],[0.67,1.04,1.09,-0.0825],[0.76,0.78,1.1,-0.0625],[0.52,0.81,0.61,-0.1925]],[-0.29,0.08,0.32,-0.295],0.015],[[-0.07191,-0.08925,0.09719],[0.23635,0.10573,-0.9659],[0.96891,0.04915,0.24247],[[-0.25,0,0,0.02],[0.815,0.44,0.6,-0.1875],[0.81,0.5,0.26,0.015],[0.73,0.23,0.25,-0.1525]],[0.36,0.37,0.27,-0.12],0.01]],"2rifle":[0,0,[[0.02566,0.06041,0.18355],[0.02854,-0.7351,-0.67736],[-0.99802,0.017,-0.0605],[[-0.325,0.67,0.5,0.0125],[0.54,1.4,0.8,0],[0.735,1.25,0.68,0.4325],[1.29,0.36,0.91,0]],[0.72,0.41,0.7,0.03],0.03],[[-0.09625,-0.06633,-0.23622],[0.82983,0.09493,-0.54989],[-0.07913,0.99548,0.05244],[[-0.23,0.69,0.64,-0.08],[0.77,0.25,0.25,-0.09],[0.85,0.25,0.16,0.1175],[0.83,0.23,0,0.0175]],[-0.22,0.6,0.69,0.225],0.04]],"2dbl":[0,0,[[0.02951,0.06761,0.16577],[0.07826,-0.81438,-0.57503],[-0.99394,-0.01908,-0.10826],[[-0.07,0.59,0.53,0.26],[0.79,0.96,1,-0.06],[1.03,0.66,1.01,0.0375],[1.01,0.33,0.84,0]],[-0.14,0,0.3,-0.15],0.03],[[-0.09606,-0.05871,-0.20634],[0.82983,0.09493,-0.54989],[-0.07913,0.99548,0.05244],[[-0.29,0.34,0.65,0],[0.3,0.83,0.35,0.055],[0.67,0.48,0.23,-0.1825],[0.64,0.09,0.51,0.1375]],[-0.2,0.6,0.7,0.225],0.04]],"2smg":[0,0,[[0.02389,-0.07849,0.1509],[0.07949,0.00891,-0.9968],[-0.99656,-0.02291,-0.07968],[[-0.205,0.67,0.56,0.1325],[0.625,1.25,0.89,0.0025],[0.645,1.04,0.94,-0.125],[1.295,0.73,0.49,0.07]],[-0.06,0,0.8,-0.12],0.015],[[-0.0311,-0.06213,-0.11901],[-0.01576,-0.10577,-0.99427],[0.99987,-0.00442,-0.01538],[[-0.245,0.02,0.02,-0.06],[1.035,1.06,1.05,0],[0.875,0.96,0.81,0],[1.39,0.96,1.04,-0.175]],[-0.145,0,0.82,-0.19],0]],"2smg2":[0,0,[[0.00622,-0.10638,0.13884],[0.2389,0.14611,-0.95999],[-0.96891,-0.02962,-0.24562],[[0.08,0.15,0.14,0.1375],[0.505,1.04,1.09,0.0125],[0.43,0.96,0.56,0],[0.4,0.8,0.38,0]],[-0.23,0,0.52,-0.33],0.015],[[-0.02035,-0.13914,-0.09762],[-0.11208,0.61034,-0.78417],[0.99281,0.03538,-0.11437],[[-0.19,1.15,0.86,-0.05],[1.175,1.06,0.86,0.28],[1.275,0.68,1,-0.4],[1.42,0.9,0.65,-0.15]],[-0.33,0.08,0.23,0],0]],"2pump":[0,0,[[0.03416,0.05512,0.17665],[0.00521,-0.67641,-0.73651],[-0.9987,0.03382,-0.03813],[[-0.325,1.02,0.73,-0.17],[0.43,1.25,0.93,0],[0.85,0.96,0.8,-0.0175],[1.07,0.65,0.37,0.0075]],[-0.19,0,0.19,-0.435],0.03],[[-0.09701,-0.05677,-0.27571],[0.82983,0.09493,-0.54989],[-0.07913,0.99548,0.05244],[[-0.28,0.41,0.79,-0.08],[0.3,0.98,0.39,-0.0325],[0.5,0.83,0.25,0.09],[0.685,0.1,0.76,0]],[-0.07,0,-0.04,-0.36],0.04]],"2ar":[0,0,[[0.01506,-0.07652,0.17342],[0.1495,-0.04455,-0.98776],[-0.98801,-0.04562,-0.14748],[[-0.04,0.31,0.16,0.185],[0.43,1.33,0.82,0.175],[0.465,1.1,0.69,0],[1.275,0.9,0.49,-0.02]],[-0.325,0,0.7,-0.36],0.015],[[-0.09692,-0.04796,-0.23578],[0.82983,0.09493,-0.54989],[-0.07913,0.99548,0.05244],[[-0.28,0.41,0.9,-0.03],[0.47,0.58,0.5,0.0575],[0.78,0.35,0.13,-0.2],[0.7,0.15,0.49,0]],[0.095,0,0.08,-0.3],0.04]],"2lmg":[0,0,[[0.00752,-0.09483,0.19036],[0.22624,0.08718,-0.97016],[-0.96989,-0.07197,-0.23265],[[0.14,0,0.42,-0.005],[0.52,1.1,1.09,0.0425],[0.51,0.96,0.66,0],[1.37,0.81,0.51,-0.06]],[-0.175,0,0.47,-0.42],0.015],[[-0.09673,-0.05035,-0.2659],[0.82983,0.09493,-0.54989],[-0.07913,0.99548,0.05244],[[-0.1,0.76,0.72,-0.1425],[0.01,1.17,0.66,0.1],[0.41,0.92,0.43,0],[0.71,0.32,0.33,-0.0875]],[0.35,0.63,0.31,0.3],0.04]],"2sniper":[0,0,[[0.02013,0.05637,0.1925],[0.0819,-0.66089,-0.746],[-0.99504,-0.01186,-0.09874],[[-0.22,0.34,0.79,-0.27],[0.255,1.25,0.99,-0.08],[0.71,1.25,0.7,0.0325],[1.19,0.65,0.68,-0.025]],[-0.025,0.08,0.24,-0.015],0.03],[[-0.09473,-0.08544,-0.23722],[0.82983,0.09493,-0.54989],[-0.07913,0.99548,0.05244],[[0.13,0.16,0.72,0],[0.805,0.17,0.19,-0.1375],[1.03,0,0,-0.2],[0.9,0.06,0.1,0.105]],[-0.345,0,0.44,0],0.04]],"2revolver":[1,0,[[0.03295,-0.06471,0.14481],[-0.00907,0.05399,-0.9985],[-0.99995,0.00371,0.00929],[[-0.45,1.08,0.45,-0.15],[1.03,1.1,0.85,0.3025],[1.03,0.96,0.75,-0.01],[0.835,0.8,0.5,0]],[-0.34,0,0.88,-0.42],0.015],[[-0.06493,-0.07578,0.13159],[0.23635,-0.0689,-0.96922],[0.96891,0.09177,0.22976],[[0.64,0.53,0.4,-0.095],[0.85,0.4,0.65,0.1375],[0.9,0.3,0.52,0.0425],[1.13,0.02,0.49,-0.1075]],[0.36,0.23,0.46,0.09],0.01]],"2autoshot":[0,0,[[0.00756,-0.09617,0.15071],[0.23154,0.11698,-0.96577],[-0.96891,-0.06121,-0.23971],[[-0.04,0.38,0.28,-0.05],[0.37,0.66,0.11,0.1075],[0.51,0.96,0.43,0],[1.12,1.01,0.62,0.05]],[-0.305,0,0.49,-0.36],0.015],[[-0.01187,-0.07579,-0.13323],[-0.19062,0.01284,-0.98158],[0.98143,-0.01915,-0.19085],[[0.66,0.98,0.87,0.04],[0.805,1.13,1,0],[0.64,0.98,0.88,0],[0.955,1,0.78,-0.08]],[-0.215,0,0.72,-0.18],0]],"2launcher":[0,0,[[0.0289,-0.05631,0.15696],[0.03452,-0.1354,-0.99019],[-0.99939,-0.01034,-0.03343],[[-0.43,1.26,0.11,0.0725],[0.64,1.25,0.93,0],[0.555,1.1,0.82,0],[0.77,0.93,0.66,0.205]],[0.83,0.51,0.03,0.03],0.015],[[-0.09654,-0.06274,-0.17603],[0.82983,0.09493,-0.54989],[-0.07913,0.99548,0.05244],[[-0.22,0.45,0.62,-0.16],[0.47,0.25,0.39,0.05],[0.67,0.1,0.27,0.2475],[0.64,0.08,0.22,0.1475]],[-0.22,0.6,0.7,0.225],0.04]],"2thunder":[0,0,[[0.00869,-0.08059,0.1753],[0.233,0.04802,-0.97129],[-0.96941,-0.06784,-0.23591],[[0.11,0.98,0.79,-0.02],[0.58,1.04,0.81,-0.14],[0.71,0.74,0.84,-0.03],[0.905,0.83,0.82,0.01]],[-0.19,0,0.21,-0.31],0.015],[[-0.01845,-0.07362,-0.08939],[-0.11701,0.1285,-0.98478],[0.99269,-0.01445,-0.11984],[[1.045,0.98,0.71,0.1575],[1.185,1.06,0.98,0.05],[1.17,0.83,0.91,-0.15],[1.44,0.66,0.43,-0.08]],[-0.135,0.02,0.95,-0.18],0]],"2ray":[1,0,[[0.03667,-0.05455,0.14664],[-0.05148,-0.13126,-0.99001],[-0.99865,0.01386,0.05009],[[-0.46,0.98,0.8,0.4],[0.985,1.25,0.92,-0.05],[0.665,1.25,0.69,0],[0.15,0.97,0.74,0.17]],[-0.05,0.02,0.9,-0.435],0.015],[[-0.06842,-0.08797,0.12423],[0.23635,0.03792,-0.97093],[0.96891,0.06599,0.23844],[[0.51,0.47,0.8,-0.275],[0.86,0.47,0.31,0.0025],[0.79,0.5,0.33,0.2825],[0.73,0.08,0.73,-0.005]],[0.375,0.4,0.4,0.18],0.01]],"2dub":[0,0,[[0.02709,-0.07406,0.16776],[0.06036,-0.07138,-0.99562],[-0.99808,-0.01831,-0.05919],[[-0.325,1.06,0.64,-0.01],[0.6,1.25,0.84,0.22],[0.745,0.8,1.1,0],[0.76,0.75,0.83,0.115]],[-0.14,-0.03,0.9,-0.135],0.015],[[-0.0145,-0.06943,-0.07532],[-0.16424,-0.09436,-0.9819],[0.98642,-0.01803,-0.16326],[[0.8,0.98,0.79,0.2625],[0.875,1.1,1.1,0],[0.59,0.98,0.94,-0.075],[0.25,0.98,0.81,0.46]],[-0.31,0.03,-0.06,-0.18],0]],"2scepter":[0,0,[[0.10449,0.05094,0.06803],[-0.79363,-0.59442,-0.12968],[-0.60316,0.79662,0.03983],[[1.155,0.98,1.09,0.07],[1.005,1.13,0.92,0.1],[1.025,1.06,0.75,-0.07],[0.515,0.89,0.95,0.025]],[0.165,0,0.92,-0.36],0],[[-0.10892,0.00454,-0.16073],[0.93155,-0.12326,-0.34208],[0.1367,0.99049,0.01535],[[0.51,1.28,0.96,0.1275],[1.015,1.4,1.06,0.2375],[1.04,1.13,1.1,0],[0.805,0.96,0.76,0]],[0.27,0.08,0.35,-0.45],0]],"2lotan":[0,0,[[0.02618,-0.10532,0.20452],[0.05571,0.07941,-0.99528],[-0.9982,-0.01772,-0.05729],[[-0.37,0.61,0.76,0.0375],[0.4,1.33,0.87,0.3125],[0.66,0.94,1.1,0],[1.38,0.69,0.36,-0.1]],[-0.205,0.12,0.14,0.06],0.015],[[-0.03104,-0.11224,-0.19206],[-0.02697,0.15146,-0.9881],[0.99961,-0.00335,-0.0278],[[0.93,0.87,0.77,0.31],[1.1,0.98,0.87,0.0875],[1.19,0.6,0.99,-0.0025],[1.205,0.59,0.63,-0.1]],[-0.325,-0.09,0.61,-0.3],0]],"2blade":[0,1,[[0.02846,-0.03316,0.12082],[0.06424,-0.10627,-0.99226],[-0.99789,-0.01638,-0.06285],[[0.815,0.98,0.79,0.0975],[1.015,0.98,0.92,0.0825],[0.935,0.9,0.86,-0.4],[0.34,0.73,0.69,0.0125]],[-0.31,0.2,-0.12,0.045],0],0],"2hand":[1,0,[[0.035,-0.07115,0.15337],[-0.00543,0.05797,-0.9983],[-0.99998,0.00223,0.00557],[[-0.22,0.6,0.04,-0.125],[0.89,0.96,0.73,-0.1625],[0.97,0.76,1.02,0],[0.805,0.49,0.92,0]],[-0.35,0,0.66,-0.42],0.015],[[-0.06842,-0.07811,0.13177],[0.23635,-0.0689,-0.96922],[0.96891,0.09177,0.22976],[[0.89,0.31,0.34,-0.075],[1.01,0.27,0.31,-0.005],[1.06,0.06,0.22,0.09],[0.96,0.23,0.06,-0.06]],[0.44,0.41,0.09,0.045],0.01]],"2khanjar":[0,1,[[0.08002,0.089,0.03133],[-0.43453,-0.889,-0.14441],[-0.8996,0.43617,0.02181],[[0.45,1.28,0.73,0.45],[0.81,1.28,1.08,0.0725],[0.74,0.98,1.09,-0.01],[0.12,0.81,0.74,0.09]],[-0.1,0,0.33,-0.4],0],0],"3pistol":[1,0,[[0.01908,-0.08561,0.0971],[0.18791,0.16113,-0.96888],[-0.97967,-0.03986,-0.19663],[[0.005,0.14,0.06,0.12],[0.52,0.72,0.67,-0.0075],[0.61,0.42,0.78,0],[0.34,0.49,0.55,0.0325]],[-0.125,-0.16,0.32,-0.22],0.015],[[-0.04999,-0.08451,0.0631],[0.23635,0.10573,-0.9659],[0.96891,0.04915,0.24247],[[-0.16,0.16,0.48,0.17],[0.77,0.42,0.52,-0.125],[0.75,0.42,0.34,0.0025],[0.67,0.23,0.25,-0.0525]],[0.54,0.37,-0.01,0],0.01]],"3rifle":[0,0,[[0.02676,0.03203,0.1574],[0.02854,-0.7351,-0.67736],[-0.99802,0.017,-0.0605],[[-0.28,0.45,0.68,-0.05],[0.27,1.08,0.72,0.025],[0.48,0.93,0.66,0.4325],[1.11,0.04,0.67,0]],[0.78,0.37,0.06,0],0.03],[[-0.06412,-0.06386,-0.25751],[0.82983,0.09493,-0.54989],[-0.07913,0.99548,0.05244],[[-0.245,0.59,0.44,-0.03],[0.65,0.17,0.33,-0.2025],[0.73,0.17,0.24,0.155],[0.77,0.15,0.08,-0.07]],[-0.205,0.6,0.61,0.27],0.04]],"3dbl":[0,0,[[0.03015,0.03613,0.14331],[0.07826,-0.81438,-0.57503],[-0.99394,-0.01908,-0.10826],[[-0.115,0.53,0.43,0.26],[0.55,0.72,0.76,0.0025],[0.895,0.42,0.67,0],[0.95,0.17,0.36,0]],[-0.215,-0.16,0.3,0],0.03],[[-0.06393,-0.05624,-0.22764],[0.82983,0.09493,-0.54989],[-0.07913,0.99548,0.05244],[[-0.215,0,0.67,0],[0.18,0.67,0.29,-0.02],[0.55,0.32,0.25,-0.245],[0.52,0.01,0.41,0.0875]],[-0.17,0.6,0.64,0.3],0.04]],"3smg":[0,0,[[0.02457,-0.0782,0.11223],[0.07949,0.00891,-0.9968],[-0.99656,-0.02291,-0.07968],[[-0.19,0.19,0.3,0.32],[0.445,0.93,0.69,0.2025],[0.48,0.72,0.7,0],[1.07,0.49,0.53,0.1575]],[-0.075,-0.16,0.78,0.21],0.015],[[-0.0305,-0.06622,-0.15741],[-0.01576,-0.10577,-0.99427],[0.99987,-0.00442,-0.01538],[[0.04,0,0,0.09],[0.81,0.74,0.77,0],[0.68,0.74,0.63,0],[1.45,0.76,0.48,0.5]],[-0.325,-0.16,0.78,-0.04],0]],"3smg2":[0,0,[[0.01428,-0.10077,0.10148],[0.2389,0.14611,-0.95999],[-0.96891,-0.02962,-0.24562],[[-0.025,0.17,0,0.275],[0.22,0.64,0.95,0.1],[0.265,0.72,0.52,0],[0.52,0.88,0.68,0.025]],[-0.08,-0.24,0.72,-0.15],0.015],[[-0.02468,-0.11558,-0.12789],[-0.11208,0.61034,-0.78417],[0.99281,0.03538,-0.11437],[[-0.205,0.99,0.76,0.125],[0.95,0.74,0.68,0.005],[1.11,0.44,0.66,-0.2125],[1.45,1.08,0.93,0.5]],[-0.42,-0.16,0.21,-0.06],0]],"3pump":[0,0,[[0.03197,0.02909,0.14813],[0.00521,-0.67641,-0.73651],[-0.9987,0.03382,-0.03813],[[-0.43,0.62,0.53,0.055],[0.19,1.01,0.65,0],[0.64,0.72,0.58,-0.005],[0.89,0.41,0.23,0.0075]],[-0.16,-0.16,0.13,-0.255],0.03],[[-0.06469,-0.05669,-0.29713],[0.82983,0.09493,-0.54989],[-0.07913,0.99548,0.05244],[[-0.25,0.21,0.71,-0.08],[0.12,0.74,0.31,0.0425],[0.32,0.67,0.17,0.0275],[0.58,-0.08,0.52,-0.05]],[0.2,-0.08,-0.16,-0.24],0.04]],"3ar":[0,0,[[0.02083,-0.07824,0.13529],[0.1495,-0.04455,-0.98776],[-0.98801,-0.04562,-0.14748],[[-0.145,0.21,0.08,0.3475],[0.25,0.93,0.56,0.1875],[0.345,0.86,0.23,0],[0.705,0.34,0.19,-0.0325]],[-0.28,-0.22,0.9,-0.075],0.015],[[-0.06479,-0.04549,-0.25707],[0.82983,0.09493,-0.54989],[-0.07913,0.99548,0.05244],[[-0.235,0.05,0.74,0.02],[0.35,0.42,0.56,0.0325],[0.66,0.19,0.39,-0.125],[0.58,0.01,0.47,0]],[0.26,-0.08,-0.08,-0.24],0.04]],"3lmg":[0,0,[[0.01625,-0.09147,0.15291],[0.22624,0.08718,-0.97016],[-0.96989,-0.07197,-0.23265],[[0.035,0,0.16,0.1575],[0.4,0.56,0.79,0.1675],[0.33,0.72,0.52,0.0625],[1.07,0.49,0.43,-0.01]],[0.065,-0.24,0.49,-0.21],0.015],[[-0.06621,-0.02757,-0.28612],[0.82983,0.09493,-0.54989],[-0.07913,0.99548,0.05244],[[-0.34,0.68,0.68,-0.0675],[0.055,1.09,0.52,0],[0.47,0.92,0.53,-0.35],[0.65,0.24,0.45,-0.2]],[0.305,0.55,0.21,0.12],0.04]],"3sniper":[0,0,[[0.02329,0.03085,0.1637],[0.0819,-0.66089,-0.746],[-0.99504,-0.01186,-0.09874],[[-0.385,0.26,0.67,-0.17],[0.06,1.01,0.67,-0.08],[0.47,0.93,0.56,0.1325],[0.89,0.25,0.68,0.325]],[0.2,-0.14,-0.14,0.255],0.03],[[-0.06279,-0.08058,-0.25839],[0.82983,0.09493,-0.54989],[-0.07913,0.99548,0.05244],[[0.025,0.14,0.62,0],[0.7,0.15,0.11,-0.0875],[0.91,0,0.08,-0.025],[0.84,0.06,0.02,-0.07]],[-0.24,-0.08,0.16,0],0.04]],"3revolver":[1,0,[[0.0326,-0.06263,0.10626],[-0.00907,0.05399,-0.9985],[-0.99995,0.00371,0.00929],[[-0.45,0.74,0.17,0.075],[0.79,0.86,0.59,0.165],[0.85,0.72,0.53,0.0025],[0.73,0.56,0.36,0]],[-0.31,-0.16,0.72,-0.18],0.015],[[-0.05348,-0.07822,0.09473],[0.23635,-0.0689,-0.96922],[0.96891,0.09177,0.22976],[[0.52,0.37,0.26,-0.0075],[0.67,0.24,0.49,0.5],[0.78,0.14,0.52,-0.0575],[1.07,0.02,0.39,0.005]],[0.57,-0.09,0.5,0.15],0.01]],"3autoshot":[0,0,[[0.01534,-0.09173,0.11313],[0.23154,0.11698,-0.96577],[-0.96891,-0.06121,-0.23971],[[-0.16,0.38,0.04,0.0875],[0.37,0.74,0.47,-0.105],[0.33,0.8,0.27,0.1375],[0.46,1.01,0.56,0.0125]],[-0.11,-0.16,0.49,-0.135],0.015],[[-0.01805,-0.07531,-0.17135],[-0.19062,0.01284,-0.98158],[0.98143,-0.01915,-0.19085],[[0.48,0.74,0.53,0.2275],[0.685,0.79,0.64,0],[0.49,0.74,0.6,-0.4],[0.4,0.42,0.4,-0.2425]],[-0.305,-0.16,0.54,-0.15],0]],"3launcher":[0,0,[[0.02784,-0.06157,0.11865],[0.03452,-0.1354,-0.99019],[-0.99939,-0.01034,-0.03343],[[-0.445,0.8,0.15,0.285],[0.46,1.01,0.53,0],[0.39,0.86,0.52,0],[0.5,1.15,0.66,-0.3325]],[0.785,0.43,0.03,-0.09],0.015],[[-0.0645,-0.05908,-0.19726],[0.82983,0.09493,-0.54989],[-0.07913,0.99548,0.05244],[[-0.19,0.25,0.58,-0.1725],[0.35,0.25,0.27,0.0625],[0.55,0.1,0.37,0.135],[0.58,0,0.36,0.0225]],[-0.07,0.6,0.46,0.3],0.04]],"3thunder":[0,0,[[0.01885,-0.07865,0.13809],[0.233,0.04802,-0.97129],[-0.96941,-0.06784,-0.23591],[[-0.07,0.74,0.39,0.2425],[0.4,0.72,0.49,0.0225],[0.53,0.42,0.54,0.0075],[0.365,0.37,0.2,0.06]],[-0.265,-0.16,-0.01,-0.31],0.015],[[-0.02535,-0.06862,-0.12712],[-0.11701,0.1285,-0.98478],[0.99269,-0.01445,-0.11984],[[0.79,0.74,0.47,0.295],[1.02,0.66,0.58,0],[0.96,0.59,0.53,0],[1.02,0.16,0.35,-0.005]],[-0.255,-0.24,0.87,-0.12],0]],"3ray":[1,0,[[0.03348,-0.0596,0.10847],[-0.05148,-0.13126,-0.99001],[-0.99865,0.01386,0.05009],[[-0.43,0.48,0.22,0.575],[0.73,1.01,0.62,0],[0.485,1.01,0.55,-0.4],[0.06,0.77,0.52,-0.0675]],[-0.275,-0.16,0.9,-0.15],0.015],[[-0.05232,-0.08603,0.08846],[0.23635,0.03792,-0.97093],[0.96891,0.06599,0.23844],[[0.39,0.45,0.4,0],[0.8,0.39,0.17,0.0775],[0.73,0.42,0.41,-0.105],[0.685,0,0.59,0.0075]],[0.45,0,0.36,0.36],0.01]],"3dub":[0,0,[[0.02703,-0.07686,0.12918],[0.06036,-0.07138,-0.99562],[-0.99808,-0.01831,-0.05919],[[-0.46,0.7,0.42,0.215],[0.315,1.01,0.58,0.395],[0.61,0.5,0.8,0],[0.295,0.57,0.41,0.1525]],[-0.125,-0.19,0.9,0.315],0.015],[[-0.01966,-0.0731,-0.11343],[-0.16424,-0.09436,-0.9819],[0.98642,-0.01803,-0.16326],[[0.59,0.74,0.47,0],[0.77,0.66,0.84,0],[0.5,0.66,0.72,-0.2875],[0.01,0.64,0.37,0.035]],[-0.31,-0.15,0.64,-0.06],0]],"3scepter":[0,0,[[0.0753,0.02608,0.06292],[-0.79363,-0.59442,-0.12968],[-0.60316,0.79662,0.03983],[[0.81,0.66,0.69,-0.005],[0.81,0.79,0.66,-0.0875],[0.8,0.66,0.43,0.1175],[0.47,0.81,0.85,0]],[-0.06,-0.24,0.8,-0.24],0],[[-0.07295,-0.00022,-0.17394],[0.93155,-0.12326,-0.34208],[0.1367,0.99049,0.01535],[[0.3,1.04,0.64,0.3525],[0.865,0.96,0.78,0],[0.83,0.89,0.56,0],[0.625,0.78,0.4,0]],[0.12,-0.16,0.47,-0.45],0]],"3lotan":[0,0,[[0.02833,-0.10226,0.1661],[0.05571,0.07941,-0.99528],[-0.9982,-0.01772,-0.05729],[[-0.265,0.61,0.66,0.1],[0.22,1.01,0.53,0.1125],[0.54,0.62,0.54,0.0875],[0.78,0.17,0.26,-0.2125]],[-0.13,-0.04,0.42,0.24],0.015],[[-0.03328,-0.10639,-0.23017],[-0.02697,0.15146,-0.9881],[0.99961,-0.00335,-0.0278],[[0.75,0.63,0.53,0.2725],[0.89,0.66,0.63,0],[1.01,0.44,0.51,-0.0025],[0.95,0.11,0.49,0]],[-0.28,-0.33,0.87,-0.18],0]],"3blade":[0,1,[[0.02496,-0.03736,0.08214],[0.06424,-0.10627,-0.99226],[-0.99789,-0.01638,-0.06285],[[0.71,0.74,0.75,0.485],[0.91,0.74,0.64,0.02],[0.74,0.82,0.62,0],[0.4,0.73,0.47,-0.2625]],[-0.115,-0.04,-0.12,0.06],0],0],"3hand":[1,0,[[0.03359,-0.06891,0.11484],[-0.00543,0.05797,-0.9983],[-0.99998,0.00223,0.00557],[[-0.22,0.26,0.12,0.0625],[0.71,0.72,0.53,0.1625],[0.79,0.44,0.7,0.5],[0.685,0.35,0.5,0]],[-0.26,-0.16,0.54,-0.24],0.015],[[-0.05464,-0.08033,0.09545],[0.23635,-0.0689,-0.96922],[0.96891,0.09177,0.22976],[[0.77,0.07,0.48,-0.025],[0.89,0.19,0.13,-0.28],[1,0.06,0.14,0.0025],[1.08,0.15,0.04,0.0025]],[0.365,0.43,-0.15,-0.15],0.01]],"3khanjar":[0,1,[[0.06216,0.0552,0.02578],[-0.43453,-0.889,-0.14441],[-0.8996,0.43617,0.02181],[[0.225,1.04,0.53,0.5],[0.54,1.04,0.64,-0.265],[0.62,0.66,0.83,-0.335],[0.06,0.65,0.64,-0.0225]],[-0.1,-0.16,0.43,-0.34],0],0]};
