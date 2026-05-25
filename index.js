require('dotenv').config();

const path = require('path');
const express = require('express');
const http = require('http');
const socketio = require('socket.io');

const connectDB = require('./config/db');

const formatMessage = require('./utils/messages');

const {
  userJoin,
  getCurrentUser,
  userLeave,
  getRoomUsers
} = require('./utils/users');

// Connect MongoDB
connectDB();

const app = express();

// Middleware
app.use(express.json());

// Create server
const server = http.createServer(app);

// Initialize Socket.IO
const io = socketio(server);

// Static folder
app.use(express.static(path.join(__dirname, 'public')));

// Auth routes
app.use('/api/auth', require('./routes/auth'));

const botName = 'StudyCollab Bot';

// Socket connection
io.on('connection', (socket) => {

  // Join room
  socket.on('joinRoom', ({ username, room }) => {

    const user = userJoin(
      socket.id,
      username,
      room
    );

    socket.join(user.room);

    // Welcome current user
    socket.emit(
      'message',
      formatMessage(
        botName,
        'Welcome to StudyCollab AI!'
      )
    );

    // Broadcast when user joins
    socket.broadcast
      .to(user.room)
      .emit(
        'message',
        formatMessage(
          botName,
          `${user.username} joined the room`
        )
      );

    // Send room users
    io.to(user.room).emit('roomUsers', {
      room: user.room,
      users: getRoomUsers(user.room)
    });

    // Typing indicator
    socket.on('typing', () => {

      socket.broadcast
        .to(user.room)
        .emit(
          'typing',
          `${user.username} is typing...`
        );

    });

    // Stop typing
    socket.on('stopTyping', () => {

      socket.broadcast
        .to(user.room)
        .emit('typing', '');

    });

    // Chat message
    socket.on('chatMessage', (msg) => {

      const user = getCurrentUser(socket.id);

      io.to(user.room).emit(
        'message',
        formatMessage(
          user.username,
          msg
        )
      );

    });

    // Disconnect
    socket.on('disconnect', () => {

      const user = userLeave(socket.id);

      if (user) {

        io.to(user.room).emit(
          'message',
          formatMessage(
            botName,
            `${user.username} left the room`
          )
        );

        // Update users list
        io.to(user.room).emit('roomUsers', {
          room: user.room,
          users: getRoomUsers(user.room)
        });

      }

    });

  });

});

// Port
const PORT = process.env.PORT || 3000;

// Start server
server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});