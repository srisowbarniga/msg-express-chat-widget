// Get HTML elements
const panel = document.getElementById('panel');
const list = document.getElementById('messages');
const nameForm = document.getElementById('nameForm');
const messageForm = document.getElementById('messageForm');
const nameInput = document.getElementById('nameInput');
const messageInput = document.getElementById('messageInput');
const statusText = document.getElementById('status');
const typingText = document.getElementById('typing');
const bubble = document.getElementById('bubble');
const closeBtn = document.getElementById('closeBtn');
const badge = document.getElementById('badge');
const sendBtn = document.getElementById('sendBtn');

// Connect to server
const socket = io();

// Variables
let myName = localStorage.getItem('chatName') || '';
let joined = false;
let unread = 0;
let typingTimer;
let lastTypingSent = 0;
let shownIds = [];


// Display status message
function setStatus(text, type = '') {
    statusText.textContent = text;
    statusText.className = 'status ' + type;
}


// Display chat messages
function addMessage(msg) {

    // Avoid duplicate messages
    if (shownIds.includes(msg._id)) {
        return;
    }

    shownIds.push(msg._id);

    // Create HTML elements
    const item = document.createElement('li');
    const info = document.createElement('small');
    const text = document.createElement('span');

    // Get message time
    const time = new Date(msg.createdAt).toLocaleTimeString();

    info.textContent = msg.name + ', ' + time;
    text.textContent = msg.text;

    // Highlight own messages
    if (msg.name === myName) {
        item.className = 'mine';
    }

    item.dataset.time = msg.createdAt;

    item.appendChild(info);
    item.appendChild(text);

    // Arrange messages by time
    let inserted = false;

    for (let i = 0; i < list.children.length; i++) {

        if (list.children[i].dataset.time > msg.createdAt) {
            list.insertBefore(item, list.children[i]);
            inserted = true;
            break;
        }
    }

    if (!inserted) {
        list.appendChild(item);
    }

    // Scroll to latest message
    list.scrollTop = list.scrollHeight;
}


// Load previous messages
async function loadHistory() {

    setStatus('Loading messages...');

    try {

        const response = await fetch('/api/v1/messages?limit=50');
        const result = await response.json();

        if (result.success === false) {
            throw new Error(result.message);
        }

        for (let i = 0; i < result.data.length; i++) {
            addMessage(result.data[i]);
        }

        list.scrollTop = list.scrollHeight;

        if (result.data.length > 0) {
            setStatus('Messages loaded', 'success');
        } else {
            setStatus('No messages yet. Say hello!', 'success');
        }

    } catch (error) {

        setStatus('Could not load messages. Try again.', 'error');

    }
}


// Join chat
function join(name) {

    const button = nameForm.querySelector('button');

    button.disabled = true;

    setStatus('Joining...');

    socket.timeout(8000).emit('join', name, function(error, result) {

        button.disabled = false;

        if (error) {
            setStatus('Server is not responding.', 'error');
            return;
        }

        if (result.success === false) {
            setStatus(result.message, 'error');
            return;
        }

        joined = true;

        myName = result.data.name;

        localStorage.setItem('chatName', myName);

        nameForm.hidden = true;
        messageForm.hidden = false;

        setStatus('You joined as ' + myName, 'success');

    });
}


// Update unread message count
function setUnread(count) {

    unread = count;

    if (count > 99) {
        badge.textContent = '99+';
    } else {
        badge.textContent = count;
    }

    if (count === 0) {
        badge.hidden = true;
    } else {
        badge.hidden = false;
    }
}


// Open or close chat panel
function togglePanel() {

    if (panel.hidden === true) {

        panel.hidden = false;

        setUnread(0);

        loadHistory();

    } else {

        panel.hidden = true;

    }
}


// Chat bubble click
bubble.addEventListener('click', togglePanel);

// Close button click
closeBtn.addEventListener('click', togglePanel);


// Submit name
nameForm.addEventListener('submit', function(event) {

    event.preventDefault();

    const name = nameInput.value;

    join(name);

});


// Send message
messageForm.addEventListener('submit', function(event) {

    event.preventDefault();

    const message = messageInput.value;

    sendBtn.disabled = true;

    setStatus('Sending...');

    socket.timeout(8000).emit('message', message, function(error, result) {

        sendBtn.disabled = false;

        if (error) {
            setStatus('Message not sent.', 'error');
            return;
        }

        if (result.success === false) {
            setStatus(result.message, 'error');
            return;
        }

        messageInput.value = '';

        setStatus('Sent', 'success');

    });

});


// Typing indicator
messageInput.addEventListener('input', function() {

    const currentTime = Date.now();

    if (currentTime - lastTypingSent > 1000) {

        socket.emit('typing');

        lastTypingSent = currentTime;

    }

});


// Connected to server
socket.on('connect', function() {

    if (myName !== '') {
        join(myName);
    }

});


// Disconnected from server
socket.on('disconnect', function() {

    setStatus('Connection lost. Reconnecting...', 'error');

});


// Connection error
socket.on('connect_error', function() {

    setStatus('Cannot connect to chat server.', 'error');

});


// Receive new message
socket.on('message', function(msg) {

    addMessage(msg);

    typingText.textContent = '';

    if (panel.hidden === true) {

        if (msg.name !== myName || joined === false) {
            setUnread(unread + 1);
        }

    }

});


// Show typing message
socket.on('typing', function(name) {

    typingText.textContent = name + ' is typing...';

    clearTimeout(typingTimer);

    typingTimer = setTimeout(function() {

        typingText.textContent = '';

    }, 2000);

});