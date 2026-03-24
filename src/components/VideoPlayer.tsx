import { useEffect, useRef } from 'react';

interface VideoPlayerProps {
  key?: string;
  stream: MediaStream | null;
  isLocal?: boolean;
  name: string;
  isAudioMuted?: boolean;
  isVideoMuted?: boolean;
  isScreenSharing?: boolean;
}

export function VideoPlayer({ stream, isLocal = false, name, isAudioMuted, isVideoMuted, isScreenSharing = false }: VideoPlayerProps) {
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    if (videoRef.current && stream) {
      videoRef.current.srcObject = stream;
    }
  }, [stream]);

  return (
    <div className="relative w-full h-full bg-zinc-900 rounded-xl overflow-hidden shadow-lg border border-zinc-800 flex items-center justify-center group">
      {stream && !isVideoMuted ? (
        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted={isLocal} // Always mute local video to prevent echo
          className={`w-full h-full ${isScreenSharing ? 'object-contain bg-black' : 'object-cover'} ${isLocal && !isScreenSharing ? 'scale-x-[-1]' : ''}`}
        />
      ) : (
        <div className="flex flex-col items-center justify-center w-full h-full bg-zinc-800">
          <div className="w-20 h-20 rounded-full bg-zinc-700 flex items-center justify-center text-3xl font-semibold text-zinc-300 mb-4">
            {name.charAt(0).toUpperCase()}
          </div>
        </div>
      )}
      
      <div className="absolute bottom-3 left-3 bg-black/60 backdrop-blur-md px-3 py-1.5 rounded-md text-sm font-medium text-white flex items-center gap-2">
        {name} {isLocal && '(You)'}
        {isAudioMuted && (
          <span className="text-red-500">
            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="1" y1="1" x2="23" y2="23"></line><path d="M9 9v3a3 3 0 0 0 5.12 2.12M15 9.34V4a3 3 0 0 0-5.94-.6"></path><path d="M17 16.95A7 7 0 0 1 5 12v-2m14 0v2a7 7 0 0 1-.11 1.23"></path><line x1="12" y1="19" x2="12" y2="23"></line><line x1="8" y1="23" x2="16" y2="23"></line></svg>
          </span>
        )}
      </div>
    </div>
  );
}
