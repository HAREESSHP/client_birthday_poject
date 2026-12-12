export const BIRTHDAY_CONFIG = {
  girlfriendName: 'Pavithra',
  boyfriendName: 'Liam',
  welcomeLabel: '✦ 3D BIRTHDAY ADVENTURE ✦',
  welcomeTitle: 'HAPPY BIRTHDAY',
  welcomeSubtitle:
    'Some people carry a special kind of magic within them, and Pavithra is one of them. Her pure heart, innocent nature, and genuine kindness make her stand out in the most beautiful way. She finds happiness in little things and brings warmth to the people around her. Having a soul as beautiful as hers is truly something special.',
  musicPath: '/music/birthday-theme.mp3',
  finalTitle: 'Happy Birthday, paviii',
  finalMessage:
    'Thank you for filling every single day with warmth, laughter, and magic. Here is to another unforgettable year of adventures together.',
};

export const SECRET_VAULT = {
  passcode: '1312',
  hint: '',
  envelopeLabel: 'For Pavithra',
  envelopeHint: 'Tap to open the letter',
  title: '',
  salutation: 'Happiest Birthday Pavithraaa! ❤️',
  message:
    'I hope this day brings you all the happiness you deserve. Always keep that beautiful smile on your face and never change the kind of person you are. You have such a pure heart and a genuinely beautiful soul. May all your dreams come true, and may life give you countless reasons to smile. Keep shining, stay happy and enjoy your special day to the fullest! 🥳❤️',
  signature: '--HARI',
};

/**
 * Dynamic friends list.
 * Add or remove friends here — the 3D elevator, rooms, and scroll timeline
 * automatically adapt to the number of entries in this array.
 *
 * Supported themes:
 * 'pastel-pink' | 'starry-lavender' | 'sunny-peach' | 'mint-garden'
 * 'midnight-sapphire' | 'golden-disco' | 'ruby-velvet' | 'pearl-plum'
 */
export const FRIENDS = [
  {
    id: 'friend-1',
    name: 'Akshaya',
    relation: '',
    message: '',
    videoPath: '/videos/AKSHAYA.mp4',
    theme: 'pastel-pink',
  },
  {
    id: 'friend-2',
    name: 'Chitti',
    relation: '',
    message: '',
    videoPath: '/videos/CHITTI.mp4',
    theme: 'starry-lavender',
  },
  {
    id: 'friend-3',
    name: 'Chitti · Part 2',
    relation: '',
    message: '',
    videoPath: '/videos/CHITTI2.mp4',
    theme: 'sunny-peach',
  },
  {
    id: 'friend-4',
    name: 'Cyber',
    relation: '',
    message: '',
    videoPath: '/videos/CYBER.mp4',
    theme: 'mint-garden',
  },
  {
    id: 'friend-5',
    name: 'Cyber · Part 2',
    relation: '',
    message: '',
    videoPath: '/videos/CYBER2.mp4',
    theme: 'midnight-sapphire',
  },
  {
    id: 'friend-6',
    name: 'Maha',
    relation: '',
    message: '',
    videoPath: '/videos/MAHA.mp4',
    theme: 'golden-disco',
  },
  {
    id: 'friend-7',
    name: 'Sanjana',
    relation: '',
    message: '',
    videoPath: '/videos/SANJANA.mp4',
    theme: 'ruby-velvet',
  },
  {
    id: 'friend-8',
    name: 'Sahithi',
    relation: '',
    message: '',
    videoPath: '/videos/SAHITHI.mp4',
    theme: 'pearl-plum',
  },
];

export const BOYFRIEND_SURPRISE = {
  promptText: "There's one more surprise waiting for you...",
  buttonLabel: 'Open Your Surprise',
  title: 'Just For You, From My Heart',
  sender: 'Liam',
  message:
    'Every smile of yours lights up my whole world. I put together this little journey with everyone who loves you, leading right here to me. Happy Birthday, Pavithra — I love you endlessly.',
  videoPath: '/videos/boyfriend-surprise.mp4',
};

export const MEMORIES = [
  {
    id: 'mem-1',
    image: '/images/akshaya.jpeg',
    label: 'Akshaya',
    tilt: -3,
  },
  {
    id: 'mem-2',
    image: '/images/Chitti2.jpeg',
    label: 'Chitti',
    tilt: 2.5,
  },
  {
    id: 'mem-3',
    image: '/images/maha.jpeg',
    label: 'Maha',
    tilt: -2,
  },
  {
    id: 'mem-4',
    image: '/images/ramya.jpeg',
    label: 'Ramya',
    tilt: 3,
  },
  {
    id: 'mem-5',
    image: '/images/sahithi.jpeg',
    label: 'Sahithi',
    tilt: -2.5,
  },
  {
    id: 'mem-6',
    image: '/images/sanjana.jpeg',
    label: 'Sanjana',
    tilt: 2,
  },
];

export const ROOM_THEMES = {
  'pastel-pink': {
    label: 'Rose Velvet Suite',
    wall: '#2b182e',
    trim: '#c97b97',
    floor: '#211326',
    rug: '#7d3456',
    accent: '#e6789f',
    glow: '#f7b2cb',
    propStyle: 'hearts',
  },
  'starry-lavender': {
    label: 'Starlight Lounge',
    wall: '#221a38',
    trim: '#9e84d6',
    floor: '#19132b',
    rug: '#4e3b82',
    accent: '#a98bff',
    glow: '#d6c7ff',
    propStyle: 'stars',
  },
  'sunny-peach': {
    label: 'Amber Sunset Room',
    wall: '#2e1d23',
    trim: '#d99873',
    floor: '#24161b',
    rug: '#7a4534',
    accent: '#e89b6c',
    glow: '#fad0b4',
    propStyle: 'lanterns',
  },
  'mint-garden': {
    label: 'Emerald Conservatory',
    wall: '#192b29',
    trim: '#74b89f',
    floor: '#13211f',
    rug: '#2b5e54',
    accent: '#66cfa9',
    glow: '#b4f0d8',
    propStyle: 'plants',
  },
  'midnight-sapphire': {
    label: 'Sapphire Sky Suite',
    wall: '#1b2442',
    trim: '#8cb8ff',
    floor: '#141b33',
    rug: '#2d4478',
    accent: '#7aaeff',
    glow: '#cfe4ff',
    propStyle: 'crystals',
  },
  'golden-disco': {
    label: 'Champagne Star Studio',
    wall: '#291c2b',
    trim: '#e6b89c',
    floor: '#1f1521',
    rug: '#6e5138',
    accent: '#e6b89c',
    glow: '#fae1cf',
    propStyle: 'disco',
  },
  'ruby-velvet': {
    label: 'Crimson Blossom Salon',
    wall: '#361729',
    trim: '#e68aa8',
    floor: '#26101d',
    rug: '#7d2846',
    accent: '#f06b95',
    glow: '#ffd1df',
    propStyle: 'blossoms',
  },
  'pearl-plum': {
    label: 'Pearl Amethyst Lounge',
    wall: '#2b1e3d',
    trim: '#d6a4e8',
    floor: '#1f152e',
    rug: '#613a78',
    accent: '#cfa0f0',
    glow: '#f3dfff',
    propStyle: 'candles',
  },
};

export const THEME_KEYS = Object.keys(ROOM_THEMES);

export function getRoomTheme(themeKey, index = 0) {
  if (themeKey && ROOM_THEMES[themeKey]) {
    return ROOM_THEMES[themeKey];
  }
  const fallbackKey = THEME_KEYS[index % THEME_KEYS.length];
  return ROOM_THEMES[fallbackKey];
}

