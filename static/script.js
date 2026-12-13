async function askAI() {
    const questionBox = document.getElementById("question");
    const chat = document.getElementById("chat");

    const question = questionBox.value.trim();

    if (!question) {
        return;
    }

    // User message
    const userMessage = document.createElement("div");
    userMessage.className = "message user";
    userMessage.innerText = question;
    chat.appendChild(userMessage);

    questionBox.value = "";

    // Loading message
    const aiMessage = document.createElement("div");
    aiMessage.className = "message ai";
    aiMessage.innerText = "Kanzyra is thinking...", "searching";
    chat.appendChild(aiMessage);

    chat.scrollTop = chat.scrollHeight;

    try {
        const response = await fetch("/ask", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                question: question
            })
        });

        const data = await response.json();

        aiMessage.innerHTML= marked.parse(data.answer);
        aiMessage.querySelectorAll("table").forEach((table) => {
    const wrapper = document.createElement("div");
    wrapper.className = "table-wrap";

    table.parentNode.insertBefore(wrapper, table);
    wrapper.appendChild(table);
});
        aiMessage.querySelectorAll("pre").forEach((pre) => {
    const button = document.createElement("button");

    button.innerText = "Copy";
    button.className = "copy-code-btn";

    button.addEventListener("click", async () => {
        const code = pre.querySelector("code");
        if (!code) return;

        await navigator.clipboard.writeText(code.innerText);

        button.innerText = "Copied!";

        setTimeout(() => {
            button.innerText = "Copy";
        }, 1500);
    });

    pre.appendChild(button);
});

        chat.scrollTop = chat.scrollHeight;

    } catch (error) {
        aiMessage.innerText = "❌ Something went wrong.";
    }
}

function clearChat() {
    document.getElementById("chat").innerHTML = "";
    document.getElementById("question").value = "";
}

document.getElementById("question").addEventListener("keydown", function(event) {
    if (event.key === "Enter" && !event.shiftKey) {
        event.preventDefault();
        askAI();
    }
});
let recognition;
let isListening = false;

function startVoiceInput() {
    const micBtn = document.getElementById("micBtn");
    const questionBox = document.getElementById("question");

    const SpeechRecognition =
        window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
        alert("Voice input is not supported in this browser. Please use Chrome.");
        return;
    }

    if (isListening) {
        recognition.stop();
        return;
    }

    recognition = new SpeechRecognition();
    const deviceLanguage = navigator.language || "en-IN";

recognition.lang = deviceLanguage.toLowerCase().startsWith("ta")
    ? "ta-IN"
    : "en-IN";
    recognition.continuous = false;
    recognition.interimResults = true;

    isListening = true;
    micBtn.innerText = "";

    recognition.onresult = function(event) {
        let transcript = "";

        for (let i = 0; i < event.results.length; i++) {
            transcript += event.results[i][0].transcript;
        }

        questionBox.value = transcript;
    };

    recognition.onerror = function(event) {
        console.log("Voice error:", event.error);
    };

    recognition.onend = function() {
        isListening = false;
        micBtn.innerText = "🎤";
    };

    recognition.start();
            }
