# دليل التشغيل والربط التقني لمنصة TripMate (بالعربي)

هذا الدليل يشرح بالتفصيل كل ما تم بناؤه في واجهة **TripMate AI Recommendation Assistant** (`TripMateAssistant.jsx`)، وخطوات تشغيلها وربطها بالباك إند ونموذج الذكاء الاصطناعي وشات بوت Azure.

---

## 1. الملفات والمكونات التي تم إنشاؤها (Architecture)
تم تنظيم الكود داخل `TripMateAssistant.jsx` في **6 طبقات مفصولة** ليسهل عليك تقسيمها أو ربطها مباشرة بمشروعك:

1. **`API_CONFIG` (إعدادات الاتصال):** لقراءة رابط الباك إند من متغيرات البيئة (`.env`) وتحديد مسارات الـ Endpoints.
2. **`TRANSLATIONS` (قاموس اللغات):** يدعم الإنجليزية (`EN`) والعامية المصرية (`عربي`) مع تغيير اتجاه الصفحة تلقائياً (`LTR` / `RTL`).
3. **`formatOpenMeteoWeather` (محول بيانات الطقس):** يستقبل درجات الحرارة الصغرى والعظمى وكود الطقس من Open-Meteo ويولّد نصائح تجهيز الشنطة (Smart Packing) تلقائياً.
4. **`TripMateApiService` (طبقة الاتصال بالـ API):** مسؤولة عن إرسال رسائل الشات واستقبال الترشيحات، ومفصولة تماماً عن كود التصميم (UI).
5. **`TripRecommendationCard` & `WeatherPackingCard`:** كارت الرحلة التفاعلي بكل تفاصيله (المرشد، الطقس، الجدول اليومي، أزرار `Swap Place` و `Move Up` و `Move Down`، وحفظ الرحلة).
6. **`App` (واجهة التطبيق الرئيسية):** تشمل القائمة الجانبية الثابتة، الهيدر، شاشة المحادثة، الاقتراحات السريعة، وصفحة **رحلاتي المحفوظة (`My Trips`)**.

---

## 2. كيف تعمل الواجهة؟
* **تبديل اللغة والاتجاه:** بمجرد الضغط على زر `EN / عربي` في الهيدر، تتحول النصوص واتجاه القوائم والكروت تلقائياً بين اليسار واليمين.
* **تعديل الجدول لحظياً:** عند الضغط على أي نشاط (صباحاً / بعد الظهر / مساءً)، تظهر أزرار التحكم:
  * **Move Up / Move Down:** تبدّل ترتيب الأنشطة داخل اليوم فعلياً.
  * **Swap Place:** تفتح قائمة بالمعالم السياحية المشابهة (القادمة من `get_similar_attractions`)، وعند اختيار بديل يتحدث الجدول وتُعاد حسبة التكلفة الإجمالية فوراً.
* **حفظ الرحلة (`Save Full Trip`):** تحفظ الرحلة بكل تعديلاتها وتُظهر عدّاداً بجانب قسم **My Trips** في القائمة الجانبية.

---

## 3. خطوات تشغيل المشروع محلياً (Local Setup)
1. تأكد من تثبيت مكتبة الأيقونات `lucide-react` و Tailwind CSS في مشروعك:
   ```bash
   npm install lucide-react
   ```
2. شغّل سيرفر التطوير المحلي:
   ```bash
   npm run dev
   ```
3. افتح الرابط الذي سيظهر لك في الـ Terminal (غالباً `http://localhost:5173` أو `http://localhost:3000`).

---

## 4. أين تضع رابط الباك إند (Backend Base URL)؟
1. أنشئ ملف `.env` في المجلد الرئيسي للفرونت إند (بجانب `package.json`) وأضف فيه رابط السيرفر الخاص بك:
   ```env
   # لو المشروع مبني بـ Vite:
   VITE_API_BASE_URL=http://localhost:8000/api/v1

   # لو المشروع Create React App أو Next.js:
   REACT_APP_API_BASE_URL=http://localhost:8000/api/v1
   NEXT_PUBLIC_API_BASE_URL=http://localhost:8000/api/v1
   ```
2. افتح ملف `TripMateAssistant.jsx`، وفي أعلى الملف داخل `API_CONFIG` غيّر قيمة `USE_MOCK_DATA` من `true` إلى `false`:
   ```javascript
   const API_CONFIG = {
     BASE_URL: resolveApiBaseUrl(),
     USE_MOCK_DATA: false, // <-- اجعلها false لتفعيل الاتصال الحقيقي بالباك إند
     ...
   };
   ```

---

## 5. ربط نظام التوصيات (Python + TensorFlow)
بما أن لديك الموديل المدرب (`user_model.keras`) والملفات المساعدة (`trip_recommender_artifacts.joblib`) والدوال جاهزة في Python:
* `get_trip_recommendations(mode, attraction_type, country, user_id=None, top_n=10)`
* `get_similar_attractions(attraction_id, same_country=True, top_n=5)`

**طريقة الربط الصحيحة:**
* لا تضع أي كود Python أو منطق ML في الفرونت إند.
* في الباك إند (FastAPI أو Flask)، حمّل `user_model.keras` و `trip_recommender_artifacts.joblib` مرة واحدة عند بدء تشغيل السيرفر.
* استدعِ `get_trip_recommendations` لتجهيز أنشطة الأيام (Morning / Afternoon / Evening)، واستدعِ `get_similar_attractions` لتعبئة قائمة `similarAttractions` التي تظهر للمستخدم عند الضغط على زر **Swap Place**.

---

## 6. ربط شات بوت Azure AI بالواجهة
* **قاعدة أمان أساسية:** لا تضع مفاتيح Azure API Keys أو الـ Secrets داخل كود الفرونت إند أبداً.
* الفرونت إند يرسل رسالة المستخدم إلى الـ Endpoint الوسيط في الباك إند الخاص بك:
  `POST /api/v1/chat/azure-assistant`
* الباك إند يستقبل الرسالة، يرسلها إلى **Azure AI Chatbot** لفهم طلب المستخدم (الوجهة، عدد الأيام، الميزانية، المرافقين)، ثم ينادي دوال التوصيات و Open-Meteo ويعيد الرد الموحد للفرونت إند.

---

## 7. شكل البيانات المطلوبة (Request & Response Formats)

### أ) البيانات التي يرسلها الفرونت إند (Request Body):
```json
{
  "message": "عايز أسافر الأقصر ٣ أيام مع صحابي، وميزانيتي متوسطة",
  "language": "ar",
  "conversation_history": [
    { "role": "user", "text": "..." },
    { "role": "assistant", "text": "..." }
  ]
}
```

### ب) الرد المطلوب من الباك إند (Response JSON):
```json
{
  "replyText": "تمام! جهّزتلك رحلة للأقصر على قد ميزانيتك، ومعاها مرشد سياحي مرخّص:",
  "trip": {
    "id": "trip-luxor-3d",
    "destination": "Luxor",
    "destinationAr": "الأقصر",
    "durationDays": 3,
    "companions": "Friends",
    "companionsAr": "أصدقاء",
    "baseCostEGP": 11600,
    "guide": {
      "initials": "NS",
      "avatarBg": "#D97706",
      "name": "Nour El-Sayed",
      "nameAr": "نور السيد",
      "verified": true,
      "rating": 4.9,
      "reviews": 176,
      "dailyRateEGP": 950
    },
    "weather": {
      "minTemp": 9,
      "maxTemp": 25,
      "description": "Sunny, cool nights",
      "descriptionAr": "مشمس، ليالٍ معتدلة البرودة",
      "iconType": "partly-cloudy",
      "packing": [
        { "en": "Light Jacket", "ar": "جاكيت خفيف" },
        { "en": "Sunscreen", "ar": "واقي شمس" }
      ]
    },
    "similarAttractions": [
      {
        "id": "lux-alt-1",
        "title": "Medinet Habu",
        "titleAr": "معبد مدينة هابو",
        "detail": "Temple of Ramesses III on the West Bank",
        "detailAr": "معبد رمسيس الثالث في البر الغربي",
        "costDelta": 150
      }
    ],
    "days": [
      {
        "dayNumber": 1,
        "summary": "Karnak, Valley of the Kings, Nile sunset",
        "summaryAr": "الكرنك، وادي الملوك، وغروب النيل",
        "slots": {
          "morning": {
            "id": "d1-m",
            "title": "Karnak Temple with guide Nour",
            "titleAr": "معبد الكرنك مع المرشد نور"
          },
          "afternoon": {
            "id": "d1-a",
            "title": "Valley of the Kings and Hatshepsut Temple",
            "titleAr": "وادي الملوك ومعبد حتشبسوت"
          },
          "evening": {
            "id": "d1-e",
            "title": "Felucca sunset ride on the Nile",
            "titleAr": "رحلة فلوكة وقت الغروب في النيل"
          }
        }
      }
    ]
  }
}
```
*(ملاحظة: إذا كان رد Azure محادثة عادية بدون ترشيح رحلة، يمكن للباك إند إرسال `"trip": null` وسيعرض الشات النص فقط).*

---

## 8. التعديلات المطلوبة في الباك إند (Backend Changes)
ستحتاج فقط لإضافة Route واحد في الباك إند يجمع الثلاث خطوات التالية:
1. استقبال `message` وتمريرها لـ Azure Chatbot لاستخراج نية المستخدم (Intent & Entities).
2. تمرير المدخلات لدالة `get_trip_recommendations` ودالة `get_similar_attractions`، وجلب درجات الحرارة من Open-Meteo (`https://api.open-meteo.com/v1/forecast`).
3. إرجاع الـ JSON بالشكل الموضح في النقطة السابقة.

---

## 9. إعدادات الـ CORS في الباك إند
حتى لا يرفض المتصفح الاتصال بين الفرونت إند والباك إند، أضف إعدادات CORS في سيرفر Python (مثال باستخدام **FastAPI**):

```python
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://localhost:3000",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
```

---

## 10. خطوات اختبار الربط وقائمة المراجعة (Checklist)

### خطوات الاختبار:
1. شغّل سيرفر الباك إند (`uvicorn main:app --reload --port 8000`).
2. ضع `VITE_API_BASE_URL=http://localhost:8000/api/v1` في `.env` واجعل `USE_MOCK_DATA: false`.
3. شغّل الفرونت إند واكتب رسالة بالعربي أو الإنجليزي في الشات.
4. افتح **Network Tab** في المتصفح (F12) وتأكد أن الطلب `POST /chat/azure-assistant` يرجع حالة `200 OK` وأن الكارت التفاعلي يظهر بالبيانات الحقيقية.

### قائمة مراجعة الجاهزية (Integration Checklist):

| البند | الحالة | الإجراء المطلوب |
| :--- | :---: | :--- |
| تصميم الواجهة والقائمة الجانبية والهيدر | **مكتمل** | جاهز للاستخدام فوراً |
| دعم اللغتين الإنجليزية والعامية المصرية (`RTL/LTR`) | **مكتمل** | جاهز للاستخدام فوراً |
| التفاعل مع الجدول (`Swap Place`, `Move Up`, `Move Down`) | **مكتمل** | يعمل بالكامل ويحدّث الحالة والتكلفة |
| مكون الطقس وربط صيغة Open-Meteo | **مكتمل** | جاهز لاستقبال درجات الحرارة من الباك إند |
| فصل طبقة الـ API (`TripMateApiService`) | **مكتمل** | فقط غيّر `USE_MOCK_DATA` إلى `false` |
| ربط `user_model.keras` و Azure Chatbot في الباك إند | **مطلوب في الباك إند** | إنشاء الـ Endpoint وإرجاع الـ JSON الموضح أعلاه |
| تفعيل CORS وإضافة مفاتيح Azure في `.env` السيرفر | **مطلوب في الباك إند** | إضافة `CORSMiddleware` في FastAPI/Flask |