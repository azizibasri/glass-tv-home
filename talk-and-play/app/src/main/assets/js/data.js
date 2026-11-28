/* Talk & Play — curriculum data: vocabulary, characters, 10 worlds and 100 levels (blueprint sections 2–6). */
'use strict';

/* Vocabulary: id -> [emoji, English, Bahasa Malaysia, optional sound the item makes] */
const VOCAB_RAW = {
  // Sound Garden
  toto: ['🐯', 'Toto', 'Toto'], ball: ['⚽', 'Ball', 'Bola'], flower: ['🌸', 'Flower', 'Bunga'],
  drum: ['🥁', 'Drum', 'Gendang', 'boom boom'], star: ['⭐', 'Star', 'Bintang'],
  hello: ['👋', 'Hello', 'Helo'], bye: ['🚶', 'Goodbye', 'Selamat tinggal'],
  dog: ['🐶', 'Dog', 'Anjing', 'Woof woof!'], cat: ['🐱', 'Cat', 'Kucing', 'Meow meow!'],
  cow: ['🐮', 'Cow', 'Lembu', 'Moooo!'], duck: ['🦆', 'Duck', 'Itik', 'Quack quack!'],
  bird: ['🐦', 'Bird', 'Burung', 'Tweet tweet!'], fish: ['🐟', 'Fish', 'Ikan', 'Blub blub!'],
  sheep: ['🐑', 'Sheep', 'Biri-biri', 'Baa baa!'],
  ba: ['🫧', 'ba', 'ba'], ma: ['🫧', 'ma', 'ma'], pa: ['🫧', 'pa', 'pa'], da: ['🫧', 'da', 'da'],
  oo: ['😮', 'oooo', 'oooo'], ah: ['😃', 'aaah', 'aaah'], ee: ['😁', 'eeee', 'eeee'], mm: ['😋', 'mmmm', 'mmmm'],
  bell: ['🔔', 'Bell', 'Loceng', 'ding ding'], piano: ['🎹', 'Piano', 'Piano', 'la la la'],
  guitar: ['🎸', 'Guitar', 'Gitar', 'strum strum'], trumpet: ['🎺', 'Trumpet', 'Trompet', 'toot toot'],
  // Word Village
  mama: ['👩', 'Mama', 'Ibu'], papa: ['👨', 'Papa', 'Ayah'], baby: ['👶', 'Baby', 'Bayi'],
  head: ['🙆', 'Head', 'Kepala'], hand: ['✋', 'Hand', 'Tangan'], nose: ['👃', 'Nose', 'Hidung'], eyes: ['👀', 'Eyes', 'Mata'],
  apple: ['🍎', 'Apple', 'Epal'], banana: ['🍌', 'Banana', 'Pisang'], orange: ['🍊', 'Orange', 'Oren'],
  car: ['🚗', 'Car', 'Kereta', 'vroom vroom'], teddy: ['🧸', 'Teddy', 'Teddy'], blocks: ['🧱', 'Blocks', 'Blok'],
  rice: ['🍚', 'Rice', 'Nasi'], bread: ['🍞', 'Bread', 'Roti'], milk: ['🥛', 'Milk', 'Susu'], egg: ['🥚', 'Egg', 'Telur'],
  shirt: ['👕', 'Shirt', 'Baju'], shoes: ['👟', 'Shoes', 'Kasut'], hat: ['🧢', 'Hat', 'Topi'],
  red: ['🔴', 'Red', 'Merah'], blue: ['🔵', 'Blue', 'Biru'], yellow: ['🟡', 'Yellow', 'Kuning'], green: ['🟢', 'Green', 'Hijau'],
  cup: ['☕', 'Cup', 'Cawan'], spoon: ['🥄', 'Spoon', 'Sudu'], chair: ['🪑', 'Chair', 'Kerusi'], bag: ['🎒', 'Bag', 'Beg'],
  // Little Needs Town / core AAC words
  water: ['💧', 'Water', 'Air'], food: ['🍽️', 'Food', 'Makanan'], toy: ['🧸', 'Toy', 'Mainan'],
  drink: ['🥤', 'Drink', 'Minum'], eat: ['😋', 'Eat', 'Makan'], more: ['➕', 'More', 'Lagi'],
  stop: ['✋', 'Stop', 'Berhenti'], help: ['🙋', 'Help', 'Tolong'], yes: ['👍', 'Yes', 'Ya'], no: ['👎', 'No', 'Tidak'],
  finished: ['✅', 'Finished', 'Sudah'], like: ['❤️', 'Like', 'Suka'], break: ['🛋️', 'Break', 'Rehat'],
  toilet: ['🚽', 'Toilet', 'Tandas'], home: ['🏠', 'Home', 'Rumah'], want: ['🤲', 'Want', 'Mahu'],
  shop: ['🏪', 'Shop', 'Kedai'], juice: ['🧃', 'Juice', 'Jus'], cookie: ['🍪', 'Cookie', 'Biskut'],
  // Action Jungle
  run: ['🏃', 'Run', 'Lari'], jump: ['🦘', 'Jump', 'Lompat'], sleep: ['😴', 'Sleep', 'Tidur'],
  walk: ['🚶', 'Walk', 'Jalan'], clap: ['👏', 'Clap', 'Tepuk'], wash: ['🧼', 'Wash', 'Basuh'],
  open: ['📭', 'Open', 'Buka'], close: ['📪', 'Close', 'Tutup'], wave: ['👋', 'Wave', 'Lambai'],
  // Discovery Park
  box: ['📦', 'Box', 'Kotak'], big: ['🐘', 'Big', 'Besar'], small: ['🐭', 'Small', 'Kecil'],
  up: ['⬆️', 'Up', 'Atas'], down: ['⬇️', 'Down', 'Bawah'], in: ['📥', 'In', 'Dalam'], out: ['📤', 'Out', 'Luar'],
  tree: ['🌳', 'Tree', 'Pokok'], kite: ['🪁', 'Kite', 'Layang-layang'], balloon: ['🎈', 'Balloon', 'Belon'],
  // Talking Treehouse
  my: ['🙋', 'My', 'Saya punya'], come: ['🫴', 'Come', 'Mari'], door: ['🚪', 'Door', 'Pintu'], happy: ['😊', 'Happy', 'Gembira'],
  // Feelings Island
  sad: ['😢', 'Sad', 'Sedih'], angry: ['😠', 'Angry', 'Marah'], scared: ['😨', 'Scared', 'Takut'],
  tired: ['🥱', 'Tired', 'Penat'], sick: ['🤒', 'Sick', 'Sakit'], dislike: ['😖', "Don't like", 'Tak suka'],
  // Friendship City
  thanks: ['🙏', 'Thank you', 'Terima kasih'], please: ['🥺', 'Please', 'Tolong'],
  myturn: ['☝️', 'My turn', 'Giliran saya'], yourturn: ['👉', 'Your turn', 'Giliran awak'],
  play: ['🤹', "Let's play", 'Jom main'], fine: ['😊', "I'm fine", 'Saya sihat'], friend: ['🧒', 'Friend', 'Kawan'],
  // Sentence Castle
  spilled: ['🫗', 'The milk spilled', 'Susu tumpah'], popped: ['🎈', 'The balloon popped', 'Belon meletup'],
  rain: ['🌧️', 'It is raining', 'Hujan turun'], fell: ['🧱', 'The blocks fell down', 'Blok jatuh'],
  // Real-Life Adventure World
  school: ['🏫', 'School', 'Sekolah'], teacher: ['🧑‍🏫', 'Teacher', 'Cikgu'], book: ['📚', 'Book', 'Buku'],
  pencil: ['✏️', 'Pencil', 'Pensel'], slide: ['🛝', 'Slide', 'Gelongsor'], swing: ['🎠', 'Swing', 'Buaian'],
  sand: ['🏖️', 'Sand', 'Pasir'], noodles: ['🍜', 'Noodles', 'Mi'], icecream: ['🍦', 'Ice cream', 'Ais krim'],
  trolley: ['🛒', 'Trolley', 'Troli'], tummy: ['🤢', 'Tummy', 'Perut'], ear: ['👂', 'Ear', 'Telinga'],
  tooth: ['🦷', 'Tooth', 'Gigi'], wake: ['🌅', 'Wake up', 'Bangun'], brush: ['🪥', 'Brush teeth', 'Gosok gigi'],
  bath: ['🛁', 'Bath', 'Mandi'], breakfast: ['🍳', 'Breakfast', 'Sarapan'], bed: ['🛏️', 'Bed', 'Katil'],
  tv: ['📺', 'TV', 'TV'], light: ['💡', 'Light', 'Lampu'], hug: ['🤗', 'Hug', 'Peluk'],
  doctor: ['🩺', 'Doctor', 'Doktor'], restaurant: ['🍽️', 'Restaurant', 'Restoran'], supermarket: ['🛒', 'Supermarket', 'Pasar raya'],
  playground: ['🛝', 'Playground', 'Taman permainan'], trophy: ['🏆', 'Hooray', 'Hore'],
};

/* New words that come with clay pictures from the family's own artwork. */
Object.assign(VOCAB_RAW, {
  grapes: ['🍇', 'Grapes', 'Anggur'], strawberry: ['🍓', 'Strawberry', 'Strawberi'], pineapple: ['🍍', 'Pineapple', 'Nanas'],
  durian: ['🟢', 'Durian', 'Durian'], watermelon: ['🍉', 'Watermelon', 'Tembikai'], peach: ['🍑', 'Peach', 'Pic'], pear: ['🍐', 'Pear', 'Pear'],
  mango: ['🥭', 'Mango', 'Mangga'], avocado: ['🥑', 'Avocado', 'Avokado'], pumpkin: ['🎃', 'Pumpkin', 'Labu'],
  pizza: ['🍕', 'Pizza', 'Piza'], burger: ['🍔', 'Burger', 'Burger'], fries: ['🍟', 'Fries', 'Kentang goreng'], lollipop: ['🍭', 'Lollipop', 'Lolipop'],
  lion: ['🦁', 'Lion', 'Singa', 'Roar!'], panda: ['🐼', 'Panda', 'Panda'], owl: ['🦉', 'Owl', 'Burung hantu', 'Hoo hoo!'],
  giraffe: ['🦒', 'Giraffe', 'Zirafah'], zebra: ['🦓', 'Zebra', 'Kuda belang'], penguin: ['🐧', 'Penguin', 'Penguin'],
  frog: ['🐸', 'Frog', 'Katak', 'Ribbit ribbit!'], turtle: ['🐢', 'Turtle', 'Penyu'], crocodile: ['🐊', 'Crocodile', 'Buaya', 'Snap snap!'],
  pig: ['🐷', 'Pig', 'Babi', 'Oink oink!'], horse: ['🐴', 'Horse', 'Kuda', 'Neigh!'], goat: ['🐐', 'Goat', 'Kambing', 'Meh meh!'],
  rabbit: ['🐰', 'Rabbit', 'Arnab'], gorilla: ['🦍', 'Gorilla', 'Gorila'], peacock: ['🦚', 'Peacock', 'Merak'],
  kangaroo: ['🦘', 'Kangaroo', 'Kanggaru'], koala: ['🐨', 'Koala', 'Koala'], flamingo: ['🦩', 'Flamingo', 'Flamingo'],
  camel: ['🐫', 'Camel', 'Unta'], hippo: ['🦛', 'Hippo', 'Badak air'], fox: ['🦊', 'Fox', 'Musang'],
  octopus: ['🐙', 'Octopus', 'Sotong kurita'], crab: ['🦀', 'Crab', 'Ketam'],
  sun: ['☀️', 'Sun', 'Matahari'], moon: ['🌕', 'Moon', 'Bulan'], cloud: ['☁️', 'Cloud', 'Awan'],
  elephant: ['🐘', 'Elephant', 'Gajah', 'Pawoo!'], rhino: ['🦏', 'Rhino', 'Badak'], donkey: ['🫏', 'Donkey', 'Keldai', 'Hee-haw!'],
  monkey: ['🐒', 'Monkey', 'Monyet', 'Ooh ooh ah ah!'], sloth: ['🦥', 'Sloth', 'Sloth'], squirrel: ['🐿️', 'Squirrel', 'Tupai'],
  hedgehog: ['🦔', 'Hedgehog', 'Landak'], seal: ['🦭', 'Seal', 'Anjing laut'], raccoon: ['🦝', 'Raccoon', 'Rakun'],
  lemon: ['🍋', 'Lemon', 'Limau'], blueberry: ['🫐', 'Blueberry', 'Beri biru'], dragonfruit: ['🐉', 'Dragon fruit', 'Buah naga'],
  coconut: ['🥥', 'Coconut', 'Kelapa'], fig: ['🟣', 'Fig', 'Buah tin'], pomegranate: ['🔴', 'Pomegranate', 'Delima'], greenapple: ['🍏', 'Green apple', 'Epal hijau'],
  candy: ['🍬', 'Sweets', 'Gula-gula'], peace: ['✌️', 'Peace', 'Damai'], storm: ['⛈️', 'Storm', 'Ribut'], alien: ['👽', 'Alien', 'Makhluk asing'],
  robot: ['🤖', 'Robot', 'Robot'], gift: ['🎁', 'Present', 'Hadiah'], fire: ['🔥', 'Fire', 'Api'],
});
const VOCAB = {};
for (const [id, v] of Object.entries(VOCAB_RAW)) VOCAB[id] = { id, e: v[0], en: v[1], ms: v[2], snd: v[3] || null };
/* Clay pictures cut from the family's artwork (assets/img/<id>.webp); other words keep their emoji. */
const SPRITES = new Set(['alien', 'apple', 'avocado', 'balloon', 'banana', 'big', 'bird', 'blocks', 'blueberry', 'burger', 'camel', 'candy', 'cat', 'cloud', 'coconut', 'cookie', 'cow', 'crab', 'crocodile', 'donkey', 'dragonfruit', 'duck', 'durian', 'elephant', 'fig', 'fire', 'flamingo', 'fox', 'fries', 'frog', 'gift', 'giraffe', 'goat', 'gorilla', 'grapes', 'greenapple', 'hedgehog', 'hippo', 'horse', 'kangaroo', 'koala', 'lemon', 'lion', 'lollipop', 'mango', 'monkey', 'moon', 'octopus', 'orange', 'owl', 'panda', 'peace', 'peach', 'peacock', 'pear', 'penguin', 'pig', 'pineapple', 'pizza', 'pomegranate', 'pumpkin', 'rabbit', 'raccoon', 'rain', 'rhino', 'robot', 'seal', 'sheep', 'sleep', 'sloth', 'squirrel', 'star', 'storm', 'strawberry', 'sun', 'teddy', 'turtle', 'water', 'watermelon', 'yes', 'zebra']);
/* The five friends are clay figures too (assets/img/char-<kind>.webp). */
const CHAR_IMG = new Set(['toto', 'mimi', 'bobo', 'kiki', 'lala']);

/* Two-word combinations: BM word order differs, so each phrase carries both languages. */
const PHRASES = {
  'more+milk': ['More milk', 'Susu lagi'], 'big+ball': ['Big ball', 'Bola besar'], 'red+car': ['Red car', 'Kereta merah'],
  'eat+apple': ['Eat apple', 'Makan epal'], 'want+ball': ['Want ball', 'Nak bola'], 'my+toy': ['My toy', 'Mainan saya'],
  'happy+baby': ['Happy baby', 'Bayi gembira'], 'papa+come': ['Daddy come', 'Ayah mari'], 'open+door': ['Open door', 'Buka pintu'],
};

/* Sentence starters for Sentence Castle and Real-Life World. {x} = the chosen word, lower-case. */
const STARTERS = {
  want: { en: 'I want {x}', ms: 'Saya mahu {x}', e: '🤲' },
  see: { en: 'I see a {x}', ms: 'Saya nampak {x}', e: '👁️' },
  like: { en: 'I like {x}', ms: 'Saya suka {x}', e: '❤️' },
  have: { en: 'I have a {x}', ms: 'Saya ada {x}', e: '🫴' },
  am: { en: 'I am {x}', ms: 'Saya {x}', e: '🙋' },
  where: { en: 'Where is the {x}?', ms: 'Di mana {x}?', e: '📍' },
  what: { en: 'What is this? It is a {x}.', ms: 'Apa ini? Ini {x}.', e: '❓' },
  who: { en: 'Who is that? That is {x}.', ms: 'Siapa itu? Itu {x}.', e: '🧑' },
  happened: { en: 'What happened? {X}!', ms: 'Apa jadi? {X}!', e: '💥' },
  hurts: { en: 'My {x} hurts', ms: '{X} saya sakit', e: '🤕' },
  need: { en: 'I need {x}', ms: 'Saya perlukan {x}', e: '🙏' },
  play: { en: "Let's play on the {x}", ms: 'Jom main {x}', e: '🤹' },
  can: { en: 'Can I have {x}, please?', ms: 'Boleh saya dapat {x}?', e: '🥺' },
  feel: { en: 'I feel {x}', ms: 'Saya rasa {x}', e: '💭' },
  then: { en: 'First I {x}', ms: 'Mula-mula saya {x}', e: '🗓️' },
};

/* The permanent AAC board (blueprint section 5). */
const AAC_CORE = ['drink', 'eat', 'more', 'stop', 'help', 'yes', 'no', 'finished', 'like', 'break', 'toilet', 'home'];
const AAC_EXTRA = ['want', 'happy', 'sad', 'tired', 'sick', 'play', 'water', 'milk', 'mama', 'papa', 'hug', 'dislike'];

/* Characters (blueprint section 2). Art is drawn in art.js. */
const CHARACTERS = {
  toto: { en: 'Toto the Tiger', ms: 'Toto si Harimau', role: { en: 'Main learning companion', ms: 'Kawan belajar utama' }, mood: 'Friendly' },
  mimi: { en: 'Mimi the Rabbit', ms: 'Mimi si Arnab', role: { en: 'Words and vocabulary', ms: 'Perkataan dan kosa kata' }, mood: 'Playful' },
  bobo: { en: 'Bobo the Bear', ms: 'Bobo si Beruang', role: { en: 'Feelings and emotions', ms: 'Perasaan dan emosi' }, mood: 'Gentle' },
  kiki: { en: 'Kiki the Monkey', ms: 'Kiki si Monyet', role: { en: 'Actions and imitation', ms: 'Aksi dan tiruan' }, mood: 'Funny' },
  lala: { en: 'Lala the Elephant', ms: 'Lala si Gajah', role: { en: 'Listening and instructions', ms: 'Mendengar dan arahan' }, mood: 'Calm' },
};

/* Worlds (blueprint section 3). host = the friend who guides that world. */
const WORLDS = [
  { n: 1, en: 'Sound Garden', ms: 'Taman Bunyi', sub: { en: 'Sound awareness and early vocal exploration', ms: 'Kesedaran bunyi dan penerokaan vokal awal' }, color: '#16B5B0', land: '#3FD46A', deco: ['🌸', '🎵', '🌷'], icon: '🎶', host: 'toto', sky: ['#2F5BFF', '#8DEBFF'] },
  { n: 2, en: 'Word Village', ms: 'Kampung Perkataan', sub: { en: 'First vocabulary and familiar objects', ms: 'Kosa kata pertama dan objek biasa' }, color: '#FF4D6D', land: '#56D84E', deco: ['🏡', '🍎', '🧸'], icon: '🏘️', host: 'mimi', sky: ['#FF5C9A', '#FFD3A8'] },
  { n: 3, en: 'Little Needs Town', ms: 'Pekan Keperluan Kecil', sub: { en: 'Functional requests, choices and boundaries', ms: 'Permintaan, pilihan dan batasan' }, color: '#8A4DFF', land: '#5BD46E', deco: ['🏪', '💧', '🍪'], icon: '🏪', host: 'toto', sky: ['#6A3CFF', '#CDB8FF'] },
  { n: 4, en: 'Action Jungle', ms: 'Hutan Aksi', sub: { en: 'Understanding action words', ms: 'Memahami perkataan aksi' }, color: '#18A64A', land: '#2FC24C', deco: ['🌴', '🐒', '🌿'], icon: '🌴', host: 'kiki', sky: ['#0BA07E', '#A3F7CF'] },
  { n: 5, en: 'Discovery Park', ms: 'Taman Penemuan', sub: { en: 'Receptive language and simple instructions', ms: 'Bahasa reseptif dan arahan mudah' }, color: '#1E88FF', land: '#55D65A', deco: ['🎡', '🪁', '🌳'], icon: '🎡', host: 'lala', sky: ['#1E5BFF', '#A3DCFF'] },
  { n: 6, en: 'Talking Treehouse', ms: 'Rumah Pokok Bercakap', sub: { en: 'Meaningful two-word combinations', ms: 'Gabungan dua perkataan bermakna' }, color: '#FF9418', land: '#4CCB52', deco: ['🌳', '🪜', '🍃'], icon: '🌳', host: 'mimi', sky: ['#FF7A1A', '#FFE08A'] },
  { n: 7, en: 'Feelings Island', ms: 'Pulau Perasaan', sub: { en: 'Emotions, comfort and preferences', ms: 'Emosi, keselesaan dan pilihan' }, color: '#FF3FA4', land: '#FF8CC6', deco: ['🏝️', '💗', '🌺'], icon: '💗', host: 'bobo', sky: ['#E0389A', '#FFC0E4'] },
  { n: 8, en: 'Friendship City', ms: 'Bandar Persahabatan', sub: { en: 'Social communication and play', ms: 'Komunikasi sosial dan bermain' }, color: '#3D5AFE', land: '#5AD06A', deco: ['🏙️', '🤝', '🎈'], icon: '🏙️', host: 'toto', sky: ['#3446E0', '#B2BEFF'] },
  { n: 9, en: 'Sentence Castle', ms: 'Istana Ayat', sub: { en: 'Expanding messages and simple stories', ms: 'Mengembangkan mesej dan cerita mudah' }, color: '#9B3DFF', land: '#66D87A', deco: ['🏰', '📜', '👑'], icon: '🏰', host: 'lala', sky: ['#5B21C9', '#D9B0FF'] },
  { n: 10, en: 'Real-Life Adventure World', ms: 'Dunia Pengembaraan Sebenar', sub: { en: 'Everyday communication contexts', ms: 'Komunikasi dalam kehidupan harian' }, color: '#00B894', land: '#45D66B', deco: ['🗺️', '🏫', '🛒'], icon: '🗺️', host: 'toto', sky: ['#009E9E', '#A6F7E5'] },
];

/*
 * Levels. Every level runs the 7-step structure (welcome, listen, explore, communicate, play, celebrate,
 * parent activity). `w` are the model words; `m` is the play mode with its options:
 *   explore  tap to hear (style: bubble | music | card)
 *   find     find the named one among choices (ask: word | sound | hidden | size | pos)
 *   imitate  the host models actions, the child may copy (or not)
 *   request  ask for something with the AAC buttons in a little scene
 *   combo    build a two-word phrase
 *   builder  free word builder
 *   starter  sentence starter + any choice (expressive, every choice is right)
 *   sequence put pictures in order
 *   drag     put an item in / take it out of a box
 */
const L = (t, tm, act, actm, w, m, o) => ({ t, tm, act, actm, w, m, o: o || {} });

const LEVELS = [
  // World 1: Sound Garden (1–10)
  L('Meet Toto', 'Kenali Toto', 'Explore Toto through touch and interaction', 'Teroka Toto melalui sentuhan', ['toto'], 'explore', { i: ['toto', 'ball', 'flower', 'star'], style: 'card' }),
  L('Hello Friend', 'Helo Kawan', 'Understand hello and goodbye', 'Faham helo dan selamat tinggal', ['hello', 'bye'], 'find', { i: ['hello', 'bye'], t: 'hello', rounds: ['hello', 'bye'],
    q: { hello: { en: 'Mimi is coming to visit! What do we say?', ms: 'Mimi datang melawat! Apa kita cakap?' }, bye: { en: 'Mimi is going home now. What do we say?', ms: 'Mimi nak balik sekarang. Apa kita cakap?' } } }),
  L('Listen to Animals', 'Dengar Haiwan', 'Explore dog, cat and cow sounds', 'Teroka bunyi anjing, kucing dan lembu', ['dog', 'cat', 'cow'], 'find', { i: ['dog', 'cat', 'cow'], t: 'cow', ask: 'sound' }),
  L('Bubble Sounds', 'Bunyi Buih', 'Listen to ba, ma, pa and other syllables', 'Dengar ba, ma, pa dan suku kata lain', ['ba', 'ma', 'pa'], 'explore', { i: ['ba', 'ma', 'pa', 'da', 'ba', 'ma'], style: 'bubble' }),
  L('Funny Mouth Sounds', 'Bunyi Mulut Lucu', 'Explore simple lip and mouth sounds', 'Teroka bunyi bibir dan mulut', ['oo', 'ah', 'ee', 'mm'], 'explore', { i: ['oo', 'ah', 'ee', 'mm'], style: 'card' }),
  L('Musical Garden', 'Taman Muzik', 'Explore gentle musical sounds', 'Teroka bunyi muzik yang lembut', ['drum', 'bell', 'piano', 'guitar'], 'explore', { i: ['drum', 'bell', 'piano', 'guitar', 'trumpet'], style: 'music' }),
  L('Sound Matching', 'Padan Bunyi', 'Match familiar sounds to pictures', 'Padankan bunyi dengan gambar', ['duck', 'dog', 'pig'], 'find', { i: ['duck', 'dog', 'pig', 'frog'], t: 'duck', ask: 'sound', rounds: ['duck', 'pig', 'frog', 'dog'] }),
  L('Where Is the Sound?', 'Di Mana Bunyi?', 'Find an object associated with a sound', 'Cari objek yang berbunyi', ['bird', 'drum', 'car'], 'find', { i: ['bird', 'drum', 'car'], t: 'bird', ask: 'hidden', rounds: ['bird', 'car'] }),
  L('Copy Toto', 'Tiru Toto', 'Optional sound and action imitation', 'Tiru bunyi dan aksi (pilihan)', ['clap', 'wave', 'jump'], 'imitate', { i: ['clap', 'wave', 'jump'] }),
  L('My First Adventure', 'Pengembaraan Pertama', 'Review and celebrate communication', 'Ulang kaji dan raikan komunikasi', ['dog', 'cat', 'hello'], 'find', { i: ['dog', 'cat', 'drum', 'hello'], t: 'cat', rounds: ['cat', 'drum', 'hello'] }),

  // World 2: Word Village (11–20)
  L('My Family', 'Keluarga Saya', 'Mama, Papa, baby', 'Ibu, Ayah, bayi', ['mama', 'papa', 'baby'], 'find', { i: ['mama', 'papa', 'baby'], t: 'baby', rounds: ['baby', 'mama', 'papa'] }),
  L('My Body', 'Badan Saya', 'Head, hand, nose, eyes', 'Kepala, tangan, hidung, mata', ['head', 'hand', 'nose', 'eyes'], 'find', { i: ['head', 'hand', 'nose', 'eyes'], t: 'nose', rounds: ['nose', 'hand', 'eyes'] }),
  L('Fruit Basket', 'Bakul Buah', 'Apple, banana, orange', 'Epal, pisang, oren', ['apple', 'banana', 'orange'], 'drag', { i: ['apple', 'banana', 'orange', 'grapes', 'strawberry'], box: 'basket', dir: 'in' }),
  L('Animal Friends', 'Kawan Haiwan', 'Cat, dog, bird, fish', 'Kucing, anjing, burung, ikan', ['cat', 'dog', 'bird', 'fish'], 'find', { i: ['cat', 'dog', 'bird', 'fish'], t: 'fish', rounds: ['fish', 'bird', 'cat'] }),
  L('My Toys', 'Mainan Saya', 'Ball, car, teddy, blocks', 'Bola, kereta, teddy, blok', ['ball', 'car', 'teddy', 'blocks'], 'drag', { i: ['ball', 'car', 'teddy', 'blocks'], box: 'toybox', dir: 'in' }),
  L('Food Time', 'Masa Makan', 'Rice, bread, milk, egg', 'Nasi, roti, susu, telur', ['rice', 'bread', 'milk', 'egg'], 'find', { i: ['rice', 'bread', 'milk', 'egg'], t: 'milk', rounds: ['milk', 'egg', 'rice'] }),
  L('My Clothes', 'Pakaian Saya', 'Shirt, shoes, hat', 'Baju, kasut, topi', ['shirt', 'shoes', 'hat'], 'find', { i: ['shirt', 'shoes', 'hat'], t: 'hat', rounds: ['hat', 'shoes', 'shirt'] }),
  L('Beautiful Colours', 'Warna Cantik', 'Red, blue, yellow, green', 'Merah, biru, kuning, hijau', ['red', 'blue', 'yellow', 'green'], 'find', { i: ['red', 'blue', 'yellow', 'green'], t: 'blue', rounds: ['blue', 'red', 'green', 'yellow'] }),
  L('Everyday Objects', 'Barang Harian', 'Cup, spoon, chair, bag', 'Cawan, sudu, kerusi, beg', ['cup', 'spoon', 'chair', 'bag'], 'find', { i: ['cup', 'spoon', 'chair', 'bag'], t: 'spoon', rounds: ['spoon', 'bag', 'cup'] }),
  L('Word Treasure Hunt', 'Memburu Harta Kata', 'Identify familiar vocabulary', 'Kenal pasti kosa kata biasa', ['apple', 'ball', 'shoes'], 'find', { i: ['apple', 'ball', 'shoes', 'grapes', 'cat', 'star'], t: 'ball', ask: 'hidden', rounds: ['ball', 'apple', 'star'] }),

  // World 3: Little Needs Town (21–30)
  L('I Want Water', 'Saya Mahu Air', 'Request water', 'Minta air', ['water'], 'request', { t: 'drink', gift: 'water', btn: ['drink', 'eat', 'more', 'help'] }),
  L('I Want Food', 'Saya Mahu Makanan', 'Request food', 'Minta makanan', ['food'], 'request', { t: 'eat', gift: 'cookie', btn: ['eat', 'drink', 'more', 'help'] }),
  L('I Want Toys', 'Saya Mahu Mainan', 'Request a preferred toy', 'Minta mainan kegemaran', ['toy', 'ball', 'car'], 'starter', { s: 'want', i: ['ball', 'car', 'teddy', 'blocks'] }),
  L('More Please', 'Lagi, Tolong', 'Communicate MORE', 'Sampaikan LAGI', ['more'], 'request', { t: 'more', gift: 'cookie', btn: ['more', 'finished', 'help', 'stop'], repeat: 3 }),
  L('All Finished', 'Sudah Habis', 'Communicate FINISHED', 'Sampaikan SUDAH', ['finished'], 'request', { t: 'finished', gift: 'trophy', btn: ['finished', 'more', 'help', 'stop'], scene: 'finish' }),
  L('Help Me', 'Tolong Saya', 'Request HELP', 'Minta TOLONG', ['help'], 'request', { t: 'help', gift: 'juice', btn: ['help', 'more', 'stop', 'no'], scene: 'stuck' }),
  L('Yes or No', 'Ya atau Tidak', 'Express agreement and refusal', 'Setuju dan menolak', ['yes', 'no'], 'yesno', { i: ['apple', 'shoes', 'cookie', 'sock'] }),
  L('Choose Your Favourite', 'Pilih Kegemaran', 'Choose between two options', 'Pilih antara dua', ['like'], 'choice', { pairs: [['apple', 'banana'], ['durian', 'watermelon'], ['lemon', 'mango'], ['lion', 'panda']] }),
  L('Stop Please', 'Berhenti, Tolong', 'Communicate STOP', 'Sampaikan BERHENTI', ['stop'], 'request', { t: 'stop', btn: ['stop', 'more', 'help', 'yes'], scene: 'spin' }),
  L('My Little Shop', 'Kedai Kecil Saya', 'Practice functional requests', 'Latih permintaan harian', ['want', 'more', 'finished'], 'starter', { s: 'can', i: ['apple', 'milk', 'cookie', 'juice', 'bread', 'banana'], scene: '🏪' }),

  // World 4: Action Jungle (31–40)
  L('Run with Kiki', 'Lari dengan Kiki', 'Identify running', 'Kenal pasti berlari', ['run'], 'find', { i: ['run', 'sleep'], t: 'run', act: true }),
  L('Jumping Monkey', 'Monyet Melompat', 'Understand jumping', 'Faham melompat', ['jump'], 'imitate', { i: ['jump', 'jump', 'clap'] }),
  L("Let's Eat", 'Jom Makan', 'Identify eating', 'Kenal pasti makan', ['eat'], 'find', { i: ['eat', 'sleep', 'run'], t: 'eat', act: true }),
  L('Drink Time', 'Masa Minum', 'Identify drinking', 'Kenal pasti minum', ['drink'], 'find', { i: ['drink', 'walk', 'eat'], t: 'drink', act: true }),
  L('Sleepy Bear', 'Beruang Mengantuk', 'Understand sleeping', 'Faham tidur', ['sleep'], 'find', { i: ['sleep', 'jump', 'clap'], t: 'sleep', act: true }),
  L('Walking Adventure', 'Pengembaraan Berjalan', 'Identify walking', 'Kenal pasti berjalan', ['walk'], 'find', { i: ['walk', 'sleep', 'drink'], t: 'walk', act: true }),
  L('Clap Your Hands', 'Tepuk Tangan', 'Explore clapping', 'Teroka bertepuk', ['clap'], 'imitate', { i: ['clap', 'clap', 'wave'] }),
  L('Wash Your Hands', 'Basuh Tangan', 'Understand washing', 'Faham membasuh', ['wash'], 'sequence', { i: ['wash', 'hand', 'finished'], labels: { en: ['Soap', 'Rub', 'Clean!'], ms: ['Sabun', 'Gosok', 'Bersih!'] } }),
  L('Open and Close', 'Buka dan Tutup', 'Learn opposite actions', 'Belajar aksi berlawanan', ['open', 'close'], 'find', { i: ['open', 'close'], t: 'open', rounds: ['open', 'close', 'open'] }),
  L('Action Adventure', 'Pengembaraan Aksi', 'Match actions with pictures', 'Padankan aksi dengan gambar', ['run', 'eat', 'sleep', 'clap'], 'find', { i: ['run', 'eat', 'sleep', 'clap'], t: 'clap', act: true, rounds: ['clap', 'sleep', 'run', 'eat'] }),

  // World 5: Discovery Park (41–50)
  L('Look and Find', 'Lihat dan Cari', 'Locate a familiar object', 'Cari objek biasa', ['ball', 'kite'], 'find', { i: ['ball', 'kite', 'robot', 'balloon'], t: 'kite', ask: 'hidden', rounds: ['kite', 'robot'] }),
  L('Touch the Ball', 'Sentuh Bola', 'Follow a one-step instruction', 'Ikut arahan satu langkah', ['ball'], 'find', { i: ['ball', 'apple', 'car'], t: 'ball', instr: 'touch' }),
  L('Give It to Toto', 'Beri kepada Toto', 'Understand giving', 'Faham memberi', ['banana'], 'drag', { i: ['banana'], box: 'toto', dir: 'in' }),
  L('Put It In', 'Masukkan', 'Understand placement', 'Faham meletak', ['in', 'box'], 'drag', { i: ['ball', 'teddy'], box: 'box', dir: 'in' }),
  L('Take It Out', 'Keluarkan', 'Understand removal', 'Faham mengeluarkan', ['out', 'box'], 'drag', { i: ['car', 'apple'], box: 'box', dir: 'out' }),
  L('Find the Cat', 'Cari Kucing', 'Select a named object', 'Pilih objek yang disebut', ['cat'], 'find', { i: ['squirrel', 'cat', 'rabbit', 'hedgehog'], t: 'cat', ask: 'hidden' }),
  L('Big and Small', 'Besar dan Kecil', 'Understand size', 'Faham saiz', ['big', 'small'], 'find', { ask: 'size', item: 'ball', rounds: ['big', 'small', 'big'] }),
  L('Up and Down', 'Atas dan Bawah', 'Understand position', 'Faham kedudukan', ['up', 'down'], 'find', { ask: 'pos', item: 'balloon', rounds: ['up', 'down', 'up'] }),
  L('In and Out', 'Dalam dan Luar', 'Understand location', 'Faham lokasi', ['in', 'out'], 'find', { ask: 'inout', item: 'cat', rounds: ['in', 'out', 'in'] }),
  L('Discovery Challenge', 'Cabaran Penemuan', 'Review instructions and concepts', 'Ulang kaji arahan dan konsep', ['big', 'up', 'in'], 'find', { ask: 'mix', rounds: ['size:small', 'pos:up', 'inout:out', 'size:big'] }),

  // World 6: Talking Treehouse (51–60)
  L('More Milk', 'Susu Lagi', 'MORE + MILK', 'LAGI + SUSU', ['more', 'milk'], 'combo', { a: ['more', 'stop'], b: ['milk', 'shoes'], p: 'more+milk' }),
  L('Big Ball', 'Bola Besar', 'BIG + BALL', 'BESAR + BOLA', ['big', 'ball'], 'combo', { a: ['big', 'small'], b: ['ball', 'cup'], p: 'big+ball' }),
  L('Red Car', 'Kereta Merah', 'RED + CAR', 'MERAH + KERETA', ['red', 'car'], 'combo', { a: ['red', 'blue'], b: ['car', 'hat'], p: 'red+car' }),
  L('Eat Apple', 'Makan Epal', 'EAT + APPLE', 'MAKAN + EPAL', ['eat', 'apple'], 'combo', { a: ['eat', 'sleep'], b: ['apple', 'chair'], p: 'eat+apple' }),
  L('Want Ball', 'Nak Bola', 'WANT + BALL', 'MAHU + BOLA', ['want', 'ball'], 'combo', { a: ['want', 'no'], b: ['ball', 'egg'], p: 'want+ball' }),
  L('My Toy', 'Mainan Saya', 'MY + TOY', 'MAINAN + SAYA', ['my', 'toy'], 'combo', { a: ['my', 'stop'], b: ['toy', 'nose'], p: 'my+toy' }),
  L('Happy Baby', 'Bayi Gembira', 'HAPPY + BABY', 'GEMBIRA + BAYI', ['happy', 'baby'], 'combo', { a: ['happy', 'sad'], b: ['baby', 'spoon'], p: 'happy+baby' }),
  L('Daddy Come', 'Ayah Mari', 'DADDY + COME', 'AYAH + MARI', ['papa', 'come'], 'combo', { a: ['papa', 'cat'], b: ['come', 'sleep'], p: 'papa+come' }),
  L('Open Door', 'Buka Pintu', 'OPEN + DOOR', 'BUKA + PINTU', ['open', 'door'], 'combo', { a: ['open', 'eat'], b: ['door', 'banana'], p: 'open+door' }),
  L('My Word Builder', 'Pembina Kata Saya', 'Build meaningful combinations', 'Bina gabungan bermakna', ['more', 'big', 'want'], 'builder', { i: ['more', 'want', 'big', 'happy', 'open', 'milk', 'ball', 'car', 'baby', 'door'] }),

  // World 7: Feelings Island (61–70)
  L('I Feel Happy', 'Saya Gembira', 'Identify happiness', 'Kenal pasti gembira', ['happy'], 'find', { i: ['happy', 'sad'], t: 'happy', face: true }),
  L('I Feel Sad', 'Saya Sedih', 'Identify sadness', 'Kenal pasti sedih', ['sad'], 'find', { i: ['happy', 'sad', 'sleep'], t: 'sad', face: true }),
  L('I Feel Angry', 'Saya Marah', 'Identify anger', 'Kenal pasti marah', ['angry'], 'find', { i: ['angry', 'happy', 'sad'], t: 'angry', face: true }),
  L('I Feel Scared', 'Saya Takut', 'Identify fear', 'Kenal pasti takut', ['scared'], 'find', { i: ['scared', 'happy', 'angry'], t: 'scared', face: true }),
  L('I Am Tired', 'Saya Penat', 'Communicate tiredness', 'Sampaikan penat', ['tired'], 'request', { t: 'tired', gift: 'bed', btn: ['tired', 'happy', 'more', 'help'], scene: 'tired' }),
  L('I Feel Sick', 'Saya Sakit', 'Communicate discomfort', 'Sampaikan rasa tidak selesa', ['sick'], 'request', { t: 'sick', gift: 'hug', btn: ['sick', 'happy', 'help', 'more'], scene: 'sick' }),
  L('I Need a Break', 'Saya Perlu Rehat', 'Request a break', 'Minta rehat', ['break'], 'request', { t: 'break', gift: 'break', btn: ['break', 'more', 'yes', 'help'], scene: 'busy' }),
  L('I Like It', 'Saya Suka', 'Express enjoyment', 'Nyatakan suka', ['like'], 'starter', { s: 'like', i: ['candy', 'strawberry', 'balloon', 'watermelon', 'teddy', 'swing'] }),
  L("I Don't Like It", 'Saya Tak Suka', 'Express dislikes', 'Nyatakan tidak suka', ['dislike'], 'likeno', { i: ['rain', 'broccoli', 'noise', 'bath'] }),
  L('My Feelings Story', 'Cerita Perasaan Saya', 'Select and communicate feelings', 'Pilih dan sampaikan perasaan', ['happy', 'sad', 'tired'], 'starter', { s: 'feel', i: ['happy', 'sad', 'angry', 'scared', 'tired', 'sick'] }),

  // World 8: Friendship City (71–80)
  L('Hello Friend', 'Helo Kawan', 'Greeting others', 'Memberi salam', ['hello'], 'social', { line: { en: 'Hello!', ms: 'Helo!' }, i: ['hello', 'sleep'], t: 'hello' }),
  L('My Name Is', 'Nama Saya', 'Introduce oneself', 'Perkenalkan diri', ['friend'], 'name', {}),
  L('How Are You?', 'Apa Khabar?', 'Communicate how one feels', 'Sampaikan perasaan', ['fine'], 'social', { line: { en: 'How are you?', ms: 'Apa khabar?' }, i: ['fine', 'sad', 'tired'], free: true }),
  L('Thank You', 'Terima Kasih', 'Express gratitude', 'Ucap terima kasih', ['thanks'], 'social', { line: { en: 'Here is a balloon for you!', ms: 'Ini belon untuk awak!' }, i: ['thanks', 'no'], t: 'thanks', give: 'balloon' }),
  L('Please', 'Tolong', 'Make polite requests', 'Buat permintaan sopan', ['please'], 'social', { line: { en: 'Do you want a cookie?', ms: 'Awak mahu biskut?' }, i: ['please', 'no'], t: 'please', give: 'cookie' }),
  L('My Turn', 'Giliran Saya', 'Communicate turn-taking', 'Sampaikan giliran', ['myturn'], 'turns', { who: 'me' }),
  L('Your Turn', 'Giliran Awak', 'Invite another person', 'Jemput orang lain', ['yourturn'], 'turns', { who: 'you' }),
  L("Let's Play", 'Jom Main', 'Initiate play', 'Mula bermain', ['play'], 'social', { line: { en: '...', ms: '...' }, i: ['play', 'sleep'], t: 'play', quiet: true }),
  L('I Need Help', 'Saya Perlu Tolong', 'Communicate a difficulty', 'Sampaikan kesukaran', ['help'], 'request', { t: 'help', gift: 'kite', btn: ['help', 'more', 'stop', 'yes'], scene: 'tree' }),
  L('Friends Together', 'Kawan Bersama', 'Interactive communication game', 'Permainan komunikasi bersama', ['hello', 'thanks', 'myturn'], 'social', { line: { en: 'Hello! Shall we play ball?', ms: 'Helo! Jom main bola?' }, i: ['yes', 'no', 'myturn'], free: true, chain: true }),

  // World 9: Sentence Castle (81–90)
  L('I Want...', 'Saya Mahu...', 'Build requests', 'Bina permintaan', ['want'], 'starter', { s: 'want', i: ['milk', 'apple', 'ball', 'teddy', 'juice', 'bread'] }),
  L('I See...', 'Saya Nampak...', 'Describe objects', 'Huraikan objek', ['eyes'], 'starter', { s: 'see', i: ['lion', 'giraffe', 'zebra', 'elephant', 'monkey', 'penguin'] }),
  L('I Like...', 'Saya Suka...', 'Express preferences', 'Nyatakan pilihan', ['like'], 'starter', { s: 'like', i: ['durian', 'dragonfruit', 'pizza', 'panda', 'coconut', 'robot'] }),
  L('I Have...', 'Saya Ada...', 'Communicate possession', 'Sampaikan pemilikan', ['my'], 'starter', { s: 'have', i: ['ball', 'hat', 'bag', 'teddy', 'book', 'pencil'] }),
  L('I Am...', 'Saya...', 'Describe oneself', 'Huraikan diri', ['happy'], 'starter', { s: 'am', i: ['happy', 'tired', 'sad', 'scared', 'angry', 'sick'] }),
  L('Where Is It?', 'Di Mana?', 'Ask about locations', 'Tanya lokasi', ['ball'], 'starter', { s: 'where', i: ['ball', 'cat', 'teddy', 'shoes'], reveal: true }),
  L('What Is This?', 'Apa Ini?', 'Identify objects', 'Kenal pasti objek', ['apple'], 'find', { i: ['apple', 'spoon', 'car'], t: 'spoon', ask: 'what', rounds: ['spoon', 'apple', 'car'] }),
  L('Who Is That?', 'Siapa Itu?', 'Identify people', 'Kenal pasti orang', ['mama'], 'find', { i: ['mama', 'papa', 'baby', 'teacher'], t: 'papa', ask: 'who', rounds: ['papa', 'baby', 'teacher'] }),
  L('What Happened?', 'Apa Jadi?', 'Describe simple events', 'Huraikan peristiwa', ['spilled'], 'starter', { s: 'happened', i: ['spilled', 'popped', 'rain', 'fell'], whole: true }),
  L('My Little Story', 'Cerita Kecil Saya', 'Arrange pictures into a story', 'Susun gambar jadi cerita', ['wake', 'brush', 'breakfast'], 'sequence', { i: ['wake', 'brush', 'breakfast', 'school'] }),

  // World 10: Real-Life Adventure World (91–100)
  L('At Home', 'Di Rumah', 'Communicate household needs', 'Sampaikan keperluan di rumah', ['home'], 'starter', { s: 'want', i: ['water', 'tv', 'light', 'bed', 'toilet', 'hug'], scene: '🏠' }),
  L('At School', 'Di Sekolah', 'Communicate with teachers', 'Berkomunikasi dengan cikgu', ['teacher'], 'starter', { s: 'need', i: ['pencil', 'book', 'help', 'toilet', 'break', 'water'], scene: '🏫' }),
  L('At the Playground', 'Di Taman Permainan', 'Communicate during play', 'Berkomunikasi semasa bermain', ['slide'], 'starter', { s: 'play', i: ['slide', 'swing', 'sand'], scene: '🛝' }),
  L('At the Restaurant', 'Di Restoran', 'Request food and drinks', 'Minta makanan dan minuman', ['food'], 'starter', { s: 'want', i: ['rice', 'noodles', 'pizza', 'burger', 'fries', 'water'], scene: '🍽️' }),
  L('At the Supermarket', 'Di Pasar Raya', 'Choose and request items', 'Pilih dan minta barang', ['trolley'], 'drag', { i: ['apple', 'milk', 'bread', 'pineapple'], box: 'trolley', dir: 'in', scene: '🛒' }),
  L('At the Doctor', 'Di Klinik', 'Communicate pain and discomfort', 'Sampaikan sakit', ['sick'], 'starter', { s: 'hurts', i: ['head', 'tummy', 'ear', 'tooth', 'hand'], scene: '🩺' }),
  L('Making Friends', 'Berkawan', 'Initiate interactions', 'Memulakan interaksi', ['friend'], 'social', { line: { en: '...', ms: '...' }, i: ['hello', 'play', 'sleep'], t: 'hello', quiet: true, chain: true }),
  L('My Daily Routine', 'Rutin Harian Saya', 'Share everyday experiences', 'Kongsi pengalaman harian', ['wake', 'bath', 'sleep'], 'sequence', { i: ['wake', 'bath', 'breakfast', 'sleep'] }),
  L('Communication Challenge', 'Cabaran Komunikasi', 'Combine learned skills', 'Gabungkan kemahiran', ['help', 'more', 'happy'], 'mixed', {}),
  L("Toto's Celebration", 'Sambutan Toto', 'Personalized progress celebration', 'Sambutan kemajuan peribadi', ['trophy'], 'party', {}),
];

/* Extra props that are only used inside scenes (not taught words). */
Object.assign(VOCAB, {
  sock: { id: 'sock', e: '🧦', en: 'Sock', ms: 'Stoking' },
  broccoli: { id: 'broccoli', e: '🥦', en: 'Broccoli', ms: 'Brokoli' },
  noise: { id: 'noise', e: '📢', en: 'Loud noise', ms: 'Bunyi bising' },
  basket: { id: 'basket', e: '🧺', en: 'Basket', ms: 'Bakul' },
  toybox: { id: 'toybox', e: '📦', en: 'Toy box', ms: 'Kotak mainan' },
});

/* Parent activity per world (step 7), with {w} = the level's first word. */
const PARENT_TIPS = [
  { en: 'Make the sounds from today during bath or play time. Pause and wait — any sound, look or gesture back is communication.', ms: 'Buat bunyi hari ini semasa mandi atau bermain. Berhenti sejenak dan tunggu — sebarang bunyi, pandangan atau isyarat ialah komunikasi.' },
  { en: 'Name "{w}" when you see it at home. Point, say the word once, and let your child touch or hold it.', ms: 'Sebut "{w}" apabila nampak di rumah. Tunjuk, sebut sekali, dan biar anak sentuh atau pegang.' },
  { en: 'Create small chances to ask: put a favourite item in sight but out of reach, and wait. Accept a point, picture, sign or word.', ms: 'Wujudkan peluang untuk meminta: letak barang kegemaran di tempat yang nampak tetapi tidak tercapai, dan tunggu. Terima tunjuk, gambar, isyarat atau perkataan.' },
  { en: 'Narrate actions during the day: "{w}!" while your child does it. Copy their actions too — it builds shared play.', ms: 'Ceritakan aksi sepanjang hari: "{w}!" semasa anak melakukannya. Tiru aksi mereka juga — ia membina permainan bersama.' },
  { en: 'Give one simple instruction during play, show it with a gesture, and help if needed. Celebrate trying, not getting it right.', ms: 'Beri satu arahan mudah semasa bermain, tunjuk dengan isyarat, dan bantu jika perlu. Raikan usaha, bukan ketepatan.' },
  { en: 'When your child uses one word or symbol, add one more: they say "milk", you say "more milk".', ms: 'Apabila anak guna satu perkataan atau simbol, tambah satu lagi: anak kata "susu", anda kata "susu lagi".' },
  { en: 'Name feelings as they happen: "You look {w}." Offer the feelings pictures on the talk board when emotions run high.', ms: 'Namakan perasaan ketika ia berlaku: "Awak nampak {w}." Tunjukkan gambar perasaan di papan komunikasi apabila emosi memuncak.' },
  { en: 'Practise greetings and turn-taking with family members. Use "my turn / your turn" while rolling a ball.', ms: 'Latih salam dan bergilir dengan ahli keluarga. Guna "giliran saya / giliran awak" sambil menggolek bola.' },
  { en: 'Model short sentences with the talk board: tap "I want" + item. Wait, and accept any way your child finishes it.', ms: 'Tunjukkan ayat pendek dengan papan komunikasi: tekan "Saya mahu" + barang. Tunggu, dan terima apa-apa cara anak melengkapkannya.' },
  { en: 'Bring the talk board on outings — the shop, the park, the clinic. Real places give real reasons to communicate.', ms: 'Bawa papan komunikasi semasa keluar — kedai, taman, klinik. Tempat sebenar memberi sebab sebenar untuk berkomunikasi.' },
];
