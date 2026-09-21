const chat =
    document.getElementById("chat");

const input =
    document.getElementById("messageInput");

const sendButton =
    document.getElementById("sendButton");

const typing =
    document.getElementById("typing");

const themeButton =
    document.getElementById("themeButton");


/* =========================
   الوقت
========================= */

function getTime() {

    const now =
        new Date();

    return now.toLocaleTimeString(
        "ar-EG",
        {
            hour: "2-digit",
            minute: "2-digit"
        }
    );
}


/* =========================
   إضافة رسالة
========================= */

function addMessage(
    text,
    type
) {

    const message =
        document.createElement("div");

    message.className =
        "message " + type;


    const bubble =
        document.createElement("div");

    bubble.className =
        "bubble";

    bubble.textContent =
        text;


    const time =
        document.createElement("div");

    time.className =
        "time";

    time.textContent =
        getTime();


    message.appendChild(
        bubble
    );

    message.appendChild(
        time
    );


    chat.appendChild(
        message
    );


    chat.scrollTop =
        chat.scrollHeight;
}


/* =========================
   إرسال
========================= */

async function sendMessage() {

    const text =
        input.value.trim();


    if (!text)
        return;


    addMessage(
        text,
        "user"
    );


    input.value = "";

    input.style.height =
        "48px";


    typing.style.display =
        "block";


    sendButton.disabled =
        true;


    try {

        const response =
            await fetch(
                "/api/chat",
                {
                    method: "POST",

                    headers: {
                        "Content-Type":
                            "application/json"
                    },

                    body:
                        JSON.stringify({
                            message: text
                        })
                }
            );


        const data =
            await response.json();


        if (!response.ok) {

            throw new Error(
                data.error ||
                "حدث خطأ"
            );
        }


        addMessage(
            data.reply,
            "bot"
        );


    } catch(error) {

        addMessage(
            "حصل خطأ في الاتصال بالذكاء الاصطناعي. تأكد إن الخادم شغال ومفتاح API مضبوط.",
            "bot"
        );

        console.error(
            error
        );

    } finally {

        typing.style.display =
            "none";

        sendButton.disabled =
            false;

        input.focus();
    }
}


/* =========================
   زر الإرسال
========================= */

sendButton.addEventListener(
    "click",
    sendMessage
);


/* =========================
   Enter
========================= */

input.addEventListener(
    "keydown",
    event => {

        if (
            event.key === "Enter" &&
            !event.shiftKey
        ) {

            event.preventDefault();

            sendMessage();
        }
    }
);


/* =========================
   تكبير مربع الكتابة
========================= */

input.addEventListener(
    "input",
    () => {

        input.style.height =
            "48px";

        input.style.height =
            Math.min(
                input.scrollHeight,
                130
            ) + "px";
    }
);


/* =========================
   الوضع الليلي
========================= */

themeButton.addEventListener(
    "click",
    () => {

        document.body.classList.toggle(
            "dark"
        );


        if (
            document.body.classList.contains(
                "dark"
            )
        ) {

            themeButton.textContent =
                "☀️";

            localStorage.setItem(
                "theme",
                "dark"
            );

        } else {

            themeButton.textContent =
                "🌙";

            localStorage.setItem(
                "theme",
                "light"
            );
        }
    }
);


/* =========================
   تحميل الثيم
========================= */

if (
    localStorage.getItem(
        "theme"
    ) === "dark"
) {

    document.body.classList.add(
        "dark"
    );

    themeButton.textContent =
        "☀️";
}