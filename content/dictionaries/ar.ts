import type { Dictionary } from "./en";

/**
 * Arabic dictionary.
 * PLACEHOLDER COPY: working drafts written for layout and RTL testing.
 * They need review by a native Arabic copywriter before launch.
 * Brand names (LegaC, LegaC Vista Properties) stay in Latin script.
 */
const ar: Dictionary = {
  meta: {
    title: "LegaC Vista Properties",
    titleTemplate: "%s · LegaC Vista Properties",
    description:
      "مساكن استثنائية وعقارات تجارية مختارة في دبي وأبوظبي ورأس الخيمة. دار عقارية بإدارة سويسرية، جزء من مجموعة LegaC.",
  },

  a11y: {
    skip: "انتقل إلى المحتوى",
    home: "LegaC Vista Properties، الصفحة الرئيسية",
    primaryNav: "التنقل الرئيسي",
    language: "اللغة",
    openMenu: "فتح القائمة",
    closeMenu: "إغلاق القائمة",
    gridToggle: "اضغط Shift + G لإظهار شبكة التخطيط",
  },

  nav: {
    collection: "المجموعة",
    communities: "المجتمعات",
    advisory: "الاستشارات",
    about: "من نحن",
    journal: "المجلة",
    contact: "تواصل",
    menu: "القائمة",
    close: "إغلاق",
  },

  home: {
    hero: {
      label: "الإمارات · مساكن وعقارات تجارية مختارة",
      headline: ["إطلالة", "واضحة."],
      intro:
        "عدد محدود من الشقق والبنتهاوس والفلل والأراضي في دبي وأبوظبي ورأس الخيمة. يُوصف كل منها بطابقه واتجاهه وما يطل عليه.",
      floor: "الطابق",
      of: "من",
      faces: "باتجاه",
      reference: "المرجع",
      orientation: "الاتجاه",
      coordinates: "الإحداثيات",
      pause: "إيقاف العرض",
      play: "تشغيل العرض",
      plate: "لوحة",
      placeholderNote: "صورة مؤقتة. التصوير لاحقاً.",
    },
    skyline: {
      label: "اختر إمارة",
      hint: "يفتح كل أفق الجزء الخاص به من المجموعة.",
      view: "عرض العقارات",
      count: "{n} عقارات",
    },
    approach: {
      number: "02",
      label: "النهج",
      manifesto:
        "في مدينة عمودية، يُعرَّف العقار بارتفاعه واتجاهه وإطلالته. نقدّم المشورة في عدد قليل منها، ونصف كلاً منها بدقة.",
      principles: [
        {
          title: "الوضوح",
          body: "يُعرض كل عقار كورقة بيانات: الطابق والاتجاه والإطلالة والمساحة والرسوم والملكية. الأرقام إرشادية ويتم التحقق منها قبل أي التزام.",
        },
        {
          title: "التكتّم",
          body: "يتولى مستشار واحد كل استفسار بسرية تامة. لا تُنشر أسماء العملاء ولا تُتداول العقارات دون موافقة المالك.",
        },
        {
          title: "الأفق الطويل",
          body: "نعمل مع الملاك والمشترين على مدى سنوات، لا حملات. تُحال المسائل القانونية والضريبية والتمويلية إلى مستشارين مستقلين.",
        },
      ],
    },
    collection: {
      number: "03",
      label: "المجموعة",
      note: "تُضاف المجموعة في المرحلة التالية.",
    },
  },

  emirates: {
    dubai: "دبي",
    "abu-dhabi": "أبوظبي",
    rak: "رأس الخيمة",
  },

  compass: {
    N: "الشمال",
    NE: "الشمال الشرقي",
    E: "الشرق",
    SE: "الجنوب الشرقي",
    S: "الجنوب",
    SW: "الجنوب الغربي",
    W: "الغرب",
    NW: "الشمال الغربي",
  },

  ruler: {
    label: "الارتفاع",
    floor: "طابق",
  },

  stub: {
    label: "قيد الإعداد",
    body: "هذه الصفحة جزء من مرحلة بناء لاحقة.",
  },

  footer: {
    offices: "المكاتب",
    sitemap: "الفهرس",
    legal: "قانوني",
    imprint: "بيانات الناشر",
    privacy: "الخصوصية",
    terms: "الشروط",
    cookies: "ملفات تعريف الارتباط",
    regulatory: "الترخيص",
    brokerageLicence: "رخصة الوساطة",
    reraOrn: "رقم ORN لدى ريرا",
    tradeLicence: "الرخصة التجارية",
    group: "جزء من مجموعة LegaC",
    disclaimer:
      "المعلومات الواردة في هذا الموقع لأغراض عامة فقط، ولا تشكّل عرضاً ولا استشارة قانونية أو ضريبية أو مالية. تفاصيل العقارات إرشادية وتخضع للتحقق. يُدار هذا الموقع من قبل LegaC Vista Properties، وهو منفصل عن الأنشطة الاستثمارية لشركة LegaC Capital AG.",
    rights: "جميع الحقوق محفوظة.",
    localTime: "التوقيت المحلي",
  },

  system: {
    title: "نظام التصميم",
    intro: "الألوان وسلّم الخطوط والشبكة والعلامات المستخدمة في الموقع. مرجع داخلي غير مفهرس.",
    palette: "الألوان",
    type: "الخطوط",
    marks: "العلامات",
    grid: "الشبكة",
    sample: "وسط المدينة، الطابق 64، باتجاه الشمال الغربي",
  },
};

export default ar;
