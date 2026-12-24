/**
 * AL-RAHMAN HOSPITAL, BALRAMPUR (UP)
 * Single Source of Truth — Verified Public Info + Bilingual Content (EN / HI)
 * Used by: index.html, emergency.html, admin.html, and shared/ai-engine.js
 */
(function (window) {
  const ALRAHMAN_DATA = {
    identity: {
      nameEn: "Al-Rahman Hospital",
      nameHi: "अल-रहमान हॉस्पिटल",
      taglineEn: "Trusted 24×7 Multi-Specialty & Emergency Care in Balrampur",
      taglineHi: "बलरामपुर में विश्वसनीय 24×7 मल्टी-स्पेशलिटी एवं आपातकालीन स्वास्थ्य सेवा",
      shortDescEn:
        "A clean, calm, patient-first private hospital near Civil Lines & Bus Station Road, Balrampur — offering 24-hour emergency services, specialist ENT & Eye care, surgeries, diagnostics, and cashless Ayushman Bharat PM-JAY treatments.",
      shortDescHi:
        "सिविल लाइन्स एवं बस स्टेशन रोड, बलरामपुर के पास स्थित एक स्वच्छ, शांत और भरोसेमंद प्राइवेट हॉस्पिटल — जहाँ 24 घंटे आपातकालीन सेवा, ENT एवं नेत्र रोग विशेषज्ञ देखभाल, ऑपरेशन, जांच एवं आयुष्मान भारत PM-JAY कैशलेस इलाज उपलब्ध है।",
      addressEn: "Near Civil Lines, Bus Station Rd, Mohalla Chikni, Balrampur, Uttar Pradesh 271201, India",
      addressHi: "सिविल लाइन्स के पास, बस स्टेशन रोड, मोहल्ला चिकनी, बलरामपुर, उत्तर प्रदेश 271201",
      localityEn: "Mohalla Chikni, Civil Lines, Bekal Utsahi Road / Bus Station Rd",
      landmarkEn: "Near Kali Mata Mandir, Civil Lines, Balrampur",
      landmarkHi: "काली माता मंदिर के पास, सिविल लाइन्स, बलरामपुर",
      plusCode: "C5HF+H3 Balrampur, Uttar Pradesh",
      lat: 27.4289887,
      lng: 82.1726925,
      googleMapsUrl:
        "https://www.google.com/maps/search/?api=1&query=27.4289887,82.1726925",
      googleShareUrl: "https://share.google/mMInx0oTawfV3fe2u",
      primaryPhone: "+91 83186 75558",
      primaryPhoneRaw: "918318675558",
      altPhones: ["+91 92191 52455", "+91 96281 31935"],
      altPhonesRaw: ["919219152455", "919628131935"],
      defaultManagerWhatsapp: "918318675558",
      hoursEn: "Open 24 Hours (Monday – Sunday)",
      hoursHi: "24 घंटे खुला (सोमवार – रविवार)",
      opdNoteEn:
        "Emergency & inpatient care operate 24×7. General OPD/voucher timings are typically 10:00 AM – 10:00 PM; please confirm specialist visiting hours via call or live chat.",
      opdNoteHi:
        "आपातकालीन एवं भर्ती सेवाएं 24×7 उपलब्ध हैं। सामान्य OPD का समय सामान्यतः सुबह 10:00 बजे से रात 10:00 बजे तक रहता है; विशेषज्ञ डॉक्टरों के समय की पुष्टि कॉल या लाइव चैट से करें।",
      ayushmanEn: "Empanelled under Ayushman Bharat PM-JAY",
      ayushmanHi: "आयुष्मान भारत PM-JAY योजना के अंतर्गत सूचीबद्ध",
      rating: 4.6,
      reviewCount: 43,
      ratingBreakdown: [
        { stars: 5, count: 37, pct: 86 },
        { stars: 4, count: 2, pct: 5 },
        { stars: 3, count: 1, pct: 2 },
        { stars: 2, count: 0, pct: 0 },
        { stars: 1, count: 3, pct: 7 }
      ],
      establishedNoteEn: "Multi-specialty private hospital serving Balrampur district",
      social: {
        facebookNote: "AL Rahman Hospital (5.3K+ followers) & Al Rahman Eye Hospital (1K+ followers)"
      }
    },

    departments: [
      {
        id: "ent",
        icon: "ear",
        badgeEn: "Key Specialty",
        badgeHi: "प्रमुख विशेषज्ञता",
        titleEn: "ENT Care (Ear, Nose & Throat)",
        titleHi: "ENT रोग विभाग (कान, नाक एवं गला)",
        shortEn: "Specialized ENT consultations, diagnostics, and ear, nose & throat surgeries praised across Balrampur.",
        shortHi: "कान, नाक और गले की जांच, परामर्श तथा ऑपरेशन की विशेष सुविधा — बलरामपुर में अत्यंत विश्वसनीय।",
        detailsEn: "Comprehensive ENT evaluation, ear micro-care, sinus & nasal care, throat disorders, tonsil & ENT surgical procedures.",
        detailsHi: "कान की समस्या, साइनस, नाक एवं गले के रोग, टॉन्सिल तथा सभी प्रमुख ENT ऑपरेशन उपलब्ध।",
        aiKeywords: ["ent", "ear", "nose", "throat", "kaan", "kan", "naak", "nak", "gala", "sinus", "tonsil", "operation", "ear pain", "कान", "नाक", "गला", "ईएनटी"]
      },
      {
        id: "eye",
        icon: "eye",
        badgeEn: "Ayushman Available",
        badgeHi: "आयुष्मान उपलब्ध",
        titleEn: "Eye Care & Ophthalmology",
        titleHi: "नेत्र रोग विभाग (आँखों का इलाज)",
        shortEn: "Cataract surgery, YAG capsulotomy, corneal care, and comprehensive eye evaluations including Ayushman support.",
        shortHi: "मोतियाबिंद ऑपरेशन, YAG कैप्सूलोटोमी, कॉर्निया उपचार एवं आयुष्मान योजना के तहत नेत्र शल्य चिकित्सा।",
        detailsEn: "Associated Al-Rahman Eye care unit providing cataract procedures, YAG laser capsulotomy, corneal treatments, and eligible Ayushman Bharat PM-JAY eye surgeries.",
        detailsHi: "मोतियाबिंद (Cataract), YAG लेज़र, कॉर्निया इलाज एवं पात्र रोगियों के लिए आयुष्मान भारत के तहत कैशलेस नेत्र ऑपरेशन।",
        aiKeywords: ["eye", "cataract", "ophthalmology", "aankh", "aankho", "motiyabind", "yag", "cornea", "vision", "chashma", "आँख", "आंख", "नेत्र", "मोतियाबिंद"]
      },
      {
        id: "emergency",
        icon: "ambulance",
        badgeEn: "24×7 Active",
        badgeHi: "24×7 सक्रिय",
        titleEn: "Emergency & Trauma Care",
        titleHi: "24×7 आपातकालीन एवं ट्रॉमा सेवा",
        shortEn: "Round-the-clock emergency reception, immediate triage, urgent stabilization, and ambulance request support.",
        shortHi: "दिन-रात 24 घंटे आपातकालीन भर्ती, त्वरित प्राथमिक उपचार एवं एम्बुलेंस सहायता उपलब्ध।",
        detailsEn: "Dedicated 24×7 emergency entrance on Bus Station Rd with instant alert dispatch via our Emergency page and WhatsApp manager alert.",
        detailsHi: "बस स्टेशन रोड पर 24×7 आपातकालीन प्रवेश द्वार। आपात स्थिति में इमरजेंसी पेज से तुरंत एम्बुलेंस अलर्ट भेजें।",
        aiKeywords: ["emergency", "ambulance", "trauma", "accident", "urgent", "24x7", "24 hour", "aapatkalin", "ambulance", "इमरजेंसी", "आपातकालीन", "एम्बुलेंस", "एक्सीडेंट"]
      },
      {
        id: "surgery",
        icon: "scalpel",
        badgeEn: "Surgical Unit",
        badgeHi: "ऑपरेशन विभाग",
        titleEn: "General & Laparoscopic Surgery",
        titleHi: "जनरल एवं लैप्रोस्कोपिक सर्जरी",
        shortEn: "Modern general and minimally invasive laparoscopic surgical procedures with post-operative care.",
        shortHi: "आधुनिक जनरल एवं दूरबीन विधि (लैप्रोस्कोपिक) से ऑपरेशन तथा पूर्ण पोस्ट-ऑपरेटिव देखभाल।",
        detailsEn: "Planned and urgent surgical care including ENT, eye, general, and laparoscopic operations. Ayushman PM-JAY coverage applies to eligible procedures.",
        detailsHi: "नियोजित एवं आपातकालीन ऑपरेशन — जनरल, लैप्रोस्कोपिक, ENT एवं नेत्र सर्जरी। पात्र मामलों में आयुष्मान कार्ड मान्य।",
        aiKeywords: ["surgery", "operation", "laparoscopic", "doorbin", "durbin", "surgical", "सर्जरी", "ऑपरेशन", "दूरबीन"]
      },
      {
        id: "gynecology",
        icon: "heart",
        badgeEn: "Women's Care",
        badgeHi: "महिला स्वास्थ्य",
        titleEn: "Gynecology & Women's Health",
        titleHi: "स्त्री एवं प्रसूति रोग विभाग",
        shortEn: "Consultations and supportive medical care for women's health and gynecological needs.",
        shortHi: "महिलाओं के स्वास्थ्य, गर्भावस्था एवं स्त्री रोग संबंधी परामर्श व देखभाल।",
        detailsEn: "Gynecological consultations available; please call reception or chat live to confirm visiting specialist doctor timings and qualifications.",
        detailsHi: "स्त्री रोग विशेषज्ञ परामर्श उपलब्ध। डॉक्टर के आने का समय और विवरण जानने के लिए रिसेप्शन पर कॉल या लाइव चैट करें।",
        aiKeywords: ["gynecology", "gynecologist", "women", "pregnancy", "lady", "delivery", "mahila", "stri", "garbh", "स्त्री", "महिला", "गर्भावस्था", "डिलीवरी"]
      },
      {
        id: "physician",
        icon: "stethoscope",
        badgeEn: "Internal Medicine",
        badgeHi: "जनरल फिजिशियन",
        titleEn: "General Physician & Medicine",
        titleHi: "जनरल फिजिशियन एवं मेडिसिन",
        shortEn: "Everyday illnesses, fever, infections, blood pressure, diabetes guidance, and general medical consultations.",
        shortHi: "बुखार, संक्रमण, ब्लड प्रेशर, शुगर और सामान्य बीमारियों का विशेषज्ञ चिकित्सकीय इलाज।",
        detailsEn: "Experienced physician consultation for acute and chronic health issues, preventive advice, and inpatient monitoring.",
        detailsHi: "सामान्य एवं पुरानी बीमारियों की जांच, दवा, स्वास्थ्य सलाह और भर्ती मरीजों की देखभाल।",
        aiKeywords: ["physician", "general", "fever", "medicine", "sugar", "diabetes", "bp", "cold", "cough", "bukhar", "doctor", "फिजिशियन", "बुखार", "डॉक्टर", "दवा", "शुगर"]
      },
      {
        id: "speech",
        icon: "mic",
        badgeEn: "Therapy Support",
        badgeHi: "थेरेपी सुविधा",
        titleEn: "Speech Therapy",
        titleHi: "स्पीच थेरेपी एवं वाणी सुधार",
        shortEn: "Speech and hearing-linked therapy support highlighted by patients alongside our ENT department.",
        shortHi: "ENT विभाग के साथ बोलने व सुनने से जुड़ी समस्याओं के लिए स्पीच थेरेपी सहायता।",
        detailsEn: "Supportive speech therapy sessions for children and adults; confirm appointment slot with reception.",
        detailsHi: "बच्चों व बड़ों के लिए स्पीच थेरेपी परामर्श। अपॉइंटमेंट समय रिसेप्शन से सुनिश्चित करें।",
        aiKeywords: ["speech", "therapy", "hearing", "bolne", "sunne", "stammer", "स्पीच", "थेरेपी", "बोलने", "सुनने"]
      },
      {
        id: "diagnostics",
        icon: "lab",
        badgeEn: "Diagnostics",
        badgeHi: "जांच एवं चेकअप",
        titleEn: "Diagnostics & Health Checkups",
        titleHi: "डायग्नोस्टिक्स एवं हेल्थ चेकअप",
        shortEn: "Clinical diagnostics and preventive health checkup packages for accurate, timely evaluation.",
        shortHi: "सटीक और समय पर जांच के लिए क्लिनिकल डायग्नोस्टिक्स एवं हेल्थ चेकअप पैकेज।",
        detailsEn: "Routine health assessments, pre-operative investigations, and diagnostic testing coordinated in-house.",
        detailsHi: "नियमित स्वास्थ्य जांच, ऑपरेशन से पहले के टेस्ट और आवश्यक क्लिनिकल जांच सेवाएं।",
        aiKeywords: ["diagnostic", "test", "lab", "checkup", "blood", "report", "jaanch", "janch", "जांच", "टेस्ट", "रिपोर्ट", "चेकअप"]
      },
      {
        id: "specialty",
        icon: "brain",
        badgeEn: "Guidance & Care",
        badgeHi: "विशेष परामर्श",
        titleEn: "Neurology & Oncology Guidance",
        titleHi: "न्यूरोलॉजी एवं कैंसर परामर्श",
        shortEn: "Patient reviews note access to neurology and cancer-related consultation guidance; confirm visiting schedules prior to travel.",
        shortHi: "न्यूरोलॉजी (नसों के रोग) एवं कैंसर संबंधी परामर्श व मार्गदर्शन — यात्रा से पहले समय की पुष्टि करें।",
        detailsEn: "Visiting specialist availability varies by day. Please message our admin desk or call +91 83186 75558 before visiting for Neurology or Oncology.",
        detailsHi: "विजिटिंग विशेषज्ञों की उपलब्धता दिन के अनुसार बदलती है। न्यूरोलॉजी या कैंसर परामर्श के लिए पहले कॉल या लाइव चैट करें।",
        aiKeywords: ["neurology", "neuro", "brain", "cancer", "oncology", "nas", "dimaag", "न्यूरो", "कैंसर", "दिमाग", "नस"]
      }
    ],

    facilities: [
      {
        icon: "clock",
        titleEn: "24×7 Emergency & Reception",
        titleHi: "24×7 आपातकालीन एवं रिसेप्शन",
        descEn: "Open every day, day and night, for urgent medical needs and patient admission.",
        descHi: "आपातकालीन स्थिति और भर्ती के लिए सप्ताह के सातों दिन 24 घंटे खुला।"
      },
      {
        icon: "shield",
        titleEn: "Ayushman Bharat PM-JAY",
        titleHi: "आयुष्मान भारत PM-JAY सुविधा",
        descEn: "Cashless/subsidized treatment available for eligible beneficiaries under PM-JAY.",
        descHi: "पात्र आयुष्मान कार्डधारकों के लिए कैशलेस एवं सब्सिडीयुक्त इलाज।"
      },
      {
        icon: "wheelchair",
        titleEn: "Wheelchair Accessible",
        titleHi: "व्हीलचेयर अनुकूल प्रवेश एवं पार्किंग",
        descEn: "Dedicated wheelchair-accessible entrance and parking for senior & mobility-aid patients.",
        descHi: "वरिष्ठ नागरिकों और मरीजों के लिए व्हीलचेयर प्रवेश द्वार और पार्किंग सुविधा।"
      },
      {
        icon: "card",
        titleEn: "Digital & Card Payments",
        titleHi: "कार्ड एवं डिजिटल भुगतान",
        descEn: "Accepts Credit Cards, Debit Cards, and NFC mobile payments for hassle-free billing.",
        descHi: "आसान बिलिंग के लिए क्रेडिट कार्ड, डेबिट कार्ड और NFC मोबाइल पेमेंट उपलब्ध।"
      },
      {
        icon: "sparkle",
        titleEn: "Clean, Calm & Less Crowded",
        titleHi: "स्वच्छ, शांत एवं व्यवस्थित परिसर",
        descEn: "Spacious seating hall with frosted-glass reception and praised cleanliness.",
        descHi: "साफ-सुथरा वेटिंग एरिया, कम भीड़ और शांत वातावरण।"
      },
      {
        icon: "pin",
        titleEn: "Central Balrampur Location",
        titleHi: "बलरामपुर में मुख्य स्थान",
        descEn: "Easy access on Bus Station Road, Civil Lines (Near Kali Mata Mandir).",
        descHi: "बस स्टेशन रोड, सिविल लाइन्स (काली माता मंदिर के पास) पर आसानी से पहुँचें।"
      }
    ],

    reviews: [
      {
        name: "Nazir Khan",
        rating: 5,
        time: "Google Review",
        text: "Very good ENT hospital in Balrampur city. All facilities available in this hospital like ENT, speech therapist, Gynecologist, Physician, Cancer, Neurology etc."
      },
      {
        name: "Prashant Suhano",
        rating: 5,
        time: "Google Review",
        text: "Good Hospital, less crowded and smooth visit experience."
      },
      {
        name: "Rajendranath Pandey",
        rating: 5,
        time: "Google Review",
        text: "Nice faculty for ENT and all medical services."
      },
      {
        name: "Sunita Shukla",
        rating: 5,
        time: "Google Review",
        text: "Very good hospital and supportive staff."
      },
      {
        name: "Ram Kumar",
        rating: 5,
        time: "Google Review",
        text: "Best hospital in Balrampur district."
      },
      {
        name: "Mudassir Khan",
        rating: 5,
        time: "Google Review",
        text: "Treatment is great and all doctors are best."
      }
    ],

    ayushmanDocs: [
      { en: "Valid Ayushman Bharat (PM-JAY) Card", hi: "वैध आयुष्मान भारत (PM-JAY) कार्ड" },
      { en: "Aadhaar Card / Government Photo ID", hi: "आधार कार्ड / सरकारी पहचान पत्र" },
      { en: "Ration Card (if asked for verification)", hi: "राशन कार्ड (सत्यापन हेतु यदि आवश्यक हो)" },
      { en: "Previous Prescription / Medical Reports", hi: "पुरानी जांच रिपोर्ट / डॉक्टर का पर्चा" }
    ],

    ui: {
      en: {
        navAbout: "About",
        navServices: "Services",
        navAyushman: "Ayushman",
        navReviews: "Reviews",
        navContact: "Contact",
        navAdmin: "Admin",
        navEmergency: "Emergency",
        heroBadge: "Open 24×7 • Ayushman Bharat PM-JAY Empanelled",
        heroTitle1: "Compassionate Care.",
        heroTitle2: "24×7 Readiness.",
        heroSubtitle:
          "Al-Rahman Hospital delivers trusted multi-specialty healthcare in the heart of Balrampur — featuring specialist ENT & Eye care, surgeries, diagnostics, and rapid emergency response.",
        heroCtaChat: "Message Hospital",
        heroCtaEmergency: "Emergency Ambulance",
        heroCtaWhatsapp: "WhatsApp Us",
        ratingLabel: "Google Rating",
        reviewsWord: "reviews",
        trust24Title: "24×7 Emergency",
        trust24Sub: "Always open",
        trustAyTitle: "Ayushman PM-JAY",
        trustAySub: "Cashless eligible",
        trustWheelTitle: "Accessible",
        trustWheelSub: "Ramp & parking",
        trustPayTitle: "Easy Payments",
        trustPaySub: "Card & NFC accepted",
        aboutEyebrow: "About Al-Rahman Hospital",
        aboutTitle: "Clean, calm & patient-first healthcare in Balrampur",
        aboutP1:
          "Located in Mohalla Chikni near Civil Lines and Bus Station Road, Al-Rahman Hospital serves families across Balrampur district with round-the-clock emergency care, specialist consultations, surgical procedures, and modern diagnostic support.",
        aboutP2:
          "Patients consistently highlight our strong ENT care, cleanliness, calm less-crowded atmosphere, wheelchair-accessible premises, and empanelment under the Ayushman Bharat PM-JAY scheme.",
        aboutTransparencyNote:
          "Note: Visiting specialist schedules and doctor qualifications are maintained directly at hospital reception. Call or message us live before traveling for a specific specialist.",
        servicesEyebrow: "Departments & Care",
        servicesTitle: "Specialties designed around your family",
        servicesSubtitle: "From routine consultations and diagnostics to specialized ENT, Eye, and surgical care.",
        askAiBtn: "Ask AI",
        inquireBtn: "Inquire",
        ayEyebrow: "Government Health Scheme",
        ayTitle: "Ayushman Bharat PM-JAY Empanelled",
        ayDesc:
          "Eligible families can avail cashless or subsidized treatments for covered medical & surgical procedures — including qualifying Eye and surgical care. Check your eligibility before admission.",
        ayDocsTitle: "What to bring with you",
        ayBtnCheck: "Check Eligibility on WhatsApp",
        ayBtnAi: "Ask AI About Ayushman",
        facEyebrow: "Facilities & Access",
        facTitle: "Built for comfort, dignity & speed",
        revEyebrow: "Patient Feedback",
        revTitle: "Rated 4.6 ★ on Google",
        revSub: "Based on 43 verified public Google reviews from patients and families across Balrampur.",
        revReadGoogle: "View on Google Maps",
        contactEyebrow: "Visit or Message Us",
        contactTitle: "We're here 24 hours a day",
        contactSub: "Send a message directly to our hospital admin desk and receive a live chat reply right here on this page.",
        msgFormTitle: "Send a Live Message to Admin",
        msgFormSub: "Your message appears immediately in the Hospital Admin Inbox with real-time reply chat.",
        labelName: "Full Name",
        labelPhone: "Mobile Number",
        labelTopic: "Department / Topic",
        labelMessage: "Your Message",
        sendLiveBtn: "Send Message to Hospital",
        openLiveChatBtn: "Open Live Chat Window",
        emergBannerTag: "24×7 URGENT RESPONSE",
        emergBannerTitle: "Need an Ambulance or Immediate Medical Help?",
        emergBannerSub: "Submit your location & emergency details for instant hospital alert + direct Manager WhatsApp notification.",
        emergBannerBtn: "Request Ambulance Now",
        emergBannerCall: "Call Emergency",
        aiFabLabel: "Ask Hospital AI",
        aiHeaderTitle: "Al-Rahman AI Assistant",
        aiHeaderSub: "Instant answers • No API • 100% Hospital Info",
        aiPlaceholder: "Ask about services, timings, Ayushman, address..."
      },
      hi: {
        navAbout: "परिचय",
        navServices: "सेवाएं",
        navAyushman: "आयुष्मान",
        navReviews: "समीक्षाएं",
        navContact: "संपर्क",
        navAdmin: "एडमिन",
        navEmergency: "इमरजेंसी",
        heroBadge: "24×7 खुला • आयुष्मान भारत PM-JAY सूचीबद्ध",
        heroTitle1: "विश्वसनीय इलाज।",
        heroTitle2: "24×7 आपातकालीन सेवा।",
        heroSubtitle:
          "अल-रहमान हॉस्पिटल बलरामपुर के हृदय में स्थित एक आधुनिक मल्टी-स्पेशलिटी अस्पताल है — जहाँ ENT एवं नेत्र रोग, ऑपरेशन, जांच और त्वरित आपातकालीन सहायता उपलब्ध है।",
        heroCtaChat: "हॉस्पिटल को मैसेज करें",
        heroCtaEmergency: "इमरजेंसी एम्बुलेंस",
        heroCtaWhatsapp: "WhatsApp करें",
        ratingLabel: "गूगल रेटिंग",
        reviewsWord: "रिव्यू",
        trust24Title: "24×7 इमरजेंसी",
        trust24Sub: "हमेशा खुला",
        trustAyTitle: "आयुष्मान PM-JAY",
        trustAySub: "कैशलेस सुविधा",
        trustWheelTitle: "व्हीलचेयर सुविधा",
        trustWheelSub: "प्रवेश एवं पार्किंग",
        trustPayTitle: "आसान भुगतान",
        trustPaySub: "कार्ड एवं NFC मान्य",
        aboutEyebrow: "अल-रहमान हॉस्पिटल के बारे में",
        aboutTitle: "बलरामपुर में स्वच्छ, शांत और भरोसेमंद स्वास्थ्य सेवा",
        aboutP1:
          "सिविल लाइन्स और बस स्टेशन रोड के पास मोहल्ला चिकनी में स्थित अल-रहमान हॉस्पिटल पूरे बलरामपुर जिले को 24 घंटे आपातकालीन सेवाएं, विशेषज्ञ परामर्श, सर्जरी और आधुनिक जांच सुविधाएं प्रदान करता है।",
        aboutP2:
          "मरीज विशेष रूप से हमारी ENT सेवा, स्वच्छ परिसर, कम भीड़, व्हीलचेयर-अनुकूल प्रवेश और आयुष्मान भारत PM-JAY योजना की सुविधा की सराहना करते हैं।",
        aboutTransparencyNote:
          "नोट: विजिटिंग विशेषज्ञ डॉक्टरों का समय और योग्यता विवरण रिसेप्शन पर उपलब्ध है। किसी विशेष डॉक्टर से मिलने से पहले कॉल या लाइव चैट से पुष्टि करें।",
        servicesEyebrow: "विभाग एवं सेवाएं",
        servicesTitle: "आपके परिवार के लिए संपूर्ण चिकित्सा देखभाल",
        servicesSubtitle: "सामान्य जांच व परामर्श से लेकर विशेष ENT, नेत्र रोग और सर्जरी सुविधा तक।",
        askAiBtn: "AI से पूछें",
        inquireBtn: "जानकारी लें",
        ayEyebrow: "सरकारी स्वास्थ्य योजना",
        ayTitle: "आयुष्मान भारत PM-JAY सूचीबद्ध",
        ayDesc:
          "पात्र परिवारों को स्वीकृत बीमारियों और ऑपरेशन (नेत्र रोग एवं अन्य सर्जरी सहित) पर कैशलेस/सब्सिडीयुक्त इलाज मिलता है। भर्ती से पहले पात्रता जांच लें।",
        ayDocsTitle: "साथ लेकर आने वाले दस्तावेज़",
        ayBtnCheck: "WhatsApp पर पात्रता पूछें",
        ayBtnAi: "AI से आयुष्मान जानकारी लें",
        facEyebrow: "सुविधाएं एवं पहुँच",
        facTitle: "मरीज की सुविधा और सम्मान के लिए निर्मित",
        revEyebrow: "मरीजों के विचार",
        revTitle: "गूगल पर 4.6 ★ रेटिंग",
        revSub: "बलरामपुर के 43 सत्यापित गूगल रिव्यू पर आधारित।",
        revReadGoogle: "Google Maps पर देखें",
        contactEyebrow: "आएं या संपर्क करें",
        contactTitle: "हम 24 घंटे आपकी सेवा में हैं",
        contactSub: "नीचे सीधे हॉस्पिटल एडमिन को मैसेज भेजें और इसी पेज पर लाइव चैट में जवाब पाएं।",
        msgFormTitle: "एडमिन को लाइव मैसेज भेजें",
        msgFormSub: "आपका मैसेज तुरंत हॉस्पिटल एडमिन इनबॉक्स में पहुँचता है जहाँ से वे लाइव रिप्लाई करते हैं।",
        labelName: "पूरा नाम",
        labelPhone: "मोबाइल नंबर",
        labelTopic: "विभाग / विषय",
        labelMessage: "आपका मैसेज",
        sendLiveBtn: "हॉस्पिटल को मैसेज भेजें",
        openLiveChatBtn: "लाइव चैट विंडो खोलें",
        emergBannerTag: "24×7 त्वरित सहायता",
        emergBannerTitle: "क्या तुरंत एम्बुलेंस या आपातकालीन मदद चाहिए?",
        emergBannerSub: "अपनी लोकेशन और इमरजेंसी डिटेल भरें — हॉस्पिटल अलर्ट के साथ मैनेजर के WhatsApp पर तुरंत सूचना जाएगी।",
        emergBannerBtn: "अभी एम्बुलेंस बुलाएं",
        emergBannerCall: "इमरजेंसी कॉल करें",
        aiFabLabel: "AI असिस्टेंट",
        aiHeaderTitle: "अल-रहमान AI सहायक",
        aiHeaderSub: "तुरंत जवाब • बिना API • पूरी हॉस्पिटल जानकारी",
        aiPlaceholder: "सेवाएं, समय, आयुष्मान, पता या डॉक्टर के बारे में पूछें..."
      }
    },

    quickPrompts: [
      { id: "about", labelEn: "About hospital", labelHi: "हॉस्पिटल परिचय", q: "Tell me about Al-Rahman Hospital" },
      { id: "services", labelEn: "Services & specialties", labelHi: "सभी सेवाएं", q: "What services and departments are available?" },
      { id: "ent", labelEn: "ENT care", labelHi: "ENT (कान-नाक-गला)", q: "Tell me about ENT ear nose throat treatment" },
      { id: "eye", labelEn: "Eye & cataract", labelHi: "आँख व मोतियाबिंद", q: "Is eye surgery and cataract treatment available?" },
      { id: "ayushman", labelEn: "Ayushman Bharat", labelHi: "आयुष्मान कार्ड", q: "Is Ayushman Bharat PM-JAY card accepted?" },
      { id: "timings", labelEn: "Timings & 24×7", labelHi: "समय व 24×7", q: "What are the opening hours and OPD timings?" },
      { id: "address", labelEn: "Address & map", labelHi: "पता व लोकेशन", q: "Where is Al-Rahman Hospital located?" },
      { id: "emergency", labelEn: "Emergency & ambulance", labelHi: "एम्बुलेंस / इमरजेंसी", q: "How to call an ambulance in emergency?" },
      { id: "contact", labelEn: "Phone & WhatsApp", labelHi: "फ़ोन व WhatsApp", q: "What are the phone numbers and WhatsApp contact?" },
      { id: "reviews", labelEn: "Google rating", labelHi: "रेटिंग व रिव्यू", q: "What is the Google rating and patient reviews?" },
      { id: "payments", labelEn: "Payments & wheelchair", labelHi: "पेमेंट व सुविधाएं", q: "What payment methods and wheelchair facilities exist?" },
      { id: "hindi", labelEn: "हिंदी में जानकारी", labelHi: "Hindi Info", q: "हॉस्पिटल के बारे में हिंदी में पूरी जानकारी दें" }
    ]
  };

  window.ALRAHMAN_DATA = ALRAHMAN_DATA;
})(window);
