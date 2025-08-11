let currentChatId = null;
let chatHistory = {};

function renderChatList(filter = "") {
    const chatListDiv = document.getElementById("chat-list");
    chatListDiv.innerHTML = "";
    Object.keys(chatHistory)
        .filter(id => chatHistory[id].title.toLowerCase().includes(filter.toLowerCase()))
        .forEach(id => {
            const itemDiv = document.createElement("div");
            itemDiv.className = "d-flex justify-content-between align-items-center p-2 border-bottom chat-item";
            
            // Judul chat
            const titleSpan = document.createElement("span");
            titleSpan.style.cursor = "pointer";
            titleSpan.textContent = chatHistory[id].title;
            titleSpan.onclick = () => loadChat(id);

            // Tombol titik tiga
            const menuBtn = document.createElement("button");
            menuBtn.className = "btn btn-sm btn-link text-white";
            menuBtn.innerHTML = "⋮";
            menuBtn.onclick = (e) => {
                e.stopPropagation(); 
                showChatMenu(id);
            };

            itemDiv.appendChild(titleSpan);
            itemDiv.appendChild(menuBtn);
            chatListDiv.appendChild(itemDiv);
        });
}

function showChatMenu(chatId) {
    const confirmDelete = confirm("Hapus chat ini?");
    if (confirmDelete) {
        delete chatHistory[chatId];
        if (currentChatId === chatId) {
            newChat();
        }
        renderChatList();
    }
}

function newChat() {
    const chatId = Date.now().toString();

    chatHistory[chatId] = {
        title: "New Chat",
        messages: []
    };

    currentChatId = chatId;
    renderChatList();
    renderMessages();
}



function loadChat(id) {
    currentChatId = id;
    const chatBox = document.getElementById("chat-box");
    chatBox.innerHTML = "";
    chatHistory[id].messages.forEach(msg => addMessage(msg.text, msg.isBot));
}

function addMessage(text, isBot) {
    const chatBox = document.getElementById("chat-box");
    const msgDiv = document.createElement("div");
    msgDiv.classList.add("chat-bubble", isBot ? "bot-message" : "user-message");
    msgDiv.innerHTML = text;
    chatBox.appendChild(msgDiv);
    chatBox.scrollTop = chatBox.scrollHeight;
}

async function sendMessage() {
    const input = document.getElementById("user-input");
    const message = input.value.trim();
    if (!message) return;
    input.value = "";

    addMessage(message, false);
    chatHistory[currentChatId].messages.push({ text: message, isBot: false });

    const res = await fetch("/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message })
    });
    const data = await res.json();

    addMessage(data.response, true);
    chatHistory[currentChatId].messages.push({ text: data.response, isBot: true });

    if (chatHistory[currentChatId].title === "New Chat") {
        chatHistory[currentChatId].title = message.slice(0, 20) + "...";
        renderChatList();
    }
}

document.getElementById("search-chat").addEventListener("input", e => {
    renderChatList(e.target.value);
});

newChat();
