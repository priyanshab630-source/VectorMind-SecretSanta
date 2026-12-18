/**
 * Mock axios adapter (active only when VITE_USE_MOCK=true, see services/api.js).
 * Implements every endpoint used by src/services/*.js against the fake DB in mockDb.js.
 *
 * Delete the whole src/mocks/ folder once the real backend is connected.
 */
import { createDemoExchangeFor, loadDb, newCode, newId, saveDb } from './mockDb.js';

const DELAY_MS = 300;
const TOKEN_PREFIX = 'mock-token.';

function fail(status, message) {
  const error = new Error(message);
  error.status = status;
  return error;
}

function shuffle(list) {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/** Random valid draw: nobody gets themselves or a restricted person. null if impossible. */
function makeAssignments(exchange) {
  const ids = exchange.participants.map((p) => p.userId);
  const blocked = new Set(
    exchange.restrictions.flatMap((r) => [
      `${r.participantAId}>${r.participantBId}`,
      `${r.participantBId}>${r.participantAId}`,
    ])
  );
  const givers = shuffle(ids);
  const taken = new Set();
  const result = {};

  function solve(index) {
    if (index === givers.length) return true;
    const giver = givers[index];
    for (const recipient of shuffle(ids)) {
      if (recipient === giver || taken.has(recipient) || blocked.has(`${giver}>${recipient}`)) continue;
      taken.add(recipient);
      result[giver] = recipient;
      if (solve(index + 1)) return true;
      taken.delete(recipient);
      delete result[giver];
    }
    return false;
  }

  return solve(0) ? result : null;
}

function applyDraw(exchange) {
  const pairs = makeAssignments(exchange);
  if (!pairs) {
    throw fail(422, 'No valid draw is possible with the current exclusions. Remove some and try again.');
  }
  exchange.assignments = Object.fromEntries(
    Object.entries(pairs).map(([giverId, recipientId]) => [
      giverId,
      { recipientId, giftStatus: 'NOT_STARTED', trackingNumber: '', giftNote: '' },
    ])
  );
  exchange.hasDrawn = true;
}

function userName(db, userId) {
  return db.users[userId]?.name || 'Unknown';
}

/** What the current user is allowed to see about an exchange. Never includes assignments. */
function viewExchange(db, exchange, userId) {
  const me = exchange.participants.find((p) => p.userId === userId);
  const isOrganiser = me?.role === 'ORGANISER';

  const participants = exchange.participants.map((p) => ({
    id: p.userId,
    userId: p.userId,
    name: userName(db, p.userId),
    role: p.role,
    hasSubmittedWishlist: Boolean(db.wishlists[`${exchange.id}:${p.userId}`]?.items?.length),
  }));

  return {
    id: exchange.id,
    name: exchange.name,
    description: exchange.description,
    budget: exchange.budget,
    currency: exchange.currency,
    exchangeDate: exchange.exchangeDate,
    revealDate: exchange.revealDate,
    giftingMode: exchange.giftingMode,
    status: exchange.status,
    inviteCode: exchange.inviteCode,
    myRole: me?.role || null,
    hasDrawn: exchange.hasDrawn,
    participantCount: participants.length,
    participants,
    restrictions: isOrganiser
      ? exchange.restrictions.map((r) => ({
          ...r,
          participantAName: userName(db, r.participantAId),
          participantBName: userName(db, r.participantBId),
        }))
      : [],
  };
}

function findMyExchange(db, exchangeId, userId) {
  const exchange = db.exchanges.find((e) => e.id === exchangeId);
  if (!exchange || !exchange.participants.some((p) => p.userId === userId)) {
    throw fail(404, 'Exchange not found.');
  }
  return exchange;
}

function requireOrganiser(exchange, userId) {
  const me = exchange.participants.find((p) => p.userId === userId);
  if (me?.role !== 'ORGANISER') throw fail(403, 'Only the organiser can do this.');
}

function publicUser(user) {
  return { id: user.id, name: user.name, email: user.email };
}

// ---------------------------------------------------------------- routes
const routes = [];

function add(method, path, handler, { auth = true } = {}) {
  const regex = new RegExp(`^${path.replace(/:(\w+)/g, '(?<$1>[^/]+)')}$`);
  routes.push({ method, regex, handler, auth });
}

// Auth
add('post', '/auth/register', ({ db, body }) => {
  const name = body.name?.trim();
  const email = body.email?.trim().toLowerCase();
  if (!name || !email || !body.password) throw fail(400, 'Name, email and password are required.');
  if (Object.values(db.users).some((u) => u.email === email)) {
    throw fail(409, 'An account with this email already exists.');
  }
  const user = { id: newId('user'), name, email, password: body.password };
  db.users[user.id] = user;
  createDemoExchangeFor(db, user.id);
  return { token: `${TOKEN_PREFIX}${user.id}`, user: publicUser(user) };
}, { auth: false });

add('post', '/auth/login', ({ db, body }) => {
  const email = body.email?.trim().toLowerCase();
  const user = Object.values(db.users).find((u) => u.email === email);
  // 400 (not 401) so a wrong password isn't treated as an expired session
  if (!user || user.password !== body.password) throw fail(400, 'Incorrect email or password.');
  return { token: `${TOKEN_PREFIX}${user.id}`, user: publicUser(user) };
}, { auth: false });

add('get', '/auth/me', ({ user }) => ({ user: publicUser(user) }));

// Exchanges
add('get', '/exchanges', ({ db, user }) => ({
  items: db.exchanges
    .filter((e) => e.participants.some((p) => p.userId === user.id))
    .map((e) => viewExchange(db, e, user.id)),
}));

add('post', '/exchanges', ({ db, user, body }) => {
  if (!body.name?.trim()) throw fail(400, 'Exchange name is required.');
  const exchange = {
    id: newId('ex'),
    name: body.name.trim(),
    description: body.description || '',
    budget: Number(body.budget) || 0,
    currency: body.currency || 'INR',
    exchangeDate: body.exchangeDate || '',
    revealDate: body.revealDate || '',
    giftingMode: body.giftingMode || 'ONLINE',
    status: 'OPEN',
    inviteCode: newCode(),
    hasDrawn: false,
    participants: [{ userId: user.id, role: 'ORGANISER' }],
    restrictions: [],
    assignments: {},
  };
  db.exchanges.push(exchange);
  return { exchange: viewExchange(db, exchange, user.id) };
});

add('post', '/exchanges/join', ({ db, user, body }) => {
  const code = body.inviteCode?.trim().toUpperCase();
  const exchange = db.exchanges.find((e) => e.inviteCode === code);
  if (!exchange) throw fail(404, 'No exchange found with that invite code.');
  if (exchange.participants.some((p) => p.userId === user.id)) {
    throw fail(409, 'You have already joined this exchange.');
  }
  if (exchange.hasDrawn) throw fail(409, 'This exchange has already been drawn.');
  exchange.participants.push({ userId: user.id, role: 'PARTICIPANT' });
  return { exchange: viewExchange(db, exchange, user.id) };
});

add('get', '/exchanges/:id', ({ db, user, params }) => ({
  exchange: viewExchange(db, findMyExchange(db, params.id, user.id), user.id),
}));

add('patch', '/exchanges/:id', ({ db, user, params, body }) => {
  const exchange = findMyExchange(db, params.id, user.id);
  requireOrganiser(exchange, user.id);
  ['name', 'description', 'budget', 'currency', 'exchangeDate', 'revealDate', 'giftingMode'].forEach((field) => {
    if (body[field] !== undefined) exchange[field] = body[field];
  });
  return { exchange: viewExchange(db, exchange, user.id) };
});

add('get', '/exchanges/:id/participants', ({ db, user, params }) => ({
  items: viewExchange(db, findMyExchange(db, params.id, user.id), user.id).participants,
}));

add('delete', '/exchanges/:id/participants/:participantId', ({ db, user, params }) => {
  const exchange = findMyExchange(db, params.id, user.id);
  requireOrganiser(exchange, user.id);
  if (exchange.hasDrawn) throw fail(409, 'The draw has already run. Use reassign instead.');
  const target = exchange.participants.find((p) => p.userId === params.participantId);
  if (!target) throw fail(404, 'Participant not found.');
  if (target.role === 'ORGANISER') throw fail(400, 'The organiser cannot be removed.');
  exchange.participants = exchange.participants.filter((p) => p.userId !== params.participantId);
  exchange.restrictions = exchange.restrictions.filter(
    (r) => r.participantAId !== params.participantId && r.participantBId !== params.participantId
  );
  return {};
});

// Draw
add('post', '/exchanges/:id/draw', ({ db, user, params }) => {
  const exchange = findMyExchange(db, params.id, user.id);
  requireOrganiser(exchange, user.id);
  if (exchange.hasDrawn) throw fail(409, 'The draw has already run.');
  if (exchange.participants.length < 3) throw fail(400, 'At least 3 participants are needed.');
  applyDraw(exchange);
  exchange.status = 'DRAWN';
  return { status: exchange.status, hasDrawn: true }; // never the pairs
});

add('post', '/exchanges/:id/reassign', ({ db, user, params }) => {
  const exchange = findMyExchange(db, params.id, user.id);
  requireOrganiser(exchange, user.id);
  if (!exchange.hasDrawn) throw fail(409, 'Run the draw first.');
  applyDraw(exchange);
  return { status: exchange.status, hasDrawn: true };
});

add('post', '/exchanges/:id/reveal', ({ db, user, params }) => {
  const exchange = findMyExchange(db, params.id, user.id);
  requireOrganiser(exchange, user.id);
  if (!exchange.hasDrawn) throw fail(409, 'Run the draw first.');
  exchange.status = 'COMPLETED';
  return { status: exchange.status };
});

// Restrictions
add('post', '/exchanges/:id/restrictions', ({ db, user, params, body }) => {
  const exchange = findMyExchange(db, params.id, user.id);
  requireOrganiser(exchange, user.id);
  if (exchange.hasDrawn) throw fail(409, 'Exclusions are locked after the draw.');
  const { participantAId, participantBId } = body;
  const valid = [participantAId, participantBId].every((id) =>
    exchange.participants.some((p) => p.userId === id)
  );
  if (!valid || participantAId === participantBId) throw fail(400, 'Choose two different participants.');
  const restriction = { id: newId('rs'), participantAId, participantBId };
  exchange.restrictions.push(restriction);
  return { restriction };
});

add('delete', '/exchanges/:id/restrictions/:restrictionId', ({ db, user, params }) => {
  const exchange = findMyExchange(db, params.id, user.id);
  requireOrganiser(exchange, user.id);
  if (exchange.hasDrawn) throw fail(409, 'Exclusions are locked after the draw.');
  exchange.restrictions = exchange.restrictions.filter((r) => r.id !== params.restrictionId);
  return {};
});

// Wishlist
add('get', '/exchanges/:id/wishlist/me', ({ db, user, params }) => {
  findMyExchange(db, params.id, user.id);
  return { wishlist: db.wishlists[`${params.id}:${user.id}`] || {} };
});

add('put', '/exchanges/:id/wishlist/me', ({ db, user, params, body }) => {
  const exchange = findMyExchange(db, params.id, user.id);
  if (exchange.hasDrawn) throw fail(409, 'Wishlists are locked after the draw.');
  db.wishlists[`${params.id}:${user.id}`] = body;
  return { wishlist: body };
});

// Assignment (current user only)
add('get', '/exchanges/:id/assignment/me', ({ db, user, params }) => {
  const exchange = findMyExchange(db, params.id, user.id);
  const mine = exchange.assignments[user.id];
  if (!mine) return { assignment: null };

  const wishlist = db.wishlists[`${exchange.id}:${mine.recipientId}`] || {};
  const { deliveryAddress, ...publicWishlist } = wishlist;
  const organiser = exchange.participants.find((p) => p.role === 'ORGANISER');

  return {
    assignment: {
      exchangeId: exchange.id,
      organiserName: organiser ? userName(db, organiser.userId) : '',
      recipient: {
        name: userName(db, mine.recipientId),
        wishlist: publicWishlist,
        deliveryAddress,
      },
      giftStatus: mine.giftStatus,
      trackingNumber: mine.trackingNumber,
      giftNote: mine.giftNote,
    },
  };
});

add('patch', '/exchanges/:id/assignment/me/gift', ({ db, user, params, body }) => {
  const exchange = findMyExchange(db, params.id, user.id);
  const mine = exchange.assignments[user.id];
  if (!mine) throw fail(404, 'You have no assignment yet.');
  mine.giftStatus = body.giftStatus;
  mine.trackingNumber = body.trackingNumber || '';
  mine.giftNote = body.giftNote || '';
  if (exchange.status === 'DRAWN') exchange.status = 'IN_PROGRESS';
  return { assignment: { giftStatus: mine.giftStatus, trackingNumber: mine.trackingNumber, giftNote: mine.giftNote } };
});

add('post', '/exchanges/:id/assignment/me/received', ({ db, user, params }) => {
  const exchange = findMyExchange(db, params.id, user.id);
  // Find my (anonymous) giver without exposing who it is
  const giverEntry = Object.values(exchange.assignments).find((a) => a.recipientId === user.id);
  if (!giverEntry) throw fail(404, 'No gift is assigned to you yet.');
  giverEntry.giftStatus = 'DELIVERED';
  return {};
});

// ---------------------------------------------------------------- adapter
function parseBody(data) {
  if (!data) return {};
  if (typeof data === 'string') {
    try {
      return JSON.parse(data);
    } catch {
      return {};
    }
  }
  return data;
}

function readToken(config) {
  const header = config.headers?.get
    ? config.headers.get('Authorization')
    : config.headers?.Authorization;
  return typeof header === 'string' ? header.replace('Bearer ', '') : '';
}

export async function mockAdapter(config) {
  await new Promise((resolve) => setTimeout(resolve, DELAY_MS));

  const method = (config.method || 'get').toLowerCase();
  const path = (config.url || '').split('?')[0].replace(/\/+$/, '');

  try {
    const route = routes.find((r) => r.method === method && r.regex.test(path));
    if (!route) throw fail(404, `Mock API: no route for ${method.toUpperCase()} ${path}`);

    const db = loadDb();
    let user = null;

    if (route.auth) {
      const token = readToken(config);
      const userId = token.startsWith(TOKEN_PREFIX) ? token.slice(TOKEN_PREFIX.length) : '';
      user = db.users[userId] || null;
      if (!user) throw fail(401, 'Please log in again.');
    }

    const params = route.regex.exec(path).groups || {};
    const data = route.handler({ db, user, params, body: parseBody(config.data) });
    saveDb(db);

    return { data, status: 200, statusText: 'OK', headers: {}, config, request: {} };
  } catch (error) {
    const status = error.status || 500;
    const wrapped = new Error(error.message);
    wrapped.isAxiosError = true;
    wrapped.config = config;
    wrapped.response = {
      status,
      statusText: 'Mock error',
      headers: {},
      config,
      data: { message: error.message },
    };
    throw wrapped;
  }
}
