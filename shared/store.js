/**
 * AL-RAHMAN HOSPITAL — Hybrid Real-Time Store
 * Cloud-First: Firebase Firestore (spsir-6f634) for live multi-device real-time sync
 * Graceful Fallback: localStorage + BroadcastChannel if offline or before Console setup.
 */
(function (window) {
  const STORAGE_KEY = "alrahman_hospital_db_v2";
  const CHANNEL_NAME = "alrahman_hospital_live_v2";
  const PATIENT_THREAD_KEY = "alrahman_active_thread_id_v2";
  const PATIENT_EMG_KEY = "alrahman_active_emg_id_v2";

  const channel =
    typeof BroadcastChannel !== "undefined" ? new BroadcastChannel(CHANNEL_NAME) : null;

  const FB = () => window.AlRahmanFirebase || null;
  let cloudState = {
    mode: "local", // "cloud" | "local"
    reason: "",
    uid: null,
    isAdmin: false
  };
  let listeners = [];
  let unsubs = [];
  let memoryCache = null;

  function uid(prefix) {
    return (
      prefix +
      "-" +
      Date.now().toString(36) +
      "-" +
      Math.random().toString(36).slice(2, 6).toUpperCase()
    );
  }

  function formatPhoneDigits(phone) {
    const digits = String(phone || "").replace(/\D/g, "");
    if (!digits) return "";
    if (digits.length === 10) return "91" + digits;
    if (digits.startsWith("0") && digits.length === 11) return "91" + digits.slice(1);
    return digits;
  }

  function defaultSettings() {
    return {
      hospitalName: "Al-Rahman Hospital",
      managerWhatsapp: "918318675558",
      primaryPhone: "+91 83186 75558",
      altPhone1: "+91 92191 52455",
      altPhone2: "+91 96281 31935",
      noticeBannerEn:
        "24×7 Emergency & Ambulance Support Active • Ayushman Bharat PM-JAY Empanelled Hospital",
      noticeBannerHi:
        "24×7 आपातकालीन एवं एम्बुलेंस सेवा सक्रिय • आयुष्मान भारत PM-JAY सूचीबद्ध हॉस्पिटल",
      showNotice: true,
      soundEnabled: true
    };
  }

  function seedDatabase() {
    const now = Date.now();
    const min = 60 * 1000;
    const hr = 60 * min;

    return {
      version: 2,
      settings: defaultSettings(),
      threads: [
        {
          id: "THR-DEMO-101",
          ownerUid: "demo-user-1",
          patientName: "Farhan Ahmad (Sample)",
          phone: "+91 98390 12456",
          topic: "Ayushman Bharat / Eye Surgery",
          status: "open",
          isSample: true,
          unreadAdmin: 1,
          unreadPatient: 0,
          lastMessage: "Shukriya! Kal subah 10:30 baje aa sakte hain checkup ke liye?",
          createdAt: now - 38 * min,
          updatedAt: now - 14 * min,
          messages: [
            {
              id: "M-101-1",
              sender: "patient",
              senderUid: "demo-user-1",
              text: "Assalam Alaikum, kya motiyabind (cataract) operation ke liye Ayushman Bharat card yahan manya hai?",
              timestamp: now - 38 * min
            },
            {
              id: "M-101-2",
              sender: "admin",
              senderUid: "demo-admin",
              text: "Walaikum Assalam! Ji haan, Al-Rahman Hospital Ayushman Bharat PM-JAY ke antargat empanelled hai. Kripya Ayushman Card, Aadhaar Card aur purane reports lekar reception par milein.",
              timestamp: now - 25 * min
            },
            {
              id: "M-101-3",
              sender: "patient",
              senderUid: "demo-user-1",
              text: "Shukriya! Kal subah 10:30 baje aa sakte hain checkup ke liye?",
              timestamp: now - 14 * min
            }
          ]
        },
        {
          id: "THR-DEMO-102",
          ownerUid: "demo-user-2",
          patientName: "Pooja Verma (Sample)",
          phone: "+91 94150 88210",
          topic: "ENT Care (Ear, Nose & Throat)",
          status: "open",
          isSample: true,
          unreadAdmin: 1,
          unreadPatient: 0,
          lastMessage: "Hello, I want to consult the ENT specialist for recurring sinus and throat pain.",
          createdAt: now - 2.5 * hr,
          updatedAt: now - 52 * min,
          messages: [
            {
              id: "M-102-1",
              sender: "patient",
              senderUid: "demo-user-2",
              text: "Hello, I want to consult the ENT specialist for recurring sinus and throat pain. What is today's OPD timing?",
              timestamp: now - 52 * min
            }
          ]
        }
      ],
      emergencies: [
        {
          id: "EMG-DEMO-201",
          ownerUid: "demo-user-3",
          patientName: "Suresh Kumar (Sample)",
          phone: "+91 97920 55123",
          type: "Ambulance Required",
          priority: "Critical",
          address: "Near Tulsipur Road Crossing, Balrampur",
          notes: "Elderly patient experiencing sudden dizziness and weakness.",
          gpsLat: 27.4312,
          gpsLng: 82.1815,
          mapsUrl: "https://www.google.com/maps?q=27.4312,82.1815",
          status: "dispatched",
          isSample: true,
          createdAt: now - 95 * min,
          updatedAt: now - 70 * min
        }
      ]
    };
  }

  function loadLocal() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        const seeded = seedDatabase();
        localStorage.setItem(STORAGE_KEY, JSON.stringify(seeded));
        return seeded;
      }
      const parsed = JSON.parse(raw);
      parsed.settings = { ...defaultSettings(), ...(parsed.settings || {}) };
      parsed.threads = Array.isArray(parsed.threads) ? parsed.threads : [];
      parsed.emergencies = Array.isArray(parsed.emergencies) ? parsed.emergencies : [];
      return parsed;
    } catch (e) {
      return seedDatabase();
    }
  }

  function getDbSnapshot() {
    if (!memoryCache) memoryCache = loadLocal();
    return memoryCache;
  }

  function persistLocal(db) {
    memoryCache = db;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
    } catch (e) {}
  }

  function emit(eventType, meta) {
    const payload = {
      type: eventType || "update",
      meta: meta || {},
      cloudState: { ...cloudState },
      timestamp: Date.now()
    };
    window.dispatchEvent(new CustomEvent("alrahman:db", { detail: payload }));
    if (channel && cloudState.mode === "local") {
      try {
        channel.postMessage(payload);
      } catch (e) {}
    }
  }

  function save(db, meta) {
    persistLocal(db);
    emit(meta && meta.type, meta);
    return db;
  }

  function load() {
    return getDbSnapshot();
  }

  function subscribe(callback) {
    listeners.push(callback);
    const onLocal = (e) => callback(e.detail || { type: "update" });
    const onStorage = (e) => {
      if (e.key === STORAGE_KEY && cloudState.mode === "local") {
        memoryCache = loadLocal();
        callback({ type: "storage", cloudState: { ...cloudState } });
      }
    };
    window.addEventListener("alrahman:db", onLocal);
    window.addEventListener("storage", onStorage);
    const onBC = (e) => {
      if (cloudState.mode === "local") {
        memoryCache = loadLocal();
        callback(e.data || { type: "broadcast" });
      }
    };
    if (channel) channel.addEventListener("message", onBC);
    return () => {
      window.removeEventListener("alrahman:db", onLocal);
      window.removeEventListener("storage", onStorage);
      if (channel) channel.removeEventListener("message", onBC);
    };
  }

  function clearCloudListeners() {
    while (unsubs.length) {
      const u = unsubs.pop();
      try { u(); } catch (e) {}
    }
  }

  function getCloudState() {
    return { ...cloudState };
  }

  /**
   * Initialize Firebase Firestore real-time mode for PATIENT pages (index.html / emergency.html)
   */
  async function initPatientCloud() {
    const fb = FB();
    if (!fb || !fb.isReady()) {
      cloudState = { mode: "local", reason: "Firebase SDK unavailable", uid: null, isAdmin: false };
      emit("cloud_status", cloudState);
      return cloudState;
    }

    // 1. Public settings listener (works even before Anonymous Auth)
    try {
      const sUnsub = fb.db.collection("settings").doc("public").onSnapshot(
        (snap) => {
          if (snap.exists) {
            const cur = getDbSnapshot();
            cur.settings = { ...defaultSettings(), ...snap.data() };
            persistLocal(cur);
            emit("settings_updated", { source: "cloud" });
          }
        },
        () => {}
      );
      unsubs.push(sUnsub);
    } catch (e) {}

    // 2. Anonymous Auth so patient strictly owns ONLY their own chat & emergency records
    const user = await fb.ensurePatientAuth();
    if (!user) {
      cloudState = {
        mode: "local",
        reason: "Enable Anonymous sign-in in Firebase Console for cross-device live chat.",
        uid: null,
        isAdmin: false
      };
      emit("cloud_status", cloudState);
      return cloudState;
    }

    cloudState = { mode: "cloud", reason: "Connected to Firebase spsir-6f634", uid: user.uid, isAdmin: false };
    emit("cloud_status", cloudState);

    // Attach live listeners to patient's active thread & emergency if saved
    watchActivePatientThread();
    watchActivePatientEmergency();
    return cloudState;
  }

  let activeThreadUnsub = null;
  let activeMsgsUnsub = null;
  function watchActivePatientThread() {
    const fb = FB();
    if (activeThreadUnsub) { try { activeThreadUnsub(); } catch (e) {} activeThreadUnsub = null; }
    if (activeMsgsUnsub) { try { activeMsgsUnsub(); } catch (e) {} activeMsgsUnsub = null; }
    if (cloudState.mode !== "cloud" || !fb || !fb.isReady()) return;

    const tid = getActivePatientThreadId();
    if (!tid) return;

    const ref = fb.db.collection("chat_threads").doc(tid);
    activeThreadUnsub = ref.onSnapshot(
      (snap) => {
        if (!snap.exists) return;
        const data = { id: snap.id, ...snap.data() };
        const cur = getDbSnapshot();
        const existing = cur.threads.find((t) => t.id === tid);
        data.messages = existing ? existing.messages : [];
        cur.threads = [data, ...cur.threads.filter((t) => t.id !== tid)];
        persistLocal(cur);
        emit("thread_status", { threadId: tid, source: "cloud" });
      },
      (err) => console.warn("[Thread watch]", err && err.code)
    );

    let firstSnap = true;
    activeMsgsUnsub = ref
      .collection("messages")
      .orderBy("timestamp", "asc")
      .onSnapshot(
        (qs) => {
          const msgs = qs.docs.map((d) => ({ id: d.id, ...d.data() }));
          const cur = getDbSnapshot();
          let thread = cur.threads.find((t) => t.id === tid);
          const prevCount = thread ? (thread.messages || []).length : 0;
          if (!thread) {
            thread = { id: tid, ownerUid: cloudState.uid, patientName: "You", status: "open", messages: msgs };
            cur.threads.unshift(thread);
          } else {
            thread.messages = msgs;
          }
          persistLocal(cur);
          const last = msgs[msgs.length - 1];
          if (!firstSnap && msgs.length > prevCount && last && last.sender === "admin") {
            emit("admin_reply", { threadId: tid, source: "cloud" });
          } else {
            emit("thread_messages", { threadId: tid, source: "cloud" });
          }
          firstSnap = false;
        },
        (err) => console.warn("[Messages watch]", err && err.code)
      );
  }

  let activeEmgUnsub = null;
  function watchActivePatientEmergency(emgId) {
    const fb = FB();
    if (emgId) localStorage.setItem(PATIENT_EMG_KEY, emgId);
    const id = emgId || localStorage.getItem(PATIENT_EMG_KEY);
    if (activeEmgUnsub) { try { activeEmgUnsub(); } catch (e) {} activeEmgUnsub = null; }
    if (!id || cloudState.mode !== "cloud" || !fb || !fb.isReady()) return;

    activeEmgUnsub = fb.db
      .collection("emergencies")
      .doc(id)
      .onSnapshot(
        (snap) => {
          if (!snap.exists) return;
          const item = { id: snap.id, ...snap.data() };
          const cur = getDbSnapshot();
          cur.emergencies = [item, ...cur.emergencies.filter((e) => e.id !== id)];
          persistLocal(cur);
          emit("emergency_status", { emergencyId: id, status: item.status, source: "cloud" });
        },
        () => {}
      );
  }

  /**
   * Initialize Firebase Firestore real-time mode for VERIFIED ADMIN (admin/index.html)
   */
  const adminMsgUnsubs = {};
  function initAdminCloud(user) {
    clearCloudListeners();
    Object.keys(adminMsgUnsubs).forEach((k) => {
      try { adminMsgUnsubs[k](); } catch (e) {}
      delete adminMsgUnsubs[k];
    });

    const fb = FB();
    if (!fb || !fb.isReady() || !user) {
      cloudState = { mode: "local", reason: "Demo preview mode", uid: null, isAdmin: false };
      emit("cloud_status", cloudState);
      return cloudState;
    }

    cloudState = { mode: "cloud", reason: "Verified Admin Live Sync (spsir-6f634)", uid: user.uid, isAdmin: true };
    // Start fresh cloud view cache (don't mix stale sample threads into real live inbox)
    memoryCache = { version: 2, settings: defaultSettings(), threads: [], emergencies: [] };
    emit("cloud_status", cloudState);

    // 1. Settings
    unsubs.push(
      fb.db.collection("settings").doc("public").onSnapshot(
        (snap) => {
          if (snap.exists) {
            memoryCache.settings = { ...defaultSettings(), ...snap.data() };
            emit("settings_updated", { source: "cloud" });
          }
        },
        () => {}
      )
    );

    // 2. All Chat Threads
    let initialThreads = true;
    unsubs.push(
      fb.db.collection("chat_threads").orderBy("updatedAt", "desc").onSnapshot(
        (qs) => {
          const prevMap = {};
          memoryCache.threads.forEach((t) => { prevMap[t.id] = t; });

          let newPatientMsg = null;
          memoryCache.threads = qs.docs.map((docSnap) => {
            const d = docSnap.data();
            const prev = prevMap[docSnap.id];
            if (!initialThreads && d.unreadAdmin > (prev ? prev.unreadAdmin || 0 : 0)) {
              newPatientMsg = d.patientName || "Patient";
            }
            // Subscribe to subcollection messages once per thread
            if (!adminMsgUnsubs[docSnap.id]) {
              adminMsgUnsubs[docSnap.id] = fb.db
                .collection("chat_threads")
                .doc(docSnap.id)
                .collection("messages")
                .orderBy("timestamp", "asc")
                .onSnapshot((mqs) => {
                  const msgs = mqs.docs.map((m) => ({ id: m.id, ...m.data() }));
                  const found = memoryCache.threads.find((x) => x.id === docSnap.id);
                  if (found) found.messages = msgs;
                  emit("thread_messages", { threadId: docSnap.id, source: "cloud" });
                }, () => {});
            }
            return {
              id: docSnap.id,
              ...d,
              messages: prev ? prev.messages || [] : []
            };
          });

          if (newPatientMsg) {
            emit("patient_message", { patientName: newPatientMsg, source: "cloud" });
          } else {
            emit("threads_synced", { source: "cloud" });
          }
          initialThreads = false;
        },
        (err) => {
          console.warn("[Admin threads]", err && err.code, err && err.message);
          emit("cloud_error", { error: fb.formatError(err) });
        }
      )
    );

    // 3. All Emergencies
    let initialEm = true;
    unsubs.push(
      fb.db.collection("emergencies").orderBy("createdAt", "desc").onSnapshot(
        (qs) => {
          const prevIds = new Set(memoryCache.emergencies.map((e) => e.id));
          let added = null;
          memoryCache.emergencies = qs.docs.map((d) => {
            const item = { id: d.id, ...d.data() };
            if (!initialEm && !prevIds.has(item.id) && item.status === "pending") {
              added = item;
            }
            return item;
          });
          if (added) emit("emergency_created", { emergency: added, source: "cloud" });
          else emit("emergencies_synced", { source: "cloud" });
          initialEm = false;
        },
        (err) => console.warn("[Admin emergencies]", err && err.code)
      )
    );

    return cloudState;
  }

  function enableLocalDemoMode() {
    clearCloudListeners();
    cloudState = { mode: "local", reason: "Local Demo Preview Mode", uid: null, isAdmin: false };
    memoryCache = loadLocal();
    emit("cloud_status", cloudState);
  }

  function getSettings() {
    return getDbSnapshot().settings || defaultSettings();
  }

  async function updateSettings(partial) {
    const clean = { ...partial };
    if (clean.managerWhatsapp) clean.managerWhatsapp = formatPhoneDigits(clean.managerWhatsapp);
    const cur = getDbSnapshot();
    cur.settings = { ...cur.settings, ...clean, updatedAt: Date.now() };
    delete cur.settings.adminPin;

    const fb = FB();
    if (cloudState.mode === "cloud" && cloudState.isAdmin && fb && fb.isReady()) {
      await fb.db.collection("settings").doc("public").set(cur.settings, { merge: true });
      emit("settings_updated", { source: "cloud" });
      return cur.settings;
    }
    save(cur, { type: "settings_updated" });
    return cur.settings;
  }

  function getActivePatientThreadId() {
    return localStorage.getItem(PATIENT_THREAD_KEY) || null;
  }

  function setActivePatientThreadId(id) {
    if (id) localStorage.setItem(PATIENT_THREAD_KEY, id);
    else localStorage.removeItem(PATIENT_THREAD_KEY);
    if (id && cloudState.mode === "cloud") watchActivePatientThread();
  }

  async function createOrAppendPatientMessage({ patientName, phone, topic, text, threadId }) {
    const now = Date.now();
    const cleanText = String(text || "").trim().slice(0, 3000);
    if (!cleanText) throw new Error("Message cannot be empty");

    const fb = FB();
    if (cloudState.mode === "cloud" && fb && fb.isReady() && cloudState.uid) {
      let tid = threadId || getActivePatientThreadId();
      const isNew = !tid;
      if (isNew) tid = uid("THR");

      const tRef = fb.db.collection("chat_threads").doc(tid);
      const cur = getDbSnapshot();
      const existing = cur.threads.find((t) => t.id === tid);

      if (isNew) {
        const docData = {
          ownerUid: cloudState.uid,
          patientName: String(patientName || "Website Visitor").trim().slice(0, 120),
          phone: String(phone || "").trim().slice(0, 30),
          topic: String(topic || "General Inquiry").trim().slice(0, 120),
          status: "open",
          unreadAdmin: 1,
          unreadPatient: 0,
          lastMessage: cleanText.slice(0, 2000),
          isSample: false,
          createdAt: now,
          updatedAt: now
        };
        await tRef.set(docData);
      } else {
        const inc = window.firebase && window.firebase.firestore && window.firebase.firestore.FieldValue
          ? window.firebase.firestore.FieldValue.increment(1)
          : ((existing && existing.unreadAdmin) || 0) + 1;
        const updateData = {
          status: "open",
          unreadAdmin: inc,
          lastMessage: cleanText.slice(0, 2000),
          updatedAt: now
        };
        if (patientName) updateData.patientName = String(patientName).trim().slice(0, 120);
        if (phone) updateData.phone = String(phone).trim().slice(0, 30);
        if (topic) updateData.topic = String(topic).trim().slice(0, 120);
        await tRef.update(updateData);
      }

      const msgId = uid("MSG");
      const msgData = {
        sender: "patient",
        senderUid: cloudState.uid,
        text: cleanText,
        timestamp: now
      };
      await tRef.collection("messages").doc(msgId).set(msgData);
      setActivePatientThreadId(tid);
      return { thread: { id: tid }, msg: { id: msgId, ...msgData } };
    }

    // Local fallback
    const db = getDbSnapshot();
    let thread = threadId ? db.threads.find((t) => t.id === threadId) : null;
    if (!thread) {
      thread = {
        id: uid("THR"),
        ownerUid: "local",
        patientName: (patientName || "Website Visitor").trim(),
        phone: (phone || "").trim(),
        topic: (topic || "General Inquiry").trim(),
        status: "open",
        isSample: false,
        unreadAdmin: 0,
        unreadPatient: 0,
        lastMessage: cleanText,
        createdAt: now,
        updatedAt: now,
        messages: []
      };
      db.threads.unshift(thread);
    } else {
      if (patientName) thread.patientName = patientName.trim();
      if (phone) thread.phone = phone.trim();
      if (topic) thread.topic = topic.trim();
      thread.status = "open";
    }
    const msg = { id: uid("MSG"), sender: "patient", senderUid: "local", text: cleanText, timestamp: now };
    thread.messages.push(msg);
    thread.unreadAdmin = (thread.unreadAdmin || 0) + 1;
    thread.lastMessage = cleanText;
    thread.updatedAt = now;
    db.threads = [thread, ...db.threads.filter((t) => t.id !== thread.id)];
    setActivePatientThreadId(thread.id);
    save(db, { type: "patient_message", threadId: thread.id, patientName: thread.patientName });
    return { thread, msg };
  }

  async function sendAdminReply(threadId, text) {
    const now = Date.now();
    const cleanText = String(text || "").trim().slice(0, 3000);
    if (!cleanText) return null;

    const fb = FB();
    if (cloudState.mode === "cloud" && cloudState.isAdmin && fb && fb.isReady()) {
      const tRef = fb.db.collection("chat_threads").doc(threadId);
      const existing = memoryCache.threads.find((t) => t.id === threadId);
      const msgId = uid("ADM");
      await tRef.collection("messages").doc(msgId).set({
        sender: "admin",
        senderUid: cloudState.uid,
        text: cleanText,
        timestamp: now
      });
      const inc = window.firebase && window.firebase.firestore && window.firebase.firestore.FieldValue
        ? window.firebase.firestore.FieldValue.increment(1)
        : ((existing && existing.unreadPatient) || 0) + 1;
      await tRef.update({
        unreadAdmin: 0,
        unreadPatient: inc,
        lastMessage: cleanText.slice(0, 2000),
        status: "open",
        updatedAt: now
      });
      return { threadId, msgId };
    }

    const db = getDbSnapshot();
    const thread = db.threads.find((t) => t.id === threadId);
    if (!thread) return null;
    const msg = { id: uid("ADM"), sender: "admin", senderUid: "local-admin", text: cleanText, timestamp: now };
    thread.messages.push(msg);
    thread.unreadPatient = (thread.unreadPatient || 0) + 1;
    thread.unreadAdmin = 0;
    thread.lastMessage = cleanText;
    thread.status = "open";
    thread.updatedAt = now;
    db.threads = [thread, ...db.threads.filter((t) => t.id !== thread.id)];
    save(db, { type: "admin_reply", threadId });
    return { thread, msg };
  }

  async function markThreadRead(threadId, role) {
    const fb = FB();
    if (cloudState.mode === "cloud" && fb && fb.isReady()) {
      const t = getDbSnapshot().threads.find((x) => x.id === threadId);
      if (!t) return;
      if (role === "admin" && t.unreadAdmin > 0) {
        await fb.db.collection("chat_threads").doc(threadId).update({ unreadAdmin: 0 }).catch(() => {});
      } else if (role === "patient" && t.unreadPatient > 0) {
        await fb.db.collection("chat_threads").doc(threadId).update({ unreadPatient: 0 }).catch(() => {});
      }
      return;
    }

    const db = getDbSnapshot();
    const thread = db.threads.find((t) => t.id === threadId);
    if (!thread) return;
    let changed = false;
    if (role === "admin" && thread.unreadAdmin > 0) { thread.unreadAdmin = 0; changed = true; }
    if (role === "patient" && thread.unreadPatient > 0) { thread.unreadPatient = 0; changed = true; }
    if (changed) save(db, { type: "thread_read", threadId, role });
  }

  async function setThreadStatus(threadId, status) {
    const fb = FB();
    if (cloudState.mode === "cloud" && cloudState.isAdmin && fb && fb.isReady()) {
      await fb.db.collection("chat_threads").doc(threadId).update({ status, updatedAt: Date.now() });
      return;
    }
    const db = getDbSnapshot();
    const thread = db.threads.find((t) => t.id === threadId);
    if (!thread) return;
    thread.status = status;
    thread.updatedAt = Date.now();
    save(db, { type: "thread_status", threadId, status });
  }

  async function deleteThread(threadId) {
    const fb = FB();
    if (cloudState.mode === "cloud" && cloudState.isAdmin && fb && fb.isReady()) {
      const tRef = fb.db.collection("chat_threads").doc(threadId);
      const msgs = await tRef.collection("messages").get();
      const batch = fb.db.batch();
      msgs.docs.forEach((d) => batch.delete(d.ref));
      batch.delete(tRef);
      await batch.commit();
      if (adminMsgUnsubs[threadId]) {
        try { adminMsgUnsubs[threadId](); } catch (e) {}
        delete adminMsgUnsubs[threadId];
      }
      return;
    }
    const db = getDbSnapshot();
    db.threads = db.threads.filter((t) => t.id !== threadId);
    save(db, { type: "thread_deleted", threadId });
  }

  async function createEmergencyRequest(payload) {
    const now = Date.now();
    const req = {
      id: uid("EMG"),
      ownerUid: cloudState.uid || "local",
      patientName: String(payload.patientName || "Emergency Patient").trim().slice(0, 120),
      phone: String(payload.phone || "").trim().slice(0, 30),
      type: String(payload.type || "Ambulance Required").trim().slice(0, 100),
      priority: payload.priority === "Urgent" ? "Urgent" : "Critical",
      address: String(payload.address || "").trim().slice(0, 500),
      notes: String(payload.notes || "").trim().slice(0, 1000),
      gpsLat: typeof payload.gpsLat === "number" ? payload.gpsLat : null,
      gpsLng: typeof payload.gpsLng === "number" ? payload.gpsLng : null,
      mapsUrl: String(payload.mapsUrl || "").slice(0, 300),
      status: "pending",
      isSample: false,
      createdAt: now,
      updatedAt: now
    };

    const fb = FB();
    if (cloudState.mode === "cloud" && fb && fb.isReady() && cloudState.uid) {
      const { id, ...docData } = req;
      await fb.db.collection("emergencies").doc(id).set(docData);
      watchActivePatientEmergency(id);
      return req;
    }

    const db = getDbSnapshot();
    db.emergencies.unshift(req);
    save(db, { type: "emergency_created", emergencyId: req.id, emergency: req });
    return req;
  }

  async function updateEmergencyStatus(emergencyId, status) {
    const fb = FB();
    if (cloudState.mode === "cloud" && cloudState.isAdmin && fb && fb.isReady()) {
      await fb.db.collection("emergencies").doc(emergencyId).update({ status, updatedAt: Date.now() });
      return;
    }
    const db = getDbSnapshot();
    const item = db.emergencies.find((e) => e.id === emergencyId);
    if (!item) return;
    item.status = status;
    item.updatedAt = Date.now();
    save(db, { type: "emergency_status", emergencyId, status });
  }

  async function deleteEmergency(emergencyId) {
    const fb = FB();
    if (cloudState.mode === "cloud" && cloudState.isAdmin && fb && fb.isReady()) {
      await fb.db.collection("emergencies").doc(emergencyId).delete();
      return;
    }
    const db = getDbSnapshot();
    db.emergencies = db.emergencies.filter((e) => e.id !== emergencyId);
    save(db, { type: "emergency_deleted", emergencyId });
  }

  async function seedSampleDataToCloud() {
    const fb = FB();
    if (cloudState.mode !== "cloud" || !cloudState.isAdmin || !fb || !fb.isReady()) {
      resetDemoData();
      return;
    }
    const sample = seedDatabase();
    await fb.db.collection("settings").doc("public").set({ ...sample.settings, updatedAt: Date.now() }, { merge: true });
    for (const t of sample.threads) {
      const { id, messages, ...tData } = t;
      tData.ownerUid = cloudState.uid;
      await fb.db.collection("chat_threads").doc(id).set(tData, { merge: true });
      for (const m of messages) {
        const { id: mid, ...mData } = m;
        mData.senderUid = m.sender === "admin" ? cloudState.uid : cloudState.uid;
        await fb.db.collection("chat_threads").doc(id).collection("messages").doc(mid).set(mData, { merge: true });
      }
    }
    for (const em of sample.emergencies) {
      const { id, ...emData } = em;
      emData.ownerUid = cloudState.uid;
      emData.status = "pending";
      await fb.db.collection("emergencies").doc(id).set(emData, { merge: true });
    }
  }

  function buildWhatsappUrl(phoneOrNumber, message) {
    const digits = formatPhoneDigits(phoneOrNumber || getSettings().managerWhatsapp || "918318675558");
    return `https://wa.me/${digits}?text=${encodeURIComponent(message || "")}`;
  }

  function buildEmergencyWhatsappText(req) {
    const timeStr = new Date(req.createdAt).toLocaleString("en-IN", {
      dateStyle: "medium",
      timeStyle: "short"
    });
    const lines = [
      "🚨 *URGENT HOSPITAL EMERGENCY ALERT*",
      "🏥 *Al-Rahman Hospital, Balrampur*",
      "━━━━━━━━━━━━━━━━━━━━",
      `🆔 Request ID: *${req.id}*`,
      `⚠️ Type: *${req.type}*`,
      `🔴 Priority: *${String(req.priority || "Critical").toUpperCase()}*`,
      `👤 Patient: *${req.patientName}*`,
      `📞 Contact: *${req.phone}*`,
      `📍 Pickup Address: ${req.address || "Not specified"}`
    ];
    if (req.mapsUrl) lines.push(`🗺️ Live GPS Map: ${req.mapsUrl}`);
    if (req.notes) lines.push(`📝 Condition / Notes: ${req.notes}`);
    lines.push(`🕒 Time: ${timeStr}`);
    lines.push("━━━━━━━━━━━━━━━━━━━━");
    lines.push("Please acknowledge & dispatch ambulance immediately!");
    return lines.join("\n");
  }

  function playAlertTone(kind) {
    try {
      if (getSettings().soundEnabled === false) return;
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const now = ctx.currentTime;
      const beep = (freq, start, dur, vol) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = kind === "emergency" ? "sawtooth" : "sine";
        osc.frequency.setValueAtTime(freq, start);
        gain.gain.setValueAtTime(vol, start);
        gain.gain.exponentialRampToValueAtTime(0.001, start + dur);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(start);
        osc.stop(start + dur);
      };
      if (kind === "emergency") {
        beep(880, now, 0.18, 0.14);
        beep(660, now + 0.22, 0.18, 0.14);
        beep(880, now + 0.44, 0.24, 0.16);
      } else {
        beep(587.33, now, 0.12, 0.08);
        beep(880, now + 0.13, 0.16, 0.09);
      }
    } catch (e) {}
  }

  function resetDemoData() {
    const seeded = seedDatabase();
    save(seeded, { type: "reset" });
    return seeded;
  }

  function clearMessagesAndEmergencies() {
    const db = getDbSnapshot();
    db.threads = [];
    db.emergencies = [];
    save(db, { type: "cleared" });
    return db;
  }

  function exportBackup() {
    return JSON.stringify(getDbSnapshot(), null, 2);
  }

  function importBackup(jsonText) {
    const parsed = JSON.parse(jsonText);
    if (!parsed || typeof parsed !== "object" || !parsed.settings) {
      throw new Error("Invalid backup file format");
    }
    parsed.threads = Array.isArray(parsed.threads) ? parsed.threads : [];
    parsed.emergencies = Array.isArray(parsed.emergencies) ? parsed.emergencies : [];
    save(parsed, { type: "imported" });
    return parsed;
  }

  function formatRelativeTime(ts) {
    const diff = Date.now() - ts;
    const sec = Math.floor(diff / 1000);
    if (sec < 45) return "Just now";
    const min = Math.floor(sec / 60);
    if (min < 60) return `${min}m ago`;
    const hr = Math.floor(min / 60);
    if (hr < 24) return `${hr}h ago`;
    return new Date(ts).toLocaleDateString("en-IN", { day: "numeric", month: "short" });
  }

  function formatClock(ts) {
    return new Date(ts).toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit" });
  }

  window.AlRahmanStore = {
    load,
    save,
    subscribe,
    getCloudState,
    initPatientCloud,
    initAdminCloud,
    enableLocalDemoMode,
    seedSampleDataToCloud,
    getSettings,
    updateSettings,
    getActivePatientThreadId,
    setActivePatientThreadId,
    createOrAppendPatientMessage,
    sendAdminReply,
    markThreadRead,
    setThreadStatus,
    deleteThread,
    createEmergencyRequest,
    updateEmergencyStatus,
    deleteEmergency,
    buildWhatsappUrl,
    buildEmergencyWhatsappText,
    formatPhoneDigits,
    playAlertTone,
    resetDemoData,
    clearMessagesAndEmergencies,
    exportBackup,
    importBackup,
    formatRelativeTime,
    formatClock
  };
})(window);
