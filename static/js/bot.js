// ================= BASIC SETUP =================

let userGender = "client";
let videoSessionActive = false;

const msgerForm = document.querySelector(".msger-inputarea");
const msgerInput = document.querySelector("#textInput");
const msgerChat = document.querySelector(".msger-chat");

const BOT_IMG = "/static/img/mhcicon.png";

const PERSON_NAME = "You";
const BOT_NAME = "AI Therapist";


// ================= CHAT SEND =================

msgerForm.addEventListener("submit", e => {

    e.preventDefault();

    const msg = msgerInput.value.trim();

    if (!msg) return;


    appendMessage(PERSON_NAME, "right", msg);

    msgerInput.value = "";

    showThinkingIndicator();

    botResponse(msg, userGender);
});


// ================= SPINNER =================

function showThinkingIndicator() {

    const spinnerHTML = `
        <div class="msg left-msg loading-msg">
            <div class="msg-img"
                 style="background-image:url('${BOT_IMG}')"></div>

            <div class="msg-bubble">
                <div class="msg-text">
                    <i class="fas fa-spinner fa-spin"></i> Thinking...
                </div>
            </div>
        </div>
    `;

    msgerChat.insertAdjacentHTML("beforeend", spinnerHTML);

    msgerChat.scrollTop = msgerChat.scrollHeight;
}


function removeThinkingIndicator() {

    const loading = document.querySelector(".loading-msg");

    if (loading) loading.remove();
}


// ================= BACKEND =================

function botResponse(text, gender) {

    $.get("/get", { msg: text, gender: gender })

        .done(function (data) {

            removeThinkingIndicator();

            appendMessage(BOT_NAME, "left", data);
        })

        .fail(function () {

            removeThinkingIndicator();

            appendMessage(
                BOT_NAME,
                "left",
                "Server error. Check Ollama."
            );
        });
}


// ================= MESSAGE UI =================

function appendMessage(name, side, text) {

    const html = `
    <div class="msg ${side}-msg">
        <div class="msg-bubble">
            <b>${name}</b><br>
            ${text}
        </div>
    </div>
    `;

    msgerChat.insertAdjacentHTML("beforeend", html);

    msgerChat.scrollTop = msgerChat.scrollHeight;
}


// ================= VOICE RECOGNITION =================

let recognition = null;

window.addEventListener("load", () => {

    const SpeechRecognition =
        window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognition) {

        alert("Use Google Chrome for voice feature");
        return;
    }

    recognition = new SpeechRecognition();

    recognition.lang = "en-US";
    recognition.continuous = false;
    recognition.interimResults = false;


    // When voice detected
    recognition.onresult = function (event) {

        const text = event.results[0][0].transcript;

        console.log("You said:", text);

        msgerInput.value = text;


        // Auto send
        setTimeout(() => {

            msgerForm.dispatchEvent(new Event("submit"));

        }, 300);


        // Restart if video session active
        if (videoSessionActive) {

            setTimeout(() => {

                recognition.start();

            }, 1500);
        }
    };


    recognition.onerror = function (event) {

        console.error("Voice error:", event.error);

        if (videoSessionActive) {

            setTimeout(() => {
                recognition.start();
            }, 2000);
        }
    };
});


// ================= VIDEO MODE CONTROL =================

// Called from index.html
function startTherapyVoice() {

    if (!recognition) return;

    videoSessionActive = true;

    console.log("🎥 AI Therapy Started");

    appendMessage(
        BOT_NAME,
        "left",
        "Video therapy started. You may speak now."
    );

    recognition.start();
}


// Called from index.html
function stopTherapyVoice() {

    videoSessionActive = false;

    if (recognition) recognition.stop();

    appendMessage(
        BOT_NAME,
        "left",
        "Video therapy ended."
    );

    console.log("🎥 AI Therapy Stopped");
}
