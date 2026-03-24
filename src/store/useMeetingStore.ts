import { create } from 'zustand';

interface Message {
  id: string;
  sender: string;
  text: string;
  timestamp: string;
}

interface Participant {
  id: string;
  name: string;
  stream?: MediaStream;
  isAudioMuted: boolean;
  isVideoMuted: boolean;
  isScreenSharing: boolean;
}

interface MeetingState {
  roomId: string | null;
  passcode: string | null;
  userName: string;
  participants: Record<string, Participant>;
  messages: Message[];
  isAudioMuted: boolean;
  isVideoMuted: boolean;
  isScreenSharing: boolean;
  localStream: MediaStream | null;
  screenStream: MediaStream | null;
  
  setRoomId: (id: string | null) => void;
  setPasscode: (passcode: string | null) => void;
  setUserName: (name: string) => void;
  addParticipant: (participant: Participant) => void;
  removeParticipant: (id: string) => void;
  updateParticipant: (id: string, updates: Partial<Participant>) => void;
  addMessage: (message: Message) => void;
  toggleAudio: () => void;
  toggleVideo: () => void;
  setScreenSharing: (isSharing: boolean) => void;
  setLocalStream: (stream: MediaStream | null) => void;
  setScreenStream: (stream: MediaStream | null) => void;
}

export const useMeetingStore = create<MeetingState>((set) => ({
  roomId: null,
  passcode: null,
  userName: '',
  participants: {},
  messages: [],
  isAudioMuted: false,
  isVideoMuted: false,
  isScreenSharing: false,
  localStream: null,
  screenStream: null,

  setRoomId: (id) => set({ roomId: id }),
  setPasscode: (passcode) => set({ passcode }),
  setUserName: (name) => set({ userName: name }),
  addParticipant: (participant) => set((state) => ({
    participants: { ...state.participants, [participant.id]: participant }
  })),
  removeParticipant: (id) => set((state) => {
    const newParticipants = { ...state.participants };
    delete newParticipants[id];
    return { participants: newParticipants };
  }),
  updateParticipant: (id, updates) => set((state) => ({
    participants: {
      ...state.participants,
      [id]: { ...state.participants[id], ...updates }
    }
  })),
  addMessage: (message) => set((state) => ({
    messages: [...state.messages, message]
  })),
  toggleAudio: () => set((state) => ({ isAudioMuted: !state.isAudioMuted })),
  toggleVideo: () => set((state) => ({ isVideoMuted: !state.isVideoMuted })),
  setScreenSharing: (isSharing) => set({ isScreenSharing: isSharing }),
  setLocalStream: (stream) => set({ localStream: stream }),
  setScreenStream: (stream) => set({ screenStream: stream }),
}));
