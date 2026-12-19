/**
 * In-memory seed for the mock API. Everything resets when the dev server
 * restarts - nothing is written to disk.
 */

const USER = {
  id: 'u1',
  name: 'Priyansha Bharti',
  email: 'priyansha.bharti.phe23@itbhu.ac.in',
};

const MEMBER_SELF = { id: 'm1', name: 'Priyansha Bharti', role: 'ADMIN', isMe: true };

export function makeSeed() {
  return {
    user: { ...USER },
    groups: [
      {
        id: 'g1',
        name: 'College',
        exchangeDate: '2026-12-24T11:00:00+05:30',
        placeLabel: '',
        placeAddressId: null,
        budgetLabel: '',
        note: '',
        inviteCode: 'ABCD12',
        status: 'OPEN',
        myRole: 'ADMIN',
        minMembers: 3,
        hasDrawn: false,
        preferencesSubmitted: false,
        members: [{ ...MEMBER_SELF }],
      },
      {
        id: 'g2',
        name: 'Office Elves',
        exchangeDate: '2026-12-24T17:30:00+05:30',
        placeLabel: 'Home',
        placeAddressId: 'a1',
        budgetLabel: 'Under ₹500',
        note: "We'll exchange gifts at the office.",
        inviteCode: 'XY34Z9',
        status: 'DRAWN',
        myRole: 'MEMBER',
        minMembers: 3,
        hasDrawn: true,
        preferencesSubmitted: true,
        members: [
          { id: 'm1', name: 'Priyansha Bharti', role: 'MEMBER', isMe: true },
          { id: 'm2', name: 'Aarav Sharma', role: 'ADMIN' },
          { id: 'm3', name: 'Meera Iyer', role: 'MEMBER' },
        ],
      },
      {
        id: 'g3',
        name: 'Family',
        exchangeDate: '2026-12-25T09:00:00+05:30',
        placeLabel: '',
        placeAddressId: null,
        budgetLabel: 'Under ₹2,000',
        note: '',
        inviteCode: 'FAM123',
        status: 'OPEN',
        myRole: null,
        minMembers: 3,
        hasDrawn: false,
        preferencesSubmitted: false,
        members: [
          { id: 'm9', name: 'Rakesh Bharti', role: 'ADMIN' },
          { id: 'm10', name: 'Sunita Bharti', role: 'MEMBER' },
        ],
      },
    ],
    addresses: [
      {
        id: 'a1',
        label: 'Home',
        isDefault: true,
        line: 'flat no -503B wing, 5th floor, Bhakti Avenue Cooperative Housing Society, Karave Nagar, Seawoods, Navi Mumbai',
        phone: '9137780268',
        lastOrdered: 'today',
      },
      {
        id: 'a2',
        label: 'Hostel: New Girls Hostel',
        line: 'IIT BHU VARANASI, new girls hostel, nivedita hostel, near LIMBDI CORNER',
        phone: '9137780268',
        lastOrdered: '1 week ago',
      },
    ],
    preferences: {
      g1: { items: [], sizes: '', avoid: '', notes: '' },
      g2: {
        items: [
          {
            title: 'Wireless earbuds',
            url: 'https://example.com/x',
            notes: 'Black, please',
            priority: 'Must-have',
          },
        ],
        sizes: 'Shirt M',
        avoid: 'Strong perfumes',
        notes: 'Collecting mugs from every city.',
      },
    },
    assignments: {
      g2: {
        recipient: {
          name: 'Aarav Sharma',
          wishlist: {
            items: [
              {
                title: 'Sketching set',
                url: 'https://example.com/s',
                notes: '48 shades',
                priority: 'Would love',
              },
            ],
            sizes: '—',
            avoid: 'Perfumes',
            notes: 'Loves charcoal pencils',
          },
          deliveryAddress: { line: 'C-12, Lucknow, 226001', phone: '9111111111' },
        },
        giftStatus: 'PURCHASED',
        trackingNumber: '',
        giftNote: '',
        receivedConfirmed: false,
        organiserName: 'Meera Iyer',
      },
    },
  };
}
