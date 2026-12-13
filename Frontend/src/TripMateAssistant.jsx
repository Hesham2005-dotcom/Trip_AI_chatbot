import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  Send,
  Home,
  Compass,
  Navigation,
  Briefcase,
  Users,
  Sparkles,
  Heart,
  Settings,
  MapPin,
  CheckCircle2,
  Sun,
  CloudSun,
  ArrowLeftRight,
  ArrowUp,
  ArrowDown,
  Mic,
  Menu,
  X,
  Check,
  AlertCircle,
  Loader2,
  Trash2,
  Sliders
} from 'lucide-react';

/**
 * ============================================================================
 * 1. CONFIGURATION & ENVIRONMENT LAYER (CONNECTED TO AZURE APP SERVICE)
 * ============================================================================
 */
const AZURE_SERVICE_URL =
  'https://tripmate-ai-v2-etb7febfaeadezbf.italynorth-01.azurewebsites.net';

const resolveApiBaseUrl = () => {
  if (typeof window !== 'undefined' && window.__TRIPMATE_ENV__?.API_BASE_URL) {
    return window.__TRIPMATE_ENV__.API_BASE_URL;
  }
  if (typeof process !== 'undefined' && process.env) {
    return (
      process.env.VITE_API_BASE_URL ||
      process.env.REACT_APP_API_BASE_URL ||
      process.env.NEXT_PUBLIC_API_BASE_URL ||
      AZURE_SERVICE_URL
    );
  }
  return AZURE_SERVICE_URL;
};

const API_CONFIG = {
  BASE_URL: resolveApiBaseUrl(),
  USE_MOCK_DATA: false,
  ENDPOINTS: {
    CHAT: '/api/chat',
    RECOMMENDATIONS: '/recommendations/trips',
    SIMILAR_ATTRACTIONS: '/recommendations/similar',
    SAVED_TRIPS: '/trips'
  },
  OPEN_METEO_URL: 'https://api.open-meteo.com/v1/forecast'
};

/**
 * ============================================================================
 * 2. BILINGUAL LOCALIZATION DICTIONARY (ENGLISH & EGYPTIAN ARABIC)
 * ============================================================================
 */
const TRANSLATIONS = {
  en: {
    brandTagline: 'Plan. Explore. Enjoy.',
    sidebar: {
      home: 'Home',
      explore: 'Explore',
      planTrip: 'Plan a Trip',
      myTrips: 'My Trips',
      tourGuides: 'Tour Guides',
      aiAssistant: 'AI Assistant',
      favorites: 'Favorites',
      settings: 'Settings',
      promoCard: 'Your next adventure is just a click away!'
    },
    header: {
      title: 'TripMate AI',
      status: 'Online · English & Egyptian Arabic'
    },
    welcome: {
      title: 'Welcome to TripMate AI!',
      subtitle:
        'Tell me your destination, trip duration, and budget to generate a full personalized itinerary.'
    },
    card: {
      totalCost: 'Total cost',
      matchedGuide: 'Matched guide',
      perDay: '/ day',
      dayLabel: 'Day',
      morning: 'Morning',
      afternoon: 'Afternoon',
      evening: 'Evening',
      swapPlace: 'Swap Place',
      moveUp: 'Move Up',
      moveDown: 'Move Down',
      dayOf: 'Day {current} of {total} · Powered by Open-Meteo forecast',
      saveTrip: 'Save Full Trip',
      savedTrip: 'Saved to My Trips',
      swapModalTitle: 'Swap Attraction (Similar Recommendations)',
      swapModalSubtitle: 'Powered by get_similar_attractions() · Select an alternative:',
      cancel: 'Cancel',
      daysUnit: 'days'
    },
    composer: {
      placeholder: 'Ask TripMate anything, or اسأل أي حاجة...',
      micTooltip: 'Voice input ready for Azure Speech SDK',
      sendAria: 'Send message'
    },
    quickPrompts: [
      { id: 'luxor', label: 'Plan 3 days in Luxor', icon: true, query: 'عايز أسافر الأقصر تلت تيام مع صحابي، وميزانيتي متوسطة' },
      { id: 'beach', label: 'Family beach trip', icon: false, query: 'عايز رحلة عائلية ٤ أيام في الغردقة على البحر' },
      { id: 'cairo_ar', label: 'رحلة رومانسية في القاهرة', icon: false, query: 'عايز رحلة رومانسية في القاهرة لمدة يومين' },
      { id: 'budget', label: 'Under EGP 10,000', icon: false, query: 'عايز رحلة اقتصادية لأسوان ٣ أيام أقل من 10,000 جنيه' }
    ],
    views: {
      myTripsTitle: 'My Saved Trips',
      myTripsEmpty: 'No trips saved yet. Ask TripMate AI to generate a custom itinerary and click "Save Full Trip"!',
      goToAssistant: 'Go to AI Assistant',
      deleteTrip: 'Remove',
      apiStatusTitle: 'Backend & Azure Integration Status',
      apiStatusDesc: 'Frontend service layer is connected to your Azure App Service and ready for your TensorFlow recommendation model.'
    }
  },
  ar: {
    brandTagline: 'خطّط. استكشف. استمتع.',
    sidebar: {
      home: 'الرئيسية',
      explore: 'استكشف',
      planTrip: 'خطط لرحلتك',
      myTrips: 'رحلاتي',
      tourGuides: 'المرشدون السياحيون',
      aiAssistant: 'المساعد الذكي',
      favorites: 'المفضلة',
      settings: 'الإعدادات',
      promoCard: 'مغامرتك الجاية على بُعد ضغطة واحدة!'
    },
    header: {
      title: 'TripMate AI',
      status: 'متصل الآن · الإنجليزية والعامية المصرية'
    },
    welcome: {
      title: 'أهلاً بيك في TripMate AI!',
      subtitle:
        'اكتب وجهتك، عدد الأيام، وميزانيتك وهجهزلك خطة رحلة كاملة بالطقس والأنشطة.'
    },
    card: {
      totalCost: 'التكلفة الإجمالية',
      matchedGuide: 'مرشد مقترح',
      perDay: '/ يوم',
      dayLabel: 'اليوم',
      morning: 'الصباح',
      afternoon: 'بعد الظهر',
      evening: 'المساء',
      swapPlace: 'تبديل المكان',
      moveUp: 'تحريك لأعلى',
      moveDown: 'تحريك لأسفل',
      dayOf: 'اليوم {current} من {total} · مدعوم بتوقعات Open-Meteo',
      saveTrip: 'حفظ الرحلة بالكامل',
      savedTrip: 'تم الحفظ في رحلاتي',
      swapModalTitle: 'تبديل المزار السياحي (ترشيحات مشابهة)',
      swapModalSubtitle: 'مدعوم بنظام الترشيحات الذكي · اختر بديلاً:',
      cancel: 'إلغاء',
      daysUnit: 'أيام'
    },
    composer: {
      placeholder: 'اسأل أي حاجة، أو Ask TripMate anything...',
      micTooltip: 'الإدخال الصوتي جاهز للربط مع Azure Speech',
      sendAria: 'إرسال الرسالة'
    },
    quickPrompts: [
      { id: 'luxor', label: 'خطط ٣ أيام في الأقصر', icon: true, query: 'عايز أسافر الأقصر تلت تيام مع صحابي، وميزانيتي متوسطة' },
      { id: 'beach', label: 'رحلة عائلية للبحر', icon: false, query: 'عايز رحلة عائلية ٤ أيام في الغردقة على البحر' },
      { id: 'cairo_ar', label: 'رحلة رومانسية في القاهرة', icon: false, query: 'عايز رحلة رومانسية في القاهرة لمدة يومين' },
      { id: 'budget', label: 'أقل من 10,000 جنيه', icon: false, query: 'عايز رحلة اقتصادية لأسوان ٣ أيام أقل من 10,000 جنيه' }
    ],
    views: {
      myTripsTitle: 'رحلاتي المحفوظة',
      myTripsEmpty: 'مفيش رحلات محفوظة لسه. اطلب من المساعد الذكي يجهزلك رحلة واضغط "حفظ الرحلة بالكامل"!',
      goToAssistant: 'العودة للمساعد الذكي',
      deleteTrip: 'حذف',
      apiStatusTitle: 'حالة الربط مع الخادم و Azure AI',
      apiStatusDesc: 'واجهة التطبيق متصلة بسيرفر Azure App Service وجاهزة للتعامل مع نموذج التوصيات والشات بوت.'
    }
  }
};

/**
 * ============================================================================
 * 3. OPEN-METEO WEATHER & SMART PACKING MAPPER
 * ============================================================================
 */
const formatOpenMeteoWeather = (minTemp, maxTemp, weatherCode = 1) => {
  const isWarm = maxTemp >= 28;
  const isCoolNight = minTemp <= 14;

  let description = 'Sunny, cool nights';
  let descriptionAr = 'مشمس، ليالٍ معتدلة البرودة';
  let iconType = 'partly-cloudy';

  if (weatherCode === 0 || maxTemp >= 30) {
    description = 'Clear sky & warm sunshine';
    descriptionAr = 'سماء صافية وأجواء مشمسة دافئة';
    iconType = 'sunny';
  } else if (isCoolNight) {
    description = 'Sunny, cool nights';
    descriptionAr = 'مشمس، ليالٍ معتدلة البرودة';
    iconType = 'partly-cloudy';
  }

  const packing = [];
  if (isCoolNight) packing.push({ en: 'Light Jacket', ar: 'جاكيت خفيف' });
  packing.push({ en: 'Sunscreen', ar: 'واقي شمس' });
  packing.push({ en: 'Sunglasses', ar: 'نظارة شمسية' });
  if (isWarm) {
    packing.push({ en: 'Swimwear & Hat', ar: 'ملابس سباحة وقبعة' });
  } else {
    packing.push({ en: 'Walking Shoes', ar: 'حذاء مريح للمشي' });
  }

  return {
    minTemp,
    maxTemp,
    description,
    descriptionAr,
    iconType,
    packing: packing.slice(0, 4),
    source: 'Open-Meteo'
  };
};

/**
 * ============================================================================
 * 4. DESTINATION & DURATION EXTRACTOR + CURATED FALLBACK ITINERARIES
 * ============================================================================
 */
const DESTINATION_CATALOG = [
  {
    key: 'luxor',
    en: 'Luxor',
    ar: 'الأقصر',
    country: 'Egypt',
    lat: 25.6872,
    lon: 32.6396,
    keywords: ['luxor', 'الأقصر', 'الاقصر', 'اقصر', 'أقصر'],
    dailyCostEGP: 2900,
    guide: {
      initials: 'NS',
      avatarBg: '#D97706',
      name: 'Nour El-Sayed',
      nameAr: 'نور السيد',
      verified: true,
      rating: 4.9,
      reviews: 176,
      dailyRateEGP: 950
    },
    similarAttractions: [
      {
        id: 'lux-alt-1',
        title: 'Luxor Museum & Mummification Museum',
        titleAr: 'متحف الأقصر ومتحف التحنيط',
        detail: 'Air-conditioned gallery with royal mummies and New Kingdom masterpieces',
        detailAr: 'جولة داخل القاعات المكيفة لمشاهدة المومياوات الملكية وكنوز الدولة الحديثة',
        costDelta: -200
      },
      {
        id: 'lux-alt-2',
        title: 'Medinet Habu (Temple of Ramesses III)',
        titleAr: 'معبد مدينة هابو (رمسيس الثالث)',
        detail: 'Deeply carved colorful reliefs on the West Bank without heavy crowds',
        detailAr: 'نقوش فرعونية ملونة ومحفوظة بعناية في البر الغربي بعيداً عن الزحام',
        costDelta: 150
      },
      {
        id: 'lux-alt-3',
        title: 'Colossi of Memnon & Artisan Village',
        titleAr: 'تمثالا ممنون وقرية الحرفيين',
        detail: 'Sunrise photo stop at the twin statues followed by alabaster workshops',
        detailAr: 'وقفة تصوير عند التمثالين العملاقين وزيارة ورش الألباستر اليدوية',
        costDelta: -100
      },
      {
        id: 'lux-alt-4',
        title: 'Karnak Sound & Light Night Show',
        titleAr: 'عرض الصوت والضوء بمعبد الكرنك',
        detail: 'Dramatic illuminated walk through the Great Hypostyle Hall after dark',
        detailAr: 'جولة ليلية ساحرة بالإضاءة والموسيقى داخل بهو الأعمدة العظيم',
        costDelta: 350
      }
    ],
    days: [
      {
        summary: 'Karnak, Valley of the Kings, Nile sunset',
        summaryAr: 'الكرنك، وادي الملوك، وغروب النيل',
        slots: {
          morning: {
            title: 'Karnak Temple with guide Nour, early entry before the crowds',
            titleAr: 'معبد الكرنك مع المرشد نور، دخول مبكر قبل الزحام'
          },
          afternoon: {
            title: 'Valley of the Kings and Hatshepsut Temple',
            titleAr: 'وادي الملوك ومعبد الملكة حتشبسوت'
          },
          evening: {
            title: 'Felucca sunset ride on the Nile, then dinner on the Corniche',
            titleAr: 'رحلة فلوكة وقت الغروب في النيل، وعشاء على الكورنيش'
          }
        }
      },
      {
        summary: 'Hot air balloon, West Bank tombs, Luxor Temple',
        summaryAr: 'المنطاد الطائر، مقابر البر الغربي، ومعبد الأقصر',
        slots: {
          morning: {
            title: 'Sunrise Hot Air Balloon flight over the Theban Necropolis',
            titleAr: 'رحلة المنطاد الطائر وقت الشروق فوق البر الغربي'
          },
          afternoon: {
            title: 'Ramesseum & Tombs of the Nobles guided exploration',
            titleAr: 'معبد الرامسيوم ومقابر النبلاء برفقة المرشد'
          },
          evening: {
            title: 'Illuminated evening walk through Luxor Temple & Avenue of Sphinxes',
            titleAr: 'جولة مسائية مضيئة في معبد الأقصر وطريق الكباش'
          }
        }
      },
      {
        summary: 'Dendera Temple excursion, local souk & departure',
        summaryAr: 'معبد دندرة، السوق المحلي، والمغادرة',
        slots: {
          morning: {
            title: 'Private morning trip to Dendera Temple complex (Hathor Temple)',
            titleAr: 'رحلة صباحية خاصة إلى معبد دندرة (معبد حتحور)'
          },
          afternoon: {
            title: 'Traditional Upper Egyptian lunch & Luxor Old Souk spice tour',
            titleAr: 'غداء صعيدي تقليدي وجولة في سوق الأقصر القديم'
          },
          evening: {
            title: 'Nile-view rooftop tea & transfer to Luxor station/airport',
            titleAr: 'شاي على النيل والتوصيل إلى محطة القطار أو المطار'
          }
        }
      }
    ]
  },
  {
    key: 'cairo',
    en: 'Cairo',
    ar: 'القاهرة',
    country: 'Egypt',
    lat: 30.0444,
    lon: 31.2357,
    keywords: ['cairo', 'القاهرة', 'القاهره', 'قاهرة', 'قاهره'],
    dailyCostEGP: 2600,
    guide: {
      initials: 'SM',
      avatarBg: '#7C3AED',
      name: 'Salma Mahmoud',
      nameAr: 'سلمى محمود',
      verified: true,
      rating: 4.95,
      reviews: 214,
      dailyRateEGP: 900
    },
    similarAttractions: [
      {
        id: 'cai-alt-1',
        title: 'Grand Egyptian Museum (GEM) & Giza Plateau View',
        titleAr: 'المتحف المصري الكبير وإطلالة الأهرامات',
        detail: 'Grand Staircase tour with panoramic Pyramid views',
        detailAr: 'جولة على الدرج العظيم مع إطلالة بانورامية على الأهرامات',
        costDelta: 400
      },
      {
        id: 'cai-alt-2',
        title: 'Al-Azhar Park Sunset & Citadel Panorama',
        titleAr: 'غروب الشمس في حديقة الأزهر وبانوراما القلعة',
        detail: 'Lush hilltop gardens overlooking historic Islamic Cairo',
        detailAr: 'حدائق خلابة تطل على القاهرة التاريخية وقلعة صلاح الدين',
        costDelta: -150
      },
      {
        id: 'cai-alt-3',
        title: 'Zamalek Art Galleries & Nile Felucca',
        titleAr: 'معارض الفنون بالزمالك وفلوكة نيلية خاصة',
        detail: 'Boutique stroll in Zamalek followed by a private sunset sail',
        detailAr: 'تمشية راقية في الزمالك تليها رحلة فلوكة خاصة وقت الغروب',
        costDelta: 100
      }
    ],
    days: [
      {
        summary: 'Giza Pyramids, Khan El-Khalili & Nile dinner',
        summaryAr: 'أهرامات الجيزة، خان الخليلي، وعشاء نيلي',
        slots: {
          morning: {
            title: 'Private morning tour of the Giza Pyramids & Sphinx',
            titleAr: 'جولة صباحية خاصة في أهرامات الجيزة وأبو الهول'
          },
          afternoon: {
            title: 'Historic Moez Street & Khan El-Khalili El-Fishawy coffee',
            titleAr: 'شارع المعز التاريخي وقهوة الفيشاوي في خان الخليلي'
          },
          evening: {
            title: 'Nile dinner cruise with live oriental music in Zamalek',
            titleAr: 'عشاء على ضفاف النيل في الزمالك'
          }
        }
      },
      {
        summary: 'National Museum of Civilization & Al-Azhar Park',
        summaryAr: 'متحف الحضارة وحديقة الأزهر',
        slots: {
          morning: {
            title: 'Royal Mummies Hall at NMEC with guide Salma',
            titleAr: 'قاعة المومياوات الملكية بالمتحف القومي للحضارة مع المرشدة سلمى'
          },
          afternoon: {
            title: 'Sunset walk & lakeside lunch at Al-Azhar Park',
            titleAr: 'غداء مطل على البحيرة وتمشية وقت الغروب في حديقة الأزهر'
          },
          evening: {
            title: 'Cairo Tower panoramic city lights finale',
            titleAr: 'إطلالة بانورامية لأضواء القاهرة من برج القاهرة'
          }
        }
      },
      {
        summary: 'Saladin Citadel, Coptic Cairo & Downtown walk',
        summaryAr: 'قلعة صلاح الدين، مجمع الأديان، ووسط البلد',
        slots: {
          morning: {
            title: 'Citadel of Saladin & Mosque of Muhammad Ali',
            titleAr: 'قلعة صلاح الدين الأيوبي ومسجد محمد علي'
          },
          afternoon: {
            title: 'Hanging Church & Coptic Cairo heritage walk',
            titleAr: 'الكنيسة المعلقة وجولة في مجمع الأديان بمصر القديمة'
          },
          evening: {
            title: 'Khedivial Downtown Cairo architecture & Korba cafes',
            titleAr: 'جولة في القاهرة الخديوية وكافيهات الكوربة بمصر الجديدة'
          }
        }
      }
    ]
  },
  {
    key: 'aswan',
    en: 'Aswan',
    ar: 'أسوان',
    country: 'Egypt',
    lat: 24.0889,
    lon: 32.8998,
    keywords: ['aswan', 'أسوان', 'اسوان'],
    dailyCostEGP: 2500,
    guide: {
      initials: 'AH',
      avatarBg: '#059669',
      name: 'Ahmed Hassanein',
      nameAr: 'أحمد حسنين',
      verified: true,
      rating: 4.88,
      reviews: 129,
      dailyRateEGP: 750
    },
    similarAttractions: [
      {
        id: 'asw-alt-1',
        title: 'Unfinished Obelisk & Nubian Museum',
        titleAr: 'المسلة الناقصة ومتحف النوبة',
        detail: 'Ancient granite quarries and award-winning Nubian heritage museum',
        detailAr: 'محاجر الجرانيت القديمة ومتحف النوبة الحائز على جوائز عالمية',
        costDelta: 100
      },
      {
        id: 'asw-alt-2',
        title: 'Kitchener’s Island Botanical Garden',
        titleAr: 'جزيرة النباتات بأسوان',
        detail: 'Peaceful felucca crossing to exotic palms and river views',
        detailAr: 'عبور بالفلوكة إلى حديقة الأشجار النادرة وإطلالات النيل الساحرة',
        costDelta: -150
      }
    ],
    days: [
      {
        summary: 'Philae Temple, High Dam & Nubian Village',
        summaryAr: 'معبد فيلة، السد العالي، والقرية النوبية',
        slots: {
          morning: {
            title: 'Motorboat ride to island Temple of Philae & High Dam',
            titleAr: 'رحلة بالمركب إلى معبد فيلة وزيارة السد العالي'
          },
          afternoon: {
            title: 'Colorful Nubian Village (Gharb Soheil) & traditional lunch',
            titleAr: 'القرية النوبية الملونة (غرب سهيل) وغداء نوبي أصيل'
          },
          evening: {
            title: 'Sunset felucca around Elephantine Island',
            titleAr: 'جولة فلوكة وقت الغروب حول جزيرة إلفنتين'
          }
        }
      },
      {
        summary: 'Botanical Garden, Nubian Museum & Aswan Souk',
        summaryAr: 'جزيرة النباتات، متحف النوبة، وسوق أسوان',
        slots: {
          morning: {
            title: 'Morning sail to Aswan Botanical Garden',
            titleAr: 'إبحار صباحي هادئ إلى جزيرة النباتات'
          },
          afternoon: {
            title: 'Nubian Museum architectural & cultural tour',
            titleAr: 'جولة ثقافية داخل متحف النوبة'
          },
          evening: {
            title: 'Hibiscus tea & spices shopping in Aswan Souk',
            titleAr: 'شاي الكركديه والتسوق في سوق أسوان السياحي'
          }
        }
      },
      {
        summary: 'St. Simeon Monastery & Nile Corniche',
        summaryAr: 'دير الأنبا سمعان وكورنيش النيل',
        slots: {
          morning: {
            title: 'Camel & sand-dune walk to Monastery of St. Simeon',
            titleAr: 'جولة على الكثبان الرملية إلى دير الأنبا سمعان الأثري'
          },
          afternoon: {
            title: 'Nile Corniche farewell lunch overlooking Cataract rocks',
            titleAr: 'غداء وداعي على كورنيش أسوان أمام صخور الشلال'
          },
          evening: {
            title: 'Transfer to Aswan train station / airport',
            titleAr: 'التوصيل إلى محطة قطار أسوان أو المطار'
          }
        }
      }
    ]
  },
  {
    key: 'hurghada',
    en: 'Hurghada',
    ar: 'الغردقة',
    country: 'Egypt',
    lat: 27.2579,
    lon: 33.8116,
    keywords: ['hurghada', 'الغردقة', 'الغردقه', 'غردقة', 'غردقه'],
    dailyCostEGP: 3100,
    guide: {
      initials: 'KM',
      avatarBg: '#0284C7',
      name: 'Karim Mansour',
      nameAr: 'كريم منصور',
      verified: true,
      rating: 4.8,
      reviews: 142,
      dailyRateEGP: 850
    },
    similarAttractions: [
      {
        id: 'hrg-alt-1',
        title: 'Hurghada Grand Aquarium & Mini Egypt Park',
        titleAr: 'أكواريوم الغردقة الكبير وميني إيجيبت',
        detail: 'Family-friendly marine tunnel and miniature Egyptian landmarks',
        detailAr: 'نفق بحري رائع للأطفال ومجسمات لأشهر معالم مصر',
        costDelta: 250
      },
      {
        id: 'hrg-alt-2',
        title: 'El Gouna Lagoon Boat & Downtown Walk',
        titleAr: 'جولة بالقارب في لاجون الجونة والمارينا',
        detail: 'Scenic canal cruise and relaxed family cafes in El Gouna',
        detailAr: 'جولة هادئة في قنوات الجونة المائية وكافيهات المارينا',
        costDelta: 300
      }
    ],
    days: [
      {
        summary: 'Resort check-in, Marina promenade & seafood dinner',
        summaryAr: 'التسكين، ممشى المارينا، وعشاء مأكولات بحرية',
        slots: {
          morning: {
            title: 'Beachfront resort arrival & calm Red Sea swim',
            titleAr: 'الوصول للمنتجع والاستمتاع بشاطئ البحر الأحمر'
          },
          afternoon: {
            title: 'Sindbad Semi-Submarine coral reef viewing',
            titleAr: 'رحلة الغواصة لمشاهدة الشعاب المرجانية'
          },
          evening: {
            title: 'Hurghada Marina sunset stroll & fresh seafood dinner',
            titleAr: 'تمشية وقت الغروب في مارينا الغردقة وعشاء بحري طازج'
          }
        }
      },
      {
        summary: 'Orange Bay boat excursion & snorkeling',
        summaryAr: 'رحلة بحرية إلى أورانج باي والسنوركلينج',
        slots: {
          morning: {
            title: 'Yacht departure to Giftun Island & Orange Bay',
            titleAr: 'انطلاق اليخت إلى جزيرة الجفتون وأورانج باي'
          },
          afternoon: {
            title: 'Guided shallow-reef snorkeling & beach lunch',
            titleAr: 'سنوركلينج مع مرشد في المياه الضحلة وغداء على الجزيرة'
          },
          evening: {
            title: 'Relaxed evening walk at Senzo promenade',
            titleAr: 'أمسية هادئة في ممشى سينزو'
          }
        }
      },
      {
        summary: 'Desert safari, Bedouin tea & stargazing',
        summaryAr: 'سفاري الصحراء، شاي بدوي، ومراقبة النجوم',
        slots: {
          morning: {
            title: 'Morning pool & waterpark activities at the resort',
            titleAr: 'أنشطة الألعاب المائية وحمام السباحة صباحاً'
          },
          afternoon: {
            title: '4x4 Desert Safari & Bedouin village cultural visit',
            titleAr: 'سفاري بسيارات الدفع الرباعي وزيارة القرية البدوية'
          },
          evening: {
            title: 'Bedouin BBQ dinner & stargazing under clear skies',
            titleAr: 'عشاء بدوي ومراقبة النجوم في قلب الصحراء'
          }
        }
      }
    ]
  },
  {
    key: 'alexandria',
    en: 'Alexandria',
    ar: 'الإسكندرية',
    country: 'Egypt',
    lat: 31.2001,
    lon: 29.9187,
    keywords: ['alexandria', 'alex', 'الإسكندرية', 'الاسكندرية', 'اسكندرية', 'إسكندرية', 'اسكندريه'],
    dailyCostEGP: 2200,
    guide: {
      initials: 'MR',
      avatarBg: '#2563EB',
      name: 'Mina Ramses',
      nameAr: 'مينا رمسيس',
      verified: true,
      rating: 4.85,
      reviews: 118,
      dailyRateEGP: 800
    },
    similarAttractions: [
      {
        id: 'alx-alt-1',
        title: 'Royal Jewelry Museum in Zizinya',
        titleAr: 'متحف المجوهرات الملكية بزيزينيا',
        detail: 'Opulent palace showcasing royal treasures and stained glass',
        detailAr: 'قصر ملكي فاخر يضم مقتنيات الأسرة العلوية',
        costDelta: 100
      },
      {
        id: 'alx-alt-2',
        title: 'Stanley Bridge & Gleem Bay Promenade',
        titleAr: 'كوبري ستانلي وخليج جليم',
        detail: 'Mediterranean sea breeze walk and seaside cafes',
        detailAr: 'تمشية على البحر وكافيهات جليم باي',
        costDelta: -100
      }
    ],
    days: [
      {
        summary: 'Qaitbay Citadel, Bibliotheca Alexandrina & Corniche',
        summaryAr: 'قلعة قايتباي، مكتبة الإسكندرية، والكورنيش',
        slots: {
          morning: {
            title: 'Citadel of Qaitbay overlooking the Mediterranean Harbor',
            titleAr: 'قلعة قايتباي وإطلالة الميناء الشرقي'
          },
          afternoon: {
            title: 'Bibliotheca Alexandrina & Antiquities Museum tour',
            titleAr: 'جولة داخل مكتبة الإسكندرية ومتحف الآثار'
          },
          evening: {
            title: 'Fresh Mediterranean seafood dinner in Bahary',
            titleAr: 'عشاء مأكولات بحرية طازجة في بحري'
          }
        }
      },
      {
        summary: 'Montaza Palace Gardens & Roman Amphitheatre',
        summaryAr: 'حدائق المنتزه والمسرح الروماني',
        slots: {
          morning: {
            title: 'Montaza Royal Gardens & El-Haramlek Palace walk',
            titleAr: 'جولة في حدائق قصر المنتزه الملكية'
          },
          afternoon: {
            title: 'Kom El-Dikka Roman Amphitheatre & Catacombs',
            titleAr: 'المسرح الروماني بكوم الدكة ومقابر كوم الشقافة'
          },
          evening: {
            title: 'Historic Raml Station & Trianon pastry stop',
            titleAr: 'جولة في محطة الرمل وتناول الحلويات الكلاسيكية'
          }
        }
      },
      {
        summary: 'Stanley Bridge, Gleem Bay & departure',
        summaryAr: 'كوبري ستانلي، جليم باي، والمغادرة',
        slots: {
          morning: {
            title: 'Morning seafront coffee at Gleem Bay',
            titleAr: 'إفطار وقهوة الصباح على البحر في جليم باي'
          },
          afternoon: {
            title: 'Alexandria National Museum heritage tour',
            titleAr: 'جولة في متحف الإسكندرية القومي'
          },
          evening: {
            title: 'Sunset walk across Stanley Bridge before return',
            titleAr: 'تمشية وقت الغروب على كوبري ستانلي قبل العودة'
          }
        }
      }
    ]
  },
  {
    key: 'sharm',
    en: 'Sharm El Sheikh',
    ar: 'شرم الشيخ',
    country: 'Egypt',
    lat: 27.9158,
    lon: 34.3300,
    keywords: ['sharm', 'شرم الشيخ', 'شرم'],
    dailyCostEGP: 3300,
    guide: {
      initials: 'YT',
      avatarBg: '#0D9488',
      name: 'Youssef Tarek',
      nameAr: 'يوسف طارق',
      verified: true,
      rating: 4.9,
      reviews: 164,
      dailyRateEGP: 900
    },
    similarAttractions: [
      {
        id: 'shm-alt-1',
        title: 'Soho Square Dancing Fountain & Ice Rink',
        titleAr: 'سوهو سكوير والنافورة الراقصة',
        detail: 'Evening entertainment hub with restaurants and lights',
        detailAr: 'جولة مسائية في سوهو سكوير وعروض النافورة الراقصة',
        costDelta: 150
      }
    ],
    days: [
      {
        summary: 'Naama Bay, Farsha Cafe & Old Market',
        summaryAr: 'خليج نعمة، كافيه فرشة، والسوق القديم',
        slots: {
          morning: {
            title: 'Naama Bay crystal beach & swimming',
            titleAr: 'الاستمتاع بشاطئ خليج نعمة والمياه الصافية'
          },
          afternoon: {
            title: 'Al Sahaba Mosque & Sharm Old Market walk',
            titleAr: 'زيارة مسجد الصحابة والتسوق في السوق القديم'
          },
          evening: {
            title: 'Sunset cliffside lounge at Farsha Mountain Cafe',
            titleAr: 'أمسية وقت الغروب في كافيه فرشة على الهضبة'
          }
        }
      },
      {
        summary: 'Ras Mohammed National Park & White Island',
        summaryAr: 'محمية رأس محمد والجزيرة البيضاء',
        slots: {
          morning: {
            title: 'Boat cruise to Ras Mohammed National Park',
            titleAr: 'رحلة بحرية باليخت إلى محمية رأس محمد'
          },
          afternoon: {
            title: 'Snorkeling coral walls & White Island sandbar',
            titleAr: 'سنوركلينج عند الشعاب المرجانية والجزيرة البيضاء'
          },
          evening: {
            title: 'Dinner & promenade walk at Soho Square',
            titleAr: 'عشاء وجولة في سوهو سكوير'
          }
        }
      },
      {
        summary: 'Sinai ATV Safari & Bedouin Night',
        summaryAr: 'سفاري سيناء وعشاء بدوي',
        slots: {
          morning: {
            title: 'Relaxed resort breakfast & private beach time',
            titleAr: 'إفطار هادئ واستجمام على الشاطئ'
          },
          afternoon: {
            title: 'Echo Valley quad-bike desert adventure',
            titleAr: 'مغامرة بيتش باجي في وادي الصدى'
          },
          evening: {
            title: 'Bedouin dinner show & return transfer',
            titleAr: 'عشاء بدوي وعروض تراثية قبل المغادرة'
          }
        }
      }
    ]
  },
  {
    key: 'dahab',
    en: 'Dahab',
    ar: 'دهب',
    country: 'Egypt',
    lat: 28.5091,
    lon: 34.5136,
    keywords: ['dahab', 'دهب'],
    dailyCostEGP: 2100,
    guide: {
      initials: 'OM',
      avatarBg: '#EA580C',
      name: 'Omar Magdy',
      nameAr: 'عمر مجدي',
      verified: true,
      rating: 4.92,
      reviews: 151,
      dailyRateEGP: 750
    },
    similarAttractions: [
      {
        id: 'dhb-alt-1',
        title: 'Wadi Gnai & Oasis Climbing',
        titleAr: 'وادي قني والواحة',
        detail: 'Mountain canyon hike and Bedouin tea in the palms',
        detailAr: 'هايكينج بين الجبال وشاي بدوي وسط النخيل',
        costDelta: -100
      }
    ],
    days: [
      {
        summary: 'Laguna Beach & Lighthouse Promenade',
        summaryAr: 'شاطئ اللاجونا وممشى اللايت هاوس',
        slots: {
          morning: {
            title: 'Arrival & morning swim at sandy Laguna Beach',
            titleAr: 'الوصول والسباحة في شاطئ اللاجونا الرملي'
          },
          afternoon: {
            title: 'Snorkeling at Lighthouse Reef',
            titleAr: 'سنوركلينج في منطقة اللايت هاوس'
          },
          evening: {
            title: 'Boho seaside dinner along Dahab Mamsha',
            titleAr: 'عشاء على البحر في ممشى دهب السياحي'
          }
        }
      },
      {
        summary: 'Blue Hole & Ras Abu Galum Boat Trip',
        summaryAr: 'البلو هول ومحمية رأس أبو جالوم',
        slots: {
          morning: {
            title: 'Morning snorkeling at the world-famous Blue Hole',
            titleAr: 'سنوركلينج صباحي في البلو هول'
          },
          afternoon: {
            title: 'Speedboat ride to Ras Abu Galum & Blue Lagoon',
            titleAr: 'رحلة بالمركب السريع إلى رأس أبو جالوم والبلو لاجون'
          },
          evening: {
            title: 'Mount Twailat Bedouin dinner & stargazing',
            titleAr: 'سهرة بدوية ومراقبة النجوم في جبل الطويلات'
          }
        }
      },
      {
        summary: 'Three Pools & Canyon Safari',
        summaryAr: 'ثري بولز ووادي الوشواشي',
        slots: {
          morning: {
            title: 'Three Pools coral lagoons & beach relaxation',
            titleAr: 'السباحة والسنوركلينج في ثري بولز'
          },
          afternoon: {
            title: '4x4 Safari to Wadi El-Wishwashi mountain spring',
            titleAr: 'رحلة سفاري إلى وادي الوشواشي'
          },
          evening: {
            title: 'Sunset tea at Eel Garden & departure',
            titleAr: 'شاي وقت الغروب في إيل جاردن والاستعداد للعودة'
          }
        }
      }
    ]
  }
];

const extractUserTripIntent = (rawMessage) => {
  const normalizedDigits = rawMessage.replace(/[٠-٩]/g, (d) =>
    String('٠١٢٣٤٥٦٧٨٩'.indexOf(d))
  );
  const lower = normalizedDigits.toLowerCase();

  let days = null;
  const numMatch = lower.match(/(\d+)\s*(?:أيام|ايام|يوم|تيام|days?|nights?)/i);
  if (numMatch) {
    days = Math.min(10, Math.max(1, parseInt(numMatch[1], 10)));
  } else if (/يومين|اتنين|two days|couple of days/i.test(lower)) {
    days = 2;
  } else if (/تلت|تلات|ثلاث|three days/i.test(lower)) {
    days = 3;
  } else if (/اربع|أربع|four days/i.test(lower)) {
    days = 4;
  } else if (/خمس|five days/i.test(lower)) {
    days = 5;
  } else if (/ست|six days/i.test(lower)) {
    days = 6;
  } else if (/اسبوع|أسبوع|سبع|week|seven days/i.test(lower)) {
    days = 7;
  } else if (/يوم واحد|one day|single day/i.test(lower)) {
    days = 1;
  }

  let matchedCity = null;
  for (const item of DESTINATION_CATALOG) {
    if (item.keywords.some((kw) => lower.includes(kw.toLowerCase()))) {
      matchedCity = item;
      break;
    }
  }

  const isFriends = /صحاب|أصدقاء|اصدقاء|شباب|friends/i.test(lower);
  const isFamily = /عائل|أسرة|اسرة|أولاد|اطفال|family/i.test(lower);
  const isCouple = /رومانس|زوج|خطيب|شهر عسل|couple|romantic/i.test(lower);
  const isSolo = /لوحدي|فردي|solo/i.test(lower);

  const visitMode = isFamily
    ? 'Family'
    : isFriends
    ? 'Friends'
    : isCouple
    ? 'Couples'
    : isSolo
    ? 'Solo'
    : 'Friends';

  const companionsAr = isFamily
    ? 'عائلة'
    : isFriends
    ? 'أصدقاء'
    : isCouple
    ? 'زوجان'
    : isSolo
    ? 'فردي'
    : 'أصدقاء';

  return {
    days,
    matchedCity,
    visitMode,
    companionsAr
  };
};

const buildRequestedCityTrip = async (cityProfile, requestedDays, intent, customFallbackName = null) => {
  const totalDays = requestedDays || 3;
  const cityEn = cityProfile ? cityProfile.en : customFallbackName || 'Luxor';
  const cityAr = cityProfile ? cityProfile.ar : customFallbackName || 'الأقصر';

  const weather = cityProfile
    ? await fetchLiveOpenMeteoWeatherByCoords(cityProfile.lat, cityProfile.lon)
    : await fetchLiveOpenMeteoWeather(cityEn);

  const baseDays = cityProfile ? cityProfile.days : DESTINATION_CATALOG[0].days;
  const generatedDays = [];

  for (let d = 0; d < totalDays; d++) {
    const templateDay = baseDays[d % baseDays.length];
    generatedDays.push({
      dayNumber: d + 1,
      summary: templateDay.summary,
      summaryAr: templateDay.summaryAr,
      slots: {
        morning: {
          id: `d${d + 1}-m`,
          title: templateDay.slots.morning.title,
          titleAr: templateDay.slots.morning.titleAr,
          isPrimaryHighlight: false
        },
        afternoon: {
          id: `d${d + 1}-a`,
          title: templateDay.slots.afternoon.title,
          titleAr: templateDay.slots.afternoon.titleAr,
          isPrimaryHighlight: true
        },
        evening: {
          id: `d${d + 1}-e`,
          title: templateDay.slots.evening.title,
          titleAr: templateDay.slots.evening.titleAr,
          isPrimaryHighlight: false
        }
      }
    });
  }

  const dailyCost = cityProfile ? cityProfile.dailyCostEGP : 2800;
  const guide = cityProfile
    ? cityProfile.guide
    : {
        initials: 'TM',
        avatarBg: '#2D3DB4',
        name: 'TripMate Certified Guide',
        nameAr: 'مرشد سياحي معتمد',
        verified: true,
        rating: 4.9,
        reviews: 150,
        dailyRateEGP: 850
      };

  return {
    id: `trip-${cityEn.toLowerCase().replace(/\s+/g, '-')}-${Date.now()}`,
    destination: cityEn,
    destinationAr: cityAr,
    durationDays: totalDays,
    companions: intent.visitMode,
    companionsAr: intent.companionsAr,
    baseCostEGP: Math.round(dailyCost * totalDays + guide.dailyRateEGP * totalDays),
    guide,
    weather,
    similarAttractions: cityProfile ? cityProfile.similarAttractions : [],
    days: generatedDays
  };
};

/**
 * ============================================================================
 * 5. SERVICE LAYER (AZURE APP SERVICE CHAT & RECOMMENDATION API)
 * ============================================================================
 */
const fetchLiveOpenMeteoWeatherByCoords = async (lat, lon) => {
  try {
    const weatherRes = await fetch(
      `${API_CONFIG.OPEN_METEO_URL}?latitude=${lat}&longitude=${lon}&daily=temperature_2m_max,temperature_2m_min,weathercode&timezone=auto`
    );
    const weatherData = await weatherRes.json();
    const minT = Math.round(weatherData?.daily?.temperature_2m_min?.[0] ?? 12);
    const maxT = Math.round(weatherData?.daily?.temperature_2m_max?.[0] ?? 25);
    const code = weatherData?.daily?.weathercode?.[0] ?? 1;
    return formatOpenMeteoWeather(minT, maxT, code);
  } catch (_) {
    return formatOpenMeteoWeather(12, 25, 1);
  }
};

const fetchLiveOpenMeteoWeather = async (placeName) => {
  try {
    const cleanName = (placeName || '').split(',')[0].trim();
    if (!cleanName) return formatOpenMeteoWeather(14, 26, 1);

    const geoRes = await fetch(
      `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(
        cleanName
      )}&count=1&language=en&format=json`
    );
    const geoData = await geoRes.json();
    const loc = geoData?.results?.[0];
    if (!loc) return formatOpenMeteoWeather(14, 26, 1);

    return await fetchLiveOpenMeteoWeatherByCoords(loc.latitude, loc.longitude);
  } catch (_) {
    return formatOpenMeteoWeather(14, 26, 1);
  }
};

const parseTripFromBackendResponse = async (data, rawText, userMessage, uiLang) => {
  const intent = extractUserTripIntent(userMessage);
  const isArabicInput = /[\u0600-\u06FF]/.test(userMessage) || uiLang === 'ar';

  const backendSaidNotInDataset =
    /مش متوفر|غير متوفر|مش موجود|غير موجود|not available|not found|not in our|بديلة|alternative/i.test(
      rawText
    );

  if (intent.matchedCity && backendSaidNotInDataset) {
    const cityTrip = await buildRequestedCityTrip(
      intent.matchedCity,
      intent.days || 3,
      intent
    );

    const noticeText = isArabicInput
      ? `ملاحظة: "${intent.matchedCity.ar}" غير متوفرة حالياً في قاعدة البيانات المسجلة، ولكن جهّزتلك خطة مقترحة متكاملة لـ ${intent.matchedCity.ar} لمدة ${cityTrip.durationDays} أيام:`
      : `Note: "${intent.matchedCity.en}" is not currently in our registered dataset, so I prepared a tailored ${cityTrip.durationDays}-day itinerary for ${intent.matchedCity.en}:`;

    return {
      introText: noticeText,
      trip: cityTrip
    };
  }

  if (data?.trip && Array.isArray(data.trip.days)) {
    return { introText: rawText, trip: data.trip };
  }

  const dayHeaderRegex =
    /(?:^|\n)\s*(?:#{1,3}\s*)?\*{0,2}(اليوم\s+(?:الأول|الثاني|الثالث|الرابع|الخامس|السادس|السابع|\d+)|Day\s+\d+)\*{0,2}\s*:?\s*(?=\n|$)/gi;

  const matches = [...rawText.matchAll(dayHeaderRegex)];
  if (matches.length === 0) {
    if (intent.matchedCity) {
      const cityTrip = await buildRequestedCityTrip(
        intent.matchedCity,
        intent.days || 3,
        intent
      );
      const noticeText = isArabicInput
        ? `ملاحظة: "${intent.matchedCity.ar}" غير متوفرة حالياً في قاعدة البيانات المسجلة، ولكن جهّزتلك خطة مقترحة لـ ${intent.matchedCity.ar} لمدة ${cityTrip.durationDays} أيام:`
        : `Note: "${intent.matchedCity.en}" is not currently in our registered dataset, so I prepared a ${cityTrip.durationDays}-day itinerary for ${intent.matchedCity.en}:`;
      return { introText: noticeText, trip: cityTrip };
    }
    return { introText: rawText, trip: null };
  }

  let introText = rawText.slice(0, matches[0].index).trim();
  const parsedDays = [];
  let totalTicketsEGP = 0;
  let detectedDestination = '';
  const extraPlaces = [];

  for (let i = 0; i < matches.length; i++) {
    const startIdx = matches[i].index + matches[i][0].length;
    const endIdx = i + 1 < matches.length ? matches[i + 1].index : rawText.length;
    const sectionBody = rawText.slice(startIdx, endIdx).trim();

    const lines = sectionBody
      .split('\n')
      .map((l) => l.trim())
      .filter((l) => l.startsWith('-') || l.startsWith('*') || l.startsWith('•'));

    const slots = {};
    const dayTitles = [];

    lines.forEach((line, lineIdx) => {
      const cleanLine = line.replace(/^[-*•]\s*/, '').trim();

      let slotKey = lineIdx === 0 ? 'morning' : lineIdx === 1 ? 'afternoon' : 'evening';
      if (/الصباح|الصبح|صباح|morning/i.test(cleanLine)) slotKey = 'morning';
      else if (/بعد الظهر|الظهر|afternoon/i.test(cleanLine)) slotKey = 'afternoon';
      else if (/المساء|المسا|مساء|evening/i.test(cleanLine)) slotKey = 'evening';

      // إزالة "الصباح / بعد الظهر / المساء" بالكامل مع الهمزة ونقطتين الفوق بعض
      const activityText = cleanLine
        .replace(
          /^\*{0,2}(?:الصباح|الصبح|صباحاً|بعد الظهر|الظهر|المساء|المسا|مساءً|Morning|Afternoon|Evening)\s*:?\*{0,2}\s*:?\s*/i,
          ''
        )
        .replace(/\*\*/g, '')
        .trim();

      if (!activityText || activityText.length < 5) return;

      const priceMatch = activityText.match(/(\d+(?:\.\d+)?)\s*(?:EGP|جنيه)/i);
      if (priceMatch) {
        totalTicketsEGP += parseFloat(priceMatch[1]);
      }

      if (!detectedDestination) {
        const locMatch = activityText.match(/\(([^)]+)\)/);
        if (locMatch) {
          const parts = locMatch[1].split(',');
          detectedDestination = parts[parts.length - 1].trim();
        } else {
          const dashParts = activityText.split('–');
          if (dashParts.length > 1) {
            const placePart = dashParts[1].split('|')[0];
            const commaParts = placePart.split(',');
            if (commaParts.length > 1) {
              detectedDestination = commaParts[commaParts.length - 1].trim();
            }
          }
        }
      }

      const shortName = activityText.split('–')[0].split('-')[0].trim();
      dayTitles.push(shortName);

      slots[slotKey] = {
        id: `d${i + 1}-${slotKey}`,
        title: activityText,
        titleAr: activityText,
        isPrimaryHighlight: slotKey === 'afternoon'
      };

      extraPlaces.push({
        id: `alt-${i + 1}-${lineIdx}`,
        title: shortName,
        titleAr: shortName,
        detail: activityText,
        detailAr: activityText,
        costDelta: priceMatch ? Math.round(parseFloat(priceMatch[1]) - 350) : 0
      });
    });

    if (Object.keys(slots).length > 0) {
      const summaryText = dayTitles.slice(0, 3).join(' · ');
      parsedDays.push({
        dayNumber: i + 1,
        summary: summaryText,
        summaryAr: summaryText,
        slots
      });
    }
  }

  if (parsedDays.length === 0) {
    return { introText: rawText, trip: null };
  }

  // جلب أماكن جديدة غير مكررة من نموذج التوصيات إذا طلب المستخدم أياماً أكثر مما رجّعه الشات
  const targetDaysCount = intent.days || parsedDays.length;
  if (parsedDays.length < targetDaysCount) {
    const usedTitles = new Set(
      parsedDays.flatMap((d) =>
        Object.values(d.slots).map((s) => s.title.split('–')[0].trim().toLowerCase())
      )
    );

    let freshPool = [];
    try {
      const recRes = await fetch(
        `${API_CONFIG.BASE_URL}${API_CONFIG.ENDPOINTS.RECOMMENDATIONS}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            country: detectedDestination || data?.country || 'Chad',
            visit_mode: intent.visitMode,
            days: targetDaysCount,
            top_k: targetDaysCount * 5
          })
        }
      );

      if (recRes.ok) {
        const recData = await recRes.json();
        const rawList = Array.isArray(recData)
          ? recData
          : recData.recommendations || recData.items || recData.results || [];

        freshPool = rawList.filter((item) => {
          const itemName = (
            item.name ||
            item.attraction_name ||
            item.title ||
            ''
          )
            .trim()
            .toLowerCase();
          return itemName && !usedTitles.has(itemName);
        });
      }
    } catch (_) {}

    while (parsedDays.length < targetDaysCount) {
      const nextNum = parsedDays.length + 1;
      const daySlice = freshPool.splice(0, 3);

      if (daySlice.length >= 3) {
        const buildSlot = (item, slotKey) => {
          const name = item.name || item.attraction_name || item.title || 'Attraction';
          const city = item.city || detectedDestination || '';
          const price = Number(item.ticket_price_egp ?? item.price_egp ?? 350);
          totalTicketsEGP += price;

          const label = `${name}${city ? ` – ${city}` : ''} | سعر التذكرة: ${price.toFixed(1)} EGP`;
          usedTitles.add(name.trim().toLowerCase());

          return {
            id: `d${nextNum}-${slotKey}`,
            title: label,
            titleAr: label,
            isPrimaryHighlight: slotKey === 'afternoon'
          };
        };

        const summaryNames = daySlice
          .map((x) => x.name || x.attraction_name || x.title)
          .join(' · ');

        parsedDays.push({
          dayNumber: nextNum,
          summary: summaryNames,
          summaryAr: summaryNames,
          slots: {
            morning: buildSlot(daySlice[0], 'morning'),
            afternoon: buildSlot(daySlice[1], 'afternoon'),
            evening: buildSlot(daySlice[2], 'evening')
          }
        });
      } else {
        // لو الأماكن الفريدة في الداتا خلصت فعلاً، اعكس ترتيب الأنشطة حتى لا يكون اليوم نسخة مطابقة
        const sourceDay = JSON.parse(
          JSON.stringify(parsedDays[(nextNum - 1) % parsedDays.length])
        );
        const rotatedMorning = sourceDay.slots.evening || sourceDay.slots.morning;
        const rotatedAfternoon = sourceDay.slots.morning || sourceDay.slots.afternoon;
        const rotatedEvening = sourceDay.slots.afternoon || sourceDay.slots.evening;

        const rotatedSummary = [rotatedMorning, rotatedAfternoon, rotatedEvening]
          .filter(Boolean)
          .map((s) => s.title.split('–')[0].trim())
          .join(' · ');

        parsedDays.push({
          dayNumber: nextNum,
          summary: rotatedSummary,
          summaryAr: rotatedSummary,
          slots: {
            morning: { ...rotatedMorning, id: `d${nextNum}-morning` },
            afternoon: { ...rotatedAfternoon, id: `d${nextNum}-afternoon`, isPrimaryHighlight: true },
            evening: { ...rotatedEvening, id: `d${nextNum}-evening` }
          }
        });
      }
    }
  }

  const destinationLabel =
    intent.matchedCity?.en || detectedDestination || data?.country || data?.city || 'Egypt';
  const destinationLabelAr =
    intent.matchedCity?.ar || detectedDestination || data?.country || data?.city || 'مصر';

  if (backendSaidNotInDataset && !introText) {
    introText = isArabicInput
      ? 'ملاحظة: هذه الوجهة غير متوفرة حالياً في قاعدة البيانات المسجلة، وتم تجهيز خطة بديلة من الوجهات المتاحة:'
      : 'Note: This destination is not currently in our registered dataset, so an alternative itinerary was generated:';
  }

  const weather = await fetchLiveOpenMeteoWeather(destinationLabel);
  const dailyGuideRate = 850;
  const estimatedTotal = Math.round(totalTicketsEGP + dailyGuideRate * parsedDays.length);

  return {
    introText: introText || 'تم تجهيز خطة رحلتك المقترحة:',
    trip: {
      id: `trip-azure-${Date.now()}`,
      destination: destinationLabel,
      destinationAr: destinationLabelAr,
      durationDays: parsedDays.length,
      companions: intent.visitMode,
      companionsAr: intent.companionsAr,
      baseCostEGP: estimatedTotal,
      guide: {
        initials: 'TM',
        avatarBg: '#2D3DB4',
        name: 'TripMate Certified Guide',
        nameAr: 'مرشد سياحي معتمد',
        verified: true,
        rating: 4.9,
        reviews: 148,
        dailyRateEGP: dailyGuideRate
      },
      weather,
      similarAttractions: extraPlaces.slice(0, 4),
      days: parsedDays
    }
  };
};

const TripMateApiService = {
  async sendMessageToAssistant({ message, language, history = [] }) {
    const endpointUrl = `${API_CONFIG.BASE_URL}${API_CONFIG.ENDPOINTS.CHAT}`;
    const intent = extractUserTripIntent(message);

    const response = await fetch(endpointUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json'
      },
      body: JSON.stringify({
        message,
        days: intent.days,
        visit_mode: intent.visitMode,
        city: intent.matchedCity ? intent.matchedCity.en : null,
        country: intent.matchedCity ? intent.matchedCity.country : null,
        history: history.map((m) => ({
          role: m.role,
          content: m.text
        }))
      })
    });

    if (!response.ok) {
      let errorDetail = `Status ${response.status}`;
      try {
        const errData = await response.json();
        if (errData?.detail) {
          errorDetail =
            typeof errData.detail === 'string'
              ? errData.detail
              : JSON.stringify(errData.detail);
        }
      } catch (_) {}
      throw new Error(errorDetail);
    }

    const data = await response.json();

    const extractedText =
      (typeof data === 'string' && data) ||
      data.replyText ||
      data.response ||
      data.reply ||
      data.answer ||
      data.output ||
      data.message ||
      '';

    const { introText, trip } = await parseTripFromBackendResponse(
      data,
      extractedText,
      message,
      language
    );

    return {
      replyText: introText,
      trip
    };
  },

  async getSimilarAttractions({ attractionId, sameCountry = true, topN = 5 }) {
    const response = await fetch(
      `${API_CONFIG.BASE_URL}${API_CONFIG.ENDPOINTS.SIMILAR_ATTRACTIONS}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          attraction_id: attractionId,
          same_country: sameCountry,
          top_n: topN
        })
      }
    );
    if (!response.ok) {
      throw new Error(`HTTP_${response.status}`);
    }
    return await response.json();
  }
};

/**
 * ============================================================================
 * 6. REUSABLE UI COMPONENTS
 * ============================================================================
 */
const SparkleFourPoint = ({ className = 'w-5 h-5' }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
    <path d="M12 2C12.3 7.2 16.8 11.7 22 12C16.8 12.3 12.3 16.8 12 22C11.7 16.8 7.2 12.3 2 12C7.2 11.7 11.7 7.2 12 2Z" />
    <path d="M18.5 3.5C18.6 5.2 19.8 6.4 21.5 6.5C19.8 6.6 18.6 7.8 18.5 9.5C18.4 7.8 17.2 6.6 15.5 6.5C17.2 6.4 18.4 5.2 18.5 3.5Z" opacity="0.85" />
  </svg>
);

const WeatherPackingCard = ({ weather, lang }) => {
  const isAr = lang === 'ar';
  if (!weather) return null;

  return (
    <div className="bg-[#F8FAFF] border border-[#E5ECFB] rounded-xl p-3.5 sm:p-4 flex flex-col justify-between">
      <div className="flex items-center gap-2.5 flex-wrap">
        <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-amber-50 text-amber-500 shrink-0">
          {weather.iconType === 'sunny' ? (
            <Sun className="w-5 h-5 fill-amber-400 text-amber-500" />
          ) : (
            <CloudSun className="w-5 h-5 text-amber-500" />
          )}
        </div>
        <div className="flex items-baseline gap-2 flex-wrap">
          <span className="text-base sm:text-[17px] font-bold text-[#111827]" dir="ltr">
            {weather.minTemp}° – {weather.maxTemp}°C
          </span>
          <span className="text-xs sm:text-[13px] text-[#64748B] font-medium">
            {isAr ? weather.descriptionAr || weather.description : weather.description}
          </span>
        </div>
      </div>

      {Array.isArray(weather.packing) && weather.packing.length > 0 && (
        <div className="flex flex-wrap gap-1.5 mt-3">
          {weather.packing.map((item, idx) => (
            <span
              key={idx}
              className="inline-flex items-center px-2.5 py-1 rounded-full text-[11px] sm:text-xs font-semibold bg-white text-[#2D3DB4] border border-[#DCE4F7] shadow-[0_1px_2px_rgba(15,23,42,0.03)]"
            >
              {isAr ? item.ar || item.en : item.en}
            </span>
          ))}
        </div>
      )}
    </div>
  );
};

const TripRecommendationCard = ({ trip, lang, isSaved, onToggleSave, onUpdateTrip }) => {
  const t = TRANSLATIONS[lang].card;
  const isAr = lang === 'ar';

  const [activeDayIndex, setActiveDayIndex] = useState(0);
  const [selectedSlotKey, setSelectedSlotKey] = useState('afternoon');
  const [swapModalOpen, setSwapModalOpen] = useState(false);

  const currentDay = trip.days[activeDayIndex] || trip.days[0];
  const slotOrder = ['morning', 'afternoon', 'evening'];

  const handleMoveSlot = (direction) => {
    const currentIdx = slotOrder.indexOf(selectedSlotKey);
    const targetIdx = direction === 'up' ? currentIdx - 1 : currentIdx + 1;
    if (targetIdx < 0 || targetIdx >= slotOrder.length) return;

    const targetKey = slotOrder[targetIdx];
    const updatedTrip = JSON.parse(JSON.stringify(trip));
    const daySlots = updatedTrip.days[activeDayIndex].slots;

    const temp = daySlots[selectedSlotKey];
    daySlots[selectedSlotKey] = daySlots[targetKey];
    daySlots[targetKey] = temp;

    onUpdateTrip(updatedTrip);
    setSelectedSlotKey(targetKey);
  };

  const handleSelectAlternative = (altAttraction) => {
    const updatedTrip = JSON.parse(JSON.stringify(trip));
    const daySlots = updatedTrip.days[activeDayIndex].slots;

    daySlots[selectedSlotKey] = {
      ...daySlots[selectedSlotKey],
      title: altAttraction.title,
      titleAr: altAttraction.titleAr || altAttraction.title
    };
    updatedTrip.baseCostEGP = Math.max(2500, updatedTrip.baseCostEGP + (altAttraction.costDelta || 0));

    onUpdateTrip(updatedTrip);
    setSwapModalOpen(false);
  };

  const formattedCost = new Intl.NumberFormat('en-US').format(trip.baseCostEGP || 0);
  const formattedRate = new Intl.NumberFormat('en-US').format(trip.guide?.dailyRateEGP || 0);

  return (
    <div className="w-full max-w-[740px] bg-white border border-[#DCE4F7] rounded-2xl shadow-[0_10px_30px_-10px_rgba(30,50,158,0.10)] p-4 sm:p-6 transition-all">
      {/* 1. Card Top Header */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-center gap-2.5 flex-wrap">
          <div className="flex items-center gap-1.5 text-[#2D3DB4]">
            <MapPin className="w-5 h-5 stroke-[2.2]" />
            <h3 className="text-lg sm:text-[21px] font-bold text-[#111827] tracking-tight">
              {isAr ? trip.destinationAr || trip.destination : trip.destination}
            </h3>
          </div>
          <span className="px-3 py-1 rounded-full text-xs font-semibold bg-[#EEF2FF] text-[#2D3DB4]">
            {trip.durationDays} {t.daysUnit}
          </span>
          <span className="px-3 py-1 rounded-full text-xs font-semibold bg-[#EEF2FF] text-[#2D3DB4]">
            {isAr ? trip.companionsAr || trip.companions : trip.companions}
          </span>
        </div>

        <div className={`${isAr ? 'text-left' : 'text-right'}`}>
          <div className="text-[11px] font-medium text-[#64748B]">{t.totalCost}</div>
          <div className="text-lg sm:text-[21px] font-extrabold text-[#1E329E] tracking-tight" dir="ltr">
            EGP {formattedCost}
          </div>
        </div>
      </div>

      {/* 2. Tour Guide & Open-Meteo Weather */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-3 mt-4">
        {trip.guide && (
          <div className="md:col-span-5 bg-[#F8FAFF] border border-[#E5ECFB] rounded-xl p-3.5 sm:p-4 flex items-center gap-3">
            <div
              className="w-11 h-11 rounded-full flex items-center justify-center text-white font-bold text-sm shrink-0 shadow-sm"
              style={{ backgroundColor: trip.guide.avatarBg || '#D97706' }}
            >
              {trip.guide.initials || 'TG'}
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <span className="font-bold text-sm text-[#111827] truncate">
                  {isAr ? trip.guide.nameAr || trip.guide.name : trip.guide.name}
                </span>
                {trip.guide.verified && (
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                )}
              </div>
              <p className="text-xs text-[#64748B] mt-0.5 leading-relaxed">
                {t.matchedGuide} · <span className="font-semibold text-[#334155]">{trip.guide.rating}</span> ({trip.guide.reviews}) ·{' '}
                <span dir="ltr">EGP {formattedRate}</span> {t.perDay}
              </p>
            </div>
          </div>
        )}

        <div className={trip.guide ? 'md:col-span-7' : 'md:col-span-12'}>
          <WeatherPackingCard weather={trip.weather} lang={lang} />
        </div>
      </div>

      {/* 3. Day Selector Tabs */}
      <div className="flex flex-wrap items-center gap-2 mt-5 pb-3 border-b border-[#F1F5F9]">
        <div className="flex items-center gap-1.5 flex-wrap">
          {trip.days.map((day, idx) => {
            const isActive = idx === activeDayIndex;
            return (
              <button
                key={day.dayNumber}
                type="button"
                onClick={() => {
                  setActiveDayIndex(idx);
                  setSwapModalOpen(false);
                }}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                  isActive
                    ? 'bg-[#2D3DB4] text-white shadow-sm'
                    : 'bg-[#F1F5F9] text-[#475569] hover:bg-[#E2E8F0]'
                }`}
              >
                {t.dayLabel} {day.dayNumber}
              </button>
            );
          })}
        </div>
        <span className="text-xs sm:text-[13px] text-[#64748B] sm:ms-2">
          {isAr ? currentDay.summaryAr || currentDay.summary : currentDay.summary}
        </span>
      </div>

      {/* 4. Interactive Vertical Timeline */}
      <div className="mt-4 space-y-2.5">
        {slotOrder.map((slotKey, index) => {
          const slotData = currentDay.slots[slotKey];
          if (!slotData) return null;
          const isSelected = selectedSlotKey === slotKey;
          const slotLabel =
            slotKey === 'morning' ? t.morning : slotKey === 'afternoon' ? t.afternoon : t.evening;

          return (
            <div
              key={slotKey}
              onClick={() => setSelectedSlotKey(slotKey)}
              className={`rounded-xl transition-all cursor-pointer ${
                isSelected
                  ? 'bg-[#F4F7FF] border border-[#C7D2FE] p-3.5 shadow-[0_2px_8px_rgba(45,61,180,0.05)]'
                  : 'px-3.5 py-2 hover:bg-[#F8FAFC] border border-transparent'
              }`}
            >
              <div className="flex flex-col sm:flex-row sm:items-baseline gap-1 sm:gap-4">
                <span className="w-24 shrink-0 text-xs sm:text-[13px] font-bold text-[#2D3DB4]">
                  {slotLabel}
                </span>
                <div className="flex-1 min-w-0">
                  <p
                    className={`text-xs sm:text-[14px] leading-snug ${
                      isSelected ? 'font-bold text-[#111827]' : 'font-medium text-[#334155]'
                    }`}
                  >
                    {isAr ? slotData.titleAr || slotData.title : slotData.title}
                  </p>

                  {isSelected && (
                    <div
                      className="flex flex-wrap items-center gap-2 mt-3"
                      onClick={(e) => e.stopPropagation()}
                    >
                      {Array.isArray(trip.similarAttractions) && trip.similarAttractions.length > 0 && (
                        <button
                          type="button"
                          onClick={() => setSwapModalOpen((prev) => !prev)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold bg-white text-[#2D3DB4] border border-[#C7D2FE] hover:bg-[#EEF2FF] active:scale-[0.98] transition cursor-pointer shadow-2xs"
                        >
                          <ArrowLeftRight className="w-3.5 h-3.5" />
                          <span>{t.swapPlace}</span>
                        </button>
                      )}

                      <button
                        type="button"
                        disabled={index === 0}
                        onClick={() => handleMoveSlot('up')}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-semibold bg-white text-[#2D3DB4] border border-[#C7D2FE] hover:bg-[#EEF2FF] disabled:opacity-40 disabled:pointer-events-none active:scale-[0.98] transition cursor-pointer shadow-2xs"
                      >
                        <ArrowUp className="w-3.5 h-3.5" />
                        <span>{t.moveUp}</span>
                      </button>

                      <button
                        type="button"
                        disabled={index === slotOrder.length - 1}
                        onClick={() => handleMoveSlot('down')}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-semibold bg-white text-[#2D3DB4] border border-[#C7D2FE] hover:bg-[#EEF2FF] disabled:opacity-40 disabled:pointer-events-none active:scale-[0.98] transition cursor-pointer shadow-2xs"
                      >
                        <ArrowDown className="w-3.5 h-3.5" />
                        <span>{t.moveDown}</span>
                      </button>
                    </div>
                  )}
                </div>
              </div>

              {isSelected && swapModalOpen && Array.isArray(trip.similarAttractions) && (
                <div
                  onClick={(e) => e.stopPropagation()}
                  className="mt-3 pt-3 border-t border-[#DCE4F7] bg-white rounded-xl p-3 shadow-sm"
                >
                  <div className="flex items-center justify-between mb-2">
                    <div>
                      <div className="text-xs font-bold text-[#1E329E]">{t.swapModalTitle}</div>
                      <div className="text-[11px] text-[#64748B]">{t.swapModalSubtitle}</div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setSwapModalOpen(false)}
                      className="text-xs text-[#64748B] hover:text-[#111827] px-2 py-1 rounded-md"
                    >
                      {t.cancel}
                    </button>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {trip.similarAttractions.map((alt) => (
                      <button
                        key={alt.id}
                        type="button"
                        onClick={() => handleSelectAlternative(alt)}
                        className="text-start p-2.5 rounded-lg border border-[#E2E8F0] hover:border-[#2D3DB4] hover:bg-[#F4F7FF] transition cursor-pointer group"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-bold text-[#111827] group-hover:text-[#2D3DB4]">
                            {isAr ? alt.titleAr || alt.title : alt.title}
                          </span>
                          <span
                            className={`text-[10px] font-bold px-1.5 py-0.5 rounded shrink-0 ${
                              (alt.costDelta || 0) <= 0
                                ? 'bg-emerald-50 text-emerald-700'
                                : 'bg-indigo-50 text-[#2D3DB4]'
                            }`}
                            dir="ltr"
                          >
                            {(alt.costDelta || 0) > 0 ? `+${alt.costDelta}` : alt.costDelta || 0} EGP
                          </span>
                        </div>
                        <p className="text-[11px] text-[#64748B] mt-1 line-clamp-2">
                          {isAr ? alt.detailAr || alt.detail : alt.detail}
                        </p>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* 5. Card Footer */}
      <div className="flex flex-wrap items-center justify-between gap-3 mt-5 pt-4 border-t border-[#F1F5F9]">
        <span className="text-xs text-[#64748B]">
          {t.dayOf
            .replace('{current}', String(currentDay.dayNumber))
            .replace('{total}', String(trip.durationDays))}
        </span>

        <button
          type="button"
          onClick={() => onToggleSave(trip)}
          className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs sm:text-[13px] font-semibold transition-all cursor-pointer shadow-sm ${
            isSaved
              ? 'bg-emerald-600 text-white hover:bg-emerald-700'
              : 'bg-[#2D3DB4] text-white hover:bg-[#1E2E99] active:scale-[0.99]'
          }`}
        >
          {isSaved ? (
            <>
              <Check className="w-4 h-4" />
              <span>{t.savedTrip}</span>
            </>
          ) : (
            <>
              <Heart className="w-4 h-4" />
              <span>{t.saveTrip}</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
};

/**
 * ============================================================================
 * 7. MAIN APPLICATION COMPONENT
 * ============================================================================
 */
export default function App() {
  const [lang, setLang] = useState('en');
  const [activeNav, setActiveNav] = useState('aiAssistant');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [messages, setMessages] = useState([]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState(null);
  const [savedTrips, setSavedTrips] = useState([]);
  const [micNotice, setMicNotice] = useState(false);

  const chatEndRef = useRef(null);
  const t = TRANSLATIONS[lang];
  const isRtl = lang === 'ar';

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading, activeNav]);

  const handleSendMessage = async (overrideText) => {
    const queryText = (overrideText ?? inputValue).trim();
    if (!queryText || isLoading) return;

    setErrorMsg(null);
    if (!overrideText) setInputValue('');

    const nowTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const userMsg = {
      id: `user-${Date.now()}`,
      role: 'user',
      text: queryText,
      timestamp: nowTime
    };

    setMessages((prev) => [...prev, userMsg]);
    setIsLoading(true);

    try {
      const response = await TripMateApiService.sendMessageToAssistant({
        message: queryText,
        language: lang,
        history: messages
      });

      const aiMsg = {
        id: `ai-${Date.now()}`,
        role: 'assistant',
        text:
          response.replyText ||
          (isRtl ? 'تم استلام الرد من الخادم.' : 'Response received from TripMate AI.'),
        trip: response.trip ? { ...response.trip, id: `${response.trip.id || 'trip'}-${Date.now()}` } : null,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };

      setMessages((prev) => [...prev, aiMsg]);
    } catch (err) {
      const statusDetail = err?.message?.startsWith('HTTP_')
        ? ` (${err.message.replace('HTTP_', 'Status ')})`
        : ' (تأكد من تفعيل CORS على Azure أو مسار الـ Endpoint)';
      setErrorMsg(
        isRtl
          ? `تعذر الاتصال بسيرفر Azure حالياً${statusDetail}.`
          : `Unable to reach Azure App Service${statusDetail}.`
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleUpdateTripInMessage = (messageId, updatedTrip) => {
    setMessages((prev) =>
      prev.map((msg) => (msg.id === messageId ? { ...msg, trip: updatedTrip } : msg))
    );
    setSavedTrips((prev) =>
      prev.map((saved) => (saved.id === updatedTrip.id ? updatedTrip : saved))
    );
  };

  const handleToggleSaveTrip = (tripToSave) => {
    setSavedTrips((prev) => {
      const exists = prev.some((item) => item.id === tripToSave.id);
      if (exists) {
        return prev.filter((item) => item.id !== tripToSave.id);
      }
      return [tripToSave, ...prev];
    });
  };

  const navItems = useMemo(
    () => [
      { id: 'home', label: t.sidebar.home, icon: Home },
      { id: 'explore', label: t.sidebar.explore, icon: Compass },
      { id: 'planTrip', label: t.sidebar.planTrip, icon: Navigation },
      { id: 'myTrips', label: t.sidebar.myTrips, icon: Briefcase, badge: savedTrips.length },
      { id: 'tourGuides', label: t.sidebar.tourGuides, icon: Users },
      { id: 'aiAssistant', label: t.sidebar.aiAssistant, icon: Sparkles },
      { id: 'favorites', label: t.sidebar.favorites, icon: Heart },
      { id: 'settings', label: t.sidebar.settings, icon: Settings }
    ],
    [t, savedTrips.length]
  );

  return (
    <div
      dir={isRtl ? 'rtl' : 'ltr'}
      className="min-h-screen flex bg-gradient-to-br from-[#EEF2FF] via-[#F2F5FE] to-[#F6F8FF] text-[#0F172A] font-sans antialiased selection:bg-[#2D3DB4] selection:text-white"
    >
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs z-40 lg:hidden"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      {/* Left Sidebar Navigation */}
      <aside
        className={`fixed lg:sticky top-0 z-50 h-screen w-[240px] shrink-0 bg-gradient-to-b from-[#152775] via-[#13236B] to-[#0F1C59] text-white flex flex-col justify-between p-4 transition-transform duration-300 ease-out ${
          mobileMenuOpen
            ? 'translate-x-0'
            : isRtl
            ? 'translate-x-full lg:translate-x-0'
            : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <div>
          <div className="flex items-center justify-between px-2 pt-2 pb-7">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center text-white">
                <Send className="w-4 h-4 -rotate-12 fill-white" />
              </div>
              <div>
                <div className="text-[19px] font-extrabold tracking-tight leading-none text-white">
                  TripMate
                </div>
                <div className="text-[11px] font-medium text-[#A5B4FC] mt-1">
                  {t.brandTagline}
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setMobileMenuOpen(false)}
              className="lg:hidden p-1.5 rounded-lg text-white/80 hover:bg-white/10"
              aria-label="Close navigation"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <nav className="space-y-1.5" aria-label="Main Navigation">
            {navItems.map((item) => {
              const IconComponent = item.icon;
              const isActive = activeNav === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setActiveNav(item.id);
                    setMobileMenuOpen(false);
                  }}
                  className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-[14px] transition-all cursor-pointer ${
                    isActive
                      ? 'bg-white text-[#1E329E] font-bold shadow-[0_6px_18px_rgba(9,16,58,0.28)]'
                      : 'text-[#DCE4FF] font-medium hover:bg-white/10 hover:text-white'
                  }`}
                >
                  <span className="flex items-center gap-3">
                    <IconComponent
                      className={`w-[18px] h-[18px] ${
                        isActive ? 'text-[#2D3DB4]' : 'text-[#A5B4FC]'
                      }`}
                    />
                    <span>{item.label}</span>
                  </span>

                  {typeof item.badge === 'number' && item.badge > 0 && (
                    <span
                      className={`px-2 py-0.5 text-[11px] font-bold rounded-full ${
                        isActive
                          ? 'bg-[#EEF2FF] text-[#2D3DB4]'
                          : 'bg-[#2D3DB4] text-white'
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="rounded-2xl bg-white/[0.06] border border-white/10 p-3.5 text-center">
          <p className="text-xs leading-relaxed text-[#CBD5E1] font-medium">
            {t.sidebar.promoCard}
          </p>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col min-w-0 min-h-screen">
        <header className="sticky top-0 z-30 bg-[#EEF2FF]/85 backdrop-blur-md border-b border-[#DCE4F7]/70 px-4 sm:px-8 py-3.5">
          <div className="max-w-5xl mx-auto flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                className="lg:hidden p-2 rounded-xl bg-white border border-[#DCE4F7] text-[#1E329E] shadow-2xs"
                aria-label="Open menu"
              >
                <Menu className="w-5 h-5" />
              </button>

              <div className="w-10 h-10 rounded-xl bg-[#2D3DB4] text-white flex items-center justify-center shadow-[0_6px_16px_rgba(45,61,180,0.28)] shrink-0">
                <SparkleFourPoint className="w-5 h-5" />
              </div>

              <div>
                <h1 className="text-base sm:text-[17px] font-bold text-[#111827] leading-tight">
                  {t.header.title}
                </h1>
                <div className="flex items-center gap-1.5 mt-0.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                  <span className="text-xs font-semibold text-[#059669]">
                    {t.header.status}
                  </span>
                </div>
              </div>
            </div>

            <div
              className="inline-flex items-center bg-[#E0E7FF] p-1 rounded-full border border-[#C7D2FE]/60"
              role="group"
              aria-label="Language Switcher"
            >
              <button
                type="button"
                onClick={() => setLang('en')}
                className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer ${
                  lang === 'en'
                    ? 'bg-[#2D3DB4] text-white shadow-xs'
                    : 'text-[#1E329E] hover:text-[#111827]'
                }`}
              >
                EN
              </button>
              <button
                type="button"
                onClick={() => setLang('ar')}
                className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer ${
                  lang === 'ar'
                    ? 'bg-[#2D3DB4] text-white shadow-xs'
                    : 'text-[#1E329E] hover:text-[#111827]'
                }`}
              >
                عربي
              </button>
            </div>
          </div>
        </header>

        {activeNav === 'aiAssistant' ? (
          <div className="flex-1 flex flex-col max-w-5xl w-full mx-auto px-4 sm:px-8 pt-5 pb-6">
            <div className="flex-1 flex flex-col space-y-5 pb-6">
              {messages.length === 0 && !isLoading && (
                <div className="my-auto flex flex-col items-center justify-center text-center py-12 px-4">
                  <div className="w-14 h-14 rounded-2xl bg-[#2D3DB4] text-white flex items-center justify-center shadow-[0_8px_20px_rgba(45,61,180,0.25)] mb-4">
                    <SparkleFourPoint className="w-7 h-7" />
                  </div>
                  <h2 className="text-xl sm:text-2xl font-bold text-[#111827]">
                    {t.welcome.title}
                  </h2>
                  <p className="text-sm text-[#64748B] max-w-md mt-2 leading-relaxed">
                    {t.welcome.subtitle}
                  </p>
                </div>
              )}

              {messages.map((msg) => {
                const isUser = msg.role === 'user';
                const isTripSaved = msg.trip && savedTrips.some((s) => s.id === msg.trip.id);

                if (isUser) {
                  return (
                    <div key={msg.id} className="flex justify-end">
                      <div className="max-w-[88%] sm:max-w-[75%] bg-[#2D3DB4] text-white px-5 py-3 rounded-2xl rounded-ee-sm shadow-[0_6px_18px_rgba(45,61,180,0.22)]">
                        <p className="text-sm sm:text-[15px] font-medium leading-relaxed">
                          {msg.text}
                        </p>
                      </div>
                    </div>
                  );
                }

                return (
                  <div key={msg.id} className="flex items-start gap-3">
                    <div className="w-8 h-8 rounded-lg bg-[#2D3DB4] text-white flex items-center justify-center shrink-0 mt-0.5 shadow-xs">
                      <SparkleFourPoint className="w-4 h-4" />
                    </div>

                    <div className="flex-1 min-w-0 space-y-3">
                      <div className="inline-block max-w-full bg-white border border-[#DCE4F7] text-[#111827] px-4 py-2.5 rounded-2xl rounded-ss-sm shadow-[0_2px_10px_rgba(15,23,42,0.03)]">
                        <p className="text-sm sm:text-[15px] font-medium leading-relaxed whitespace-pre-line">
                          {msg.text}
                        </p>
                      </div>

                      {msg.trip && (
                        <TripRecommendationCard
                          trip={msg.trip}
                          lang={lang}
                          isSaved={Boolean(isTripSaved)}
                          onToggleSave={handleToggleSaveTrip}
                          onUpdateTrip={(updated) => handleUpdateTripInMessage(msg.id, updated)}
                        />
                      )}
                    </div>
                  </div>
                );
              })}

              {isLoading && (
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-[#2D3DB4] text-white flex items-center justify-center shrink-0">
                    <SparkleFourPoint className="w-4 h-4 animate-spin" />
                  </div>
                  <div className="bg-white border border-[#DCE4F7] px-4 py-3 rounded-2xl inline-flex items-center gap-2 shadow-2xs">
                    <span className="w-2 h-2 rounded-full bg-[#2D3DB4] animate-bounce" />
                    <span className="w-2 h-2 rounded-full bg-[#2D3DB4] animate-bounce [animation-delay:150ms]" />
                    <span className="w-2 h-2 rounded-full bg-[#2D3DB4] animate-bounce [animation-delay:300ms]" />
                  </div>
                </div>
              )}

              {errorMsg && (
                <div className="flex items-center gap-2 text-xs font-semibold text-rose-700 bg-rose-50 border border-rose-200 px-4 py-3 rounded-xl">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{errorMsg}</span>
                </div>
              )}

              <div ref={chatEndRef} />
            </div>

            {/* Bottom Quick Suggestions & Composer */}
            <div className="sticky bottom-0 pt-2 bg-gradient-to-t from-[#F4F6FE] via-[#F4F6FE]/95 to-transparent">
              <div className="flex flex-wrap items-center gap-2 mb-3">
                {t.quickPrompts.map((prompt) => (
                  <button
                    key={prompt.id}
                    type="button"
                    onClick={() => handleSendMessage(prompt.query)}
                    disabled={isLoading}
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold bg-white text-[#2D3DB4] border border-[#DCE4F7] hover:border-[#2D3DB4] hover:bg-[#EEF2FF] transition-all cursor-pointer shadow-[0_2px_6px_rgba(30,50,158,0.04)] disabled:opacity-50"
                  >
                    {prompt.icon && <SparkleFourPoint className="w-3.5 h-3.5 text-[#2D3DB4]" />}
                    <span>{prompt.label}</span>
                  </button>
                ))}
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleSendMessage();
                }}
                className="relative flex items-center bg-white border border-[#DCE4F7] focus-within:border-[#2D3DB4] focus-within:ring-4 focus-within:ring-[#2D3DB4]/10 rounded-full px-4 sm:px-5 py-2 shadow-[0_8px_25px_-6px_rgba(30,50,158,0.12)] transition-all"
              >
                <input
                  type="text"
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  placeholder={t.composer.placeholder}
                  className="flex-1 bg-transparent text-sm text-[#111827] placeholder-[#94A3B8] focus:outline-none py-1.5"
                />

                <div className="relative flex items-center">
                  <button
                    type="button"
                    onClick={() => {
                      setMicNotice(true);
                      setTimeout(() => setMicNotice(false), 2600);
                    }}
                    title={t.composer.micTooltip}
                    aria-label={t.composer.micTooltip}
                    className="p-2 text-[#4F46E5] hover:bg-[#EEF2FF] rounded-full transition cursor-pointer mx-1"
                  >
                    <Mic className="w-4 h-4" />
                  </button>
                  {micNotice && (
                    <div className="absolute bottom-11 end-0 whitespace-nowrap bg-[#1E329E] text-white text-[11px] font-medium px-3 py-1.5 rounded-lg shadow-lg">
                      {t.composer.micTooltip}
                    </div>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={!inputValue.trim() || isLoading}
                  aria-label={t.composer.sendAria}
                  className="w-9 h-9 rounded-full bg-[#2D3DB4] hover:bg-[#1E2E99] disabled:bg-[#94A3B8] text-white flex items-center justify-center transition-all cursor-pointer shrink-0 shadow-sm"
                >
                  {isLoading ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Send className={`w-4 h-4 ${isRtl ? 'rotate-180' : ''}`} />
                  )}
                </button>
              </form>
            </div>
          </div>
        ) : (
          <div className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-8 py-8 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-xl font-bold text-[#111827]">
                  {activeNav === 'myTrips'
                    ? t.views.myTripsTitle
                    : navItems.find((n) => n.id === activeNav)?.label}
                </h2>
                <p className="text-xs text-[#64748B] mt-1">{t.views.apiStatusDesc}</p>
              </div>

              <button
                type="button"
                onClick={() => setActiveNav('aiAssistant')}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-semibold bg-[#2D3DB4] text-white hover:bg-[#1E2E99] transition cursor-pointer shadow-xs"
              >
                <Sparkles className="w-4 h-4" />
                <span>{t.views.goToAssistant}</span>
              </button>
            </div>

            {savedTrips.length === 0 ? (
              <div className="bg-white border border-[#DCE4F7] rounded-2xl p-10 text-center space-y-4 shadow-2xs">
                <div className="w-12 h-12 rounded-2xl bg-[#EEF2FF] text-[#2D3DB4] flex items-center justify-center mx-auto">
                  <Briefcase className="w-6 h-6" />
                </div>
                <p className="text-sm text-[#475569] max-w-md mx-auto">{t.views.myTripsEmpty}</p>
                <button
                  type="button"
                  onClick={() => setActiveNav('aiAssistant')}
                  className="px-5 py-2.5 rounded-full text-xs font-semibold bg-[#2D3DB4] text-white hover:bg-[#1E2E99] transition cursor-pointer"
                >
                  {t.views.goToAssistant}
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {savedTrips.map((trip) => (
                  <div
                    key={trip.id}
                    className="bg-white border border-[#DCE4F7] rounded-2xl p-5 shadow-xs flex flex-col justify-between gap-4"
                  >
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="text-lg font-bold text-[#111827]">
                          {isRtl ? trip.destinationAr : trip.destination}
                        </span>
                        <span className="text-sm font-extrabold text-[#2D3DB4]" dir="ltr">
                          EGP {new Intl.NumberFormat('en-US').format(trip.baseCostEGP)}
                        </span>
                      </div>
                      <p className="text-xs text-[#64748B] mt-1">
                        {trip.durationDays} {t.card.daysUnit} ·{' '}
                        {isRtl ? trip.companionsAr : trip.companions} ·{' '}
                        {isRtl ? trip.guide?.nameAr : trip.guide?.name}
                      </p>
                    </div>

                    <div className="flex items-center justify-between pt-3 border-t border-[#F1F5F9]">
                      <span className="text-xs text-[#64748B]" dir="ltr">
                        {trip.weather?.minTemp}° – {trip.weather?.maxTemp}°C
                      </span>
                      <button
                        type="button"
                        onClick={() => handleToggleSaveTrip(trip)}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-rose-600 hover:text-rose-700 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>{t.views.deleteTrip}</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            <div className="bg-white border border-[#DCE4F7] rounded-2xl p-5 shadow-2xs">
              <div className="flex items-center gap-2 text-sm font-bold text-[#1E329E]">
                <Sliders className="w-4 h-4" />
                <span>{t.views.apiStatusTitle}</span>
              </div>
              <div className="mt-3 grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                <div className="p-3 rounded-xl bg-[#F8FAFF] border border-[#E5ECFB]">
                  <div className="font-bold text-[#111827]">API Base URL</div>
                  <div className="text-[#64748B] font-mono mt-1 break-all">{API_CONFIG.BASE_URL}</div>
                </div>
                <div className="p-3 rounded-xl bg-[#F8FAFF] border border-[#E5ECFB]">
                  <div className="font-bold text-[#111827]">Recommender Endpoints</div>
                  <div className="text-[#64748B] font-mono mt-1">
                    {API_CONFIG.ENDPOINTS.RECOMMENDATIONS}
                  </div>
                </div>
                <div className="p-3 rounded-xl bg-[#F8FAFF] border border-[#E5ECFB]">
                  <div className="font-bold text-[#111827]">Azure Chatbot Proxy</div>
                  <div className="text-[#64748B] font-mono mt-1">{API_CONFIG.ENDPOINTS.CHAT}</div>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}