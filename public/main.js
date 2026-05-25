const chatForm = document.getElementById('chat-form');

const chatMessages = document.querySelector('.chat-messages');

const roomName = document.getElementById('room-name');

const userList = document.getElementById('users');

const typingStatus = document.getElementById('typing-status');

const msgInput = document.getElementById('msg');

// Get username and room from URL
const { username, room } = Qs.parse(location.search, {
  ignoreQueryPrefix: true
});

// Connect to server
const socket = io();

// Join room
socket.emit('joinRoom', { username, room });

// Get room users
socket.on('roomUsers', ({ room, users }) => {

  outputRoomName(room);

  outputUsers(users);

});

// Listen for messages
socket.on('message', (message) => {

  outputMessage(message);

  // Auto scroll to latest message
  chatMessages.scrollTop =
    chatMessages.scrollHeight;

});

// Typing indicator
socket.on('typing', (data) => {

  typingStatus.innerText = data;

});

// Typing event
let typingTimeout;

msgInput.addEventListener('input', () => {

  socket.emit('typing');

  clearTimeout(typingTimeout);

  typingTimeout = setTimeout(() => {

    socket.emit('stopTyping');

  }, 1000);

});

// Submit message
chatForm.addEventListener('submit', (e) => {

  e.preventDefault();

  // Get message
  const msg = e.target.elements.msg.value.trim();

  // Prevent empty messages
  if (!msg) {
    return;
  }

  // Send message
  socket.emit('chatMessage', msg);

  // Clear input
  e.target.elements.msg.value = '';

  e.target.elements.msg.focus();

});

// Output message to DOM
function outputMessage(message) {

  const div = document.createElement('div');

  div.classList.add('message');

  div.innerHTML = `
    <p class="meta">
      ${message.username}
      <span>${message.time}</span>
    </p>

    <p class="text">
      ${message.text}
    </p>
  `;

  document
    .querySelector('.chat-messages')
    .appendChild(div);

}

// Output room name
function outputRoomName(room) {

  roomName.innerText = room;

}

// Output users
function outputUsers(users) {

  userList.innerHTML = `
    ${users.map(user =>
      `<li>🟢 ${user.username}</li>`
    ).join('')}
  `;

}