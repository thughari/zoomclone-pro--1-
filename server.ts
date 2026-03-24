import express from 'express';
import { createServer as createViteServer } from 'vite';
import { Server } from 'socket.io';
import http from 'http';
import path from 'path';

async function startServer() {
  const app = express();
  const server = http.createServer(app);
  const io = new Server(server, {
    cors: {
      origin: '*',
      methods: ['GET', 'POST']
    }
  });

  const PORT = 3000;

  // Simple signaling server for WebRTC
  const rooms = new Map<string, Set<string>>();
  const roomPasscodes = new Map<string, string>();
  const users = new Map<string, { roomId: string, name: string }>();

  io.on('connection', (socket) => {
    console.log('User connected:', socket.id);

    socket.on('join-room', ({ roomId, name, passcode }) => {
      if (rooms.has(roomId)) {
        if (roomPasscodes.get(roomId) !== passcode) {
          socket.emit('join-error', 'Invalid meeting ID or passcode');
          return;
        }
      } else {
        roomPasscodes.set(roomId, passcode);
        rooms.set(roomId, new Set());
      }

      socket.join(roomId);
      users.set(socket.id, { roomId, name });
      
      rooms.get(roomId)!.add(socket.id);

      // Notify others in the room
      socket.to(roomId).emit('user-connected', { userId: socket.id, name });

      // Send list of existing users to the new user
      const existingUsers = Array.from(rooms.get(roomId)!)
        .filter(id => id !== socket.id)
        .map(id => ({ id, name: users.get(id)?.name || 'Unknown' }));
      socket.emit('existing-users', existingUsers);
      
      console.log(`${name} (${socket.id}) joined room ${roomId}`);
    });

    // WebRTC Signaling
    socket.on('offer', ({ target, caller, sdp }) => {
      io.to(target).emit('offer', { caller, sdp });
    });

    socket.on('answer', ({ target, caller, sdp }) => {
      io.to(target).emit('answer', { caller, sdp });
    });

    socket.on('ice-candidate', ({ target, caller, candidate }) => {
      io.to(target).emit('ice-candidate', { caller, candidate });
    });

    // Chat
    socket.on('send-message', ({ roomId, message, sender }) => {
      io.to(roomId).emit('receive-message', { message, sender, timestamp: new Date().toISOString() });
    });

    // Participant media state updates (e.g., screen sharing)
    socket.on('media-state', ({ roomId, isScreenSharing }) => {
      socket.to(roomId).emit('media-state', { userId: socket.id, isScreenSharing });
    });

    socket.on('disconnect', () => {
      const user = users.get(socket.id);
      if (user) {
        const { roomId } = user;
        const room = rooms.get(roomId);
        if (room) {
          room.delete(socket.id);
          if (room.size === 0) {
            rooms.delete(roomId);
            roomPasscodes.delete(roomId);
          }
        }
        socket.to(roomId).emit('user-disconnected', socket.id);
        users.delete(socket.id);
        console.log('User disconnected:', socket.id);
      }
    });
  });

  // API routes
  app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', activeRooms: rooms.size, activeUsers: users.size });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  server.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
