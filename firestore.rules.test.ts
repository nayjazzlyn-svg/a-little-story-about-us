// Security rules verification cases matching security_spec.md Dirty Dozen payloads.
// Used as the specification test suite for firestore.rules.

export interface DirtyPayloadCase {
  name: string;
  operation: 'get' | 'list' | 'create' | 'update' | 'delete';
  path: string;
  auth: { uid?: string; email?: string; email_verified?: boolean } | null;
  payload?: Record<string, unknown>;
  expected: 'PERMISSION_DENIED';
}

export const DIRTY_DOZEN_CASES: DirtyPayloadCase[] = [
  {
    name: '1. Unauthenticated get on responses',
    operation: 'get',
    path: 'responses/resp_1234567890ab',
    auth: null,
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '2. Unauthenticated list on responses',
    operation: 'list',
    path: 'responses',
    auth: null,
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '3. Spoofed unverified admin email reading responses',
    operation: 'list',
    path: 'responses',
    auth: { uid: 'u1', email: 'nayjazzlyn@gmail.com', email_verified: false },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '4. Non-admin verified user listing responses',
    operation: 'list',
    path: 'responses',
    auth: { uid: 'u2', email: 'stranger@example.com', email_verified: true },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '5. Shadow field injection on create',
    operation: 'create',
    path: 'responses/resp_1234567890ab',
    auth: null,
    payload: {
      responseId: 'resp_1234567890ab',
      recipientName: 'Aca',
      choice: 'YES',
      wishlist: 'Play Roblox together',
      firstActivity: 'Dinner',
      personalMessage: 'Hi Al',
      notReadyResponse: '',
      isAdmin: true,
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '6. Path ID poisoning with invalid characters',
    operation: 'create',
    path: 'responses/invalid$id!',
    auth: null,
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '7. Response ID mismatch between path and data',
    operation: 'create',
    path: 'responses/resp_1234567890ab',
    auth: null,
    payload: {
      responseId: 'resp_different_id_12',
      recipientName: 'Aca',
      choice: 'YES',
      wishlist: 'Coffee date',
      firstActivity: '',
      personalMessage: '',
      notReadyResponse: '',
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '8. Client-supplied timestamp forgery',
    operation: 'create',
    path: 'responses/resp_1234567890ab',
    auth: null,
    payload: {
      responseId: 'resp_1234567890ab',
      recipientName: 'Aca',
      choice: 'YES',
      wishlist: 'Coffee date',
      firstActivity: '',
      personalMessage: '',
      notReadyResponse: '',
      submittedAt: '2026-01-01T00:00:00Z',
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '9. Invalid choice enum value',
    operation: 'create',
    path: 'responses/resp_1234567890ab',
    auth: null,
    payload: {
      responseId: 'resp_1234567890ab',
      recipientName: 'Aca',
      choice: 'MAYBE',
      wishlist: 'Coffee date',
      firstActivity: '',
      personalMessage: '',
      notReadyResponse: '',
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '10. Oversized wishlist exceeding 2000 characters',
    operation: 'create',
    path: 'responses/resp_1234567890ab',
    auth: null,
    payload: {
      responseId: 'resp_1234567890ab',
      recipientName: 'Aca',
      choice: 'YES',
      wishlist: 'a'.repeat(2001),
      firstActivity: '',
      personalMessage: '',
      notReadyResponse: '',
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '11. NOT_READY choice with empty notReadyResponse',
    operation: 'create',
    path: 'responses/resp_1234567890ab',
    auth: null,
    payload: {
      responseId: 'resp_1234567890ab',
      recipientName: 'Aca',
      choice: 'NOT_READY',
      wishlist: 'Should be empty',
      firstActivity: '',
      personalMessage: '',
      notReadyResponse: '',
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '12. Self-assigned admin write attempt',
    operation: 'create',
    path: 'admins/attacker_uid',
    auth: { uid: 'attacker_uid', email: 'attacker@example.com', email_verified: true },
    payload: {
      uid: 'attacker_uid',
      email: 'attacker@example.com',
      displayName: 'Attacker',
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '13. Visitor attempts to pre-set isRead=true on create',
    operation: 'create',
    path: 'responses/resp_1234567890ab',
    auth: null,
    payload: {
      responseId: 'resp_1234567890ab',
      recipientName: 'Aca',
      abunReply: 'Hai',
      choice: 'YES',
      wishlist: 'Coffee date',
      firstActivity: '',
      personalMessage: '',
      notReadyResponse: '',
      isRead: true,
    },
    expected: 'PERMISSION_DENIED',
  },
];
