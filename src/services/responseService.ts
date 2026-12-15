import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
} from 'firebase/firestore';
import {
  auth,
  db,
  FIELD_LIMITS,
  handleFirestoreError,
  OperationType,
  RESPONSE_ID_REGEX,
} from '../firebase';
import type { LetterResponseRecord, ResponseChoice } from '../types/story';

export interface SubmitResponseInput {
  abunReply?: string;
  choice: ResponseChoice;
  wishlist?: string;
  firstActivity?: string;
  personalMessage?: string;
  notReadyResponse?: string;
}

export function generateResponseId(): string {
  const randomPart =
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID().replace(/-/g, '').slice(0, 12)
      : Math.random().toString(36).slice(2, 14);
  const candidate = `resp_${Date.now()}_${randomPart}`;
  return candidate.slice(0, FIELD_LIMITS.responseIdMax);
}

function sanitizeText(value: string | undefined, maxLength: number): string {
  return (value ?? '').trim().slice(0, maxLength);
}

export async function submitLetterResponse(
  input: SubmitResponseInput,
): Promise<{ responseId: string; choice: ResponseChoice }> {
  const responseId = generateResponseId();
  if (
    responseId.length < FIELD_LIMITS.responseIdMin ||
    responseId.length > FIELD_LIMITS.responseIdMax ||
    !RESPONSE_ID_REGEX.test(responseId)
  ) {
    throw new Error('ID jawaban tidak valid.');
  }

  const choice = input.choice;
  const abunReply = sanitizeText(input.abunReply, FIELD_LIMITS.abunReplyMax);
  const wishlist = choice === 'YES' ? sanitizeText(input.wishlist, FIELD_LIMITS.wishlistMax) : '';
  const firstActivity =
    choice === 'YES' ? sanitizeText(input.firstActivity, FIELD_LIMITS.firstActivityMax) : '';
  const personalMessage = sanitizeText(input.personalMessage, FIELD_LIMITS.personalMessageMax);
  const notReadyResponse =
    choice === 'NOT_READY'
      ? sanitizeText(input.notReadyResponse, FIELD_LIMITS.notReadyResponseMax)
      : '';

  if (choice === 'YES' && !wishlist && !firstActivity && !personalMessage) {
    throw new Error('Tulis minimal satu wishlist, rencana pertama, atau pesan kecil buat Al ya.');
  }

  if (choice === 'NOT_READY' && !notReadyResponse) {
    throw new Error('Tulis dulu isi hati atau keinginan kamu sebelum dikirim ya.');
  }

  const docPath = `responses/${responseId}`;
  try {
    await setDoc(doc(db, 'responses', responseId), {
      responseId,
      recipientName: 'Aca',
      abunReply,
      choice,
      wishlist,
      firstActivity,
      personalMessage,
      notReadyResponse,
      submittedAt: serverTimestamp(),
      isRead: false,
    });
    return { responseId, choice };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, docPath);
  }
}

export async function fetchResponsesForAdmin(): Promise<LetterResponseRecord[]> {
  if (!auth.currentUser) {
    throw new Error('Perlu login terlebih dahulu.');
  }

  const collectionPath = 'responses';
  try {
    const q = query(
      collection(db, collectionPath),
      orderBy('submittedAt', 'desc'),
      limit(50),
    );
    const snapshot = await getDocs(q);
    return snapshot.docs.map((docSnap) => {
      const data = docSnap.data();
      const rawTimestamp = data.submittedAt;
      let submittedAt: Date | null = null;
      if (rawTimestamp instanceof Timestamp) {
        submittedAt = rawTimestamp.toDate();
      }
      return {
        responseId: typeof data.responseId === 'string' ? data.responseId : docSnap.id,
        recipientName: typeof data.recipientName === 'string' ? data.recipientName : 'Aca',
        abunReply: typeof data.abunReply === 'string' ? data.abunReply : '',
        choice: data.choice === 'YES' ? 'YES' : 'NOT_READY',
        wishlist: typeof data.wishlist === 'string' ? data.wishlist : '',
        firstActivity: typeof data.firstActivity === 'string' ? data.firstActivity : '',
        personalMessage: typeof data.personalMessage === 'string' ? data.personalMessage : '',
        notReadyResponse: typeof data.notReadyResponse === 'string' ? data.notReadyResponse : '',
        submittedAt,
        isRead: data.isRead === true,
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, collectionPath);
  }
}

export async function markResponseReadForAdmin(
  responseId: string,
  isRead: boolean,
): Promise<void> {
  if (!auth.currentUser) {
    throw new Error('Perlu login terlebih dahulu.');
  }
  const docPath = `responses/${responseId}`;
  try {
    await updateDoc(doc(db, 'responses', responseId), { isRead });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, docPath);
  }
}

export async function deleteResponseForAdmin(responseId: string): Promise<void> {
  if (!auth.currentUser) {
    throw new Error('Perlu login terlebih dahulu.');
  }
  const docPath = `responses/${responseId}`;
  try {
    await deleteDoc(doc(db, 'responses', responseId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, docPath);
  }
}
