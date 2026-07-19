require('dotenv').config();
const TelegramBot = require('node-telegram-bot-api');
const axios = require('axios');

const token = process.env.TELEGRAM_BOT_TOKEN;
const BOT_USERNAME = process.env.BOT_USERNAME || 'urlhackbot'; // يوزرنيم بوتك بدون @

const bot = new TelegramBot(token, { polling: true });

// تخزين البوتات الفرعية النشطة
const activeBots = new Map(); // key: bot_id, value: { token, owner_id, instance }

// لما المستخدم يرسل /start
bot.onText(/\/start/, (msg) => {
    const chatId = msg.chat.id;
    
    // توليد يوزرنيم عشوائي للبوت الجديد
    const randomSuffix = Math.random().toString(36).substring(2, 8);
    const suggestedUsername = `wahm_${randomSuffix}_bot`;
    const botName = 'وهم';
    
    // رابط إنشاء البوت عبر Bot Management Mode
    const createBotUrl = `https://t.me/newbot/${BOT_USERNAME}/${suggestedUsername}?name=${encodeURIComponent(botName)}`;
    
    const opts = {
        reply_markup: {
            inline_keyboard: [
                [{ text: '🤖 إنشاء بوت جديد', url: createBotUrl }]
            ]
        }
    };
    
    bot.sendMessage(chatId, `مرحباً! 👋

اضغط الزر أدناه لإنشاء بوت جديد خاص بك.
بعد الإنشاء، البوت سيشتغل تلقائياً! ✅`, opts);
});

// لما المستخدم يرسل /mybots - عرض بوتاته
bot.onText(/\/mybots/, (msg) => {
    const chatId = msg.chat.id;
    const userBots = [];
    
    for (const [botId, data] of activeBots) {
        if (data.owner_id === chatId) {
            userBots.push(`🤖 @${data.username || botId}`);
        }
    }
    
    if (userBots.length === 0) {
        bot.sendMessage(chatId, "ما عندك بوتات حالياً. اضغط /start لإنشاء بوت جديد.");
    } else {
        bot.sendMessage(chatId, `بوتاتك النشطة:\n\n${userBots.join('\n')}`);
    }
});

// استقبال update من نوع managed_bot (لما يتم إنشاء بوت فرعي)
// هذا الحدث يوصل تلقائياً لما المستخدم يصنع بوت عبر رابط newbot
bot.on('polling_error', (error) => {
    console.error('Polling error:', error.message);
});

// معالجة تحديثات البوتات المُدارة
bot.on('managed_bot', async (update) => {
    try {
        const managedBot = update;
        const botUser = managedBot.bot;
        const owner = managedBot.user;
        
        console.log(`✅ بوت جديد تم إنشاؤه: @${botUser.username} بواسطة المستخدم ${owner.id}`);
        
        // الحصول على توكن البوت الفرعي
        const botToken = await getManagedBotToken(botUser.id);
        
        if (botToken) {
            // تشغيل البوت الفرعي
            startChildBot(botToken, botUser.username, owner.id);
            
            // إبلاغ المالك
            bot.sendMessage(owner.id, `✅ تم إنشاء وتشغيل بوتك الجديد!

🤖 البوت: @${botUser.username}
📌 الحالة: شغال ✅

جرب ترسل /start للبوت الجديد!`);
        }
    } catch (error) {
        console.error('Error handling managed bot:', error.message);
    }
});

// دالة للحصول على توكن البوت المُدار
async function getManagedBotToken(botUserId) {
    try {
        const response = await axios.get(
            `https://api.telegram.org/bot${token}/getManagedBotToken`,
            { params: { user_id: botUserId } }
        );
        if (response.data && response.data.ok) {
            return response.data.result;
        }
    } catch (error) {
        console.error('Error getting managed bot token:', error.message);
    }
    return null;
}

// تشغيل بوت فرعي
function startChildBot(childToken, username, ownerId) {
    try {
        const childBot = new TelegramBot(childToken, { polling: true });
        
        // البوت الفرعي يرد على /start
        childBot.onText(/\/start/, (msg) => {
            childBot.sendMessage(msg.chat.id, `✅ تم صنع بوت بنجاح!

مرحباً! أنا بوت تم إنشائي عبر @${BOT_USERNAME} 🤖`);
        });
        
        // حفظ البوت الفرعي
        activeBots.set(username, {
            token: childToken,
            owner_id: ownerId,
            username: username,
            instance: childBot
        });
        
        console.log(`🟢 بوت فرعي شغال: @${username}`);
        
        childBot.on('polling_error', (error) => {
            console.error(`Error in child bot @${username}:`, error.message);
        });
        
    } catch (error) {
        console.error(`Failed to start child bot @${username}:`, error.message);
    }
}

// معالجة raw updates لاستقبال managed_bot
const originalProcessUpdate = bot.processUpdate.bind(bot);
bot.processUpdate = function(update) {
    // التحقق من وجود managed_bot update
    if (update.managed_bot) {
        console.log('📥 Received managed_bot update:', JSON.stringify(update.managed_bot));
        bot.emit('managed_bot', update.managed_bot);
    }
    originalProcessUpdate(update);
};

console.log('✅ Manager Bot is running...');
console.log(`📎 Bot username: @${BOT_USERNAME}`);
console.log('🔗 Users can create bots via /start command');
