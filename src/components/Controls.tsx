import { useMeetingStore } from '../store/useMeetingStore';
import { Mic, MicOff, Video, VideoOff, MonitorUp, MessageSquare, Users, PhoneOff, Settings } from 'lucide-react';

export function Controls({ 
  onLeave, 
  onToggleChat, 
  onToggleParticipants,
  showChat,
  showParticipants
}: { 
  onLeave: () => void, 
  onToggleChat: () => void, 
  onToggleParticipants: () => void,
  showChat: boolean,
  showParticipants: boolean
}) {
  const { 
    isAudioMuted, 
    isVideoMuted, 
    isScreenSharing, 
    toggleAudio, 
    toggleVideo, 
    setScreenSharing 
  } = useMeetingStore();

  return (
    <div className="h-20 bg-zinc-950 border-t border-zinc-800 flex items-center justify-between px-6 shrink-0">
      <div className="flex items-center gap-4 w-1/3">
        <div className="text-zinc-400 text-sm font-medium">
          ZoomClone Pro
        </div>
      </div>

      <div className="flex items-center justify-center gap-3 w-1/3">
        <button 
          onClick={toggleAudio}
          className={`flex flex-col items-center justify-center w-12 h-12 rounded-full transition-colors ${isAudioMuted ? 'bg-red-500/10 text-red-500 hover:bg-red-500/20' : 'bg-zinc-800 text-zinc-200 hover:bg-zinc-700'}`}
        >
          {isAudioMuted ? <MicOff size={20} /> : <Mic size={20} />}
        </button>
        
        <button 
          onClick={toggleVideo}
          className={`flex flex-col items-center justify-center w-12 h-12 rounded-full transition-colors ${isVideoMuted ? 'bg-red-500/10 text-red-500 hover:bg-red-500/20' : 'bg-zinc-800 text-zinc-200 hover:bg-zinc-700'}`}
        >
          {isVideoMuted ? <VideoOff size={20} /> : <Video size={20} />}
        </button>

        <button 
          onClick={() => setScreenSharing(!isScreenSharing)}
          className={`flex flex-col items-center justify-center w-12 h-12 rounded-full transition-colors ${isScreenSharing ? 'bg-green-500/20 text-green-500 hover:bg-green-500/30' : 'bg-zinc-800 text-zinc-200 hover:bg-zinc-700'}`}
        >
          <MonitorUp size={20} />
        </button>

        <button 
          onClick={onLeave}
          className="flex flex-col items-center justify-center w-16 h-12 rounded-full bg-red-600 text-white hover:bg-red-700 transition-colors ml-2"
        >
          <PhoneOff size={20} />
        </button>
      </div>

      <div className="flex items-center justify-end gap-3 w-1/3">
        <button 
          onClick={onToggleParticipants} 
          className={`flex flex-col items-center justify-center w-10 h-10 rounded-lg transition-colors ${showParticipants ? 'bg-blue-600/20 text-blue-500' : 'bg-zinc-900 text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800'}`}
        >
          <Users size={20} />
        </button>
        <button 
          onClick={onToggleChat} 
          className={`flex flex-col items-center justify-center w-10 h-10 rounded-lg transition-colors ${showChat ? 'bg-blue-600/20 text-blue-500' : 'bg-zinc-900 text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800'}`}
        >
          <MessageSquare size={20} />
        </button>
        <button className="flex flex-col items-center justify-center w-10 h-10 rounded-lg bg-zinc-900 text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800 transition-colors">
          <Settings size={20} />
        </button>
      </div>
    </div>
  );
}
