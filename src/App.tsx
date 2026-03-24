import { useState, type FormEvent } from 'react';
import { useMeetingStore } from './store/useMeetingStore';
import { MeetingRoom } from './components/MeetingRoom';
import { Video, Users } from 'lucide-react';

export default function App() {
  const { roomId, setRoomId, setPasscode, userName, setUserName } = useMeetingStore();
  const [inputId, setInputId] = useState('');
  const [inputPasscode, setInputPasscode] = useState('');
  const [inputName, setInputName] = useState('');

  const generateMeetingId = () => {
    return Math.floor(100000000 + Math.random() * 900000000).toString().match(/.{1,3}/g)!.join('-');
  };

  const generatePasscode = () => {
    return Math.floor(1000 + Math.random() * 9000).toString();
  };

  const handleJoin = (e: FormEvent) => {
    e.preventDefault();
    if (inputId.trim() && inputName.trim() && inputPasscode.trim()) {
      setUserName(inputName.trim());
      setPasscode(inputPasscode.trim());
      setRoomId(inputId.trim());
    }
  };

  const handleCreate = () => {
    if (inputName.trim()) {
      setUserName(inputName.trim());
      setPasscode(generatePasscode());
      setRoomId(generateMeetingId());
    } else {
      alert("Please enter your name first");
    }
  };

  if (roomId) {
    return <MeetingRoom />;
  }

  return (
    <div className="min-h-screen bg-zinc-950 flex items-center justify-center p-4 text-zinc-100">
      <div className="max-w-md w-full bg-zinc-900 rounded-2xl shadow-2xl border border-zinc-800 p-8">
        <div className="flex items-center justify-center mb-8">
          <div className="bg-blue-600 p-3 rounded-xl">
            <Video size={32} className="text-white" />
          </div>
        </div>
        
        <h1 className="text-3xl font-bold text-center mb-2">ZoomClone Pro</h1>
        <p className="text-zinc-400 text-center mb-8">Enterprise-grade video conferencing</p>

        <form onSubmit={handleJoin} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-zinc-400 mb-1">Your Name</label>
            <input
              type="text"
              value={inputName}
              onChange={(e) => setInputName(e.target.value)}
              className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-4 py-3 text-zinc-100 focus:outline-none focus:ring-2 focus:ring-blue-600 transition-all"
              placeholder="John Doe"
              required
            />
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-zinc-400 mb-1">Meeting ID</label>
              <input
                type="text"
                value={inputId}
                onChange={(e) => setInputId(e.target.value)}
                className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-4 py-3 text-zinc-100 focus:outline-none focus:ring-2 focus:ring-blue-600 transition-all"
                placeholder="123-456-789"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-zinc-400 mb-1">Passcode</label>
              <input
                type="text"
                value={inputPasscode}
                onChange={(e) => setInputPasscode(e.target.value)}
                className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-4 py-3 text-zinc-100 focus:outline-none focus:ring-2 focus:ring-blue-600 transition-all"
                placeholder="1234"
              />
            </div>
          </div>

          <div className="pt-4 space-y-3">
            <button
              type="submit"
              disabled={!inputId.trim() || !inputName.trim() || !inputPasscode.trim()}
              className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-zinc-800 disabled:text-zinc-500 text-white font-medium py-3 rounded-lg transition-colors flex items-center justify-center gap-2"
            >
              <Users size={20} />
              Join Meeting
            </button>
            
            <div className="relative flex items-center py-2">
              <div className="flex-grow border-t border-zinc-800"></div>
              <span className="flex-shrink-0 mx-4 text-zinc-500 text-sm">or</span>
              <div className="flex-grow border-t border-zinc-800"></div>
            </div>

            <button
              type="button"
              onClick={handleCreate}
              className="w-full bg-zinc-800 hover:bg-zinc-700 text-white font-medium py-3 rounded-lg transition-colors flex items-center justify-center gap-2"
            >
              <Video size={20} />
              New Meeting
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
