export type ResponseChoice = 'YES' | 'NOT_READY';

export type AccessRole = 'aca' | 'al';

export interface AccessSession {
  role: AccessRole;
  token: string;
  expiresAt: number;
}

export type StoryStageId =
  | 'opening'
  | 'ch1'
  | 'ch2'
  | 'ch3'
  | 'ch4'
  | 'ch5'
  | 'ch6'
  | 'ch7'
  | 'ch8'
  | 'ch9'
  | 'ch10'
  | 'ch11'
  | 'ch12'
  | 'ch13'
  | 'ch14'
  | 'ch15'
  | 'ch16'
  | 'final'
  | 'yes-flow'
  | 'not-ready-flow';

export interface LetterResponseRecord {
  responseId: string;
  recipientName: string;
  abunReply: string;
  choice: ResponseChoice;
  wishlist: string;
  firstActivity: string;
  personalMessage: string;
  notReadyResponse: string;
  submittedAt: Date | null;
  isRead: boolean;
}

export interface YesDraft {
  wishlist: string;
  firstActivity: string;
  personalMessage: string;
}

export interface NotReadyDraft {
  notReadyResponse: string;
  personalMessage: string;
}

export interface SubmittedReceipt {
  responseId: string;
  choice: ResponseChoice;
  submittedAtIso: string;
}
