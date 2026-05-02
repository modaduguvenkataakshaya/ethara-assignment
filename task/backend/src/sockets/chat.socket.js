const { Server } = require('socket.io');
const Message = require('../models/message.model');
const { getAllowedOrigins } = require('../config/corsOrigins');

const initializeChatSocket = (server) => {
  const io = new Server(server, {
    cors: {
      origin: getAllowedOrigins(),
      methods: ['GET', 'POST'],
      credentials: true
    }
  });

  io.on('connection', (socket) => {
    console.log('New client connected:', socket.id);

    socket.on('join-room', (projectId) => {
      socket.join(projectId);
      console.log(`Socket ${socket.id} joined room ${projectId}`);
    });

    socket.on('leave-room', (projectId) => {
      socket.leave(projectId);
      console.log(`Socket ${socket.id} left room ${projectId}`);
    });

    socket.on('send-message', async (data) => {
      try {
        const { projectId, sender, senderName, message } = data;

        const newMessage = await Message.create({
          projectId,
          sender,
          message
        });

        const populatedMessage = await Message.findById(newMessage._id)
          .populate('sender', 'name email');

        io.to(projectId).emit('receive-message', {
          _id: populatedMessage._id,
          projectId: populatedMessage.projectId,
          sender: populatedMessage.sender,
          message: populatedMessage.message,
          timestamp: populatedMessage.timestamp
        });
      } catch (error) {
        console.error('Error saving message:', error);
        socket.emit('error', { message: 'Failed to send message' });
      }
    });

    socket.on('typing', (data) => {
      const { projectId, senderName } = data;
      socket.to(projectId).emit('typing', { senderName });
    });

    socket.on('stop-typing', (data) => {
      const { projectId } = data;
      socket.to(projectId).emit('stop-typing');
    });

    socket.on('disconnect', () => {
      console.log('Client disconnected:', socket.id);
    });
  });

  return io;
};

module.exports = initializeChatSocket;
