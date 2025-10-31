export interface User {
  _id: string;
  name: string;
  email: string;
}

export type EventStatus = 'BUSY' | 'SWAPPABLE' | 'SWAP_PENDING';

export interface Event {
  _id: string;
  title: string;
  startTime: string; // ISO String format from backend
  endTime: string;   // ISO String format from backend
  status: EventStatus;
  owner: string; // User ID
}

export type SwapRequestStatus = 'PENDING' | 'ACCEPTED' | 'REJECTED';

export interface SwapRequest {
  _id: string;
  requester: User;
  responder: User;
  requesterSlot: Event;
  responderSlot: Event;
  status: SwapRequestStatus;
}