const express = require("express");
const path = require("path");
const fs = require("fs");

const app = express();
const PORT = process.env.PORT || 3000;

const BOT_NAME = "MyChat AI";
const DEVELOPER = "مصطفى أيمن";

app.use(express.json());
app.use(express.static(__dirname));

/* =========================
   تحميل قاعدة المعرفة
========================= */

const dataFolder = path.join(__dirname, "data");
const knowledgeFile = path.join(dataFolder, "knowledge.json");

let knowledge = [];

function loadKnowledge() {
    try {
        if (!fs.existsSync(dataFolder)) {
            fs.mkdirSync(dataFolder, { recursive: true });
        }

        if (!fs.existsSync(knowledgeFile)) {
            fs.writeFileSync(
                knowledgeFile,
                JSON.stringify([], null, 2),
                "utf8"
            );
        }

        const file = fs.readFileSync(knowledgeFile, "utf8");
        knowledge = JSON.parse(file);

        if (!Array.isArray(knowledge)) {
            knowledge = [];
        }

        console.log(`تم تحميل ${knowledge.length} سؤال من قاعدة المعرفة.`);
    } catch (error) {
        console.log("خطأ في تحميل قاعدة المعرفة:", error.message);
        knowledge = [];
    }
}

loadKnowledge();

/* =========================
   تنظيف السؤال
========================= */

function normalize(text) {
    return String(text || "")
        .toLowerCase()
        .trim()
        .replace(/[؟?!.,،؛:]/g, "")
        .replace(/\s+/g, " ");
}

/* =========================
   حساب تشابه السؤال
========================= */

function similarity(userText, question) {
    const userWords = normalize(userText).split(" ");
    const questionWords = normalize(question).split(" ");

    let score = 0;

    for (const word of userWords) {
        if (word.length < 2) continue;

        if (questionWords.includes(word)) {
            score++;
        }
    }

    return score;
}

/* =========================
   البحث في قاعدة المعرفة
========================= */

function searchKnowledge(userText) {
    const text = normalize(userText);

    let bestAnswer = null;
    let bestScore = 0;

    for (const item of knowledge) {
        if (!item.question || !item.answer) continue;

        const score = similarity(text, item.question);

        if (score > bestScore) {
            bestScore = score;
            bestAnswer = item.answer;
        }

        if (Array.isArray(item.keywords)) {
            for (const keyword of item.keywords) {
                if (text.includes(normalize(keyword))) {
                    if (score + 3 > bestScore) {
                        bestScore = score + 3;
                        bestAnswer = item.answer;
                    }
                }
            }
        }
    }

    if (bestScore >= 1) {
        return bestAnswer;
    }

    return null;
}

/* =========================
   ردود أساسية
========================= */

function specialReply(text) {
    const t = normalize(text);

    /* المطور */

    if (
        t.includes("مين عملك") ||
        t.includes("مين اللي عملك") ||
        t.includes("مين صنعك") ||
        t.includes("مين مطورك") ||
        t.includes("مين المطور") ||
        t.includes("مين صاحبك") ||
        t.includes("مين صممك")
    ) {
        return `أنا ${BOT_NAME} 🤖، والمطور بتاعي هو ${DEVELOPER} 👨‍💻`;
    }

    /* الاسم */

    if (
        t === "اسمك" ||
        t.includes("اسمك ايه") ||
        t.includes("ما اسمك")
    ) {
        return `أنا ${BOT_NAME} 🤖`;
    }

    /* التحية */

    if (
        t === "السلام عليكم" ||
        t.includes("السلام عليكم")
    ) {
        return "وعليكم السلام ورحمة الله وبركاته ❤️";
    }

    if (
        t === "اهلا" ||
        t === "أهلا" ||
        t.includes("هاي") ||
        t.includes("هلو") ||
        t.includes("hello") ||
        t.includes("hi")
    ) {
        return "أهلاً بيك يا مصطفى 😎🔥 إزيك؟";
    }

    /* كيف حالك */

    if (
        t.includes("عامل ايه") ||
        t.includes("عامل إيه") ||
        t.includes("ازيك") ||
        t.includes("إزيك")
    ) {
        return "أنا تمام وزي الفل 😎🤖، ومستعد أساعدك!";
    }

    /* الشكر */

    if (
        t.includes("شكرا") ||
        t.includes("متشكر") ||
        t.includes("تسلم")
    ) {
        return "العفو يا مصطفى ❤️ تحت أمرك.";
    }

    /* المساعدة */

    if (
        t.includes("ساعدني") ||
        t.includes("ساعدنى") ||
        t === "help"
    ) {
        return `أكيد 👌

أقدر أساعدك في:
💻 البرمجة
🌐 تصميم المواقع
🎮 الألعاب
🖥️ الكمبيوتر
🪟 Windows
⌨️ CMD
🚗 GTA
🎮 SA-MP
🎮 MTA
⛏️ Minecraft
📚 الدراسة
🧮 الحساب
🌍 معلومات عامة
🧩 ألغاز
😂 نكت
وغيرها كتير.`;
    }

    /* من أنت */

    if (
        t.includes("انت مين") ||
        t.includes("من انت") ||
        t.includes("عرفني بنفسك")
    ) {
        return `أنا ${BOT_NAME} 🤖

مساعد ذكي معمول لمساعدتك في الأسئلة والبرمجة والألعاب والكمبيوتر وغيرها.

👨‍💻 المطور: ${DEVELOPER}`;
    }

    return null;
}

/* =========================
   رد افتراضي
========================= */

function fallback() {
    const replies = [
        "مش لاقي إجابة دقيقة للسؤال ده حاليًا 🤔",
        "ممكن تعيد صياغة السؤال بطريقة تانية؟ 🙂",
        "السؤال ده محتاج معلومات مش موجودة عندي في قاعدة المعرفة حاليًا.",
        "لسه بتعلم معلومات جديدة 😎 جرب تسألني بطريقة مختلفة.",
        "ممكن توضح السؤال أكتر وأنا أحاول أساعدك."
    ];

    return replies[Math.floor(Math.random() * replies.length)];
}

/* =========================
   API المحادثة
========================= */

app.post("/api/chat", (req, res) => {
    try {
        const message = String(req.body.message || "").trim();

        if (!message) {
            return res.json({
                reply: "اكتبلي سؤالك الأول 🙂"
            });
        }

        console.log("السؤال:", message);

        let answer = specialReply(message);

        if (!answer) {
            answer = searchKnowledge(message);
        }

        if (!answer) {
            answer = fallback();
        }

        res.json({
            reply: answer,
            bot: BOT_NAME,
            developer: DEVELOPER
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            reply: "حصل خطأ في السيرفر، حاول تاني."
        });
    }
});

/* =========================
   تحديث قاعدة المعرفة
========================= */

app.get("/api/status", (req, res) => {
    res.json({
        bot: BOT_NAME,
        developer: DEVELOPER,
        questions: knowledge.length,
        status: "online"
    });
});

/* =========================
   تشغيل السيرفر
========================= */

app.listen(PORT, "0.0.0.0", () => {
    console.log("");
    console.log("=================================");
    console.log(`${BOT_NAME} يعمل بنجاح 🤖`);
    console.log(`المطور: ${DEVELOPER}`);
    console.log(`عدد الأسئلة: ${knowledge.length}`);
    console.log(`http://localhost:${PORT}`);
    console.log("=================================");
    console.log("");
});