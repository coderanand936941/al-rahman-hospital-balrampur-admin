/**
 * AL-RAHMAN HOSPITAL — Bulletproof Hybrid Real-Time Store
 * Cloud-First: Firebase Firestore (spsir-6f634) for live multi-device real-time sync
 * Fixes:
 *   - Awaits Anonymous Auth promise before every patient write (no race conditions)
 *   - Atomic writeBatch when creating new chat_threads + first message
 *   - Auto-recovers if a saved local threadId is stale/deleted/owned by another UID
 *   - Uses safe toMs() timestamp normalization + client-side sort fallback (never drops docs)
 *   - Surfaces exact Firestore errors & truthful { synced: 'cloud' | 'local' } status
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
    mode: "connecting", // "connecting" | "cloud" | "local"
    reason: "",
    errorCode: "",
    uid: null,
    isAdmin: false,
    lastSyncAt: 0
  };
  let patientCloudPromise = null;
  let unsubs = [];
  const adminMsgUnsubs = {};
  let memoryCache = null;

  function toMs(val) {
    if (!val) return Date.now();
    if (typeof val === "number" && Number.isFinite(val)) return val;
    if (typeof val.toMillis === "function") return val.toMillis();
    if (val.seconds) return val.seconds * 1000;
    const parsed = Date.parse(val);
    return Number.isFinite(parsed) ? parsed : Date.now();
  }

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
              text: "Walaikum Assalam! Ji haan, Al-Rahman Hospital Ayushman Bharat PM-JAY ke antargat empanelled hai.",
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
          status: "pending",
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
    const onLocal = (e) => callback(e.detail || { type: "update" });
    const onStorage = (e) => {
      if (e.key === STORAGE_KEY && cloudState.mode === "local") {
        memoryCache = loadLocal();
        callback({ type: "storage", cloudState: { ...cloudState } });
      }
    };
    const onBC = (e) => {
      if (cloudState.mode === "local") {
        memoryCache = loadLocal();
        callback(e.data || { type: "broadcast" });
      }
    };
    window.addEventListener("alrahman:db", onLocal);
    window.addEventListener("storage", onStorage);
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
    Object.keys(adminMsgUnsubs).forEach((k) => {
      try { adminMsgUnsubs[k](); } catch (e) {}
      delete adminMsgUnsubs[k];
    });
  }

  function getCloudState() {
    return { ...cloudState };
  }

  /**
   * Patient Firebase Cloud initialization — cached promise + clean retry
   */
  async function initPatientCloud(forceRetry = false) {
    if (patientCloudPromise && !forceRetry) return patientCloudPromise;

    patientCloudPromise = (async () => {
      const fb = FB();
      if (!fb || !fb.isReady()) {
        cloudState = {
          mode: "local",
          reason: "Firebase SDK failed to load. Check internet connection.",
          errorCode: "sdk-missing",
          uid: null,
          isAdmin: false,
          lastSyncAt: 0
        };
        emit("cloud_status", cloudState);
        return cloudState;
      }

      // 1. Public settings listener (works even without Anonymous Auth)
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
          (err) => console.warn("[Public settings]", err && err.code)
        );
        unsubs.push(sUnsub);
      } catch (e) {}

      // 2. Keep existing Google user if already signed in; otherwise Anonymous Auth
      let user = fb.auth.currentUser;
      if (!user) {
        try {
          const cred = await fb.auth.signInAnonymously();
          user = cred.user;
        } catch (err) {
          const code = (err && err.code) || "auth-error";
          cloudState = {
            mode: "local",
            reason:
              code === "auth/operation-not-allowed" || code === "auth/admin-restricted-operation"
                ? "Enable 'Anonymous' in Firebase Console → Authentication → Sign-in method so patient messages reach Admin live!"
                : fb.formatError(err),
            errorCode: code,
            uid: null,
            isAdmin: false,
            lastSyncAt: 0
          };
          console.warn("[Al-Rahman Patient Auth]", code, err && err.message);
          emit("cloud_status", cloudState);
          return cloudState;
        }
      }

      cloudState = {
        mode: "cloud",
        reason: "Connected live to Firebase (spsir-6f634)",
        errorCode: "",
        uid: user.uid,
        isAdmin: false,
        lastSyncAt: Date.now()
      };
      emit("cloud_status", cloudState);

      watchActivePatientThread();
      watchActivePatientEmergency();
      return cloudState;
    })();

    return patientCloudPromise;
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
        data.createdAt = toMs(data.createdAt);
        data.updatedAt = toMs(data.updatedAt);
        const cur = getDbSnapshot();
        const existing = cur.threads.find((t) => t.id === tid);
        data.messages = existing ? existing.messages : [];
        cur.threads = [data, ...cur.threads.filter((t) => t.id !== tid)];
        persistLocal(cur);
        emit("thread_status", { threadId: tid, source: "cloud" });
      },
      (err) => {
        console.warn("[Thread watch]", err && err.code);
        // If stale thread owned by a previous anonymous UID, reset cleanly so next send creates a fresh thread
        if (err && (err.code === "permission-denied" || err.code === "not-found")) {
          localStorage.removeItem(PATIENT_THREAD_KEY);
        }
      }
    );

    let firstSnap = true;
    activeMsgsUnsub = ref
      .collection("messages")
      .onSnapshot(
        (qs) => {
          const msgs = qs.docs
            .map((d) => {
              const md = d.data();
              return { id: d.id, ...md, timestamp: toMs(md.timestamp) };
            })
            .sort((a, b) => a.timestamp - b.timestamp);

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
          item.createdAt = toMs(item.createdAt);
          item.updatedAt = toMs(item.updatedAt);
          const cur = getDbSnapshot();
          cur.emergencies = [item, ...cur.emergencies.filter((e) => e.id !== id)];
          persistLocal(cur);
          emit("emergency_status", { emergencyId: id, status: item.status, source: "cloud" });
        },
        () => {}
      );
  }

  /**
   * Verified Admin Firestore real-time mode (uses unordered listeners + client-side sort so NO doc is ever dropped!)
   */
  function attachAdminThreadMessages(fb, threadId) {
    if (adminMsgUnsubs[threadId]) return;
    adminMsgUnsubs[threadId] = fb.db
      .collection("chat_threads")
      .doc(threadId)
      .collection("messages")
      .onSnapshot(
        (mqs) => {
          const msgs = mqs.docs
            .map((m) => {
              const md = m.data();
              return { id: m.id, ...md, timestamp: toMs(md.timestamp) };
            })
            .sort((a, b) => a.timestamp - b.timestamp);
          const found = memoryCache.threads.find((x) => x.id === threadId);
          if (found) found.messages = msgs;
          cloudState.lastSyncAt = Date.now();
          emit("thread_messages", { threadId, source: "cloud" });
        },
        (err) => {
          console.warn("[Admin messages]", threadId, err && err.code);
          emit("cloud_error", { error: "Message read error: " + fb.formatError(err) });
        }
      );
  }

  function initAdminCloud(user) {
    clearCloudListeners();
    const fb = FB();
    if (!fb || !fb.isReady() || !user) {
      cloudState = { mode: "local", reason: "Demo preview mode", errorCode: "", uid: null, isAdmin: false, lastSyncAt: 0 };
      emit("cloud_status", cloudState);
      return cloudState;
    }

    cloudState = {
      mode: "cloud",
      reason: "Verified Admin Live Sync (spsir-6f634)",
      errorCode: "",
      uid: user.uid,
      isAdmin: true,
      lastSyncAt: Date.now()
    };
    memoryCache = { version: 2, settings: defaultSettings(), threads: [], emergencies: [] };
    emit("cloud_status", cloudState);

    // 1. Settings
    unsubs.push(
      fb.db.collection("settings").doc("public").onSnapshot(
        (snap) => {
          if (snap.exists) {
            memoryCache.settings = { ...defaultSettings(), ...snap.data() };
            cloudState.lastSyncAt = Date.now();
            emit("settings_updated", { source: "cloud" });
          }
        },
        (err) => emit("cloud_error", { error: "Settings sync error: " + fb.formatError(err) })
      )
    );

    // 2. All Chat Threads (client-side sort guarantees no doc without updatedAt index is hidden)
    let initialThreads = true;
    unsubs.push(
      fb.db.collection("chat_threads").onSnapshot(
        (qs) => {
          const prevMap = {};
          memoryCache.threads.forEach((t) => { prevMap[t.id] = t; });

          let newPatientMsg = null;
          memoryCache.threads = qs.docs
            .map((docSnap) => {
              const d = docSnap.data();
              const prev = prevMap[docSnap.id];
              const updatedAt = toMs(d.updatedAt);
              const createdAt = toMs(d.createdAt);
              if (!initialThreads && (d.unreadAdmin || 0) > (prev ? prev.unreadAdmin || 0 : 0)) {
                newPatientMsg = d.patientName || "Patient";
              }
              attachAdminThreadMessages(fb, docSnap.id);
              return {
                id: docSnap.id,
                ...d,
                createdAt,
                updatedAt,
                messages: prev ? prev.messages || [] : []
              };
            })
            .sort((a, b) => b.updatedAt - a.updatedAt);

          cloudState.lastSyncAt = Date.now();
          if (newPatientMsg) emit("patient_message", { patientName: newPatientMsg, source: "cloud" });
          else emit("threads_synced", { source: "cloud", count: memoryCache.threads.length });
          initialThreads = false;
        },
        (err) => {
          console.warn("[Admin threads error]", err && err.code, err && err.message);
          emit("cloud_error", { error: "Chat inbox sync error: " + fb.formatError(err) });
        }
      )
    );

    // 3. All Emergencies (client-side sort guarantees zero hidden emergencies!)
    let initialEm = true;
    unsubs.push(
      fb.db.collection("emergencies").onSnapshot(
        (qs) => {
          const prevIds = new Set(memoryCache.emergencies.map((e) => e.id));
          let added = null;
          memoryCache.emergencies = qs.docs
            .map((d) => {
              const ed = d.data();
              const item = {
                id: d.id,
                ...ed,
                createdAt: toMs(ed.createdAt),
                updatedAt: toMs(ed.updatedAt)
              };
              if (!initialEm && !prevIds.has(item.id) && item.status === "pending") {
                added = item;
              }
              return item;
            })
            .sort((a, b) => b.createdAt - a.createdAt);

          cloudState.lastSyncAt = Date.now();
          if (added) emit("emergency_created", { emergency: added, source: "cloud" });
          else emit("emergencies_synced", { source: "cloud", count: memoryCache.emergencies.length });
          initialEm = false;
        },
        (err) => {
          console.warn("[Admin emergencies error]", err && err.code, err && err.message);
          emit("cloud_error", { error: "Emergency alerts sync error: " + fb.formatError(err) });
        }
      )
    );

    return cloudState;
  }

  function enableLocalDemoMode() {
    clearCloudListeners();
    cloudState = { mode: "local", reason: "Local Demo Preview Mode", errorCode: "", uid: null, isAdmin: false, lastSyncAt: 0 };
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
    const allowed = {
      hospitalName: clean.hospitalName || cur.settings.hospitalName || "Al-Rahman Hospital",
      managerWhatsapp: clean.managerWhatsapp || cur.settings.managerWhatsapp || "918318675558",
      primaryPhone: clean.primaryPhone || cur.settings.primaryPhone || "+91 83186 75558",
      altPhone1: clean.altPhone1 !== undefined ? clean.altPhone1 : (cur.settings.altPhone1 || ""),
      altPhone2: clean.altPhone2 !== undefined ? clean.altPhone2 : (cur.settings.altPhone2 || ""),
      noticeBannerEn: clean.noticeBannerEn !== undefined ? clean.noticeBannerEn : (cur.settings.noticeBannerEn || ""),
      noticeBannerHi: clean.noticeBannerHi !== undefined ? clean.noticeBannerHi : (cur.settings.noticeBannerHi || ""),
      showNotice: typeof clean.showNotice === "boolean" ? clean.showNotice : (cur.settings.showNotice !== false),
      soundEnabled: typeof clean.soundEnabled === "boolean" ? clean.soundEnabled : (cur.settings.soundEnabled !== false),
      updatedAt: Date.now()
    };
    cur.settings = allowed;

    const fb = FB();
    if (cloudState.mode === "cloud" && cloudState.isAdmin && fb && fb.isReady()) {
      await fb.db.collection("settings").doc("public").set(allowed, { merge: false });
      emit("settings_updated", { source: "cloud" });
      return allowed;
    }
    save(cur, { type: "settings_updated" });
    return allowed;
  }

  function getActivePatientThreadId() {
    return localStorage.getItem(PATIENT_THREAD_KEY) || null;
  }

  function setActivePatientThreadId(id) {
    if (id) localStorage.setItem(PATIENT_THREAD_KEY, id);
    else localStorage.removeItem(PATIENT_THREAD_KEY);
    if (id && cloudState.mode === "cloud") watchActivePatientThread();
  }

  /**
   * Guaranteed patient message writer:
   * - Always awaits Anonymous Auth initialization first (no race!)
   * - Auto-recovers if old local threadId doesn't exist in Firestore
   * - Uses atomic writeBatch for new thread + first message
   * - Returns explicit { synced: "cloud" | "local", reason }
   */
  async function createOrAppendPatientMessage({ patientName, phone, topic, text, threadId }) {
    const cleanText = String(text || "").trim().slice(0, 3000);
    if (!cleanText) throw new Error("Please enter a message.");
    const now = Date.now();

    // Wait for Firebase patient auth to finish (retry once if previously failed)
    await initPatientCloud(cloudState.mode !== "cloud");

    const fb = FB();
    if (cloudState.mode === "cloud" && fb && fb.isReady() && cloudState.uid) {
      let tid = threadId || getActivePatientThreadId();
      let canUpdateExisting = false;

      if (tid) {
        try {
          const snap = await fb.db.collection("chat_threads").doc(tid).get();
          if (snap.exists && snap.data().ownerUid === cloudState.uid) {
            canUpdateExisting = true;
          } else {
            tid = null;
            localStorage.removeItem(PATIENT_THREAD_KEY);
          }
        } catch (err) {
          tid = null;
          localStorage.removeItem(PATIENT_THREAD_KEY);
        }
      }

      if (!canUpdateExisting) {
        // Atomic batch: create chat_thread + first message simultaneously!
        tid = uid("THR");
        const msgId = uid("MSG");
        const tRef = fb.db.collection("chat_threads").doc(tid);
        const mRef = tRef.collection("messages").doc(msgId);

        const threadData = {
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
        const msgData = {
          sender: "patient",
          senderUid: cloudState.uid,
          text: cleanText,
          timestamp: now
        };

        const batch = fb.db.batch();
        batch.set(tRef, threadData);
        batch.set(mRef, msgData);
        await batch.commit();

        setActivePatientThreadId(tid);
        return { synced: "cloud", thread: { id: tid, ...threadData }, msg: { id: msgId, ...msgData } };
      } else {
        const tRef = fb.db.collection("chat_threads").doc(tid);
        const msgId = uid("MSG");
        const inc = window.firebase && window.firebase.firestore && window.firebase.firestore.FieldValue
          ? window.firebase.firestore.FieldValue.increment(1)
          : 1;
        const updateData = {
          status: "open",
          unreadAdmin: inc,
          lastMessage: cleanText.slice(0, 2000),
          updatedAt: now
        };
        if (patientName) updateData.patientName = String(patientName).trim().slice(0, 120);
        if (phone) updateData.phone = String(phone).trim().slice(0, 30);
        if (topic) updateData.topic = String(topic).trim().slice(0, 120);

        const msgData = {
          sender: "patient",
          senderUid: cloudState.uid,
          text: cleanText,
          timestamp: now
        };

        const batch = fb.db.batch();
        batch.update(tRef, updateData);
        batch.set(tRef.collection("messages").doc(msgId), msgData);
        await batch.commit();

        return { synced: "cloud", thread: { id: tid }, msg: { id: msgId, ...msgData } };
      }
    }

    // Honest local fallback (only reached if Firebase Anonymous Auth is disabled or offline)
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
    return { synced: "local", reason: cloudState.reason, thread, msg };
  }

  async function sendAdminReply(threadId, text) {
    const now = Date.now();
    const cleanText = String(text || "").trim().slice(0, 3000);
    if (!cleanText) return null;

    const fb = FB();
    if (cloudState.mode === "cloud" && cloudState.isAdmin && fb && fb.isReady()) {
      const tRef = fb.db.collection("chat_threads").doc(threadId);
      const msgId = uid("ADM");
      const inc = window.firebase && window.firebase.firestore && window.firebase.firestore.FieldValue
        ? window.firebase.firestore.FieldValue.increment(1)
        : 1;
      const batch = fb.db.batch();
      batch.set(tRef.collection("messages").doc(msgId), {
        sender: "admin",
        senderUid: cloudState.uid,
        text: cleanText,
        timestamp: now
      });
      batch.update(tRef, {
        unreadAdmin: 0,
        unreadPatient: inc,
        lastMessage: cleanText.slice(0, 2000),
        status: "open",
        updatedAt: now
      });
      await batch.commit();
      return { synced: "cloud", threadId, msgId };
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
    return { synced: "local", thread, msg };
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
    await initPatientCloud(cloudState.mode !== "cloud");

    const fb = FB();
    const curUser = fb && fb.auth ? fb.auth.currentUser : null;
    const isGoogle = Boolean(curUser && !curUser.isAnonymous && (curUser.providerData || []).some((p) => p.providerId === "google.com"));

    const req = {
      id: uid("EMG"),
      ownerUid: (curUser && curUser.uid) || cloudState.uid || "local",
      patientName: String(payload.patientName || "Emergency Patient").trim().slice(0, 120),
      phone: String(payload.phone || "").trim().slice(0, 30),
      type: String(payload.type || "Ambulance Required").trim().slice(0, 100),
      priority: payload.priority === "Urgent" ? "Urgent" : "Critical",
      address: String(payload.address || "").trim().slice(0, 500),
      notes: String(payload.notes || "").trim().slice(0, 1000),
      gpsLat: typeof payload.gpsLat === "number" ? payload.gpsLat : null,
      gpsLng: typeof payload.gpsLng === "number" ? payload.gpsLng : null,
      gpsAccuracy: typeof payload.gpsAccuracy === "number" ? Math.round(payload.gpsAccuracy) : null,
      mapsUrl: String(payload.mapsUrl || "").slice(0, 300),
      liveTracking: Boolean(payload.liveTracking),
      locationUpdatedAt: typeof payload.gpsLat === "number" ? now : now,
      callerEmail: String((curUser && curUser.email) || payload.callerEmail || "").slice(0, 200),
      callerDisplayName: String((curUser && curUser.displayName) || payload.callerDisplayName || "").slice(0, 120),
      callerPhotoUrl: String((curUser && curUser.photoURL) || payload.callerPhotoUrl || "").slice(0, 500),
      authProvider: isGoogle ? "google" : "anonymous",
      status: "pending",
      isSample: false,
      createdAt: now,
      updatedAt: now
    };

    if (curUser && curUser.uid && cloudState.mode === "cloud" && fb && fb.isReady()) {
      cloudState.uid = curUser.uid;
      const { id, ...docData } = req;
      await fb.db.collection("emergencies").doc(id).set(docData);
      watchActivePatientEmergency(id);
      return { ...req, synced: "cloud" };
    }

    const db = getDbSnapshot();
    db.emergencies.unshift(req);
    save(db, { type: "emergency_created", emergencyId: req.id, emergency: req });
    return { ...req, synced: "local", reason: cloudState.reason };
  }

  async function updateEmergencyLocation(emergencyId, loc) {
    if (!emergencyId) return false;
    const now = Date.now();
    const gpsLat = typeof loc.gpsLat === "number" ? Number(loc.gpsLat.toFixed(6)) : null;
    const gpsLng = typeof loc.gpsLng === "number" ? Number(loc.gpsLng.toFixed(6)) : null;
    const gpsAccuracy = typeof loc.gpsAccuracy === "number" ? Math.min(50000, Math.max(0, Math.round(loc.gpsAccuracy))) : null;
    const mapsUrl = gpsLat !== null && gpsLng !== null ? `https://www.google.com/maps?q=${gpsLat},${gpsLng}` : "";
    const liveTracking = Boolean(loc.liveTracking);

    const fb = FB();
    if (cloudState.mode === "cloud" && fb && fb.isReady() && fb.auth && fb.auth.currentUser) {
      await fb.db.collection("emergencies").doc(emergencyId).update({
        gpsLat,
        gpsLng,
        gpsAccuracy,
        mapsUrl,
        liveTracking,
        locationUpdatedAt: now,
        updatedAt: now
      });
      return true;
    }

    const db = getDbSnapshot();
    const item = db.emergencies.find((e) => e.id === emergencyId);
    if (item) {
      item.gpsLat = gpsLat;
      item.gpsLng = gpsLng;
      item.gpsAccuracy = gpsAccuracy;
      item.mapsUrl = mapsUrl;
      item.liveTracking = liveTracking;
      item.locationUpdatedAt = now;
      item.updatedAt = now;
      save(db, { type: "emergency_status", emergencyId });
    }
    return false;
  }

  function refreshAuthUser(user) {
    if (user && user.uid) {
      cloudState.mode = "cloud";
      cloudState.uid = user.uid;
      cloudState.errorCode = "";
      cloudState.reason = "Signed in live to Firebase";
      patientCloudPromise = Promise.resolve(cloudState);
      emit("cloud_status", cloudState);
      watchActivePatientThread();
      watchActivePatientEmergency();
    }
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
    await fb.db.collection("settings").doc("public").set({ ...sample.settings, updatedAt: Date.now() }, { merge: false });
    for (const t of sample.threads) {
      const { id, messages, ...tData } = t;
      tData.ownerUid = cloudState.uid;
      tData.status = "open";
      await fb.db.collection("chat_threads").doc(id).set(tData, { merge: false });
      for (const m of messages) {
        const { id: mid, ...mData } = m;
        mData.senderUid = cloudState.uid;
        await fb.db.collection("chat_threads").doc(id).collection("messages").doc(mid).set(mData, { merge: false });
      }
    }
    for (const em of sample.emergencies) {
      const { id, ...emData } = em;
      emData.ownerUid = cloudState.uid;
      emData.status = "pending";
      await fb.db.collection("emergencies").doc(id).set(emData, { merge: false });
    }
  }

  function buildWhatsappUrl(phoneOrNumber, message) {
    const digits = formatPhoneDigits(phoneOrNumber || getSettings().managerWhatsapp || "918318675558");
    return `https://wa.me/${digits}?text=${encodeURIComponent(message || "")}`;
  }

  function buildEmergencyWhatsappText(req) {
    const timeStr = new Date(toMs(req.createdAt)).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" });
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

  function exportBackup() {
    return JSON.stringify(getDbSnapshot(), null, 2);
  }

  function formatRelativeTime(ts) {
    const diff = Date.now() - toMs(ts);
    const sec = Math.floor(diff / 1000);
    if (sec < 45) return "Just now";
    const min = Math.floor(sec / 60);
    if (min < 60) return `${min}m ago`;
    const hr = Math.floor(min / 60);
    if (hr < 24) return `${hr}h ago`;
    return new Date(toMs(ts)).toLocaleDateString("en-IN", { day: "numeric", month: "short" });
  }

  function formatClock(ts) {
    return new Date(toMs(ts)).toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit" });
  }

  window.AlRahmanStore = {
    toMs,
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
    updateEmergencyLocation,
    refreshAuthUser,
    updateEmergencyStatus,
    deleteEmergency,
    buildWhatsappUrl,
    buildEmergencyWhatsappText,
    formatPhoneDigits,
    playAlertTone,
    resetDemoData,
    exportBackup,
    formatRelativeTime,
    formatClock
  };
})(window);
