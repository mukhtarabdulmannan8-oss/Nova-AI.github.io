const chatEl = document.querySelector("#chat");
const input = document.querySelector("#input");
const form = document.querySelector("#composer");
const chatList = document.querySelector("#chatList");
const webToggle = document.querySelector("#webToggle");

let conversations = JSON.parse(localStorage.getItem("nova_conversations") || "[]");
let current = null;

function save() {
    localStorage.setItem("nova_conversations", JSON.stringify(conversations));
}

function createConversation() {
    current = {
        id: Date.now(),
        title: "New chat",
        messages: []};
    conversations.unshift(current);
    save();
    render();
    input.focus();
}

function renderList() {
    chatList.innerHTML = "";
    conversations.forEach(c => {
        const b = document.createElement("div");
        b.className = "chat-item";
        b.textContent = c.title;
        b.onclick = ()=> {
            current = c; render()};
        chatList.appendChild(b);
    });
}

function bubble(role, text) {
    const row = document.createElement("div");
    row.className = "message "+role;
    const av = document.createElement("div");
    av.className = "avatar";
    av.textContent = role === "user"?"U": "N";
    const body = document.createElement("div");
    body.className = "bubble";
    body.textContent = text;
    row.append(av, body);
    chatEl.appendChild(row);
}

function render() {
    renderList();
    chatEl.innerHTML = "";
    if (!current) {
        const welcome = `👋 Hi! I'm Nova AI.

        I can help with coding, mathematics, schoolwork, writing, research and your projects.

        Ask me anything to get started.`;
        bubble("assistant", welcome);
        return;
    }
    current.messages.forEach(m => bubble(m.role, m.content));
    chatEl.scrollTop = chatEl.scrollHeight;
}

async function send(text) {
    text = (text || input.value).trim();
    if (!text)return;
    if (!current)createConversation();

    current.messages.push({
        role: "user", content: text
    });
    if (current.messages.length === 1)current.title = text.slice(0, 38);
    input.value = "";
    render();

    const loading = {
        role: "assistant",
        content: "Thinking…"
    };
    current.messages.push(loading);
    render();

    try {
        const clean = current.messages.filter(m => m !== loading);
        const r = await fetch("/api/chat", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                messages: clean, useWeb: webToggle.checked
            })
        });
        const data = await r.json();
        loading.content = data.text || data.error || "Something went wrong.";
    }catch(e) {
        loading.content = "Could not connect to Nova's server. Make sure the server is running.";
    }
    save();
    render();
}

form.addEventListener("submit", e=> {
    e.preventDefault(); send()});
input.addEventListener("keydown", e=> {
    if (e.key === "Enter"&&!e.shiftKey) {
        e.preventDefault(); send()}
});
document.querySelectorAll(".suggestions button").forEach(b => b.onclick = ()=>send(b.textContent));
document.querySelector("#newChat").onclick = createConversation;
document.querySelector("#clearAll").onclick = ()=> {
    conversations = [];
    current = null;
    save();
    render();
};
document.querySelector("#menu").onclick = ()=>document.querySelector(".sidebar").classList.toggle("open");

render();