/**
 * AL-RAHMAN HOSPITAL — Smart Zero-API Bilingual AI Assistant Engine
 * Understands English, Hindi (Devanagari), and Hinglish without ANY external API.
 * Strictly grounded in window.ALRAHMAN_DATA (single source of truth for the website).
 */
(function (window) {
  function detectHindi(text) {
    // Check Devanagari script OR strong Hinglish markers
    if (/[\u0900-\u097F]/.test(text)) return true;
    const hinglishMarkers = [
      "kya", "hai", "hain", "kahan", "kaha", "kitna", "kitni", "chahiye", "milega",
      "hota", "hoti", "kare", "karna", "batao", "bataiye", "bataye", "kaise", "kab",
      "aankh", "kaan", "naak", "gala", "bukhar", "dawa", "ilaj", "elaaj", "pata",
      "samay", "suvidha", "ayushman chalega", "number do", "hindi me", "hindi mein",
      "jankari", "jaankari", "madad", "mariz", "marij", "daktar", "mahila", "garbh",
      "operation", "khula", "band", "rupay", "paise", "fees kitni", "bimar", "beemar"
    ];
    const low = text.toLowerCase();
    return hinglishMarkers.some((m) => {
      if (m.includes(" ")) return low.includes(m);
      return new RegExp(`(?:^|[^a-z])${m}(?:$|[^a-z])`, "i").test(low);
    });
  }

  function normalize(text) {
    return String(text || "")
      .toLowerCase()
      .replace(/[?!.,;:'"()\[\]{}]/g, " ")
      .replace(/\s+/g, " ")
      .trim();
  }

  function scoreMatch(query, tokens, phrases, weight) {
    let score = 0;
    for (const p of phrases) {
      const np = p.toLowerCase();
      if (query === np) score += weight * 3;
      else if (query.includes(np)) score += weight * (np.includes(" ") ? 2.1 : 1.35);
      else {
        for (const t of tokens) {
          if (t.length >= 3 && np.includes(t) && t.length >= np.length * 0.65) {
            score += weight * 0.6;
          }
        }
      }
    }
    return score;
  }

  function buildKnowledgeIntents(data, settings) {
    const id = data.identity;
    const phone = settings.primaryPhone || id.primaryPhone;
    const alt1 = settings.altPhone1 || id.altPhones[0];
    const alt2 = settings.altPhone2 || id.altPhones[1];
    const waDigits = settings.managerWhatsapp || id.primaryPhoneRaw;

    return [
      {
        id: "greeting",
        weight: 1.0,
        keywords: [
          "hi", "hello", "hey", "namaste", "namaskar", "assalam", "salam", "salaam",
          "good morning", "good evening", "good afternoon", "नमस्ते", "सलाम", "हेलो", "हाय"
        ],
        respond: (hi) =>
          hi
            ? {
                text: `**नमस्ते! अल-रहमान हॉस्पिटल AI सहायक में आपका स्वागत है।** 🙏\n\nमैं बिना किसी API के सीधे इस वेबसाइट की पूरी प्रमाणित जानकारी से आपके सवालों के जवाब दे सकता हूँ — जैसे:\n• ENT, आँख, सर्जरी, महिला रोग, फिजिशियन एवं अन्य विभाग\n• **आयुष्मान भारत PM-JAY** कैशलेस इलाज\n• 24×7 आपातकालीन एवं **एम्बुलेंस** सहायता\n• पता, लोकेशन मैप, समय, फ़ोन नंबर व WhatsApp\n• रेटिंग, रिव्यू, पेमेंट व व्हीलचेयर सुविधाएं\n\nआप क्या जानना चाहते हैं?`,
                followUps: ["services", "ayushman", "emergency", "address"]
              }
            : {
                text: `**Welcome to Al-Rahman Hospital AI Assistant!** 👋\n\nI can instantly answer anything from this website — zero external API needed:\n• Departments & services (ENT, Eye, Surgery, Gynecology, Physician & more)\n• **Ayushman Bharat PM-JAY** cashless care & required documents\n• **24×7 Emergency & Ambulance** request flow\n• Exact address, Google Maps pin, hours & phone/WhatsApp\n• Google rating (4.6★ / 43 reviews), payments & accessibility\n\nHow may I help you today?`,
                followUps: ["services", "ayushman", "emergency", "timings"]
              }
      },
      {
        id: "emergency",
        weight: 1.6,
        keywords: [
          "emergency", "ambulance", "urgent", "accident", "trauma", "heart", "chest pain",
          "bleeding", "unconscious", "critical", "sos", "help now", "ambulans", "aapatkalin",
          "इमरजेंसी", "एम्बुलेंस", "आपातकालीन", "एक्सीडेंट", "तुरंत", "खून", "दर्द", "सीने में दर्द"
        ],
        respond: (hi) =>
          hi
            ? {
                text: `🚨 **24×7 आपातकालीन एवं एम्बुलेंस सहायता**\n\nयदि मरीज को तुरंत मदद चाहिए:\n1. **सीधे कॉल करें:** **${phone}** (या **${alt1}**)\n2. **एम्बुलेंस फॉर्म भरें:** नीचे दिए बटन से **Emergency Page** खोलें, मरीज का नाम, फ़ोन व लाइव GPS लोकेशन भेजें।\n3. सबमिट करते ही **हॉस्पिटल एडमिन को तुरंत अलर्ट** मिलेगा और **मैनेजर के WhatsApp पर सीधा आपातकालीन मैसेज** खुलेगा!\n\n📍 इमरजेंसी गेट: बस स्टेशन रोड, सिविल लाइन्स, बलरामपुर (24 घंटे खुला)`,
                actions: [
                  { label: "🚨 एम्बुलेंस फॉर्म खोलें", href: "emergency.html", style: "danger" },
                  { label: `📞 कॉल: ${phone}`, href: `tel:${id.primaryPhoneRaw}`, style: "primary" }
                ],
                followUps: ["address", "contact", "timings"]
              }
            : {
                text: `🚨 **24×7 Emergency & Ambulance Support**\n\nFor immediate medical help:\n1. **Call Immediately:** **${phone}** (Alt: **${alt1}**)\n2. **Request Ambulance Online:** Open our **Emergency Page**, enter patient details, pickup address, or tap **Use My Live GPS Location**.\n3. Submitting instantly triggers a **live alert in the Hospital Admin Panel** AND opens a pre-filled **WhatsApp alert to the Hospital Manager**!\n\n📍 Emergency Entrance: Bus Station Rd, Civil Lines, Balrampur (Open 24×7)`,
                actions: [
                  { label: "🚨 Open Emergency Page", href: "emergency.html", style: "danger" },
                  { label: `📞 Call ${phone}`, href: `tel:${id.primaryPhoneRaw}`, style: "primary" }
                ],
                followUps: ["address", "contact", "timings"]
              }
      },
      {
        id: "ayushman",
        weight: 1.5,
        keywords: [
          "ayushman", "pmjay", "pm-jay", "bharat", "card", "cashless", "insurance", "free",
          "government", "scheme", "yojana", "ration", "sarkari", "muft", "आयुष्मान", "कार्ड",
          "कैशलेस", "मुफ्त", "सरकारी", "योजना", "पीएमजेएवाई", "राशन"
        ],
        respond: (hi) =>
          hi
            ? {
                text: `✅ **आयुष्मान भारत PM-JAY सुविधा उपलब्ध है!**\n\n**अल-रहमान हॉस्पिटल, बलरामपुर** आयुष्मान भारत PM-JAY योजना के तहत सूचीबद्ध (empanelled) है। पात्र लाभार्थियों को स्वीकृत इलाज एवं ऑपरेशन (जैसे नेत्र रोग/मोतियाबिंद व अन्य सर्जरी) पर कैशलेस/सब्सिडीयुक्त सुविधा मिलती है।\n\n**साथ लाने वाले दस्तावेज़:**\n${data.ayushmanDocs.map((d) => `• ${d.hi}`).join("\n")}\n\nसही पात्रता जांचने के लिए **WhatsApp** या **एडमिन लाइव चैट** पर संपर्क करें।`,
                actions: [
                  { label: "WhatsApp पर पात्रता पूछें", href: `https://wa.me/${waDigits}?text=${encodeURIComponent("Namaste, mujhe Al-Rahman Hospital me Ayushman Bharat PM-JAY card eligibility ke bare me jankari chahiye.")}`, external: true, style: "whatsapp" },
                  { label: "एडमिन से चैट करें", action: "open_live_chat", style: "secondary" }
                ],
                followUps: ["eye", "services", "contact"]
              }
            : {
                text: `✅ **Ayushman Bharat PM-JAY Empanelled!**\n\n**Al-Rahman Hospital, Balrampur** is officially empanelled under the **Ayushman Bharat PM-JAY** scheme. Eligible families can receive cashless or subsidized treatment for covered medical & surgical procedures (including eligible Eye & surgical procedures).\n\n**Documents to bring:**\n${data.ayushmanDocs.map((d) => `• ${d.en}`).join("\n")}\n\nPlease verify coverage for your specific procedure on WhatsApp or Live Chat before admission.`,
                actions: [
                  { label: "Check on WhatsApp", href: `https://wa.me/${waDigits}?text=${encodeURIComponent("Hello, I want to check Ayushman Bharat PM-JAY eligibility at Al-Rahman Hospital.")}`, external: true, style: "whatsapp" },
                  { label: "Live Chat Admin", action: "open_live_chat", style: "secondary" }
                ],
                followUps: ["eye", "services", "timings"]
              }
      },
      {
        id: "ent",
        weight: 1.45,
        keywords: [
          "ent", "ear", "nose", "throat", "sinus", "tonsil", "hearing", "kaan", "kan", "naak",
          "nak", "gala", "behra", "ear pain", "nose block", "sore throat", "ईएनटी", "कान",
          "नाक", "गला", "टॉन्सिल", "साइनस", "सुनाई"
        ],
        respond: (hi) =>
          hi
            ? {
                text: `👂 **ENT विभाग (कान, नाक एवं गला) — प्रमुख विशेषज्ञता**\n\nअल-रहमान हॉस्पिटल बलरामपुर में **ENT इलाज और ऑपरेशन** के लिए विशेष रूप से प्रसिद्ध है (गूगल रिव्यू में मरीजों द्वारा लगातार सराहा गया है)।\n\n• कान का दर्द, संक्रमण एवं सुनने से जुड़ी समस्याएं\n• नाक, साइनस एवं एलर्जी की जांच व इलाज\n• गले के रोग, टॉन्सिल एवं आवाज़ की समस्या\n• नाक, कान और गले के ऑपरेशन (ENT Surgery)\n• **स्पीच थेरेपी** सुविधा भी उपलब्ध है\n\nविजिटिंग समय की पुष्टि के लिए कॉल करें: **${phone}**`,
                actions: [
                  { label: "ENT अपॉइंटमेंट पूछें", action: "open_live_chat", style: "primary" },
                  { label: "WhatsApp", href: `https://wa.me/${waDigits}?text=${encodeURIComponent("Hello, I want to inquire about ENT consultation at Al-Rahman Hospital.")}`, external: true, style: "whatsapp" }
                ],
                followUps: ["speech", "timings", "ayushman"]
              }
            : {
                text: `👂 **ENT Care (Ear, Nose & Throat) — Key Specialty**\n\nAl-Rahman Hospital is widely praised across Balrampur for its **ENT specialty team** and surgical care.\n\n• Ear evaluations, infections & hearing issues\n• Nasal, sinus & breathing assessments\n• Throat disorders, tonsils & voice care\n• Ear, nose & throat surgical procedures\n• Paired with supportive **Speech Therapy**\n\nTo confirm today's ENT specialist consultation slot, call **${phone}** or message reception live.`,
                actions: [
                  { label: "Message Reception", action: "open_live_chat", style: "primary" },
                  { label: "WhatsApp", href: `https://wa.me/${waDigits}?text=${encodeURIComponent("Hello, I want to inquire about ENT consultation at Al-Rahman Hospital.")}`, external: true, style: "whatsapp" }
                ],
                followUps: ["speech", "timings", "reviews"]
              }
      },
      {
        id: "eye",
        weight: 1.45,
        keywords: [
          "eye", "cataract", "ophthalmology", "ophthalmic", "vision", "yag", "cornea", "lens",
          "motiyabind", "aankh", "aankho", "ankh", "chashma", "आँख", "आंख", "नेत्र", "मोतियाबिंद",
          "दृष्टि", "कॉर्निया", "लेजर"
        ],
        respond: (hi) =>
          hi
            ? {
                text: `👁️ **नेत्र रोग विभाग (आँखों का इलाज एवं ऑपरेशन)**\n\nअल-रहमान हॉस्पिटल / आई केयर यूनिट में आधुनिक नेत्र उपचार उपलब्ध हैं:\n• **मोतियाबिंद (Cataract) ऑपरेशन**\n• **YAG कैप्सूलोटोमी (लेज़र उपचार)**\n• **कॉर्निया उपचार एवं सामान्य आँखों की जांच**\n• पात्र मरीजों के लिए **आयुष्मान भारत PM-JAY के तहत नेत्र सर्जरी**\n\nजांच और ऑपरेशन के समय की जानकारी के लिए कॉल करें: **${phone}**`,
                actions: [
                  { label: "WhatsApp पूछताछ", href: `https://wa.me/${waDigits}?text=${encodeURIComponent("Namaste, mujhe Al-Rahman Hospital me eye / motiyabind operation ki jankari chahiye.")}`, external: true, style: "whatsapp" },
                  { label: "एडमिन को मैसेज", action: "open_live_chat", style: "primary" }
                ],
                followUps: ["ayushman", "timings", "surgery"]
              }
            : {
                text: `👁️ **Eye Care & Ophthalmology Unit**\n\nAssociated Al-Rahman Eye Care provides comprehensive ophthalmic treatments:\n• **Cataract surgery** (Motiyabind)\n• **YAG laser capsulotomy**\n• **Corneal care & general eye evaluations**\n• **Ayushman Bharat PM-JAY** support for eligible eye surgeries\n\nCall **${phone}** or live-chat our desk to confirm eye specialist timings.`,
                actions: [
                  { label: "WhatsApp Inquiry", href: `https://wa.me/${waDigits}?text=${encodeURIComponent("Hello, I want details about Eye Care / Cataract surgery at Al-Rahman Hospital.")}`, external: true, style: "whatsapp" },
                  { label: "Live Chat Admin", action: "open_live_chat", style: "primary" }
                ],
                followUps: ["ayushman", "surgery", "timings"]
              }
      },
      {
        id: "surgery",
        weight: 1.3,
        keywords: [
          "surgery", "operation", "laparoscopic", "doorbin", "durbin", "ot", "theatre",
          "opration", "सर्जरी", "ऑपरेशन", "दूरबीन"
        ],
        respond: (hi) =>
          hi
            ? {
                text: `🩺 **जनरल एवं लैप्रोस्कोपिक (दूरबीन) सर्जरी**\n\nहॉस्पिटल में नियोजित और आपातकालीन दोनों तरह के ऑपरेशन की सुविधा उपलब्ध है:\n• जनरल सर्जरी\n• लैप्रोस्कोपिक (दूरबीन विधि) सर्जरी\n• ENT (कान, नाक, गला) ऑपरेशन\n• नेत्र (मोतियाबिंद व अन्य) ऑपरेशन\n• ऑपरेशन के बाद भर्ती व पूर्ण देखभाल\n\nपात्र ऑपरेशन में **आयुष्मान भारत कार्ड** मान्य है।`,
                followUps: ["ayushman", "ent", "eye"]
              }
            : {
                text: `🩺 **General & Laparoscopic Surgery**\n\nAl-Rahman Hospital offers planned and urgent surgical care with post-operative inpatient support:\n• General Surgery\n• Minimally invasive **Laparoscopic Surgery**\n• ENT surgical procedures\n• Eye / Cataract surgeries\n\nEligible surgical procedures are covered under **Ayushman Bharat PM-JAY**.`,
                followUps: ["ayushman", "ent", "eye"]
              }
      },
      {
        id: "gynecology",
        weight: 1.35,
        keywords: [
          "gynecology", "gynecologist", "gynae", "gynac", "lady doctor", "women", "female",
          "pregnancy", "maternity", "delivery", "period", "mahila", "stri", "garbh", "bachcha",
          "महिला", "स्त्री", "गर्भावस्था", "डिलीवरी", "लेडी डॉक्टर", "प्रसूति"
        ],
        respond: (hi) =>
          hi
            ? {
                text: `🤰 **स्त्री एवं प्रसूति रोग विभाग (Gynecology)**\n\nमरीजों की समीक्षाओं के अनुसार हॉस्पिटल में **महिला रोग एवं गायनेकोलॉजिस्ट परामर्श** की सुविधा उपलब्ध है।\n\nडॉक्टर के बैठने का समय, उपलब्धता और योग्यता विवरण की सही पुष्टि के लिए कृपया रिसेप्शन से **${phone}** पर कॉल या **लाइव चैट** करें।`,
                actions: [{ label: "डॉक्टर समय पूछें", action: "open_live_chat", style: "primary" }],
                followUps: ["doctors", "timings", "contact"]
              }
            : {
                text: `🤰 **Gynecology & Women's Health**\n\nGynecological consultation services are available at Al-Rahman Hospital. Because visiting specialist schedules vary, please confirm exact timings and doctor qualifications directly with reception at **${phone}** or via our **Live Chat**.`,
                actions: [{ label: "Ask Reception Live", action: "open_live_chat", style: "primary" }],
                followUps: ["doctors", "timings", "contact"]
              }
      },
      {
        id: "speech",
        weight: 1.3,
        keywords: [
          "speech", "therapist", "therapy", "stammer", "voice", "bolne", "hakla", "awaz",
          "स्पीच", "थेरेपी", "बोलने", "हकलाना", "आवाज़"
        ],
        respond: (hi) =>
          hi
            ? {
                text: `🗣️ **स्पीच थेरेपी (Speech Therapy)**\n\nENT विभाग के साथ-साथ हॉस्पिटल में **स्पीच थेरेपी** की सुविधा भी उपलब्ध है — जिसे मरीजों ने गूगल रिव्यू में विशेष रूप से सराहा है। अपॉइंटमेंट स्लॉट की जानकारी के लिए **${phone}** पर संपर्क करें।`,
                followUps: ["ent", "timings", "contact"]
              }
            : {
                text: `🗣️ **Speech Therapy Support**\n\nHighlighted by patient reviews alongside our ENT department, supportive **Speech Therapy** sessions are available. Please call **${phone}** or live-chat reception to book a session slot.`,
                followUps: ["ent", "timings", "contact"]
              }
      },
      {
        id: "neuro_cancer",
        weight: 1.35,
        keywords: [
          "neurology", "neuro", "neurologist", "brain", "nerve", "cancer", "oncology",
          "tumor", "oncologist", "nas", "dimaag", "dimag", "कैंसर", "न्यूरो", "दिमाग", "नस", "ट्यूमर"
        ],
        respond: (hi) =>
          hi
            ? {
                text: `🧠 **न्यूरोलॉजी एवं कैंसर (ऑन्कोलॉजी) परामर्श**\n\nमरीजों की समीक्षाओं के अनुसार यहाँ न्यूरोलॉजी व कैंसर संबंधी परामर्श व मार्गदर्शन उपलब्ध कराया जाता है। चूँकि विशेष डॉक्टर विजिटिंग शेड्यूल पर आते हैं, इसलिए आने से पहले **${phone}** पर या लाइव चैट से पुष्टि ज़रूर करें।`,
                actions: [{ label: "उपलब्धता जांचें", action: "open_live_chat", style: "primary" }],
                followUps: ["doctors", "services", "contact"]
              }
            : {
                text: `🧠 **Neurology & Oncology (Cancer) Guidance**\n\nPatient reviews mention access to Neurology and Cancer-related consultation guidance at Al-Rahman Hospital. Since specialist consultants may visit on specific days, please confirm availability in advance via **${phone}** or Live Chat.`,
                actions: [{ label: "Confirm Availability", action: "open_live_chat", style: "primary" }],
                followUps: ["doctors", "services", "contact"]
              }
      },
      {
        id: "physician_diag",
        weight: 1.2,
        keywords: [
          "physician", "general doctor", "fever", "cold", "cough", "diabetes", "sugar", "bp",
          "blood pressure", "infection", "medicine", "checkup", "diagnostic", "lab", "test",
          "blood test", "report", "bukhar", "sardi", "khansi", "jaanch", "janch", "बुखार",
          "सर्दी", "खांसी", "शुगर", "बीपी", "जांच", "टेस्ट", "ब्लड", "चेकअप", "फिजिशियन"
        ],
        respond: (hi) =>
          hi
            ? {
                text: `🩺 **जनरल फिजिशियन एवं डायग्नोस्टिक्स (जांच सुविधाएं)**\n\n• बुखार, संक्रमण, खांसी-जुकाम, बीपी, शुगर एवं सामान्य बीमारियों का इलाज\n• इन-हाउस क्लिनिकल **डायग्नोस्टिक्स एवं हेल्थ चेकअप पैकेज**\n• ऑपरेशन से पहले आवश्यक जांच और भर्ती मरीजों की निगरानी\n\nकिसी विशेष टेस्ट की उपलब्धता पूछने के लिए **${phone}** पर कॉल करें या लाइव मैसेज भेजें।`,
                followUps: ["services", "timings", "contact"]
              }
            : {
                text: `🩺 **General Physician & Diagnostics**\n\n• General medical care for fever, infections, blood pressure, diabetes & everyday illnesses\n• In-house clinical **diagnostics & health checkup packages**\n• Pre-operative investigations and inpatient monitoring\n\nCall **${phone}** or message reception to ask about specific lab tests or checkup packages.`,
                followUps: ["services", "timings", "contact"]
              }
      },
      {
        id: "services",
        weight: 1.25,
        keywords: [
          "service", "services", "department", "departments", "specialty", "specialties",
          "treatment", "facilities", "facility", "what do you offer", "kya kya hota hai",
          "kya ilaj", "seva", "suvidha", "विभाग", "सेवाएं", "सुविधा", "इलाज", "स्पेशलिटी"
        ],
        respond: (hi) =>
          hi
            ? {
                text: `🏥 **अल-रहमान हॉस्पिटल की प्रमुख सेवाएं एवं विभाग:**\n\n${data.departments.map((d) => `• **${d.titleHi}**`).join("\n")}\n\nसाथ ही **आयुष्मान भारत PM-JAY**, व्हीलचेयर सुविधा एवं डिजिटल पेमेंट (Card/NFC) उपलब्ध हैं। किसी विशेष विभाग के बारे में और जानना चाहते हैं?`,
                followUps: ["ent", "eye", "ayushman", "emergency"]
              }
            : {
                text: `🏥 **Departments & Services at Al-Rahman Hospital:**\n\n${data.departments.map((d) => `• **${d.titleEn}**`).join("\n")}\n\nPlus **Ayushman Bharat PM-JAY** empanelment, wheelchair accessibility, and Card/NFC payments. Would you like details on any specific department?`,
                followUps: ["ent", "eye", "ayushman", "emergency"]
              }
      },
      {
        id: "doctors",
        weight: 1.3,
        keywords: [
          "doctor", "doctors", "dr ", "dr.", "specialist", "faculty", "qualification", "name",
          "kaun doctor", "daktar", "डॉक्टर", "विशेषज्ञ", "नाम", "योग्यता"
        ],
        respond: (hi) =>
          hi
            ? {
                text: `👨‍⚕️ **डॉक्टर एवं विशेषज्ञ टीम**\n\nगूगल पर हॉस्पिटल के व्यक्तिगत डॉक्टरों के नाम सार्वजनिक रूप से सूचीबद्ध नहीं हैं, लेकिन मरीजों ने हमारी **ENT फैकल्टी और सभी डॉक्टरों के इलाज** की बहुत सराहना की है।\n\nहम पारदर्शिता बनाए रखने के लिए कोई काल्पनिक नाम नहीं दिखाते। किसी भी विशेषज्ञ (ENT, नेत्र, स्त्री रोग, फिजिशियन, न्यूरो, कैंसर) का **नाम, योग्यता एवं आज के OPD समय** की सटीक जानकारी के लिए कृपया **${phone}** पर कॉल करें या **लाइव चैट** करें।`,
                actions: [
                  { label: "डॉक्टर समय पूछें (Live Chat)", action: "open_live_chat", style: "primary" },
                  { label: "WhatsApp", href: `https://wa.me/${waDigits}?text=${encodeURIComponent("Namaste, mujhe aaj ke specialist doctors ka naam aur OPD time janna hai.")}`, external: true, style: "whatsapp" }
                ],
                followUps: ["timings", "services", "contact"]
              }
            : {
                text: `👨‍⚕️ **Doctors & Specialist Team**\n\nIndividual doctor names are not publicly listed on the Google profile, though patient reviews consistently praise our **ENT faculty** and medical team. To stay 100% accurate, this website never displays unverified or placeholder names.\n\nFor today's exact **doctor names, qualifications, and visiting schedule**, please call **${phone}** or ask our reception directly via **Live Chat** or **WhatsApp**.`,
                actions: [
                  { label: "Ask Reception Live", action: "open_live_chat", style: "primary" },
                  { label: "WhatsApp", href: `https://wa.me/${waDigits}?text=${encodeURIComponent("Hello, please share today's specialist doctor names and OPD timings.")}`, external: true, style: "whatsapp" }
                ],
                followUps: ["timings", "services", "contact"]
              }
      },
      {
        id: "timings",
        weight: 1.35,
        keywords: [
          "time", "timing", "timings", "hours", "open", "close", "opening", "opd", "24", "night",
          "sunday", "monday", "friday", "today", "kab khulta", "samay", "baje", "raat",
          "समय", "कब", "खुला", "बंद", "रात", "रविवार", "ओपीडी"
        ],
        respond: (hi) =>
          hi
            ? {
                text: `🕒 **समय एवं कार्य अवधि (Timings)**\n\n• **आपातकालीन एवं भर्ती सेवाएं:** **24 घंटे खुला (सोमवार से रविवार)**\n• **सामान्य OPD / वाउचर समय:** सामान्यतः **सुबह 10:00 बजे – रात 10:00 बजे**\n• *नोट:* त्योहारों/छुट्टियों (जैसे क्रिसमस) पर समय भिन्न हो सकता है।\n\nविशेषज्ञ डॉक्टर से मिलने से पहले **${phone}** पर पुष्टि कर लें।`,
                followUps: ["address", "emergency", "contact"]
              }
            : {
                text: `🕒 **Opening Hours & Timings**\n\n• **Emergency & Inpatient Care:** **Open 24 Hours (Monday – Sunday)**\n• **General OPD / Directory Hours:** Typically **10:00 AM – 10:00 PM**\n• *Note:* Hours may differ slightly on major holidays.\n\nPlease confirm specific specialist visiting hours at **${phone}** before traveling.`,
                followUps: ["address", "emergency", "contact"]
              }
      },
      {
        id: "address",
        weight: 1.4,
        keywords: [
          "address", "location", "where", "map", "direction", "reach", "road", "landmark",
          "balrampur", "civil lines", "bus station", "chikni", "plus code", "pincode", "pata",
          "kahan", "kaha", "jagah", "rasta", "पता", "कहाँ", "कहा", "लोकेशन", "मैप", "रास्ता", "बलरामपुर"
        ],
        respond: (hi) =>
          hi
            ? {
                text: `📍 **अल-रहमान हॉस्पिटल का पता एवं लोकेशन**\n\n**पता:** ${id.addressHi}\n**पहचान (Landmark):** ${id.landmarkHi}\n**Plus Code:** \`${id.plusCode}\`\n\nसिविल लाइन्स और बस स्टेशन रोड से यहाँ पहुँचना बेहद आसान है।`,
                actions: [
                  { label: "🗺️ Google Maps दिशा देखें", href: id.googleMapsUrl, external: true, style: "primary" },
                  { label: "🚨 एम्बुलेंस पेज", href: "emergency.html", style: "danger" }
                ],
                followUps: ["timings", "contact", "payments"]
              }
            : {
                text: `📍 **Location & Directions**\n\n**Address:** ${id.addressEn}\n**Landmark:** ${id.landmarkEn}\n**Plus Code:** \`${id.plusCode}\`\n\nEasily accessible from Bus Station Road and Civil Lines, Balrampur.`,
                actions: [
                  { label: "🗺️ Open Google Maps", href: id.googleMapsUrl, external: true, style: "primary" },
                  { label: "🚨 Emergency Page", href: "emergency.html", style: "danger" }
                ],
                followUps: ["timings", "contact", "payments"]
              }
      },
      {
        id: "contact",
        weight: 1.35,
        keywords: [
          "phone", "number", "call", "contact", "whatsapp", "mobile", "helpline", "reception",
          "message", "chat", "sampark", "phon", "नंबर", "फ़ोन", "फोन", "कॉल", "संपर्क", "व्हाट्सएप"
        ],
        respond: (hi) =>
          hi
            ? {
                text: `📞 **संपर्क सूत्र (Phone & WhatsApp)**\n\n• **मुख्य नंबर (24×7):** **${phone}**\n• **अन्य नंबर:** ${alt1} | ${alt2}\n• **WhatsApp:** नीचे दिए बटन से सीधे चैट करें\n• **लाइव चैट:** इस वेबसाइट से सीधे एडमिन को मैसेज भेजकर यहीं जवाब पाएं!`,
                actions: [
                  { label: `📞 कॉल करें: ${phone}`, href: `tel:${id.primaryPhoneRaw}`, style: "primary" },
                  { label: "WhatsApp चैट", href: `https://wa.me/${waDigits}?text=${encodeURIComponent("Namaste Al-Rahman Hospital, mujhe jankari chahiye.")}`, external: true, style: "whatsapp" },
                  { label: "एडमिन से लाइव चैट", action: "open_live_chat", style: "secondary" }
                ],
                followUps: ["address", "timings", "emergency"]
              }
            : {
                text: `📞 **Contact Details**\n\n• **Primary Phone (24×7):** **${phone}**\n• **Alternate Numbers:** ${alt1} | ${alt2}\n• **WhatsApp:** Direct chat via the button below\n• **Live Website Chat:** Message our Admin desk directly & receive live replies here!`,
                actions: [
                  { label: `📞 Call ${phone}`, href: `tel:${id.primaryPhoneRaw}`, style: "primary" },
                  { label: "Open WhatsApp", href: `https://wa.me/${waDigits}?text=${encodeURIComponent("Hello Al-Rahman Hospital, I need information.")}`, external: true, style: "whatsapp" },
                  { label: "Live Chat Admin", action: "open_live_chat", style: "secondary" }
                ],
                followUps: ["address", "timings", "emergency"]
              }
      },
      {
        id: "reviews",
        weight: 1.3,
        keywords: [
          "review", "reviews", "rating", "star", "good", "best", "trusted", "clean", "crowded",
          "feedback", "kaisa hai", "accha", "badiya", "रेटिंग", "रिव्यू", "कैसा", "अच्छा", "समीक्षा"
        ],
        respond: (hi) =>
          hi
            ? {
                text: `⭐ **गूगल रेटिंग एवं मरीजों के विचार**\n\n**रेटिंग:** **${id.rating} / 5** (**${id.reviewCount} गूगल रिव्यू**)\n• 5★: 37 | 4★: 2 | 3★: 1 | 2★: 0 | 1★: 3\n\n**मरीजों ने क्या सराहा:**\n• बलरामपुर में बेहतरीन **ENT सुविधा**\n• **स्वच्छ परिसर** और **कम भीड़** वाला शांत माहौल\n• सहयोगी स्टाफ और अच्छे डॉक्टर\n\n*पारदर्शिता:* कुछ पुराने रिव्यू में रिसेप्शन मार्गदर्शन व एक डॉक्टर की योग्यता बोर्ड पर न लिखे होने का सुझाव भी आया था — जिस पर हम लगातार सुधार कर रहे हैं।`,
                actions: [{ label: "Google पर सभी रिव्यू देखें", href: id.googleShareUrl, external: true, style: "secondary" }],
                followUps: ["about", "ent", "services"]
              }
            : {
                text: `⭐ **Google Rating & Patient Reviews**\n\n**Overall Score:** **${id.rating} / 5** across **${id.reviewCount} public Google reviews**\n• 5★: 37 | 4★: 2 | 3★: 1 | 2★: 0 | 1★: 3\n\n**What patients praise most:**\n• Strong **ENT department & medical services**\n• **Clean premises**, **less crowded**, and supportive staff\n\n*Honesty note:* A few critical reviews requested clearer reception guidance and displayed doctor qualifications, which reception gladly clarifies on call or chat.`,
                actions: [{ label: "View on Google", href: id.googleShareUrl, external: true, style: "secondary" }],
                followUps: ["about", "ent", "services"]
              }
      },
      {
        id: "payments",
        weight: 1.3,
        keywords: [
          "payment", "pay", "card", "credit", "debit", "nfc", "upi", "cash", "wheelchair",
          "parking", "accessible", "ramp", "fee", "fees", "cost", "charge", "price", "bill",
          "paise", "rupay", "kharch", "पेमेंट", "कार्ड", "व्हीलचेयर", "पार्किंग", "फीस", "खर्च", "पैसा"
        ],
        respond: (hi) =>
          hi
            ? {
                text: `💳 **भुगतान, पार्किंग एवं व्हीलचेयर सुविधाएं**\n\n• **स्वीकृत पेमेंट:** क्रेडिट कार्ड, डेबिट कार्ड और NFC मोबाइल पेमेंट (कैश के अतिरिक्त)\n• **व्हीलचेयर सुविधा:** व्हीलचेयर-अनुकूल प्रवेश द्वार एवं पार्किंग उपलब्ध\n• **आयुष्मान भारत:** पात्र इलाज पर कैशलेस सुविधा\n• **फीस / चार्ज:** सामान्य OPD एवं ऑपरेशन शुल्क जांच व विभाग के अनुसार अलग होते हैं। सटीक शुल्क जानने के लिए **${phone}** पर कॉल करें या लाइव चैट करें।`,
                followUps: ["ayushman", "contact", "address"]
              }
            : {
                text: `💳 **Payments, Parking & Accessibility**\n\n• **Payments Accepted:** Credit Cards, Debit Cards & NFC mobile payments\n• **Accessibility:** Wheelchair-accessible entrance & wheelchair-accessible car park\n• **Scheme:** Ayushman Bharat PM-JAY cashless coverage for eligible cases\n• **Consultation / Procedure Fees:** Vary by department and treatment. Please call **${phone}** or ask Admin Live Chat for exact current charges.`,
                followUps: ["ayushman", "contact", "address"]
              }
      },
      {
        id: "about",
        weight: 1.15,
        keywords: [
          "about", "hospital", "overview", "information", "details", "al rahman", "al-rahman",
          "info", "who", "hindi", "poori jankari", "puri jankari", "परिचय", "जानकारी", "हॉस्पिटल", "अस्पताल"
        ],
        respond: (hi) =>
          hi
            ? {
                text: `🏥 **अल-रहमान हॉस्पिटल (Al-Rahman Hospital), बलरामपुर**\n\n${id.shortDescHi}\n\n• **पता:** ${id.addressHi}\n• **समय:** 24 घंटे खुला (सोमवार – रविवार)\n• **मुख्य फ़ोन:** **${phone}**\n• **गूगल रेटिंग:** **${id.rating}★ (${id.reviewCount} रिव्यू)**\n• **सरकारी योजना:** आयुष्मान भारत PM-JAY सूचीबद्ध\n• **प्रमुख विभाग:** ENT, नेत्र रोग, 24×7 इमरजेंसी, सर्जरी, स्त्री रोग, फिजिशियन, स्पीच थेरेपी एवं डायग्नोस्टिक्स।`,
                followUps: ["services", "ayushman", "emergency", "address"]
              }
            : {
                text: `🏥 **Al-Rahman Hospital, Balrampur (UP)**\n\n${id.shortDescEn}\n\n• **Address:** ${id.addressEn}\n• **Hours:** Open 24 Hours (Monday – Sunday)\n• **Phone:** **${phone}**\n• **Google Rating:** **${id.rating}★ (${id.reviewCount} reviews)**\n• **Scheme:** Ayushman Bharat PM-JAY Empanelled\n• **Key Specialties:** ENT, Eye Care, 24×7 Emergency, General & Laparoscopic Surgery, Gynecology, Physician, Speech Therapy & Diagnostics.`,
                followUps: ["services", "ayushman", "emergency", "address"]
              }
      },
      {
        id: "booking_chat",
        weight: 1.2,
        keywords: [
          "appointment", "book", "booking", "slot", "visit", "admin", "reply", "live chat",
          "send message", "अपॉइंटमेंट", "बुक", "मिलना", "एडमिन", "चैट"
        ],
        respond: (hi) =>
          hi
            ? {
                text: `📅 **अपॉइंटमेंट या एडमिन से सीधी बात**\n\nआप तुरंत 3 तरीकों से अपॉइंटमेंट या पूछताछ कर सकते हैं:\n1. **लाइव चैट (इसी वेबसाइट पर):** नीचे **Live Chat** बटन दबाकर मैसेज भेजें — एडमिन तुरंत रिप्लाई करेंगे।\n2. **WhatsApp:** सीधे **${phone}** पर मैसेज भेजें।\n3. **कॉल करें:** **${phone}** (24×7)`,
                actions: [
                  { label: "एडमिन से लाइव चैट करें", action: "open_live_chat", style: "primary" },
                  { label: "WhatsApp करें", href: `https://wa.me/${waDigits}?text=${encodeURIComponent("Namaste, mujhe Al-Rahman Hospital me appointment book karna hai.")}`, external: true, style: "whatsapp" }
                ],
                followUps: ["timings", "services", "address"]
              }
            : {
                text: `📅 **Book Appointment or Chat with Admin**\n\nReach our hospital desk in 3 easy ways:\n1. **Website Live Chat:** Send a message directly to our Admin inbox and receive live replies right here.\n2. **WhatsApp:** Message **${phone}** directly.\n3. **Phone:** Call **${phone}** anytime (24×7).`,
                actions: [
                  { label: "Open Live Chat with Admin", action: "open_live_chat", style: "primary" },
                  { label: "Book on WhatsApp", href: `https://wa.me/${waDigits}?text=${encodeURIComponent("Hello, I would like to book an appointment at Al-Rahman Hospital.")}`, external: true, style: "whatsapp" }
                ],
                followUps: ["timings", "services", "address"]
              }
      }
    ];
  }

  function ask(rawQuery) {
    const data = window.ALRAHMAN_DATA;
    const settings = window.AlRahmanStore ? window.AlRahmanStore.getSettings() : data.identity;
    const query = normalize(rawQuery);
    const isHi = detectHindi(rawQuery);

    if (!query) {
      return {
        intentId: "empty",
        text: isHi
          ? "कृपया अपना सवाल लिखें या नीचे दिए गए त्वरित विकल्प चुनें।"
          : "Please type your question or tap one of the quick prompt buttons below.",
        followUps: ["about", "services", "ayushman", "emergency"]
      };
    }

    const tokens = query.split(" ").filter(Boolean);
    const intents = buildKnowledgeIntents(data, settings);

    const scored = intents
      .map((intent) => ({
        intent,
        score: scoreMatch(query, tokens, intent.keywords, intent.weight)
      }))
      .sort((a, b) => b.score - a.score);

    const best = scored[0];
    const second = scored[1];

    if (!best || best.score < 0.7) {
      const phone = settings.primaryPhone || data.identity.primaryPhone;
      const waDigits = settings.managerWhatsapp || data.identity.primaryPhoneRaw;
      return {
        intentId: "fallback",
        text: isHi
          ? `मुझे इस विषय पर वेबसाइट में सटीक जानकारी नहीं मिली, लेकिन आप **अल-रहमान हॉस्पिटल** से तुरंत जुड़ सकते हैं:\n\n• **पता:** ${data.identity.addressHi}\n• **समय:** 24 घंटे खुला (सोम–रवि)\n• **फ़ोन:** **${phone}**\n\nनीचे दिए विकल्प चुनें या सीधे एडमिन से लाइव चैट करें।`
          : `I couldn't find an exact match on the website for that specific question, so I don't want to guess! Here's how to get an instant verified answer:\n\n• **Call 24×7:** **${phone}**\n• **WhatsApp or Live Chat** our hospital reception desk directly.\n\nOr try tapping one of the quick topics below.`,
        actions: [
          { label: isHi ? "एडमिन से लाइव चैट" : "Live Chat Admin", action: "open_live_chat", style: "primary" },
          { label: "WhatsApp", href: `https://wa.me/${waDigits}?text=${encodeURIComponent(rawQuery)}`, external: true, style: "whatsapp" }
        ],
        followUps: ["services", "ayushman", "address", "emergency"]
      };
    }

    const res = best.intent.respond(isHi);

    // Multi-intent blend when user asks two distinct things (e.g. "ENT timing" or "Ayushman address")
    if (
      second &&
      second.score >= 1.5 &&
      second.intent.id !== best.intent.id &&
      second.intent.id !== "greeting" &&
      best.intent.id !== "greeting" &&
      best.intent.id !== "about"
    ) {
      const sRes = second.intent.respond(isHi);
      if (sRes && sRes.text) {
        const extraLabel = isHi ? "\n\n━━━━━━━━━━━━━━\n" : "\n\n━━━━━━━━━━━━━━\n";
        res.text = res.text + extraLabel + sRes.text;
        const mergedActions = [...(res.actions || [])];
        for (const a of sRes.actions || []) {
          if (!mergedActions.some((x) => x.label === a.label)) mergedActions.push(a);
        }
        res.actions = mergedActions.slice(0, 3);
      }
    }

    return {
      intentId: best.intent.id,
      ...res
    };
  }

  function formatRichText(text) {
    // Safe HTML escape then minimal markdown (**bold**, `code`, newline)
    const escaped = String(text || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");
    return escaped
      .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
      .replace(/`([^`]+)`/g, "<code>$1</code>")
      .replace(/\n/g, "<br>");
  }

  window.AlRahmanAI = {
    ask,
    detectHindi,
    formatRichText
  };
})(window);
