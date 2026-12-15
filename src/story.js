var CH_IND = {};   // npc id -> indicator function (chapters 2-3 register here)
var CH_QUESTS = {}; // chapter -> quest list
// ===== story.js — quests, dialogue scripts, interactions =====
// Scripture: World English Bible (public domain); "Yahweh" rendered as "the LORD".
var VERSES = {
  love: { ref: 'Luke 15:6', text: 'Rejoice with me, for I have found my sheep which was lost!', lesson: 'Jesus told a story about a shepherd who left 99 sheep to find the one that was lost. God loves every single person, and that includes you!' },
  joy: { ref: 'Psalm 100:1-2', text: 'Shout for joy to the LORD, all you lands! Serve the LORD with gladness. Come before his presence with singing.', lesson: 'Joy is a deep happiness that comes from knowing God loves us. We can share joy with songs and smiles!' },
  peace: { ref: 'Matthew 5:9', text: 'Blessed are the peacemakers, for they shall be called children of God.', lesson: 'A peacemaker helps people stop fighting and treat each other fairly.' },
  patience: { ref: 'Ecclesiastes 3:1', text: 'For everything there is a season, and a time for every purpose under heaven.', lesson: 'Patience means waiting calmly. Good things, like fruit on a tree, take time to grow.' },
  kindness: { ref: 'Ephesians 4:32', text: 'And be kind to one another, tender hearted, forgiving each other, just as God also in Christ forgave you.', lesson: 'Like the Good Samaritan in Jesus\' story, we show kindness when we stop and help someone who needs it.' },
  goodness: { ref: 'Galatians 6:9', text: 'Let\'s not be weary in doing good, for we will reap in due season, if we don\'t give up.', lesson: 'Goodness means doing what is right, like telling the truth and giving back what isn\'t ours, even when no one is watching.' },
  faithfulness: { ref: 'Lamentations 3:23', text: 'They are new every morning. Great is your faithfulness.', lesson: 'Being faithful means keeping your promises. God always keeps His promises to us!' },
  gentleness: { ref: 'Proverbs 15:1', text: 'A gentle answer turns away wrath, but a harsh word stirs up anger.', lesson: 'Gentle words can calm an angry heart. Speak softly and kindly, even when someone is grumpy.' },
  selfcontrol: { ref: '2 Timothy 1:7', text: 'For God didn\'t give us a spirit of fear, but of power, love, and self-control.', lesson: 'Self-control means stopping to think before we act, and waiting for the right choice instead of grabbing the first one.' }
};
function hasSeed(id) { return !!(S.seeds[id] || S.planted[id]); }
function plantedCount() { var n = 0; for (var k in S.planted) if (S.planted[k]) n++; return n; }
function hasUnplanted() { for (var k in S.seeds) if (S.seeds[k] && !S.planted[k]) return true; return false; }
function treeStage() { var n = plantedCount(); return n >= 9 ? 3 : (n >= 4 ? 2 : (n >= 1 ? 1 : 0)); }

var QUESTS = [
  { fruit: 0, title: 'The Lost Sheep', status: function () { return hasSeed('love') ? 'done' : (flag('eliAsked') || flag('sheepFollowing') ? 'active' : 'new'); },
    hint: function () { if (flag('sheepFollowing')) return 'Bring Little Dove back to Shepherd Eli in Sunny Meadow!'; if (!flag('eliAsked')) return 'Talk to Shepherd Eli in Sunny Meadow (east).'; return flag('bridgeFixed') ? 'Find Little Dove, the lost sheep, near Mirror Lake in the woods.' : 'Little Dove is across the river. Help Ezra fix the bridge first!'; } },
  { fruit: 1, title: 'A Joyful Song', status: function () { return hasSeed('joy') ? 'done' : 'new'; }, hint: function () { return 'Help Miriam at the fountain write a happy song.'; } },
  { fruit: 2, title: 'The Apple Argument', status: function () { return hasSeed('peace') ? 'done' : 'new'; }, hint: function () { return 'Help Caleb and Josh at the Apple Orchard stop arguing.'; } },
  { fruit: 3, title: 'Clocks of the Bell Tower', status: function () { return hasSeed('patience') ? 'done' : 'new'; }, hint: function () { return 'Help Tobias fix the clocks at the Bell Tower (north).'; } },
  { fruit: 4, title: 'The Hurt Traveler', status: function () { return hasSeed('kindness') ? 'done' : (flag('travelerMet') ? 'active' : 'new'); },
    hint: function () { if (!flag('travelerMet')) return 'Someone is hurt on the road to the east!'; if (!flag('innPaid')) return 'Ask Hosea at the inn (Market Lane) to help Jonah.'; return 'Visit Jonah at the inn in Market Lane.'; } },
  { fruit: 5, title: 'The Lost Coin Pouch', status: function () { return hasSeed('goodness') ? 'done' : (flag('pouchFound') || flag('silasAsked') ? 'active' : 'new'); },
    hint: function () { return flag('pouchFound') ? 'Return the coin pouch to Silas the shopkeeper.' : 'Silas the shopkeeper in Market Lane lost something. Keep your eyes open!'; } },
  { fruit: 6, title: 'A Promise to Keep', status: function () { return hasSeed('faithfulness') ? 'done' : 'new'; }, hint: function () { return 'Help Ezra the builder fix the broken bridge (west of the village).'; } },
  { fruit: 7, title: 'Grumpy Mr. Barnaby', status: function () { return hasSeed('gentleness') ? 'done' : (flag('barnabyMet') ? 'active' : 'new'); },
    hint: function () { return flag('bridgeFixed') ? 'Visit Mr. Barnaby\'s cabin in the Whispering Woods (south-west).' : 'Mr. Barnaby lives across the river. Fix the bridge first!'; } },
  { fruit: 8, title: 'Firefly Glade', status: function () { return hasSeed('selfcontrol') ? 'done' : 'new'; },
    hint: function () { return flag('bridgeFixed') ? 'Find Hannah in Firefly Glade (north part of the woods).' : 'Hannah lives across the river. Fix the bridge first!'; } }
];

function npcIndicator(n) {
  switch (n.id) {
    case 'ruth': return (!flag('metRuth') || hasUnplanted()) ? '!' : null;
    case 'eli': return hasSeed('love') ? null : (flag('sheepFollowing') ? '!' : (flag('eliAsked') ? '…' : '!'));
    case 'miriam': return hasSeed('joy') ? null : '!';
    case 'caleb': return hasSeed('peace') ? null : '!';
    case 'tobias': return hasSeed('patience') ? null : '!';
    case 'traveler': return hasSeed('kindness') ? null : ((!flag('travelerMet') || flag('innPaid')) ? '!' : '…');
    case 'hosea': return (flag('travelerMet') && !flag('innPaid')) ? '!' : null;
    case 'silas': return hasSeed('goodness') ? null : (flag('pouchFound') ? '!' : (flag('silasAsked') ? '…' : '!'));
    case 'ezra': return flag('bridgeFixed') ? null : '!';
    case 'barnaby': return hasSeed('gentleness') ? null : '!';
    case 'hannah': return hasSeed('selfcontrol') ? null : '!';
    case 'lena': return flag('lenaMet') ? null : '!';
    case 'traveler2': return hasSeed('kindness') ? null : '!';
    case 'abe': case 'abe2': case 'abe3': return ((flag('ending') && !S.flags.visited_harbor) || (flag('c2_end') && !S.flags.visited_cedar)) ? '!' : null;
  }
  if (CH_IND[n.id]) return CH_IND[n.id](n);
  return null;
}

function nextHint() {
  for (var i = 0; i < QUESTS.length; i++) if (QUESTS[i].status() !== 'done') return QUESTS[i].hint();
  return 'You found every seed!';
}

function giveSeed(id) {
  return new Promise(function (resolve) {
    S.seeds[id] = true; saveGame(); updateHUD();
    var f = null; for (var i = 0; i < FRUITS.length; i++) if (FRUITS[i].id === id) f = FRUITS[i];
    var v = VERSES[id];
    hideDialog();
    var card = openModal('seed');
    card.innerHTML = '<div class="seedreveal"><div class="glow">' + f.emoji + '</div><h2>You earned the<br>Seed of ' + f.name + '!</h2>' +
      '<p class="verse">“' + v.text + '”<br><i>' + v.ref + ' (WEB)</i></p><p>' + v.lesson + '</p><p class="small">Plant it in the Great Garden in the village!</p><button class="btn big ok">Hooray! 🌱</button></div>';
    Sound.fanfare();
    Voice.speak('You earned the seed of ' + f.name + '! ' + v.text + '. ' + v.lesson);
    Game.burst(S.px, S.py, f.color);
    onPress(card.querySelector('.ok'), function () { closeModal(); Voice.stop(); resolve(); });
  });
}

function replay(n, label, fn) {
  return ask(n, 'Want to play again and earn more ⭐ stars?', ['Yes! ' + label, 'Maybe later']).then(function (c) { if (c === 0) return fn(); });
}
var LATER = 'That\'s okay! Come back when you\'re ready.';
function me(t) { return say('me', t); }

// ---------- Talk scripts ----------
var TALK = {};
TALK.ruth = async function (n) {
  if (!flag('metRuth')) {
    await say(n, 'There you are, {name}! Welcome to the Great Garden.');
    await say(n, 'This is the Great Tree of Hopewell. It used to bloom with nine kinds of fruit!');
    await say(n, 'But it has been bare for a long, long time, and the nine garden plots are empty.');
    await say(n, 'The Bible says the fruit of the Spirit is love, joy, peace, patience, kindness, goodness, faithfulness, gentleness, and self-control.');
    await say(n, 'When we help others, those good things grow in us, like seeds! And our neighbors need help all over the valley.');
    await say(n, 'Each time you help someone, you will earn a special seed. Bring the seeds here and plant them in the garden.');
    await say(n, 'Tap the 📖 button to see your journal and map. Look for friends with a <b>!</b> above their heads!');
    setFlag('metRuth');
    return;
  }
  if (hasUnplanted()) { await say(n, 'Oh my! You have seeds! Let\'s plant them right now.'); await plantSeeds(); return; }
  if (flag('ending')) {
    if (!S.flags.visited_harbor) { await say(n, 'A letter came for you from the seaside town of Harbor Light! Their lighthouse has gone dark, and they need a helper.'); await say(n, 'Abe the wagon driver is waiting at the east end of the road. He can take you there!'); return; }
    await say(n, pick(['Look at our beautiful tree, {name}! Thank you!', 'The whole valley is singing because of you.', 'Remember: keep growing good fruit every day!', 'Abe\'s wagon can take you to visit your friends in other towns.'])); return;
  }
  var left = 9 - plantedCount();
  await say(n, left === 9 ? 'The garden is waiting for its first seed!' : 'You have planted ' + (9 - left) + ' seed' + (9 - left === 1 ? '' : 's') + '. Only ' + left + ' more to go!');
  await say(n, 'Here\'s a hint: ' + nextHint());
};

TALK.eli = async function (n) {
  if (hasSeed('love')) {
    await say(n, 'Every sheep matters to me, and every person matters to God!');
    await replay(n, 'Count sheep', function () { return challenge({ title: 'Count the Sheep', skill: 'count', need: 3 }); });
    return;
  }
  if (flag('sheepFollowing')) {
    await say(n, 'Little Dove! You found her! Oh, thank you, thank you!');
    if (!flag('eliAsked')) {
      await say(n, 'Will you help me count my flock to be sure everyone is home?');
      var r0 = await challenge({ title: 'Count the Sheep', skill: 'count', need: 3 });
      if (!r0.done) { await say(n, LATER); return; }
    }
    Game.returnSheep();
    await say(n, 'I have a hundred sheep, and when even one is lost, I go looking for it.');
    await say(n, 'Jesus told a story just like that. God never stops looking for the ones He loves.');
    await giveSeed('love');
    setFlag('eliAsked');
    return;
  }
  if (!flag('eliAsked')) {
    await say(n, 'Oh dear, oh dear. I\'m Eli, the shepherd. I take care of the sheep here in Sunny Meadow.');
    await say(n, 'I think one of my sheep wandered away! Will you help me count my flock?');
    var c = await ask(n, 'Will you help?', ['Yes, I\'ll help!', 'Not right now']);
    if (c === 1) { await say(n, LATER); return; }
    var r = await challenge({ title: 'Count the Sheep', skill: 'count', need: 3 });
    if (!r.done) { await say(n, LATER); return; }
    await say(n, 'Just as I feared. One is missing: Little Dove! She has a pink bow on her head.');
    await say(n, 'She loves the soft grass by Mirror Lake, across the river in the woods.');
    if (!flag('bridgeFixed')) await say(n, 'But the bridge is broken! Maybe Ezra the builder can fix it.');
    await say(n, 'Please bring her home, {name}!');
    setFlag('eliAsked');
    return;
  }
  await say(n, flag('bridgeFixed') ? 'Have you found Little Dove? Look by Mirror Lake in the woods!' : 'Little Dove is across the river. Ezra the builder is fixing the bridge.');
};
TALK.lostSheep = async function () {
  if (flag('sheepFollowing')) { await narrate('Little Dove is following you. Baa!'); return; }
  Sound.gem();
  await narrate('Baa! It\'s a little sheep with a pink bow. She looks lost and lonely.');
  await me('Don\'t worry, little one. Let\'s find your shepherd!');
  await narrate('The sheep will follow you now. Bring her to Shepherd Eli in Sunny Meadow!');
  setFlag('sheepFollowing');
  Game.sheepFollow();
};

TALK.miriam = async function (n) {
  if (hasSeed('joy')) {
    await say(n, 'La la la! We sang our song for the whole village! ♪');
    await replay(n, 'Rhyme time', function () { return challenge({ title: 'Rhyme Time', skill: 'rhyme', need: 4 }); });
    return;
  }
  await say(n, 'Hi! I\'m Miriam! Benny and I want to write a happy song for the whole village to sing!');
  await say(n, 'But every good song needs rhyming words, and we\'re stuck.');
  var c = await ask(n, 'Will you help us find rhymes?', ['Sure!', 'Maybe later']);
  if (c === 1) { await say(n, LATER); return; }
  var r = await challenge({ title: 'Rhyme Time', skill: 'rhyme', need: 4 });
  if (!r.done) { await say(n, LATER); return; }
  await say(n, 'Yay! Our song is ready! Listen!');
  hideDialog();
  var dur = Sound.song() || 4;
  Game.notes(41, 27, dur);
  await wait(dur * 1000 + 300);
  await say(n, 'Singing makes my heart so happy! Thank you, {name}!');
  await giveSeed('joy');
};
TALK.benny = async function (n) {
  if (!hasSeed('joy')) { await say(n, 'Miriam is the best singer in Hopewell! She needs help with rhymes.'); return; }
  await say(n, pick(['I heard there are shiny Star Gems hidden in tricky spots all over the valley!', 'Did you know Grandma Ruth can whistle like a bird?', 'Our song was SO good. I did the clapping part!']));
};

async function peaceScript(n) {
  var caleb = NPC_BY_ID.caleb, josh = NPC_BY_ID.josh;
  if (hasSeed('peace')) {
    await say(n, n.id === 'caleb' ? 'Josh and I share everything now. Well... almost everything!' : 'Being fair feels a lot better than fighting.');
    await replay(n, 'Share apples', function () { return challenge({ title: 'Fair Sharing', skill: 'share', need: 3 }); });
    return;
  }
  await say(caleb, 'These are MY apples!');
  await say(josh, 'No way! They\'re MINE! I picked them too!');
  await narrate('The brothers are arguing over a big basket of apples.');
  while (true) {
    var c = await ask('me', 'What should I do?', ['Say: "Let\'s share them fairly!"', 'Grab the apples and run!']);
    if (c === 0) break;
    await narrate('Hmm... that wouldn\'t be fair or kind. A peacemaker helps others get along. Let\'s try again.');
  }
  await say(caleb, 'Share them? But how do we make it fair?');
  await say(josh, 'Will you help us split the apples evenly?');
  var r = await challenge({ title: 'Fair Sharing', skill: 'share', need: 3 });
  if (!r.done) { await say(caleb, LATER); return; }
  await say(josh, 'Wow, now it\'s fair! Everyone gets the same.');
  await say(caleb, 'Sorry I yelled at you, Josh.');
  await say(josh, 'I\'m sorry too. Want to go climb the big tree?');
  await giveSeed('peace');
}
TALK.caleb = peaceScript;
TALK.josh = peaceScript;

TALK.tobias = async function (n) {
  if (hasSeed('patience')) {
    await say(n, 'Tick-tock! All my clocks are right on time, thanks to you.');
    await replay(n, 'Read clocks', function () { return challenge({ title: 'Clock Repair', skill: 'time', need: 4 }); });
    return;
  }
  await say(n, 'Tick-tock, tick-tock... Hello there! I\'m Tobias, the clockmaker.');
  await say(n, 'A storm knocked all my clocks out of order, and the village bell can\'t ring until I know the right times.');
  await say(n, 'Fixing clocks takes patience. You have to look carefully and not rush.');
  var c = await ask(n, 'Will you help me read the clocks?', ['I\'ll try!', 'Not now']);
  if (c === 1) { await say(n, LATER); return; }
  var r = await challenge({ title: 'Clock Repair', skill: 'time', need: 4 });
  if (!r.done) { await say(n, LATER); return; }
  await say(n, 'Patience paid off! Now... let\'s ring the bell!');
  hideDialog(); Sound.bell(); Game.notes(n.x, n.y, 2.2); await wait(2300);
  await say(n, 'Good things take time, just like fruit growing on a tree.');
  await giveSeed('patience');
};

TALK.traveler = async function (n) {
  if (hasSeed('kindness')) { await say(n, 'My ankle is all better! I\'ll never forget your kindness.'); return; }
  if (flag('innPaid')) {
    await say(n, 'Hello, friend! Hosea gave me a warm bed and a bowl of soup. My ankle feels much better.');
    await say(n, 'Lots of people walked past me on the road. But you stopped to help.');
    await say(n, 'You were just like the Good Samaritan in the story Jesus told!');
    await giveSeed('kindness');
    return;
  }
  if (flag('travelerMet')) { await say(n, 'Please ask Hosea inside the inn if I can rest there. The inn is in Market Lane, south of the village.'); return; }
  await say(n, 'Ohh... help... I tripped on a rock and hurt my ankle.');
  await say(n, 'Lots of people have walked right past me today.');
  while (true) {
    var c = await ask('me', 'What should I do?', ['Stop and help him', 'Keep walking']);
    if (c === 0) break;
    await narrate('Hmm... Jesus told a story about a man who stopped to help someone hurt on the road. Maybe we should help.');
  }
  await me('Don\'t worry! I\'ll help you.');
  await say(n, 'Thank you! My name is Jonah. Could you ask Hosea at the inn if I can stay and rest? He\'s in Market Lane.');
  await say(n, 'Here, take my coins to pay for the room.');
  setFlag('travelerMet');
};
TALK.hosea = async function (n) {
  if (flag('travelerMet') && !flag('innPaid')) {
    await say(n, 'A hurt traveler on the road? Of course he can stay here!');
    await say(n, 'He sent his coins? Let\'s count them to be sure. Will you help me count?');
    var r = await challenge({ title: 'Count the Coins', skill: 'money', need: 3 });
    if (!r.done) { await say(n, LATER); return; }
    await say(n, 'That\'s plenty! I\'ll fetch him with my cart right away.');
    hideDialog();
    setFlag('innPaid');
    refreshNPCs();
    var j = NPC_BY_ID.traveler2; if (j && LV.id === 'v_inn') Game.burst(j.x, j.y, '#ffffff');
    await narrate('Hosea brought Jonah to the inn and wrapped up his ankle.');
    await say(n, 'Go say hello to Jonah. He\'s resting right over there.');
    return;
  }
  await say(n, pick(['Welcome to the Hopewell Inn! Nice and cozy.', 'A kind word is like a warm blanket!', 'We always have room for someone who needs help.']));
  if (hasSeed('kindness')) await replay(n, 'Count coins', function () { return challenge({ title: 'Count the Coins', skill: 'money', need: 3 }); });
};
TALK.mae = async function (n) {
  await say(n, pick(['Fresh bread! Smell that? Jesus said, "I am the bread of life."', 'I bake rolls every morning before the sun comes up!', 'Sharing bread is the best way to make a friend.']));
  if (flag('travelerMet') && !flag('innPaid')) await say(n, 'A hurt traveler? Hosea at the inn will help. His inn is just down the lane.');
  var c = await ask(n, 'Want to help me count rolls for my baskets?', ['Yes! (⭐ stars)', 'No, thanks']);
  if (c === 0) await challenge({ title: 'Baker\'s Baskets', skill: 'mult', need: 3 });
};

TALK.silas = async function (n) {
  if (hasSeed('goodness')) {
    var c = await ask(n, 'Welcome back, my honest friend! What can I do for you?', ['🎩 Look at hats', '➕ Shop sums (⭐ stars)', 'Just saying hi']);
    if (c === 0) { hideDialog(); await openShop(); }
    else if (c === 1) await challenge({ title: 'Shop Sums', skill: 'wordprob', need: 3 });
    else await say(n, 'Hello to you too!');
    return;
  }
  if (flag('pouchFound')) {
    await say(n, 'My coin pouch! You found it and brought it back to me!');
    await say(n, 'Lots of people would have just kept it. That was honest and good!');
    await say(n, 'Now that I can think straight again, will you help me with my shop sums?');
    var r = await challenge({ title: 'Shop Sums', skill: 'wordprob', need: 3 });
    if (!r.done) { await say(n, LATER); return; }
    await say(n, 'Thank you! From now on, my hat shop is open for you. Spend your ⭐ stars anytime!');
    await giveSeed('goodness');
    return;
  }
  await say(n, 'Oh no, oh no! I dropped my coin pouch somewhere around the market!');
  await say(n, 'I\'m so upset I can\'t even do my sums. If you see it, would you let me know?');
  setFlag('silasAsked');
};
TALK.pouch = async function () {
  await narrate('You found a little coin pouch! It\'s full of shiny coins.');
  while (true) {
    var c = await ask('me', 'What should I do?', ['Find out who lost it', 'Keep it for myself']);
    if (c === 0) break;
    await narrate('Hmm... it doesn\'t belong to you. Someone might be sad and worried. Goodness means doing what\'s right.');
  }
  await me('I\'ll find the owner!');
  await narrate(flag('silasAsked') ? 'Silas the shopkeeper said he lost a pouch!' : 'Maybe someone in Market Lane is missing it.');
  setFlag('pouchFound');
};

TALK.ezra = async function (n) {
  if (flag('bridgeFixed')) {
    await say(n, 'A promise is like a bridge. People count on it!');
    await replay(n, 'Plank puzzles', function () { return challenge({ title: 'Bridge Planks', skill: 'place', need: 4 }); });
    return;
  }
  await say(n, 'Howdy! I\'m Ezra the builder. I promised the village I\'d fix this bridge, and I always keep my promises!');
  await say(n, 'But the storm mixed up my planks. Each plank has a number, and I need exactly the right ones.');
  var c = await ask(n, 'Will you help me find the right planks?', ['Let\'s build!', 'Maybe later']);
  if (c === 1) { await say(n, LATER); return; }
  var r = await challenge({ title: 'Bridge Planks', skill: 'place', need: 4 });
  if (!r.done) { await say(n, LATER); return; }
  hideDialog();
  await narrate('Hammer, hammer... BANG! Saw, saw... CLUNK!');
  Game.fixBridge();
  await say(n, 'The bridge is fixed! Promise kept!');
  await say(n, 'Now you can cross the river to the Whispering Woods.');
  await giveSeed('faithfulness');
};

TALK.barnaby = async function (n) {
  if (hasSeed('gentleness')) {
    await say(n, 'Come visit my flowers anytime! Just walk on the path, please. Heh heh.');
    await replay(n, 'Spell kind words', function () { return spellChallenge({ title: 'Kind Words', need: 3 }); });
    return;
  }
  setFlag('barnabyMet');
  await say(n, 'HMPH! What do YOU want? Kids are always stomping on my flowers!');
  while (true) {
    var c = await ask('me', 'What should I say?', ['Shout back: "I didn\'t do it!"', 'Say gently: "I\'m sorry. Can I help?"']);
    if (c === 1) break;
    await say(n, 'SEE? Nobody ever listens to me!');
    await narrate('Hmm... harsh words made him even grumpier. Let\'s try a gentle answer.');
  }
  await say(n, '...Oh. Well. Nobody has asked me that in a long time.');
  await say(n, 'The wind blew the letters off my garden sign. It used to have kind words on it. Can you put them back?');
  var r = await spellChallenge({ title: 'Kind Words', need: 3 });
  if (!r.done) { await say(n, 'Hmph. Maybe later, then.'); return; }
  await say(n, 'Look at that! My sign looks wonderful again.');
  await say(n, 'I suppose I have been a bit grumpy. Thank you for being so gentle with an old man.');
  await giveSeed('gentleness');
};

TALK.hannah = async function (n) {
  if (hasSeed('selfcontrol')) {
    await say(n, 'The lamps of the valley are shining bright, thanks to you!');
    await replay(n, 'Catch fireflies', function () { return fireflyGame({ need: 6 }); });
    return;
  }
  await say(n, 'Shh... welcome to Firefly Glade. I\'m Hannah. I light the lamps of the valley with firefly glow.');
  await say(n, 'But you can only catch a firefly that shines the right answer. If you rush and grab the wrong one, it flies away!');
  await say(n, 'It takes self-control: STOP, THINK, then TAP.');
  var c = await ask(n, 'Ready to try?', ['I\'m ready!', 'Not yet']);
  if (c === 1) { await say(n, LATER); return; }
  var r = await fireflyGame({ need: 6 });
  if (!r.done) { await say(n, LATER); return; }
  await say(n, 'Wonderful! You were calm and careful. Now the lamps will glow all night long.');
  await giveSeed('selfcontrol');
};

TALK.lena = async function (n) {
  if (!flag('lenaMet')) { await say(n, 'Welcome to the Hopewell Library! I\'m Lena. Books are like windows to the whole world.'); setFlag('lenaMet'); }
  var c = await ask(n, 'What would you like to do?', ['📖 Story Time', '📚 Word Game', 'Just looking']);
  var r = null;
  if (c === 0) r = await readingChallenge(n);
  else if (c === 1) r = await challenge({ title: 'Word Game', skill: 'words', need: 4 });
  else { await say(n, 'Take your time! Reading makes your mind grow strong.'); return; }
  if (r && r.done) {
    S.bookmarks = (S.bookmarks || 0) + 1;
    if (S.bookmarks === 3) { S.stars += 5; await say(n, 'Three visits! Here is a Golden Bookmark, plus 5 bonus stars! ⭐'); }
    else await say(n, 'Well done! Come back for another one anytime.');
  }
};

// ---------- Tiles, signs, doors, plots ----------
async function plantSeeds() {
  var planted = [];
  for (var i = 0; i < FRUITS.length; i++) { var id = FRUITS[i].id; if (S.seeds[id] && !S.planted[id]) { S.planted[id] = true; S.seeds[id] = false; planted.push(i); } }
  if (!planted.length) return;
  saveGame(); updateHUD();
  hideDialog();
  Sound.bloom();
  for (var j = 0; j < planted.length; j++) { var p = POI.plots[planted[j]]; Game.burst(p[0], p[1], FRUITS[planted[j]].color); }
  await wait(900);
  var names = planted.map(function (i2) { return FRUITS[i2].name; }).join(', ');
  await narrate('You planted the Seed' + (planted.length > 1 ? 's' : '') + ' of ' + names + '! 🌱');
  var n = plantedCount();
  if (n >= 9) { await endingScene(); return; }
  if (n === 1) await narrate('Look! Tiny buds are growing on the Great Tree!');
  else if (n === 4) await narrate('The Great Tree is growing green leaves!');
  else await narrate(n + ' of 9 seeds planted. The garden is growing!');
}
async function interactTile(x, y) {
  var t = tget(x, y), key = x + ',' + y;
  if (LV.interactTile) { var handled = await LV.interactTile(x, y, t); if (handled) return; }
  if (t === T.PLOT) {
    var idx = -1; for (var i = 0; i < POI.plots.length; i++) if (POI.plots[i][0] === x && POI.plots[i][1] === y) idx = i;
    if (hasUnplanted()) { await plantSeeds(); return; }
    var f = FRUITS[idx];
    if (S.planted[f.id]) await narrate('The Seed of ' + f.name + ' ' + f.emoji + ' is growing here!');
    else await narrate('This garden plot is waiting for the Seed of ' + f.name + '.');
    return;
  }
  if (t === T.SIGN) {
    var s = SIGNS[key];
    if (s === 'practice') { await narrate('📋 The Practice Board! Practice anything you like and earn ⭐ stars.'); hideDialog(); await openPractice(); return; }
    var txt = {
      garden: 'The Great Garden of Hopewell. Plant the nine seeds and see what grows!',
      bridge: flag('bridgeFixed') ? 'West: Whispering Woods. East: Hopewell Village.' : 'BRIDGE CLOSED for repairs! Ask Ezra the builder.',
      woods: 'Whispering Woods. North: Firefly Glade. South: Barnaby\'s Cabin and Mirror Lake.',
      orchard: 'Apple Orchard. Please share!',
      tower: 'The Bell Tower. Clocks fixed by Tobias.'
    }[s] || s || 'The sign is too faded to read.';
    await narrate('📜 ' + txt);
    return;
  }
  if (t === T.DOOR) {
    var h = null; for (var k = 0; k < houses.length; k++) if (houses[k].doorX === x && houses[k].doorY === y) h = houses[k];
    var msg = { Home: 'This is your home! There\'s an adventure waiting outside.', Ruth: 'Grandma Ruth\'s cottage smells like cinnamon. She\'s out in the garden.', 'Bell Tower': 'Tick... tock... tick... tock...', Library: 'The library is quiet. Lena is right outside.', Bakery: 'Mmm, fresh bread! Mae is out front.', Inn: 'The Hopewell Inn. A cozy place to rest.', Shop: 'Silas\'s Shop. Hats, ribbons, and honey!', Barnaby: 'A little wooden cabin with flower boxes.' }[h ? h.name : ''] || 'Knock, knock!';
    await narrate(msg);
    return;
  }
  if (t === T.FOUNTAIN) { await narrate('The fountain sparkles in the sunshine. Splash!'); return; }
  if (t === T.BROKEN) { await narrate('The bridge is broken! Ezra the builder might be able to fix it.'); return; }
  if (t === T.BLOCK) { await narrate(['The Great Tree is bare and gray. It needs the nine seeds.', 'The Great Tree has tiny buds!', 'The Great Tree is green and growing!', 'The Great Tree is blooming with all nine fruits! It is very good.'][treeStage()]); return; }
  if (t === T.APPLE) { await narrate('A tree full of red apples! 🍎'); return; }
  if (t === T.BED) { await narrate('Mr. Barnaby\'s flowers are beautiful. Better not step on them!'); return; }
  var flavor = {};
  flavor[T.BOOKS] = ['So many books! Stories, songs, and facts about God\'s world.', 'A book about the stars. Another about bugs!', 'Psalms, Proverbs, and picture books, all in a row.'];
  flavor[T.OVEN] = ['The oven is toasty warm. Something smells delicious!'];
  flavor[T.FIRE] = ['The fire crackles and pops. So cozy!'];
  flavor[T.CLOCKW] = ['Tick, tock, tick, tock.'];
  flavor[T.BOARD] = ['The chalkboard says: "Be kind. Work hard. Tell the truth."'];
  flavor[T.IBED] = ['A soft, comfy bed. Maybe a nap later!'];
  flavor[T.LOGPILE] = ['A neat stack of firewood.'];
  flavor[T.HIVE] = ['Bzzzz... The bees are busy making honey.'];
  flavor[T.WELL] = ['You peek into the well. Hello-o-o! ...hello-o-o...'];
  flavor[T.CRYST] = ['The crystal glows softly, like a little star.'];
  flavor[T.PUMPKIN] = ['A big, round, orange pumpkin!'];
  flavor[T.STALL] = ['A market stall full of good things.'];
  flavor[T.TIDE] = ['A tide pool! Tiny crabs and sea snails hide in the rocks.'];
  flavor[T.BOAT] = ['A little boat bobs on the water.'];
  flavor[T.SNOWDRIFT] = ['A huge snowdrift blocks the way. You would need a shovel!'];
  flavor[T.CDOOR] = ['A glowing crystal door. It must open somehow...'];
  flavor[T.CAVE] = ['A dark cave. Brrr!'];
  if (flavor[t]) { await narrate(pick(flavor[t])); return; }
  if (t === T.COUNTER) { await narrate('A shop counter. Nobody is behind it right now.'); return; }
}
async function interactCreature(cr) {
  if (cr.id === 'lostSheep') return TALK.lostSheep();
  if (cr.onTalk) return cr.onTalk(cr);
  Game.heart(cr.x, cr.y);
  if (cr.kind === 'sheep') { Sound.tap(); await narrate(pick(['Baa!', 'Baaaa! The sheep is soft and fluffy.', 'The sheep munches some grass.'])); }
  else if (cr.kind === 'chicken') { await narrate(pick(['Bawk bawk!', 'The chicken pecks at some seeds.', 'Cluck!'])); }
  else if (cr.kind === 'cat') { await narrate(pick(['Purrrr... The cat loves being petted.', 'Mew!', 'The cat stretches in the sun.'])); }
  else if (cr.kind === 'goat') { await narrate(pick(['Maa-aa! The goat nibbles your sleeve.', 'The goat wants a snack.', 'Maaa!'])); }
  else if (cr.kind === 'crab') { await narrate(pick(['The crab scuttles sideways. Click, click!', 'Pinch pinch! The little crab waves its claws.'])); }
  else if (cr.kind === 'horse') { await narrate(pick(['Neigh! The horse swishes its tail.', 'The horse nuzzles your hand.'])); }
  else if (cr.kind === 'dog') { await narrate(pick(['Woof! The dog wags its tail.', 'The dog gives you a big lick!'])); }
  else if (cr.kind === 'pelican') { await narrate('The pelican flaps its big wings.'); }
}

async function endingScene() {
  hideDialog();
  Game.gather([[27, 18], [27, 20], [28, 22], [32, 22], [33, 21], [33, 18], [26, 22], [34, 22], [29, 23], [31, 23], [26, 25], [35, 25], [30, 27], [28, 27], [32, 27]]);
  Sound.bloom();
  Game.confetti(POI.treeX + 1, POI.treeY);
  await wait(1200);
  await narrate('The ground rumbles... the branches stretch... and the Great Tree BLOOMS with all nine fruits!');
  var ruth = NPC_BY_ID.ruth;
  await say(ruth, 'Oh, {name}! Look at it! The Great Tree is more beautiful than ever!');
  await say(ruth, 'The Bible says a person who loves God is "like a tree planted by the streams of water, that produces its fruit in its season." (Psalm 1:3)');
  await say(ruth, 'You showed love, joy, peace, patience, kindness, goodness, faithfulness, gentleness, and self-control.');
  await say(ruth, 'That good fruit grew in YOU, and now the whole valley is blessed!');
  await say(NPC_BY_ID.miriam, 'Let\'s sing our song for the celebration!');
  hideDialog();
  var d = Sound.song() || 4; Game.notes(30, 22, d); await wait(d * 1000 + 300);
  setFlag('ending');
  var total = 0, right = 0; for (var k in S.stats) { total += S.stats[k].a; right += S.stats[k].c; }
  var card = openModal('seed');
  card.innerHTML = '<div class="seedreveal"><div class="glow">🌳</div><h2>Chapter 1 Complete!</h2><p>' + esc(S.name) + ' planted all nine seeds and brought the Great Tree back to life!</p>' +
    '<p class="big">' + FRUITS.map(function (f) { return f.emoji; }).join(' ') + '</p><p>You answered <b>' + right + '</b> questions right on the first try and earned <b>⭐ ' + S.stars + '</b> stars.</p>' +
    '<p class="small">Chapter 2 is unlocked! Find Abe\'s wagon at the east end of the road.</p><button class="btn big ok">Keep playing!</button></div>';
  Voice.speak('The End, for now! You brought the Great Tree back to life!');
  await new Promise(function (res) { onPress(card.querySelector('.ok'), function () { closeModal(); res(); }); });
  Game.ungather();
  await say(ruth, 'Oh! And a letter just came for you from the seaside town of Harbor Light. Their lighthouse has gone dark!');
  await say(ruth, 'Abe the wagon driver is waiting at the east end of the road. Go when you are ready, {name}!');
}

async function introScene() {
  await narrate('Long ago, God made a beautiful world. "God saw everything that he had made, and, behold, it was very good." (Genesis 1:31)');
  await narrate('In the little valley of Hopewell, the Great Tree used to bloom with nine wonderful fruits.');
  await narrate('But now its branches are bare, and Grandma Ruth needs your help, {name}!');
  await narrate('Tap the ground to walk, or use the arrow buttons. Tap a person to talk. Find Grandma Ruth in the village garden!');
}
