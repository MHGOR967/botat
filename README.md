# Telegram Bot Manager (Managed Bots)

بوت تيلجرام يصنع بوتات فرعية تلقائياً باستخدام ميزة Bot Management Mode.

## كيف يعمل؟

1. المستخدم يرسل `/start` للبوت الرئيسي
2. يظهر زر "إنشاء بوت جديد" برابط خاص
3. المستخدم يضغط الزر → تيلجرام يصنع بوت جديد تلقائياً
4. البوت الرئيسي يستلم التوكن ويشغل البوت الفرعي
5. البوت الفرعي يرد على `/start` بـ "تم صنع بوت بنجاح!"

## المتطلبات

- Node.js 18+
- بوت تيلجرام مع تفعيل **Bot Management Mode** من إعدادات BotFather

## تفعيل Bot Management Mode

1. افتح @BotFather
2. اختر بوتك
3. Bot Settings → Bot Management Mode → فعّله

## التشغيل

```bash
npm install
```

أنشئ ملف `.env`:
```
TELEGRAM_BOT_TOKEN=توكن_بوتك
BOT_USERNAME=يوزرنيم_بوتك_بدون_@
```

```bash
npm start
```

## الأوامر

- `/start` - إنشاء بوت جديد
- `/mybots` - عرض بوتاتك النشطة

## ملاحظات

- كل بوت فرعي يشتغل كـ polling instance على نفس السيرفر
- لو السيرفر أعيد تشغيله، البوتات الفرعية تحتاج إعادة تشغيل (يمكن إضافة قاعدة بيانات لحفظ التوكنات)
- ميزة Bot Management Mode متاحة في Telegram Bot API 9.6+
