import { useEffect, useState, useRef } from 'react';
import { io, Socket } from 'socket.io-client';
import { useMeetingStore } from '../store/useMeetingStore';
import { VideoPlayer } from '../components/VideoPlayer';
import { Controls } from '../components/Controls';
import { ChatSidebar } from '../components/ChatSidebar';
import { ParticipantsSidebar } from '../components/ParticipantsSidebar';
import { v4 as uuidv4 } from 'uuid';

// STUN servers for NAT traversal
const ICE_SERVERS = {
  iceServers: [
    { urls: 'stun:stun.l.google.com:19302' },
    { urls: 'stun:stun1.l.google.com:19302' },
  ],
};

export function MeetingRoom() {
  const { 
    roomId, 
    passcode,
    userName, 
    participants, 
    localStream, 
    isAudioMuted, 
    isVideoMuted,
    isScreenSharing,
    setLocalStream,
    addParticipant,
    removeParticipant,
    updateParticipant,
    addMessage,
    setRoomId,
    setPasscode
  } = useMeetingStore();

  const [socket, setSocket] = useState<Socket | null>(null);
  const [showChat, setShowChat] = useState(false);
  const [showParticipants, setShowParticipants] = useState(false);
  const peersRef = useRef<Map<string, RTCPeerConnection>>(new Map());

  // Initialize WebRTC and Socket
  useEffect(() => {
    if (!roomId || !userName) return;

    const socketServerUrl = import.meta.env.VITE_SOCKET_URL || window.location.origin;
    const newSocket = io(socketServerUrl, {
      path: '/socket.io',
      transports: ['websocket', 'polling'],
    });
    setSocket(newSocket);

    // Get local media
    navigator.mediaDevices.getUserMedia({ video: true, audio: true })
      .then((stream) => {
        setLocalStream(stream);
        
        // Join room
        newSocket.emit('join-room', { roomId, name: userName, passcode });

        newSocket.on('join-error', (msg: string) => {
          alert(msg);
          setRoomId(null);
        });

        newSocket.on('existing-users', (users: {id: string, name: string}[]) => {
          users.forEach(user => {
            addParticipant({ id: user.id, name: user.name, isAudioMuted: false, isVideoMuted: false, isScreenSharing: false });
            // New participant initiates offers to existing users.
            const peer = createPeer(user.id, newSocket, stream, true);
            peersRef.current.set(user.id, peer);
          });
        });

        newSocket.on('user-connected', ({ userId, name }) => {
          console.log('User connected:', userId, name);
          addParticipant({ id: userId, name, isAudioMuted: false, isVideoMuted: false, isScreenSharing: false });
          const peer = createPeer(userId, newSocket, stream, false);
          peersRef.current.set(userId, peer);
        });

        newSocket.on('offer', async ({ caller, sdp }) => {
          console.log('Received offer from:', caller);
          let peer = peersRef.current.get(caller);
          if (!peer) {
            console.log('Creating new peer for offer from:', caller);
            peer = createPeer(caller, newSocket, stream, false);
            peersRef.current.set(caller, peer);
          }
          try {
            await peer.setRemoteDescription(new RTCSessionDescription(sdp));
            const answer = await peer.createAnswer();
            await peer.setLocalDescription(answer);
            newSocket.emit('answer', { target: caller, caller: newSocket.id, sdp: answer });
            console.log('Sent answer to:', caller);
          } catch (e) {
            console.error("Error handling offer from", caller, e);
          }
        });

        newSocket.on('answer', async ({ caller, sdp }) => {
          console.log('Received answer from:', caller);
          const peer = peersRef.current.get(caller);
          if (peer) {
            try {
              await peer.setRemoteDescription(new RTCSessionDescription(sdp));
            } catch (e) {
              console.error("Error handling answer from", caller, e);
            }
          } else {
            console.warn('No peer found for answer from:', caller);
          }
        });

        newSocket.on('ice-candidate', async ({ caller, candidate }) => {
          const peer = peersRef.current.get(caller);
          if (peer) {
            try {
              await peer.addIceCandidate(new RTCIceCandidate(candidate));
            } catch (e) {
              console.warn("Error adding ice candidate from", caller, e);
            }
          }
        });

        newSocket.on('user-disconnected', (userId) => {
          removeParticipant(userId);
          const peer = peersRef.current.get(userId);
          if (peer) {
            peer.close();
            peersRef.current.delete(userId);
          }
        });

        newSocket.on('receive-message', (msg) => {
          addMessage({ id: uuidv4(), ...msg });
        });

        newSocket.on('media-state', ({ userId, isScreenSharing }) => {
          updateParticipant(userId, { isScreenSharing });
        });
      })
      .catch(err => console.error("Failed to get local stream", err));

    return () => {
      newSocket.disconnect();
      peersRef.current.forEach(peer => peer.close());
      peersRef.current.clear();
      if (localStream) {
        localStream.getTracks().forEach(track => track.stop());
      }
    };
  }, [roomId, userName, passcode, addParticipant, addMessage, removeParticipant, setLocalStream, setRoomId, updateParticipant]);

  // Handle local mute/unmute
  useEffect(() => {
    if (localStream) {
      localStream.getAudioTracks().forEach(track => track.enabled = !isAudioMuted);
      localStream.getVideoTracks().forEach(track => track.enabled = !isVideoMuted);
    }
  }, [isAudioMuted, isVideoMuted, localStream]);

  // Handle screen sharing
  useEffect(() => {
    if (!socket || !localStream) return;

    if (roomId) {
      socket.emit('media-state', { roomId, isScreenSharing });
    }

    if (isScreenSharing) {
      navigator.mediaDevices.getDisplayMedia({ video: true, audio: true })
        .then(screenStream => {
          const screenVideoTrack = screenStream.getVideoTracks()[0];
          const screenAudioTrack = screenStream.getAudioTracks()[0];
          
          let mixedAudioTrack: MediaStreamTrack | null = null;
          const micTrack = localStream.getAudioTracks()[0];

          // Mix system audio and mic audio if both are available
          if (screenAudioTrack && micTrack) {
            try {
              const audioContext = new AudioContext();
              const micSource = audioContext.createMediaStreamSource(new MediaStream([micTrack]));
              const sysSource = audioContext.createMediaStreamSource(new MediaStream([screenAudioTrack]));
              const dest = audioContext.createMediaStreamDestination();
              micSource.connect(dest);
              sysSource.connect(dest);
              mixedAudioTrack = dest.stream.getAudioTracks()[0];
            } catch (e) {
              console.error("Failed to mix audio", e);
            }
          }
          
          // Replace tracks for all peers
          peersRef.current.forEach(peer => {
            const videoSender = peer.getSenders().find(s => s.track?.kind === 'video');
            if (videoSender && screenVideoTrack) videoSender.replaceTrack(screenVideoTrack);

            const audioSender = peer.getSenders().find(s => s.track?.kind === 'audio');
            if (audioSender) {
              if (mixedAudioTrack) {
                audioSender.replaceTrack(mixedAudioTrack);
              } else if (screenAudioTrack) {
                audioSender.replaceTrack(screenAudioTrack);
              }
            }
          });

          // Handle stop sharing from browser UI
          screenVideoTrack.onended = () => {
            useMeetingStore.getState().setScreenSharing(false);
          };

          useMeetingStore.getState().setScreenStream(screenStream);
        })
        .catch(err => {
          console.error("Failed to share screen", err);
          useMeetingStore.getState().setScreenSharing(false);
        });
    } else {
      // Revert to camera and mic
      const videoTrack = localStream.getVideoTracks()[0];
      const micTrack = localStream.getAudioTracks()[0];
      
      peersRef.current.forEach(peer => {
        const videoSender = peer.getSenders().find(s => s.track?.kind === 'video');
        if (videoSender && videoTrack) videoSender.replaceTrack(videoTrack);

        const audioSender = peer.getSenders().find(s => s.track?.kind === 'audio');
        if (audioSender && micTrack) audioSender.replaceTrack(micTrack);
      });

      const { screenStream } = useMeetingStore.getState();
      if (screenStream) {
        screenStream.getTracks().forEach(t => t.stop());
        useMeetingStore.getState().setScreenStream(null);
      }
    }
  }, [isScreenSharing, localStream, roomId, socket]);

  const createPeer = (targetUserId: string, socket: Socket, stream: MediaStream, isInitiator: boolean) => {
    const peer = new RTCPeerConnection(ICE_SERVERS);

    stream.getTracks().forEach(track => {
      peer.addTrack(track, stream);
    });

    peer.onicecandidate = (event) => {
      if (event.candidate) {
        socket.emit('ice-candidate', { target: targetUserId, caller: socket.id, candidate: event.candidate });
      }
    };

    peer.ontrack = (event) => {
      console.log('Received track from', targetUserId, 'Track kind:', event.track.kind);
      updateParticipant(targetUserId, { stream: event.streams[0] });
    };

    peer.onconnectionstatechange = () => {
      console.log('Peer connection state with', targetUserId, ':', peer.connectionState);
      if (peer.connectionState === 'disconnected' || peer.connectionState === 'failed') {
        removeParticipant(targetUserId);
        peersRef.current.delete(targetUserId);
      }
    };

    if (isInitiator) {
      peer.onnegotiationneeded = async () => {
        try {
          console.log('Creating offer for:', targetUserId);
          const offer = await peer.createOffer();
          await peer.setLocalDescription(offer);
          socket.emit('offer', { target: targetUserId, caller: socket.id, sdp: offer });
        } catch (err) {
          console.error('Error creating offer for', targetUserId, err);
        }
      };
    }

    return peer;
  };

  const handleLeave = () => {
    setRoomId(null);
    setPasscode(null);
    if (localStream) {
      localStream.getTracks().forEach(track => track.stop());
    }
    if (socket) {
      socket.disconnect();
    }
  };

  const participantList = Object.values(participants);
  
  // Calculate grid layout
  const totalVideos = participantList.length + 1; // +1 for local
  let gridCols = 'grid-cols-1';
  if (totalVideos === 2) gridCols = 'grid-cols-2';
  else if (totalVideos <= 4) gridCols = 'grid-cols-2';
  else if (totalVideos <= 9) gridCols = 'grid-cols-3';
  else gridCols = 'grid-cols-4';

  const toggleChat = () => {
    setShowChat(!showChat);
    if (showParticipants) setShowParticipants(false);
  };

  const toggleParticipants = () => {
    setShowParticipants(!showParticipants);
    if (showChat) setShowChat(false);
  };

  return (
    <div className="flex flex-col h-screen bg-black text-white overflow-hidden">
      <div className="flex flex-1 overflow-hidden">
        <div className="flex-1 p-4 flex flex-col">
          <div className={`flex-1 grid ${gridCols} gap-4 auto-rows-fr`}>
            {/* Local Video */}
            <VideoPlayer 
              stream={localStream} 
              isLocal={true} 
              name={userName} 
              isAudioMuted={isAudioMuted}
              isVideoMuted={isVideoMuted}
              isScreenSharing={isScreenSharing}
            />
            
            {/* Remote Videos */}
            {participantList.map(p => (
              <VideoPlayer 
                key={p.id} 
                stream={p.stream || null} 
                name={p.name} 
                isAudioMuted={p.isAudioMuted}
                isVideoMuted={p.isVideoMuted}
                isScreenSharing={p.isScreenSharing}
              />
            ))}
          </div>
        </div>

        {showChat && <ChatSidebar socket={socket} />}
        {showParticipants && <ParticipantsSidebar />}
      </div>

      <Controls 
        onLeave={handleLeave} 
        onToggleChat={toggleChat}
        onToggleParticipants={toggleParticipants}
        showChat={showChat}
        showParticipants={showParticipants}
      />
    </div>
  );
}
