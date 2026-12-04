// LocalStorage + Server/Hostinger MySQL Persistence & Live Multi-Device Sync Helpers

let _iesSyncPushTimer = null;
let _iesLastSyncedVersion = 0;
let _iesLastServerPullAt = 0;
let _iesPullInFlight = null;
let _iesLiveSyncInterval = null;
let _iesLiveSyncListenersBound = false;
let _iesInitialSeedPushDone = false;

function _iesHasPrivilegedSyncRole() {
  try {
    const sess = typeof getActiveSessionUser === "function"
      ? getActiveSessionUser()
      : (window.HOSTINGER_SESSION_USER || null);
    if (!sess || !sess.role) return false;
    return !["Student", "Parent"].includes(sess.role);
  } catch (e) {
    return false;
  }
}

function _iesPushStateRequest(immediate = false) {
  if (typeof S === "undefined" || !S || !_iesHasPrivilegedSyncRole()) {
    return Promise.resolve({ ok: false, skipped: true });
  }
  try {
    return fetch("api/state_sync.php", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "same-origin",
      body: JSON.stringify({ state: S }),
      keepalive: Boolean(immediate)
    })
      .then(async r => {
        const res = await r.json().catch(() => null);
        if (r.ok && res && res.success) {
          if (res.version) {
            _iesLastSyncedVersion = Number(res.version) || _iesLastSyncedVersion;
            S._meta = Object.assign({}, S._meta || {}, { serverVersion: _iesLastSyncedVersion });
            try { localStorage.setItem(STORAGE_KEY, JSON.stringify(S)); } catch (err) {}
          }
          return { ok: true, res };
        }
        return { ok: false, status: r.status, res };
      })
      .catch(err => ({ ok: false, error: err }));
  } catch (e) {
    return Promise.resolve({ ok: false, error: e });
  }
}

function _iesPushStateToServer(immediate = false) {
  if (typeof S === "undefined" || !S || !_iesHasPrivilegedSyncRole()) return;

  if (immediate) {
    if (_iesSyncPushTimer) {
      clearTimeout(_iesSyncPushTimer);
      _iesSyncPushTimer = null;
    }
    return _iesPushStateRequest(true);
  }

  if (_iesSyncPushTimer) clearTimeout(_iesSyncPushTimer);
  _iesSyncPushTimer = setTimeout(() => {
    _iesSyncPushTimer = null;
    _iesPushStateRequest(false);
  }, 100);
}

// Explicit awaitable server push for critical actions (Fees, Attendance, Admissions)
async function pushStateToServerNow() {
  if (_iesSyncPushTimer) {
    clearTimeout(_iesSyncPushTimer);
    _iesSyncPushTimer = null;
  }
  return _iesPushStateRequest(true);
}

let _iesLastSyncWarningAt = 0;
function reportServerSyncResult(resp, res, actionLabel = "Database sync") {
  const now = Date.now();
  const canWarn = now - _iesLastSyncWarningAt > 5000;

  if (!resp || !resp.ok || (res && res.success === false)) {
    const status = resp && resp.status ? resp.status : 0;
    const msg = (res && res.message)
      ? res.message
      : (status === 401 || status === 403
          ? "Session expired or unauthorized — please log out and log in again to save to the server."
          : "Could not reach server database. Changes are currently stored only on this device.");
    if (canWarn && typeof showToast === "function") {
      _iesLastSyncWarningAt = now;
      showToast(`${actionLabel}: ${msg}`, "warning");
    }
    return false;
  }

  if (res && res.mode === "client-storage") {
    if (canWarn && typeof showToast === "function") {
      _iesLastSyncWarningAt = now;
      showToast(`${actionLabel} saved locally only — Hostinger MySQL is not connected (check config/database.php).`, "warning");
    }
    return false;
  }

  if (res && res.version && typeof S !== "undefined" && S) {
    const nextVer = Number(res.version) || 0;
    if (nextVer > _iesLastSyncedVersion) {
      _iesLastSyncedVersion = nextVer;
    }
    S._meta = Object.assign({}, S._meta || {}, { serverVersion: _iesLastSyncedVersion });
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(S)); } catch (e) {}
  }
  return true;
}

// Save state helper (opts: { immediate?: boolean, skipServerSync?: boolean })
const saveState = (opts = {}) => {
  if (typeof S === "undefined" || !S) return;
  window.S = S;
  try {
    S._meta = Object.assign({}, S._meta || {}, { updatedAt: Date.now() });
    localStorage.setItem(STORAGE_KEY, JSON.stringify(S));
  } catch (e) {
    console.error("Failed to save state:", e);
  }
  if (!opts || !opts.skipServerSync) {
    _iesPushStateToServer(Boolean(opts && opts.immediate));
  }
};

function _iesApplySyncedStateObject(nextState, serverVersion = 0) {
  if (!nextState || typeof nextState !== "object" || !Array.isArray(nextState.stu) || !nextState.cfg) {
    return false;
  }
  if (typeof S === "undefined" || !S) return false;

  Object.keys(S).forEach(k => { delete S[k]; });
  Object.assign(S, nextState);
  window.S = S;

  if (serverVersion) {
    _iesLastSyncedVersion = Number(serverVersion) || _iesLastSyncedVersion;
    S._meta = Object.assign({}, S._meta || {}, { serverVersion: _iesLastSyncedVersion });
  }

  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(S));
  } catch (e) {}

  if (typeof ensureFeeSchedules === "function") ensureFeeSchedules();
  if (typeof ensureAcademicState === "function") ensureAcademicState();
  if (typeof ensureProxyState === "function") ensureProxyState();
  if (typeof ensureFinancePayrollState === "function") ensureFinancePayrollState();
  if (typeof sa_reconcileSuperAdminCatalog === "function") sa_reconcileSuperAdminCatalog();
  if (typeof sa_syncRolePermissions === "function") sa_syncRolePermissions();
  if (typeof syncDirectoryAccounts === "function") syncDirectoryAccounts();
  return true;
}

function _iesApplyRelationalPatch(patch, serverVersion = 0) {
  if (!patch || typeof patch !== "object" || typeof S === "undefined" || !S) return false;
  let modified = false;

  if (Array.isArray(patch.stuDues) && Array.isArray(S.stu)) {
    const byId = new Map();
    const byAdm = new Map();
    patch.stuDues.forEach(r => {
      if (r.id != null) byId.set(Number(r.id), Number(r.due_amount ?? r.due ?? 0));
      if (r.admission_no) byAdm.set(String(r.admission_no).trim().toLowerCase(), Number(r.due_amount ?? r.due ?? 0));
    });
    S.stu.forEach(stu => {
      const admKey = String(stu.adm || "").trim().toLowerCase();
      const srvDue = admKey && byAdm.has(admKey) ? byAdm.get(admKey) : (byId.has(Number(stu.id)) ? byId.get(Number(stu.id)) : null);
      if (srvDue !== null && Number(stu.due || 0) !== srvDue) {
        stu.due = srvDue;
        modified = true;
      }
    });
  }

  if (patch.att && typeof patch.att === "object") {
    S.att = S.att || {};
    const prevJson = JSON.stringify(S.att);
    Object.keys(patch.att).forEach(k => {
      S.att[k] = Object.assign({}, S.att[k] || {}, patch.att[k]);
    });
    if (JSON.stringify(S.att) !== prevJson) modified = true;
  }

  if (Array.isArray(patch.pays) && patch.pays.length) {
    S.pays = Array.isArray(S.pays) ? S.pays : [];
    const existingNos = new Set(S.pays.map(p => String(p.no || "")));
    patch.pays.forEach(p => {
      const noStr = String(p.no || "");
      if (noStr && !existingNos.has(noStr)) {
        S.pays.push(p);
        existingNos.add(noStr);
        modified = true;
      }
    });
  }

  if (serverVersion) {
    _iesLastSyncedVersion = Number(serverVersion) || _iesLastSyncedVersion;
    S._meta = Object.assign({}, S._meta || {}, { serverVersion: _iesLastSyncedVersion });
  }
  if (modified) {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(S)); } catch (e) {}
  }
  return modified;
}

// Pull authoritative state from server/Hostinger DB (used on login, boot, navigation, focus & polling)
async function syncFromServerState(force = false) {
  const now = Date.now();
  if (!force && now - _iesLastServerPullAt < 500) return false;
  if (_iesPullInFlight) return _iesPullInFlight;
  _iesLastServerPullAt = now;

  _iesPullInFlight = (async () => {
    try {
      const localVer = Number((typeof S !== "undefined" && S && S._meta && S._meta.serverVersion) || _iesLastSyncedVersion || 0);
      const canUseSince = !force && localVer > 0 && typeof S !== "undefined" && S && Array.isArray(S.stu) && S.cfg;
      const syncUrl = canUseSince
        ? `api/state_sync.php?since=${encodeURIComponent(localVer)}&_t=${now}`
        : `api/state_sync.php?_t=${now}`;

      const resp = await fetch(syncUrl, {
        cache: "no-store",
        credentials: "same-origin"
      });
      if (!resp.ok) return false;
      const res = await resp.json().catch(() => null);
      if (!res || !res.success) return false;

      if (res.unchanged) {
        if (res.version) _iesLastSyncedVersion = Number(res.version) || _iesLastSyncedVersion;
        return false;
      }

      const srvVer = Number(res.version) || 0;

      // Handle relational-only MySQL overlay when full state snapshot has not yet been seeded
      if ((!res.state || !Array.isArray(res.state.stu)) && res.relationalPatch) {
        const patched = _iesApplyRelationalPatch(res.relationalPatch, srvVer);
        if (_iesHasPrivilegedSyncRole() && !_iesInitialSeedPushDone && res.mode !== "client-storage") {
          _iesInitialSeedPushDone = true;
          _iesPushStateRequest(true);
        }
        return patched;
      }

      // If server is completely fresh (no state saved yet) and privileged staff logged in, seed server immediately
      if (!res.state || !Array.isArray(res.state.stu) || !res.state.cfg) {
        if (_iesHasPrivilegedSyncRole() && !_iesInitialSeedPushDone && res.mode !== "client-storage") {
          _iesInitialSeedPushDone = true;
          await _iesPushStateRequest(true);
        }
        return false;
      }

      const sess = typeof getActiveSessionUser === "function" ? getActiveSessionUser() : (window.HOSTINGER_SESSION_USER || null);
      const isReadConsumer = sess && (sess.role === "Student" || sess.role === "Parent");

      if (srvVer > 0 && (force || srvVer > localVer || isReadConsumer)) {
        const localPayLen = (S && Array.isArray(S.pays)) ? S.pays.length : 0;
        const srvPayLen = Array.isArray(res.state.pays) ? res.state.pays.length : 0;
        const changed = srvVer !== localVer
          || localPayLen !== srvPayLen
          || JSON.stringify((S && S.stu || []).map(x => [x.id, x.due])) !== JSON.stringify((res.state.stu || []).map(x => [x.id, x.due]))
          || JSON.stringify((S && S.stf || []).map(x => [x.id, x.teacherRole, x.assignedClass, x.assigned])) !== JSON.stringify((res.state.stf || []).map(x => [x.id, x.teacherRole, x.assignedClass, x.assigned]))
          || JSON.stringify((S && S.clsData) || []) !== JSON.stringify(res.state.clsData || [])
          || JSON.stringify((S && S.ev) || {}) !== JSON.stringify(res.state.ev || {})
          || JSON.stringify((S && S.evMeta) || {}) !== JSON.stringify(res.state.evMeta || {})
          || JSON.stringify((S && S.att) || {}) !== JSON.stringify(res.state.att || {})
          || JSON.stringify((S && S.attMeta) || {}) !== JSON.stringify(res.state.attMeta || {})
          || JSON.stringify((S && S.sa) || {}) !== JSON.stringify(res.state.sa || {})
          || JSON.stringify((S && S.superadmin) || {}) !== JSON.stringify(res.state.superadmin || {})
          || JSON.stringify((S && S.lv) || []) !== JSON.stringify(res.state.lv || [])
          || JSON.stringify((S && S.hw) || []) !== JSON.stringify(res.state.hw || [])
          || JSON.stringify((S && S.not) || []) !== JSON.stringify(res.state.not || [])
          || JSON.stringify((S && S.tt_alloc) || {}) !== JSON.stringify(res.state.tt_alloc || {})
          || JSON.stringify((S && S.proxies) || []) !== JSON.stringify(res.state.proxies || [])
          || String((S && S.cfg && S.cfg.attCutoffTime) || "13:00") !== String((res.state.cfg && res.state.cfg.attCutoffTime) || "13:00")
          || Number((S && S.cfg && S.cfg.proxyRate) ?? 150) !== Number((res.state.cfg && res.state.cfg.proxyRate) ?? 150);

        if (changed || force) {
          _iesApplySyncedStateObject(res.state, srvVer);
          return changed;
        }
        _iesLastSyncedVersion = srvVer;
        if (S) S._meta = Object.assign({}, S._meta || {}, { serverVersion: srvVer });
      }
    } catch (e) {}
    return false;
  })();

  try {
    return await _iesPullInFlight;
  } finally {
    _iesPullInFlight = null;
  }
}

function _iesIsEditingInputActive() {
  try {
    const el = document.activeElement;
    if (!el) return false;
    const tag = String(el.tagName || "").toUpperCase();
    return tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT";
  } catch (e) {
    return false;
  }
}

function _iesRefreshActivePortalFromSync() {
  try {
    if (typeof currentRole === "string") {
      if (typeof applyRolePermissions === "function") {
        applyRolePermissions(currentRole);
      } else if (typeof renderRoleSidebar === "function") {
        renderRoleSidebar(currentRole);
      }
    }
    if (_iesIsEditingInputActive()) return;
    if (document.querySelector("#modalContainer .modal-content")) return;
    if (typeof currentView === "string" && ["shome", "satt", "thome", "tprof", "cls", "sub", "tt", "hw", "not", "att", "tatt", "tproxy", "stf_att", "proxy", "exm", "stf", "acad", "pay", "fee", "stu", "por", "dash", "superadmin", "adm", "exp", "prc", "rep", "aud", "set"].includes(currentView) && typeof navigateTo === "function") {
      navigateTo(currentView);
    }
  } catch (e) {}
}

function _iesStartLiveSync() {
  if (_iesLiveSyncInterval) clearInterval(_iesLiveSyncInterval);
  _iesLiveSyncInterval = setInterval(() => {
    const sess = typeof getActiveSessionUser === "function" ? getActiveSessionUser() : window.HOSTINGER_SESSION_USER;
    if (!sess) return;
    if (typeof document !== "undefined" && document.hidden) return;
    syncFromServerState(false).then(changed => {
      if (changed) _iesRefreshActivePortalFromSync();
    }).catch(() => {});
  }, 2500);

  if (!_iesLiveSyncListenersBound && typeof window !== "undefined" && typeof document !== "undefined") {
    _iesLiveSyncListenersBound = true;
    const handleWakeSync = () => {
      const sess = typeof getActiveSessionUser === "function" ? getActiveSessionUser() : window.HOSTINGER_SESSION_USER;
      if (!sess) return;
      syncFromServerState(false).then(changed => {
        if (changed) _iesRefreshActivePortalFromSync();
      }).catch(() => {});
    };
    const flushPendingPush = () => {
      if (_iesSyncPushTimer) {
        _iesPushStateToServer(true);
      }
    };
    window.addEventListener("focus", handleWakeSync);
    window.addEventListener("pagehide", flushPendingPush);
    window.addEventListener("beforeunload", flushPendingPush);
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) {
        flushPendingPush();
      } else {
        handleWakeSync();
      }
    });
  }
}

function _iesStopLiveSync() {
  if (_iesLiveSyncInterval) {
    clearInterval(_iesLiveSyncInterval);
    _iesLiveSyncInterval = null;
  }
  _iesInitialSeedPushDone = false;
}

// Cross-tab instant synchronization in the same browser
if (typeof window !== "undefined" && typeof window.addEventListener === "function") {
  window.addEventListener("storage", e => {
    if (!e || e.key !== STORAGE_KEY || !e.newValue) return;
    try {
      const parsed = JSON.parse(e.newValue);
      if (_iesApplySyncedStateObject(parsed, (parsed._meta && parsed._meta.serverVersion) || 0)) {
        _iesRefreshActivePortalFromSync();
      }
    } catch (err) {}
  });
}

// Audit logger helper
const logAction = (text, userRole = (typeof currentRole !== "undefined" ? currentRole : "Admin")) => {
  if (typeof S === "undefined" || !S) return;
  S.log = S.log || [];
  S.log.unshift({
    t: text,
    d: new Date().toLocaleString("en-IN"),
    r: userRole
  });
  if (S.log.length > 200) S.log.pop();
  saveState();
};
