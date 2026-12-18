/**
 * Fake database for mock mode (VITE_USE_MOCK=true).
 * Lives in localStorage so data survives a page refresh.
 * To reset everything: localStorage.removeItem('ss_mock.db') in the browser console.
 *
 * Delete the whole src/mocks/ folder once the real backend is connected.
 */

const KEY = 'ss_mock.db';

export function newId(prefix = 'id') {
  return `${prefix}-${Math.random().toString(36).slice(2, 10)}`;
}

export function newCode() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  return Array.from({ length: 8 }, () => chars[Math.floor(Math.random() * chars.length)]).join('');
}

const FRIENDS = {
  'mock-aditi': { id: 'mock-aditi', name: 'Aditi Sharma', email: 'aditi@example.com', city: 'Mumbai', state: 'Maharashtra', pincode: '400001', items: ['Art supplies', 'Scented candles'], interests: 'Painting, travel' },
  'mock-rahul': { id: 'mock-rahul', name: 'Rahul Verma', email: 'rahul@example.com', city: 'Delhi', state: 'Delhi', pincode: '110001', items: ['Wireless headphones', 'Books'], interests: 'Gaming, technology' },
  'mock-sneha': { id: 'mock-sneha', name: 'Sneha Iyer', email: 'sneha@example.com', city: 'Chennai', state: 'Tamil Nadu', pincode: '600001', items: ['Journals', 'Tea sampler'], interests: 'Reading, baking' },
  'mock-karan': { id: 'mock-karan', name: 'Karan Mehta', email: 'karan@example.com', city: 'Pune', state: 'Maharashtra', pincode: '411001', items: ['Board games', 'Coffee beans'], interests: 'Cricket, cooking' },
};

function friendWishlist(friend) {
  return {
    items: friend.items.map((title, index) => ({
      id: `w${index}`,
      title,
      priority: index === 0 ? 'High' : 'Medium',
      notes: '',
      url: '',
    })),
    interests: friend.interests,
    sizes: '',
    notes: '',
    deliveryAddress: {
      line1: '12 Demo Street',
      line2: '',
      city: friend.city,
      state: friend.state,
      pincode: friend.pincode,
      country: 'India',
      phone: '9876543210',
    },
  };
}

function addFriendsToExchange(db, exchange, friendIds) {
  friendIds.forEach((friendId) => {
    db.users[friendId] = { ...FRIENDS[friendId], password: 'password123' };
    exchange.participants.push({ userId: friendId, role: 'PARTICIPANT' });
    db.wishlists[`${exchange.id}:${friendId}`] = friendWishlist(FRIENDS[friendId]);
  });
}

/** Demo exchange where the given (new) user is the organiser, with fake friends. */
export function createDemoExchangeFor(db, userId) {
  const exchange = {
    id: newId('ex'),
    name: 'Friends Christmas 2026',
    description: 'Demo exchange with sample friends',
    budget: 1000,
    currency: 'INR',
    exchangeDate: '2026-12-25',
    revealDate: '2026-12-26',
    giftingMode: 'ONLINE',
    status: 'OPEN',
    inviteCode: newCode(),
    hasDrawn: false,
    participants: [{ userId, role: 'ORGANISER' }],
    restrictions: [],
    assignments: {},
  };
  addFriendsToExchange(db, exchange, ['mock-rahul', 'mock-aditi', 'mock-sneha']);
  db.exchanges.push(exchange);
  return exchange;
}

function seed() {
  const db = { users: {}, exchanges: [], wishlists: {} };

  // Joinable exchange: use invite code DEMO1234
  const joinable = {
    id: 'ex-joinable',
    name: 'Office Christmas',
    description: 'Join me with code DEMO1234',
    budget: 1500,
    currency: 'INR',
    exchangeDate: '2026-12-24',
    revealDate: '2026-12-25',
    giftingMode: 'IN_PERSON',
    status: 'OPEN',
    inviteCode: 'DEMO1234',
    hasDrawn: false,
    participants: [],
    restrictions: [],
    assignments: {},
  };
  addFriendsToExchange(db, joinable, ['mock-karan', 'mock-sneha']);
  // Organiser goes first in the list
  joinable.participants = [
    { userId: 'mock-aditi', role: 'ORGANISER' },
    ...joinable.participants,
  ];
  db.users['mock-aditi'] = { ...FRIENDS['mock-aditi'], password: 'password123' };
  db.wishlists[`${joinable.id}:mock-aditi`] = friendWishlist(FRIENDS['mock-aditi']);
  db.exchanges.push(joinable);

  return db;
}

export function loadDb() {
  try {
    const raw = window.localStorage.getItem(KEY);
    if (raw) return JSON.parse(raw);
  } catch {
    // fall through to a fresh seed
  }
  const db = seed();
  saveDb(db);
  return db;
}

export function saveDb(db) {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(db));
  } catch {
    // Storage unavailable: mock data just won't persist across reloads.
  }
}
