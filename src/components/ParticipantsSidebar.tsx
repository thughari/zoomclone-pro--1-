import { useMeetingStore } from '../store/useMeetingStore';
import { Copy, UserPlus } from 'lucide-react';

export function ParticipantsSidebar() {
  const { participants, userName, roomId, passcode } = useMeetingStore();
  const participantList = Object.values(participants);

  const copyInvite = () => {
    const inviteText = `Join my ZoomClone Pro meeting!\n\nMeeting ID: ${roomId}\nPasscode: ${passcode}`;
    navigator.clipboard.writeText(inviteText);
    alert('Invite copied to clipboard!');
  };

  return (
    <div className="w-80 bg-zinc-950 border-l border-zinc-800 flex flex-col h-full">
      <div className="p-4 border-b border-zinc-800 flex justify-between items-center">
        <h2 className="text-lg font-semibold text-zinc-100">Participants ({participantList.length + 1})</h2>
      </div>

      <div className="p-4 border-b border-zinc-800 bg-zinc-900/50">
        <div className="text-sm text-zinc-400 mb-2 font-medium">Meeting Details</div>
        <div className="flex justify-between items-center mb-1">
          <span className="text-zinc-500 text-xs">ID:</span>
          <span className="text-zinc-200 font-mono text-sm">{roomId}</span>
        </div>
        <div className="flex justify-between items-center mb-4">
          <span className="text-zinc-500 text-xs">Passcode:</span>
          <span className="text-zinc-200 font-mono text-sm">{passcode}</span>
        </div>
        <button 
          onClick={copyInvite} 
          className="w-full flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white py-2 rounded-md text-sm transition-colors font-medium"
        >
          <Copy size={16} /> Copy Invite Details
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-blue-600 flex items-center justify-center text-sm font-semibold text-white shadow-sm">
              {userName.charAt(0).toUpperCase()}
            </div>
            <span className="text-zinc-200 text-sm font-medium">{userName} (You)</span>
          </div>
        </div>
        {participantList.map(p => (
          <div key={p.id} className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-full bg-zinc-700 flex items-center justify-center text-sm font-semibold text-zinc-300 shadow-sm">
                {p.name.charAt(0).toUpperCase()}
              </div>
              <span className="text-zinc-200 text-sm font-medium">{p.name}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
