/**
 * Tiny router that answers the same endpoints the real backend must expose.
 * Every service file in src/services documents the shape this mock imitates.
 */
import { makeSeed } from './data.mjs';

let db = makeSeed();

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const DELAY_MS = Number(process.env.MOCK_DELAY ?? 120);

const ok = (body = {}) => ({ status: 200, body });
const created = (body = {}) => ({ status: 201, body });
const fail = (status, message) => ({ status, body: { message } });

const publicGroup = (group) => {
  const { members, ...rest } = group;
  return { ...rest, members: members.map((member) => ({ ...member })) };
};

const findGroup = (id) => db.groups.find((group) => group.id === id);

function meInGroup(group) {
  return group.members.some((member) => member.isMe);
}

function withRole(group) {
  if (!meInGroup(group)) return { ...publicGroup(group), myRole: null };
  const mine = group.members.find((member) => member.isMe);
  return { ...publicGroup(group), myRole: mine.role, memberCount: group.members.length };
}

function newInviteCode() {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';
  for (let i = 0; i < 6; i += 1) {
    code += alphabet[Math.floor(Math.random() * alphabet.length)];
  }
  return db.groups.some((group) => group.inviteCode === code) ? newInviteCode() : code;
}

function drawAssignments(group) {
  // Real backend: constrained matching. The mock only flips the status, and
  // still never exposes a pair list.
  group.hasDrawn = true;
  group.status = 'DRAWN';
  if (!db.assignments[group.id]) {
    const others = group.members.filter((member) => !member.isMe);
    const recipient = others[0];
    if (recipient) {
      db.assignments[group.id] = {
        recipient: {
          name: recipient.name,
          wishlist: db.preferences[group.id] || { items: [], sizes: '', avoid: '', notes: '' },
        },
        giftStatus: 'NOT_STARTED',
        trackingNumber: '',
        giftNote: '',
        receivedConfirmed: false,
        organiserName: group.members.find((member) => member.role === 'ADMIN')?.name || '',
      };
    }
  }
}

export async function handle({ method, path, body = {} }) {
  await sleep(DELAY_MS);

  const parts = path.replace(/^\/+|\/+$/g, '').split('/');

  // ---------------- auth ----------------
  if (parts[0] === 'auth') {
    if (parts[1] === 'login' && method === 'POST') {
      if (!body.email || !body.password) return fail(400, 'Email and password are required.');
      return ok({ token: 'mock-token', user: db.user });
    }
    if (parts[1] === 'register' && method === 'POST') {
      if (!body.email || !body.password) return fail(400, 'Email and password are required.');
      db.user = {
        id: 'u1',
        name: body.name || 'Priyansha Bharti',
        email: body.email,
      };
      return created({ token: 'mock-token', user: db.user });
    }
    if (parts[1] === 'me') return ok({ user: db.user });
  }

  // ---------------- addresses ----------------
  if (parts[0] === 'addresses') {
    if (parts.length === 1 && method === 'GET') return ok({ items: db.addresses });
    if (parts.length === 1 && method === 'POST') {
      if (!body.label) return fail(400, 'A label is required.');
      const address = {
        id: `a${db.addresses.length + 10}`,
        label: body.label,
        line: body.line || '',
        phone: body.phone || '',
        lastOrdered: 'just now',
        isDefault: false,
      };
      db.addresses.push(address);
      return created({ address });
    }
    if (parts.length === 2) {
      const index = db.addresses.findIndex((address) => address.id === parts[1]);
      if (index === -1) return fail(404, 'Address not found.');
      if (method === 'PATCH') {
        db.addresses[index] = { ...db.addresses[index], ...body };
        return ok({ address: db.addresses[index] });
      }
      if (method === 'DELETE') {
        db.addresses.splice(index, 1);
        return { status: 204, body: null };
      }
    }
  }

  // ---------------- groups ----------------
  if (parts[0] === 'groups') {
    if (parts.length === 1 && method === 'GET') {
      return ok({ items: db.groups.filter(meInGroup).map(withRole) });
    }

    if (parts.length === 1 && method === 'POST') {
      if (!body.name) return fail(400, 'Give your group a name.');
      const group = {
        id: `g${db.groups.length + 10}`,
        name: body.name,
        exchangeDate: body.exchangeDate || null,
        placeLabel: body.placeLabel || '',
        placeAddressId: body.placeAddressId || null,
        budgetLabel: body.budgetLabel || '',
        note: body.note || '',
        inviteCode: newInviteCode(),
        status: 'OPEN',
        myRole: 'ADMIN',
        minMembers: 3,
        hasDrawn: false,
        preferencesSubmitted: false,
        members: [
          { id: 'm1', name: body.yourName || db.user.name, role: 'ADMIN', isMe: true },
        ],
      };
      db.groups.push(group);
      return created({ group: withRole(group) });
    }

    if (parts[1] === 'join' && method === 'POST') {
      const code = String(body.inviteCode || '').trim().toUpperCase();
      const group = db.groups.find((item) => item.inviteCode === code);
      if (!group) return fail(404, 'No group matches that invite code.');
      if (meInGroup(group)) return fail(409, 'You are already in this group.');
      group.members.push({ id: 'm1', name: db.user.name, role: 'MEMBER', isMe: true });
      return ok({ group: withRole(group) });
    }

    const group = findGroup(parts[1]);
    if (!group) return fail(404, 'Group not found.');

    if (parts.length === 2) {
      if (method === 'GET') return ok({ group: withRole(group) });
      if (method === 'PATCH') {
        const allowed = ['name', 'exchangeDate', 'placeLabel', 'placeAddressId', 'budgetLabel', 'note'];
        allowed.forEach((key) => {
          if (key in body) group[key] = body[key];
        });
        return ok({ group: withRole(group) });
      }
      if (method === 'DELETE') {
        db.groups = db.groups.filter((item) => item.id !== group.id);
        return { status: 204, body: null };
      }
    }

    const tail = parts.slice(2).join('/');

    if (tail === 'draw' && method === 'POST') {
      if (group.members.length < group.minMembers) {
        return fail(400, `You need at least ${group.minMembers} members to play.`);
      }
      drawAssignments(group);
      return ok({ status: group.status });
    }

    if (tail === 'reassign' && method === 'POST') {
      if (!group.hasDrawn) return fail(400, 'Run the draw first.');
      drawAssignments(group);
      return ok({ status: group.status });
    }

    if (tail === 'preferences/me') {
      if (method === 'GET') {
        return ok({ preferences: db.preferences[group.id] || { items: [], sizes: '', avoid: '', notes: '' } });
      }
      if (method === 'PUT') {
        db.preferences[group.id] = { ...body, items: body.items || [] };
        group.preferencesSubmitted = true;
        return ok({ preferences: db.preferences[group.id] });
      }
    }

    if (tail === 'assignment/me' && method === 'GET') {
      const assignment = db.assignments[group.id];
      if (!assignment) return fail(404, 'Assignments have not been drawn yet.');
      return ok({ assignment });
    }

    if (tail === 'assignment/me/gift' && method === 'PATCH') {
      const assignment = db.assignments[group.id];
      if (!assignment) return fail(404, 'Assignments have not been drawn yet.');
      Object.assign(assignment, body);
      return ok({ assignment });
    }

    if (tail === 'assignment/me/received' && method === 'POST') {
      const assignment = db.assignments[group.id];
      if (!assignment) return fail(404, 'Assignments have not been drawn yet.');
      assignment.receivedConfirmed = true;
      return ok({ assignment });
    }

    if (parts[2] === 'members' && parts[3] && method === 'DELETE') {
      group.members = group.members.filter((member) => member.id !== parts[3]);
      return { status: 204, body: null };
    }
  }

  return fail(404, `Mock has no route for ${method} ${path}`);
}

export function resetMock() {
  db = makeSeed();
}
