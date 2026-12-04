import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express, { type Request, type Response } from 'express';
import { createServer as createViteServer } from 'vite';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const ERP_ROOT = path.resolve(__dirname, 'ideal-english-school-erp');
const ASSETS_ROOT = path.resolve(ERP_ROOT, 'assets');
const PORT = Number(process.env.PORT) || 3000;
const SESSION_COOKIE_NAME = 'ies_erp_session';
const SESSION_SECRET = process.env.SESSION_SECRET || crypto.randomBytes(32).toString('hex');

interface SessionUser {
  userId: number;
  username: string;
  name: string;
  role: string;
  dept: string;
  studentId?: number | null;
  staffId?: number | null;
  mustChangePassword?: boolean;
  timestamp: string;
}

interface AccountRecord {
  id: number;
  username: string;
  password: string;
  role: string;
  name: string;
  dept: string;
  status: string;
  studentId?: number | null;
  staffId?: number | null;
  mustChangePassword?: boolean;
}

function formatDobPassword(dob: string | undefined | null, fallback = '01012010'): string {
  const clean = String(dob || '').trim();
  const iso = clean.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (iso) {
    return `${iso[3]}${iso[2]}${iso[1]}`;
  }
  const dmy = clean.match(/^(\d{2})[.\/-](\d{2})[.\/-](\d{4})$/);
  if (dmy) {
    return `${dmy[1]}${dmy[2]}${dmy[3]}`;
  }
  return fallback;
}

function determineStaffRole(staffType: string, designation: string): string {
  const d = String(designation || '').toUpperCase();
  if (d.includes('HEADMASTER') || d.includes('PRINCIPAL')) return 'Principal';
  if (d.includes('ACCOUNTANT') || d.includes('CASHIER')) return 'Accounts';
  if (staffType.toLowerCase() === 'non-teaching' || d.includes('CLERK') || d.includes('OPERATOR')) return 'DataOperator';
  return 'Teacher';
}

function formatEmpCode(id: number, code?: string): string {
  const clean = String(code || '').trim().toUpperCase();
  return clean || `IES-EMP-${String(id).padStart(3, '0')}`;
}

function buildInitialAccounts(): Map<string, AccountRecord> {
  const map = new Map<string, AccountRecord>();

  // 1. Load SYSTEM_ACCOUNTS from permissions.js
  const permsPath = path.resolve(ASSETS_ROOT, 'js', 'permissions.js');
  if (permsPath.startsWith(ASSETS_ROOT + path.sep) && fs.existsSync(permsPath)) {
    const source = fs.readFileSync(permsPath, 'utf8');
    const match = source.match(/const SYSTEM_ACCOUNTS\s*=\s*(\[[\s\S]*?\]);/);
    if (match) {
      const objRegex = /\{([^}]+)\}/g;
      let objMatch: RegExpExecArray | null;
      while ((objMatch = objRegex.exec(match[1])) !== null) {
        const body = objMatch[1];
        const getNum = (key: string) => {
          const m = body.match(new RegExp(`${key}\\s*:\\s*(\\d+)`));
          return m ? Number(m[1]) : 0;
        };
        const getStr = (key: string) => {
          const m = body.match(new RegExp(`${key}\\s*:\\s*"([^"]*)"`));
          return m ? m[1] : '';
        };
        const username = getStr('username');
        if (username) {
          const stuId = getNum('studentId') || null;
          const stfId = getNum('staffId') || null;
          map.set(username.toLowerCase(), {
            id: getNum('id'),
            username,
            password: getStr('password'),
            role: getStr('role'),
            name: getStr('name'),
            dept: getStr('dept'),
            status: getStr('status') || 'active',
            studentId: stuId,
            staffId: stfId,
            mustChangePassword: false,
          });
        }
      }
    }
  }

  // 2. Load seeded students & staff from state.js for university-style individual credentials
  const statePath = path.resolve(ASSETS_ROOT, 'js', 'state.js');
  if (statePath.startsWith(ASSETS_ROOT + path.sep) && fs.existsSync(statePath)) {
    const stateSrc = fs.readFileSync(statePath, 'utf8');

    const stuMatch = stateSrc.match(/const studentNames\s*=\s*\[([\s\S]*?)\];/);
    if (stuMatch) {
      const rowRegex = /\{([^}]+)\}/g;
      let rowMatch: RegExpExecArray | null;
      let idx = 0;
      while ((rowMatch = rowRegex.exec(stuMatch[1])) !== null) {
        const body = rowMatch[1];
        const getStr = (key: string) => {
          const m = body.match(new RegExp(`\\b${key}\\s*:\\s*"([^"]*)"`));
          return m ? m[1] : '';
        };
        const adm = getStr('adm');
        const name = getStr('n');
        const cls = getStr('c');
        if (adm) {
          const sid = idx + 1;
          const dob = `2016-04-${String((idx % 25) + 1).padStart(2, '0')}`;
          map.set(adm.toLowerCase(), {
            id: 1000 + sid,
            username: adm,
            password: formatDobPassword(dob, '01012010'),
            role: 'Student',
            name,
            dept: `Class ${cls}`,
            status: 'active',
            studentId: sid,
            staffId: null,
            mustChangePassword: true,
          });
        }
        idx++;
      }
    }

    const stfMatch = stateSrc.match(/const staff\s*=\s*\[([\s\S]*?)\];/);
    if (stfMatch) {
      const rowRegex = /\{([^}]+)\}/g;
      let rowMatch: RegExpExecArray | null;
      while ((rowMatch = rowRegex.exec(stfMatch[1])) !== null) {
        const body = rowMatch[1];
        const getNum = (key: string) => {
          const m = body.match(new RegExp(`\\b${key}\\s*:\\s*(\\d+)`));
          return m ? Number(m[1]) : 0;
        };
        const getStr = (key: string) => {
          const m = body.match(new RegExp(`\\b${key}\\s*:\\s*"([^"]*)"`));
          return m ? m[1] : '';
        };
        const fid = getNum('id');
        if (fid > 0) {
          const code = formatEmpCode(fid);
          const type = getStr('type') || 'Teaching';
          const desig = getStr('desig') || 'TEACHER';
          const dob = getStr('dob');
          map.set(code.toLowerCase(), {
            id: 2000 + fid,
            username: code,
            password: formatDobPassword(dob, '01011990'),
            role: determineStaffRole(type, desig),
            name: getStr('name'),
            dept: type === 'Teaching' ? 'Academics' : 'Administration',
            status: 'active',
            studentId: null,
            staffId: fid,
            mustChangePassword: true,
          });
        }
      }
    }
  }

  return map;
}

const runtimeAccounts = buildInitialAccounts();

const STATE_FILE_PATH = path.resolve('/tmp', 'ies_erp_shared_state.json');

interface ServerStateStore {
  version: number;
  updatedAt: string;
  state: Record<string, any> | null;
}

function loadServerStateStore(): ServerStateStore {
  try {
    if (fs.existsSync(STATE_FILE_PATH)) {
      const parsed = JSON.parse(fs.readFileSync(STATE_FILE_PATH, 'utf8'));
      if (parsed && typeof parsed === 'object' && parsed.state && typeof parsed.state === 'object') {
        return {
          version: Number(parsed.version) || Date.now(),
          updatedAt: String(parsed.updatedAt || new Date().toISOString()),
          state: parsed.state,
        };
      }
    }
  } catch {
    // Ignore corrupt cache and start clean
  }
  return { version: 0, updatedAt: '', state: null };
}

const serverStateStore: ServerStateStore = loadServerStateStore();

function syncRuntimeAccountsFromState(stateObj: Record<string, any> | null): void {
  if (!stateObj || typeof stateObj !== 'object') return;
  const overrides = (stateObj.superadmin && typeof stateObj.superadmin === 'object' && stateObj.superadmin.userOverrides && typeof stateObj.superadmin.userOverrides === 'object')
    ? stateObj.superadmin.userOverrides
    : {};
  const isOverrideLocked = (idCandidates: Array<number | string | null | undefined>): boolean => {
    for (const cid of idCandidates) {
      if (cid === null || cid === undefined || cid === '') continue;
      const ov = overrides[String(cid)];
      if (ov && ov.isLocked === true) return true;
    }
    return false;
  };
  const expandCandidates = (
    id: number | string | null | undefined,
    staffId: number | string | null | undefined,
    studentId: number | string | null | undefined
  ): Array<number | string | null | undefined> => {
    const out: Array<number | string | null | undefined> = [id, staffId, studentId];
    if (staffId != null && Number(staffId) > 0) out.push(2000 + Number(staffId));
    if (studentId != null && Number(studentId) > 0) out.push(1000 + Number(studentId));
    return out;
  };

  if (Array.isArray(stateObj.stu)) {
    for (const s of stateObj.stu) {
      if (!s || !s.adm) continue;
      const admStr = String(s.adm).trim();
      const key = admStr.toLowerCase();
      const existing = runtimeAccounts.get(key);
      const pw = existing ? existing.password : formatDobPassword(s.dob, '01012010');
      const accId = existing?.id || (1000 + Number(s.id || 0));
      const locked = isOverrideLocked([accId, s.id, existing?.studentId]);
      runtimeAccounts.set(key, {
        id: accId,
        username: admStr,
        password: pw,
        role: 'Student',
        name: String(s.name || admStr),
        dept: `Class ${s.cls || '1'}`,
        status: s.status === 'TC' ? 'disabled' : (locked ? 'locked' : 'active'),
        studentId: Number(s.id) || existing?.studentId || null,
        staffId: null,
        mustChangePassword: existing ? existing.mustChangePassword : true,
      });
    }
  }
  if (Array.isArray(stateObj.stf)) {
    for (const f of stateObj.stf) {
      if (!f || !f.id) continue;
      const code = formatEmpCode(Number(f.id), f.empCode);
      const key = code.toLowerCase();
      const existing = runtimeAccounts.get(key);
      const pw = existing ? existing.password : formatDobPassword(f.dob, '01011990');
      const accId = existing?.id || (2000 + Number(f.id));
      const locked = isOverrideLocked([accId, f.id]);
      runtimeAccounts.set(key, {
        id: accId,
        username: code,
        password: pw,
        role: determineStaffRole(String(f.type || 'Teaching'), String(f.desig || 'TEACHER')),
        name: String(f.name || code),
        dept: String(f.type || 'Teaching') === 'Teaching' ? 'Academics' : 'Administration',
        status: locked ? 'locked' : 'active',
        studentId: null,
        staffId: Number(f.id),
        mustChangePassword: existing ? existing.mustChangePassword : true,
      });
    }
  }
  if (stateObj.superadmin && Array.isArray(stateObj.superadmin.accounts)) {
    for (const acc of stateObj.superadmin.accounts) {
      if (!acc || !acc.username) continue;
      const uname = String(acc.username).trim();
      const key = uname.toLowerCase();
      const existing = runtimeAccounts.get(key);
      const pw = existing ? existing.password : String(acc.password || '123');
      const accId = Number(acc.id || existing?.id || 3000);
      const locked = isOverrideLocked(expandCandidates(accId, acc.staffId, acc.studentId)) || ['locked', 'disabled', 'suspended'].includes(String(acc.status || ''));
      runtimeAccounts.set(key, {
        id: accId,
        username: uname,
        password: pw,
        role: String(acc.role || existing?.role || 'Teacher'),
        name: String(acc.name || existing?.name || uname),
        dept: String(acc.dept || existing?.dept || 'General'),
        status: locked ? (acc.status === 'disabled' ? 'disabled' : 'locked') : 'active',
        studentId: acc.studentId != null ? Number(acc.studentId) : existing?.studentId ?? null,
        staffId: acc.staffId != null ? Number(acc.staffId) : existing?.staffId ?? null,
        mustChangePassword: existing ? existing.mustChangePassword : Boolean(acc.mustChangePassword),
      });
    }
  }
  for (const [k, existing] of runtimeAccounts.entries()) {
    const locked = isOverrideLocked(expandCandidates(existing.id, existing.staffId, existing.studentId));
    if (locked && existing.status === 'active') {
      runtimeAccounts.set(k, { ...existing, status: 'locked' });
    }
  }
}

if (serverStateStore.state) {
  syncRuntimeAccountsFromState(serverStateStore.state);
}

function getSchoolNowIST(): { dateStr: string; timeStr: string; stampStr: string } {
  const now = new Date();
  const dateStr = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(now);
  const timeParts = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Kolkata',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).formatToParts(now);
  const rawHh = timeParts.find((p) => p.type === 'hour')?.value || '00';
  const hh = rawHh === '24' ? '00' : rawHh.padStart(2, '0');
  const mm = (timeParts.find((p) => p.type === 'minute')?.value || '00').padStart(2, '0');
  const time12 = new Intl.DateTimeFormat('en-US', {
    timeZone: 'Asia/Kolkata',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  }).format(now);
  return { dateStr, timeStr: `${hh}:${mm}`, stampStr: `${dateStr} ${time12} IST` };
}

function normalizeAttCutoffTime(raw: unknown): string {
  const str = String(raw || '').trim();
  return /^([01]\d|2[0-3]):[0-5]\d$/.test(str) ? str : '13:00';
}

function formatAttCutoffLabel12h(hhmm: string): string {
  const norm = normalizeAttCutoffTime(hhmm);
  const [hhStr, mmStr] = norm.split(':');
  const hh = Number(hhStr);
  const suffix = hh >= 12 ? 'PM' : 'AM';
  const h12 = hh % 12 === 0 ? 12 : hh % 12;
  return `${h12}:${mmStr} ${suffix}`;
}

function resolveTeacherClassFromState(
  stateObj: Record<string, any> | null,
  activeUser: SessionUser
): { matched: boolean; teacherRole: string; assignedClass: string | null } {
  if (!stateObj || typeof stateObj !== 'object') {
    return { matched: false, teacherRole: '', assignedClass: null };
  }
  const stfList = Array.isArray(stateObj.stf) ? stateObj.stf : [];
  const clsList = Array.isArray(stateObj.clsData) ? stateObj.clsData : [];
  const staffId = Number(activeUser.staffId || 0);
  const uname = String(activeUser.username || '').trim().toLowerCase();
  const uNameRaw = String(activeUser.name || '').trim().toLowerCase();

  const matchedStaff = stfList.find((f: any) => {
    if (!f) return false;
    const fid = Number(f.id || 0);
    const empCode = String(f.empCode || `IES-EMP-${String(fid).padStart(3, '0')}`).toLowerCase();
    const fname = String(f.name || '').trim().toLowerCase();
    return (staffId > 0 && fid === staffId) || (uname && empCode === uname) || (uNameRaw && fname === uNameRaw);
  });

  if (!matchedStaff) {
    return { matched: false, teacherRole: '', assignedClass: null };
  }
  const teacherRole = String(matchedStaff.teacherRole || '');
  if (teacherRole === 'Teacher') {
    return { matched: true, teacherRole, assignedClass: null };
  }
  if (teacherRole === 'Class Teacher') {
    const cls = String(matchedStaff.assignedClass || '').trim();
    return { matched: true, teacherRole, assignedClass: cls || null };
  }
  const matches = clsList.filter((c: any) => Number(c?.teacherId || 0) === Number(matchedStaff.id));
  const preferred = matches.find((c: any) => String(c.cls) === '1') || matches[0];
  const assignedClass = preferred ? String(preferred.cls || '').trim() : '';
  return { matched: true, teacherRole, assignedClass: assignedClass || null };
}

function normalizeExamSubjectKey(subName: unknown): string {
  const raw = String(subName || '').trim().toUpperCase().replace(/\s+/g, ' ');
  if (!raw) return '';
  if (raw === 'EVS / SCIENCE' || raw === 'EVS/SCIENCE' || raw === 'ENVIRONMENTAL STUDIES' || raw === 'EVS & SCIENCE' || raw === 'SCIENCE') {
    return 'EVS';
  }
  if (raw === 'G.K.' || raw === 'GK' || raw === 'GENERAL KNOWLEDGE') return 'G.K';
  if (raw === 'MATH' || raw === 'MATHS' || raw === 'MATHEMATICS') return 'MATHEMATICS';
  if (raw === 'ENG' || raw === 'ENGLISH') return 'ENGLISH';
  if (raw === 'BEN' || raw === 'BENGALI') return 'BENGALI';
  if (raw === 'HIN' || raw === 'HINDI') return 'HINDI';
  if (raw === 'DRW' || raw === 'DRAWING' || raw === 'ART' || raw === 'ART & DRAWING') return 'DRAWING';
  return raw;
}

function getExamSubjectMaxMarksServer(normSub: string, evIdx: number): number {
  const scheme: Record<string, number[]> = {
    ENGLISH: [50, 50, 50, 50],
    MATHEMATICS: [50, 50, 50, 50],
    BENGALI: [50, 50, 50, 50],
    HINDI: [50, 50, 25, 25],
    'G.K': [25, 25, 25, 25],
    DRAWING: [25, 25, 25, 50],
    EVS: [50, 50, 50, 50],
  };
  const row = scheme[normSub];
  if (row && typeof row[evIdx] === 'number') return row[evIdx];
  return 50;
}

function resolveTeacherSubjectPairsFromState(
  stateObj: Record<string, any> | null,
  activeUser: SessionUser
): Set<string> {
  const pairs = new Set<string>();
  if (!stateObj || typeof stateObj !== 'object') return pairs;
  const stfList = Array.isArray(stateObj.stf) ? stateObj.stf : [];
  const staffId = Number(activeUser.staffId || 0);
  const uname = String(activeUser.username || '').trim().toLowerCase();
  const uNameRaw = String(activeUser.name || '').trim().toLowerCase();

  const matchedStaff = stfList.find((f: any) => {
    if (!f) return false;
    const fid = Number(f.id || 0);
    const empCode = String(f.empCode || `IES-EMP-${String(fid).padStart(3, '0')}`).toLowerCase();
    const fname = String(f.name || '').trim().toLowerCase();
    return (staffId > 0 && fid === staffId) || (uname && empCode === uname) || (uNameRaw && fname === uNameRaw);
  });

  if (!matchedStaff || !Array.isArray(matchedStaff.assigned)) return pairs;
  for (const item of matchedStaff.assigned) {
    if (!item || typeof item !== 'object') continue;
    const cls = String(item.cls || '').trim();
    const sub = normalizeExamSubjectKey(item.sub || item.subject || '');
    if (cls && sub) {
      pairs.add(`${cls}::${sub}`);
    }
  }
  return pairs;
}

function sanitizeStateSyncAttendanceWrites(
  nextState: Record<string, any>,
  existingState: Record<string, any> | null,
  activeUser: SessionUser
): Record<string, any> {
  if (!existingState || typeof existingState !== 'object') {
    return nextState;
  }
  if (!['SuperAdmin', 'Admin'].includes(activeUser.role) && existingState.superadmin && typeof existingState.superadmin === 'object') {
    nextState.superadmin = existingState.superadmin;
  }
  if (['SuperAdmin', 'Admin', 'Principal'].includes(activeUser.role)) {
    return nextState;
  }

  const srvCutoff = normalizeAttCutoffTime(existingState?.cfg?.attCutoffTime);
  if (!nextState.cfg || typeof nextState.cfg !== 'object') {
    nextState.cfg = typeof existingState.cfg === 'object' && existingState.cfg ? { ...existingState.cfg } : {};
  }
  nextState.cfg.attCutoffTime = srvCutoff;

  const srvAtt = existingState.att && typeof existingState.att === 'object' ? existingState.att : {};
  const srvAttMeta = existingState.attMeta && typeof existingState.attMeta === 'object' ? existingState.attMeta : {};
  const incAtt = nextState.att && typeof nextState.att === 'object' ? nextState.att : {};
  const incAttMeta = nextState.attMeta && typeof nextState.attMeta === 'object' ? nextState.attMeta : {};

  if (activeUser.role === 'Accounts') {
    nextState.att = srvAtt;
    nextState.attMeta = srvAttMeta;
  } else {
    const nowIst = getSchoolNowIST();
    const withinWindow = nowIst.timeStr < srvCutoff;
    const teacherAssignedCls =
      activeUser.role === 'Teacher' ? resolveTeacherClassFromState(existingState, activeUser).assignedClass : null;

    const isKeyEditable = (key: string): boolean => {
      if (!withinWindow || !key.includes('|')) return false;
      const sep = key.indexOf('|');
      const datePart = key.slice(0, sep);
      const clsPart = key.slice(sep + 1).trim();
      if (datePart !== nowIst.dateStr) return false;
      if (activeUser.role === 'DataOperator') return clsPart.length > 0;
      if (activeUser.role === 'Teacher') {
        return Boolean(teacherAssignedCls) && clsPart.toLowerCase() === String(teacherAssignedCls).toLowerCase();
      }
      return false;
    };

    const mergedAtt: Record<string, any> = { ...srvAtt };
    for (const [k, rec] of Object.entries(incAtt)) {
      if (rec && typeof rec === 'object' && isKeyEditable(k)) {
        mergedAtt[k] = rec;
      }
    }

    const mergedAttMeta: Record<string, any> = { ...srvAttMeta };
    for (const [k, meta] of Object.entries(incAttMeta)) {
      if (meta && typeof meta === 'object' && isKeyEditable(k)) {
        mergedAttMeta[k] = meta;
      }
    }

    nextState.att = mergedAtt;
    nextState.attMeta = mergedAttMeta;
  }

  // Preserve authoritative teacher roles & class-subject assignments against non-higher-post edits
  if (Array.isArray(existingState.stf)) {
    const srvById = new Map<number, any>();
    for (const sf of existingState.stf) {
      if (sf && typeof sf === 'object' && sf.id != null) {
        srvById.set(Number(sf.id), sf);
      }
    }
    if (Array.isArray(nextState.stf)) {
      nextState.stf = nextState.stf.map((incF: any) => {
        if (!incF || typeof incF !== 'object') return incF;
        const srvF = srvById.get(Number(incF.id));
        if (!srvF) return incF;
        return {
          ...incF,
          ...(srvF.teacherRole !== undefined ? { teacherRole: srvF.teacherRole } : {}),
          ...(srvF.assignedClass !== undefined ? { assignedClass: srvF.assignedClass } : {}),
          ...(srvF.assigned !== undefined ? { assigned: srvF.assigned } : {}),
        };
      });
    } else {
      nextState.stf = existingState.stf;
    }
  }

  // Scope examination marks writes for Accounts & Teacher
  const srvEv = existingState.ev && typeof existingState.ev === 'object' ? existingState.ev : {};
  const srvEvMeta = existingState.evMeta && typeof existingState.evMeta === 'object' ? existingState.evMeta : {};
  if (activeUser.role === 'Accounts') {
    nextState.ev = srvEv;
    nextState.evMeta = srvEvMeta;
  } else if (activeUser.role === 'Teacher') {
    const teacherPairs = resolveTeacherSubjectPairsFromState(existingState, activeUser);
    const stuClsMap = new Map<string, string>();
    for (const st of Array.isArray(existingState.stu) ? existingState.stu : []) {
      if (st && st.id != null) {
        stuClsMap.set(String(st.id), String(st.cls || '').trim());
      }
    }
    const mergedEv: Record<string, any> = JSON.parse(JSON.stringify(srvEv));
    const incEv = nextState.ev && typeof nextState.ev === 'object' ? nextState.ev : {};
    for (const [sidKey, subMap] of Object.entries(incEv)) {
      const stuCls = stuClsMap.get(String(sidKey)) || '';
      if (!stuCls || !subMap || typeof subMap !== 'object') continue;
      if (!mergedEv[sidKey] || typeof mergedEv[sidKey] !== 'object') mergedEv[sidKey] = {};
      for (const [subKey, vals] of Object.entries(subMap as Record<string, any>)) {
        const normSub = normalizeExamSubjectKey(subKey);
        if (normSub && teacherPairs.has(`${stuCls}::${normSub}`)) {
          mergedEv[sidKey][normSub] = vals;
        }
      }
    }
    nextState.ev = mergedEv;

    const mergedEvMeta: Record<string, any> = { ...srvEvMeta };
    const incEvMeta = nextState.evMeta && typeof nextState.evMeta === 'object' ? nextState.evMeta : {};
    for (const [mk, mv] of Object.entries(incEvMeta)) {
      if (!mk.includes('|') || !mv || typeof mv !== 'object') continue;
      const sep = mk.indexOf('|');
      const mSid = mk.slice(0, sep);
      const mSub = mk.slice(sep + 1);
      const stuCls = stuClsMap.get(String(mSid)) || '';
      const normSub = normalizeExamSubjectKey(mSub);
      if (stuCls && normSub && teacherPairs.has(`${stuCls}::${normSub}`)) {
        mergedEvMeta[mk] = mv;
      }
    }
    nextState.evMeta = mergedEvMeta;
  }

  return nextState;
}

function persistServerStateStore(nextState: Record<string, any>): number {
  const nextVersion = Math.max(Date.now(), (serverStateStore.version || 0) + 1);
  serverStateStore.version = nextVersion;
  serverStateStore.updatedAt = new Date().toISOString();
  serverStateStore.state = nextState;
  syncRuntimeAccountsFromState(nextState);
  try {
    fs.writeFileSync(STATE_FILE_PATH, JSON.stringify(serverStateStore), 'utf8');
  } catch {
    // Non-fatal in read-only environments
  }
  return nextVersion;
}

function verifySecretEqual(expected: string, provided: string): boolean {
  const salt = crypto.randomBytes(16);
  const a = crypto.scryptSync(expected, salt, 32);
  const b = crypto.scryptSync(provided, salt, 32);
  return crypto.timingSafeEqual(a, b);
}

function signSession(user: SessionUser): string {
  const payload = Buffer.from(JSON.stringify(user), 'utf8').toString('base64url');
  const sig = crypto.createHmac('sha256', SESSION_SECRET).update(payload).digest('base64url');
  return `${payload}.${sig}`;
}

function parseCookies(headerVal: string | undefined): Record<string, string> {
  const out: Record<string, string> = {};
  if (!headerVal) return out;
  for (const part of headerVal.split(';')) {
    const idx = part.indexOf('=');
    if (idx === -1) continue;
    const key = part.slice(0, idx).trim();
    const val = part.slice(idx + 1).trim();
    if (key) {
      try {
        out[key] = decodeURIComponent(val);
      } catch {
        out[key] = val;
      }
    }
  }
  return out;
}

function getSessionUser(req: Request): SessionUser | null {
  const cookies = parseCookies(req.headers.cookie);
  const token = cookies[SESSION_COOKIE_NAME];
  if (!token) return null;

  const dotIdx = token.indexOf('.');
  if (dotIdx <= 0) return null;

  const payload = token.slice(0, dotIdx);
  const sig = token.slice(dotIdx + 1);
  const expectedSig = crypto.createHmac('sha256', SESSION_SECRET).update(payload).digest('base64url');

  const sigBuf = Buffer.from(sig, 'utf8');
  const expectedBuf = Buffer.from(expectedSig, 'utf8');
  if (sigBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(sigBuf, expectedBuf)) {
    return null;
  }

  try {
    const parsed = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
    if (parsed && typeof parsed.username === 'string' && typeof parsed.role === 'string') {
      return parsed as SessionUser;
    }
  } catch {
    return null;
  }
  return null;
}

function setSessionCookie(res: Response, token: string, maxAgeSeconds: number): void {
  const parts = [
    `${SESSION_COOKIE_NAME}=${encodeURIComponent(token)}`,
    'Path=/',
    `Max-Age=${maxAgeSeconds}`,
    'HttpOnly',
    'Secure',
    'SameSite=None',
    'Partitioned',
  ];
  res.setHeader('Set-Cookie', parts.join('; '));
}

function isSameOriginMutation(req: Request): boolean {
  const origin = req.headers.origin;
  if (!origin) return true;
  const host = (req.headers['x-forwarded-host'] || req.headers.host || '').toString().split(',')[0].trim();
  if (!host) return false;
  try {
    const parsed = new URL(origin);
    return parsed.host === host;
  } catch {
    return false;
  }
}

function readErpPartial(relativePath: string): string {
  const resolved = path.resolve(ERP_ROOT, relativePath);
  if (!resolved.startsWith(ERP_ROOT + path.sep)) {
    throw new Error('Invalid partial path');
  }
  const raw = fs.readFileSync(resolved, 'utf8');
  return raw.replace(/<\?(?:php|=)[\s\S]*?\?>\r?\n?/g, '');
}

function renderErpDocument(user: SessionUser | null, loginOnly = false): string {
  const headerPath = path.resolve(ERP_ROOT, 'includes', 'header.php');
  let headerHtml = fs.readFileSync(headerPath, 'utf8');
  headerHtml = headerHtml.replace(/^<\?php[\s\S]*?\?>\r?\n?/, '');

  const serializedUser = JSON.stringify(user)
    .replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e')
    .replace(/&/g, '\\u0026');

  headerHtml = headerHtml.replace(
    /<\?=\s*json_encode\(\$user[^)]*\)\s*\?>/,
    serializedUser
  );
  headerHtml = headerHtml.replace(/<\?(?:php|=)[\s\S]*?\?>/g, '5.3');

  const loginHtml = readErpPartial(path.join('login.php'));
  const footerHtml = readErpPartial(path.join('includes', 'footer.php'));

  if (loginOnly) {
    return `${headerHtml}${loginHtml}${footerHtml}`;
  }

  const sidebarHtml = readErpPartial(path.join('includes', 'sidebar.php'));
  const navbarHtml = readErpPartial(path.join('includes', 'navbar.php'));

  const appShellHtml = `
<div class="app-container" id="appMainContainer" style="display: none;">
  ${sidebarHtml}
  <!-- Main Wrapper -->
  <div class="main-wrapper">
    ${navbarHtml}
    <!-- Argon Header Banner Container -->
    <div class="header-banner" id="headerBanner"></div>

    <!-- Stat Cards Overlapping Banner -->
    <div class="stat-cards-container" id="statCards"></div>

    <!-- Main Page Content Target -->
    <main class="page-container" id="pageContent"></main>

    <!-- Mobile Bottom Dock (Displayed only for Teacher & Student portals on mobile) -->
    <nav class="mobile-bottom-nav" id="mobileBottomNav" aria-label="Mobile Portal Navigation"></nav>
  </div>
</div>
`;

  return `${headerHtml}${loginHtml}${appShellHtml}${footerHtml}`;
}

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '15mb' }));

  app.use('/assets', express.static(ASSETS_ROOT, { fallthrough: true }));

  app.all('/api/auth.php', (req: Request, res: Response) => {
    const action = typeof req.query.action === 'string' ? req.query.action : 'session';

    if (action === 'login' && req.method === 'POST') {
      if (!isSameOriginMutation(req)) {
        res.status(403).json({ success: false, message: 'Forbidden origin' });
        return;
      }

      const role = typeof req.body?.role === 'string' ? req.body.role.trim() : '';
      const username = typeof req.body?.username === 'string' ? req.body.username.trim().toLowerCase() : '';
      const password = typeof req.body?.password === 'string' ? req.body.password : '';

      if (!username || !password) {
        res.status(400).json({ success: false, message: 'Username and password are required.' });
        return;
      }

      const matched = runtimeAccounts.get(username);
      if (!matched || (role && matched.role !== role) || !verifySecretEqual(matched.password, password)) {
        res.status(401).json({ success: false, message: 'Invalid username or password.' });
        return;
      }
      const saState = serverStateStore.state?.superadmin;
      const ov = saState?.userOverrides?.[String(matched.id)] ||
        (matched.staffId ? saState?.userOverrides?.[String(matched.staffId)] : null) ||
        (matched.staffId ? saState?.userOverrides?.[String(2000 + Number(matched.staffId))] : null) ||
        (matched.studentId ? saState?.userOverrides?.[String(matched.studentId)] : null) ||
        (matched.studentId ? saState?.userOverrides?.[String(1000 + Number(matched.studentId))] : null);
      if (matched.status !== 'active' || ov?.isLocked) {
        res.status(403).json({ success: false, message: ov?.lockReason ? `Account locked: ${ov.lockReason}` : 'This account has been locked or suspended by the Administrator.' });
        return;
      }
      const roleCfg = matched.role !== 'SuperAdmin' ? saState?.roles?.[matched.role] : null;
      if (roleCfg && (roleCfg.status === 'disabled' || roleCfg.status === 'inactive')) {
        res.status(403).json({ success: false, message: `Role "${roleCfg.name || matched.role}" is currently disabled.` });
        return;
      }
      if (saState?.globalSettings?.maintenanceMode && !['SuperAdmin', 'Admin'].includes(matched.role)) {
        res.status(403).json({ success: false, message: saState.globalSettings.maintenanceMessage || 'System is under maintenance. Only Super Admin / Admin may sign in.' });
        return;
      }

      const sessionUser: SessionUser = {
        userId: matched.id,
        username: matched.username,
        name: matched.name,
        role: matched.role,
        dept: matched.dept,
        studentId: matched.studentId ?? null,
        staffId: matched.staffId ?? null,
        mustChangePassword: Boolean(matched.mustChangePassword),
        timestamp: new Date().toISOString(),
      };

      setSessionCookie(res, signSession(sessionUser), 86400);
      res.json({ success: true, user: sessionUser });
      return;
    }

    if (action === 'change_password' && req.method === 'POST') {
      if (!isSameOriginMutation(req)) {
        res.status(403).json({ success: false, message: 'Forbidden origin' });
        return;
      }
      const activeUser = getSessionUser(req);
      if (!activeUser) {
        res.status(401).json({ success: false, message: 'Unauthorized' });
        return;
      }
      const currentPassword = typeof req.body?.currentPassword === 'string' ? req.body.currentPassword : '';
      const newPassword = typeof req.body?.newPassword === 'string' ? req.body.newPassword : '';
      if (newPassword.length < 4) {
        res.status(400).json({ success: false, message: 'New password must be at least 4 characters long.' });
        return;
      }
      const acc = runtimeAccounts.get(activeUser.username.toLowerCase());
      if (!acc || !verifySecretEqual(acc.password, currentPassword)) {
        res.status(403).json({ success: false, message: 'Current password is incorrect.' });
        return;
      }
      acc.password = newPassword;
      acc.mustChangePassword = false;
      activeUser.mustChangePassword = false;
      setSessionCookie(res, signSession(activeUser), 86400);
      res.json({ success: true, mode: 'client-storage', message: 'Password updated successfully.' });
      return;
    }

    if (action === 'sync_account' && req.method === 'POST') {
      if (!isSameOriginMutation(req)) {
        res.status(403).json({ success: false, message: 'Forbidden origin' });
        return;
      }
      const activeUser = getSessionUser(req);
      if (!activeUser || !['SuperAdmin', 'Admin', 'Principal', 'DataOperator'].includes(activeUser.role)) {
        res.status(403).json({ success: false, message: 'Forbidden' });
        return;
      }
      const username = typeof req.body?.username === 'string' ? req.body.username.trim() : '';
      const password = typeof req.body?.password === 'string' ? req.body.password : '';
      const role = typeof req.body?.role === 'string' ? req.body.role.trim() : 'Student';
      const existing = username ? runtimeAccounts.get(username.toLowerCase()) : undefined;
      if (!username || (!password && !existing)) {
        res.status(400).json({ success: false, message: 'Username and password required.' });
        return;
      }
      const reqStatusRaw = typeof req.body?.status === 'string' ? req.body.status.trim().toLowerCase() : '';
      const nextStatus = ['locked', 'disabled', 'suspended', 'active'].includes(reqStatusRaw)
        ? reqStatusRaw
        : (existing?.status || 'active');
      const nextId = existing?.id || (Number(req.body?.id || 0) || (Math.max(3000, ...Array.from(runtimeAccounts.values()).map((a) => a.id)) + 1));
      const shouldUpdatePw = Boolean(password && (!existing || req.body?.updatePassword === true));
      runtimeAccounts.set(username.toLowerCase(), {
        id: nextId,
        username,
        password: shouldUpdatePw ? password : (existing ? existing.password : password),
        role,
        name: typeof req.body?.name === 'string' ? req.body.name : (existing?.name || username),
        dept: typeof req.body?.dept === 'string' ? req.body.dept : (existing?.dept || 'General'),
        status: nextStatus,
        studentId: req.body?.studentId ? Number(req.body.studentId) : existing?.studentId ?? null,
        staffId: req.body?.staffId ? Number(req.body.staffId) : existing?.staffId ?? null,
        mustChangePassword: existing ? existing.mustChangePassword : true,
      });
      res.json({ success: true, mode: 'client-storage' });
      return;
    }

    if (action === 'logout') {
      if (req.method === 'POST' && !isSameOriginMutation(req)) {
        res.status(403).json({ success: false, message: 'Forbidden origin' });
        return;
      }
      setSessionCookie(res, '', 0);
      res.json({ success: true, message: 'Session terminated.' });
      return;
    }

    const activeUser = getSessionUser(req);
    res.json({ success: Boolean(activeUser), user: activeUser });
  });

  app.all('/api/students/index.php', (req: Request, res: Response) => {
    const activeUser = getSessionUser(req);
    if (!activeUser) {
      res.status(401).json({ success: false, message: 'Unauthorized' });
      return;
    }

    if (req.method === 'POST') {
      if (!isSameOriginMutation(req)) {
        res.status(403).json({ success: false, message: 'Forbidden origin' });
        return;
      }
      if (!['SuperAdmin', 'Admin', 'Principal', 'DataOperator'].includes(activeUser.role)) {
        res.status(403).json({ success: false, message: 'Forbidden' });
        return;
      }

      const name = String(req.body?.name || '').trim().toUpperCase();
      const adm = String(req.body?.adm || req.body?.admission_no || '').trim();
      const cls = String(req.body?.cls || req.body?.class_name || '1').trim();
      const dob = String(req.body?.dob || '').trim();
      const sid = Number(req.body?.id || 0) || (Math.max(15, ...Array.from(runtimeAccounts.values()).map((a) => a.studentId || 0)) + 1);

      if (!name || !adm) {
        res.status(400).json({ success: false, message: 'Student name and admission number are required.' });
        return;
      }

      const initialPassword = formatDobPassword(dob, '01012010');
      runtimeAccounts.set(adm.toLowerCase(), {
        id: 1000 + sid,
        username: adm,
        password: initialPassword,
        role: 'Student',
        name,
        dept: `Class ${cls}`,
        status: 'active',
        studentId: sid,
        staffId: null,
        mustChangePassword: true,
      });

      res.status(201).json({
        success: true,
        mode: 'client-storage',
        module: 'students',
        studentId: sid,
        credentials: { username: adm, password: initialPassword, role: 'Student' },
      });
      return;
    }

    res.json({ success: true, mode: 'client-storage', module: 'students', data: [] });
  });

  app.all('/api/staff/index.php', (req: Request, res: Response) => {
    const activeUser = getSessionUser(req);
    if (!activeUser) {
      res.status(401).json({ success: false, message: 'Unauthorized' });
      return;
    }

    if (req.method === 'POST') {
      if (!isSameOriginMutation(req)) {
        res.status(403).json({ success: false, message: 'Forbidden origin' });
        return;
      }
      if (!['SuperAdmin', 'Admin', 'Principal'].includes(activeUser.role)) {
        res.status(403).json({ success: false, message: 'Forbidden' });
        return;
      }

      const name = String(req.body?.name || '').trim().toUpperCase();
      const type = String(req.body?.type || req.body?.staff_type || 'Teaching').trim();
      const desig = String(req.body?.desig || req.body?.designation || 'TEACHER').trim().toUpperCase();
      const dob = String(req.body?.dob || '').trim();
      const fid = Number(req.body?.id || 0) || (Math.max(6, ...Array.from(runtimeAccounts.values()).map((a) => a.staffId || 0)) + 1);
      const empCode = formatEmpCode(fid, req.body?.emp_code || req.body?.empCode);

      if (!name || !desig) {
        res.status(400).json({ success: false, message: 'Staff name and designation are required.' });
        return;
      }

      const assignedRole = determineStaffRole(type, desig);
      const initialPassword = formatDobPassword(dob, '01011990');
      runtimeAccounts.set(empCode.toLowerCase(), {
        id: 2000 + fid,
        username: empCode,
        password: initialPassword,
        role: assignedRole,
        name,
        dept: type === 'Teaching' ? 'Academics' : 'Administration',
        status: 'active',
        studentId: null,
        staffId: fid,
        mustChangePassword: true,
      });

      res.status(201).json({
        success: true,
        mode: 'client-storage',
        module: 'staff',
        staffId: fid,
        credentials: { username: empCode, password: initialPassword, role: assignedRole },
      });
      return;
    }

    res.json({ success: true, mode: 'client-storage', module: 'staff', data: [] });
  });

  interface RelationalPatchStore {
    stuDues: Array<{ id: number; admission_no?: string; due_amount: number }>;
    att: Record<string, Record<string, string>>;
    pays: Array<Record<string, any>>;
  }
  const relationalPatchStore: RelationalPatchStore = {
    stuDues: [],
    att: {},
    pays: [],
  };

  app.all(['/api/state_sync', '/api/state_sync.php'], (req: Request, res: Response) => {
    const activeUser = getSessionUser(req);
    if (!activeUser) {
      res.status(401).json({ success: false, message: 'Unauthorized' });
      return;
    }

    if (req.method === 'POST') {
      if (!isSameOriginMutation(req)) {
        res.status(403).json({ success: false, message: 'Forbidden origin' });
        return;
      }
      if (['Student', 'Parent'].includes(activeUser.role)) {
        res.status(403).json({ success: false, message: 'Only authorized staff/admin accounts can sync shared school state.' });
        return;
      }
      const nextState = req.body?.state;
      if (!nextState || typeof nextState !== 'object' || !Array.isArray(nextState.stu) || !nextState.cfg) {
        res.status(400).json({ success: false, message: 'Invalid ERP state payload.' });
        return;
      }
      const sanitizedState = sanitizeStateSyncAttendanceWrites(nextState, serverStateStore.state, activeUser);
      const version = persistServerStateStore(sanitizedState);
      res.json({ success: true, mode: 'server-sync', version, updatedAt: serverStateStore.updatedAt });
      return;
    }

    const sinceVer = Number(req.query?.since || 0);
    if (sinceVer > 0 && serverStateStore.version > 0 && sinceVer === serverStateStore.version) {
      res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, max-age=0');
      res.json({
        success: true,
        mode: 'server-sync',
        unchanged: true,
        version: serverStateStore.version,
        updatedAt: serverStateStore.updatedAt,
      });
      return;
    }

    const hasPatch =
      !serverStateStore.state &&
      (relationalPatchStore.stuDues.length > 0 ||
        Object.keys(relationalPatchStore.att).length > 0 ||
        relationalPatchStore.pays.length > 0);

    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, max-age=0');
    res.json({
      success: true,
      mode: 'server-sync',
      version: serverStateStore.version,
      updatedAt: serverStateStore.updatedAt,
      state: serverStateStore.state,
      relationalPatch: hasPatch ? relationalPatchStore : null,
    });
  });

  app.all('/api/fees/index.php', (req: Request, res: Response) => {
    const activeUser = getSessionUser(req);
    if (!activeUser) {
      res.status(401).json({ success: false, message: 'Unauthorized' });
      return;
    }

    if (req.method === 'POST') {
      if (!isSameOriginMutation(req)) {
        res.status(403).json({ success: false, message: 'Forbidden origin' });
        return;
      }
      if (!['SuperAdmin', 'Admin', 'Principal', 'Accounts', 'DataOperator'].includes(activeUser.role)) {
        res.status(403).json({ success: false, message: 'Forbidden' });
        return;
      }

      const action = String(req.body?.action || '').trim();
      if (serverStateStore.state && Array.isArray(serverStateStore.state.stu)) {
        const st = serverStateStore.state;
        st.pays = Array.isArray(st.pays) ? st.pays : [];

        if (action === 'collect' || action === 'concession' || action === 'refund') {
          const sid = Number(req.body?.studentId || 0);
          const adm = String(req.body?.adm || '').trim().toLowerCase();
          const stu = st.stu.find((x: any) => Number(x.id) === sid || (adm && String(x.adm || '').trim().toLowerCase() === adm));
          if (stu && typeof req.body?.due === 'number') {
            stu.due = Math.max(0, Number(req.body.due) || 0);
          }
          if (req.body?.payment && typeof req.body.payment === 'object') {
            const pay = req.body.payment;
            const exists = st.pays.some((p: any) => Number(p.no) === Number(pay.no));
            if (!exists) {
              st.pays.push(pay);
            }
          }
          if (st.cfg && typeof req.body?.nextReceiptNo === 'number') {
            st.cfg.rno = Math.max(Number(st.cfg.rno) || 1004, Number(req.body.nextReceiptNo));
          }
          const version = persistServerStateStore(st);
          res.json({ success: true, mode: 'server-sync', module: 'fees', version });
          return;
        }

        if (action === 'bulk_due' && Array.isArray(req.body?.dues)) {
          for (const item of req.body.dues) {
            const stu = st.stu.find((x: any) => Number(x.id) === Number(item.id));
            if (stu) stu.due = Math.max(0, Number(item.due) || 0);
          }
          const version = persistServerStateStore(st);
          res.json({ success: true, mode: 'server-sync', module: 'fees', version });
          return;
        }
      } else {
        if (action === 'collect' || action === 'concession' || action === 'refund') {
          const sid = Number(req.body?.studentId || 0);
          const adm = String(req.body?.adm || '').trim();
          if (sid > 0 && typeof req.body?.due === 'number') {
            const dueVal = Math.max(0, Number(req.body.due) || 0);
            const idx = relationalPatchStore.stuDues.findIndex((d) => d.id === sid);
            if (idx >= 0) relationalPatchStore.stuDues[idx].due_amount = dueVal;
            else relationalPatchStore.stuDues.push({ id: sid, admission_no: adm, due_amount: dueVal });
          }
          if (req.body?.payment && typeof req.body.payment === 'object') {
            const pay = req.body.payment;
            if (!relationalPatchStore.pays.some((p) => Number(p.no) === Number(pay.no))) {
              relationalPatchStore.pays.push(pay);
            }
          }
        } else if (action === 'bulk_due' && Array.isArray(req.body?.dues)) {
          for (const item of req.body.dues) {
            const sid = Number(item.id || 0);
            if (sid <= 0) continue;
            const dueVal = Math.max(0, Number(item.due) || 0);
            const idx = relationalPatchStore.stuDues.findIndex((d) => d.id === sid);
            if (idx >= 0) relationalPatchStore.stuDues[idx].due_amount = dueVal;
            else relationalPatchStore.stuDues.push({ id: sid, due_amount: dueVal });
          }
        }
        serverStateStore.version = Math.max(Date.now(), (serverStateStore.version || 0) + 1);
        serverStateStore.updatedAt = new Date().toISOString();
        res.json({ success: true, mode: 'server-sync', module: 'fees', version: serverStateStore.version });
        return;
      }

      res.json({ success: true, mode: 'server-sync', module: 'fees', version: serverStateStore.version });
      return;
    }

    const stuList = (serverStateStore.state && Array.isArray(serverStateStore.state.pays))
      ? serverStateStore.state.pays
      : relationalPatchStore.pays;
    res.json({
      success: true,
      mode: 'server-sync',
      module: 'fees',
      data: stuList,
      version: serverStateStore.version,
    });
  });

  app.all('/api/attendance/index.php', (req: Request, res: Response) => {
    const activeUser = getSessionUser(req);
    if (!activeUser) {
      res.status(401).json({ success: false, message: 'Unauthorized' });
      return;
    }

    if (req.method === 'POST') {
      if (!isSameOriginMutation(req)) {
        res.status(403).json({ success: false, message: 'Forbidden origin' });
        return;
      }
      if (!['SuperAdmin', 'Admin', 'Principal', 'DataOperator', 'Teacher'].includes(activeUser.role)) {
        res.status(403).json({ success: false, message: 'Forbidden' });
        return;
      }

      const key = String(req.body?.key || '').trim();
      const rawRecords = req.body?.records;
      if (!key || !key.includes('|') || !rawRecords || typeof rawRecords !== 'object' || Array.isArray(rawRecords)) {
        res.status(400).json({ success: false, message: 'Invalid attendance payload.' });
        return;
      }

      const sepIdx = key.indexOf('|');
      const datePart = key.slice(0, sepIdx).trim();
      const clsPart = key.slice(sepIdx + 1).trim();
      if (!/^\d{4}-\d{2}-\d{2}$/.test(datePart)) {
        res.status(400).json({ success: false, message: 'Invalid attendance date in register key.' });
        return;
      }
      const targetCls = String(req.body?.cls || clsPart).trim().slice(0, 32);
      if (!targetCls) {
        res.status(400).json({ success: false, message: 'Invalid class in attendance payload.' });
        return;
      }
      const canonicalKey = `${datePart}|${targetCls}`;

      if (activeUser.role === 'Teacher' && serverStateStore.state && typeof serverStateStore.state === 'object') {
        const info = resolveTeacherClassFromState(serverStateStore.state, activeUser);
        if (!info.matched) {
          res.status(403).json({ success: false, message: 'Forbidden: Only designated Class Teachers can mark student attendance.' });
          return;
        }
        if (info.teacherRole === 'Teacher') {
          res.status(403).json({ success: false, message: 'Forbidden: Subject Teachers cannot mark morning student attendance.' });
          return;
        }
        if (!info.assignedClass || info.assignedClass.toLowerCase() !== targetCls.toLowerCase()) {
          res.status(403).json({
            success: false,
            message: info.assignedClass
              ? `Forbidden: Class Teacher access is restricted to Class ${info.assignedClass} only.`
              : 'Forbidden: You are not assigned as Class Teacher for any class.',
          });
          return;
        }
      }

      const isHigherPost = ['SuperAdmin', 'Admin', 'Principal'].includes(activeUser.role);
      const nowIst = getSchoolNowIST();
      const cutoffTime = normalizeAttCutoffTime(serverStateStore.state?.cfg?.attCutoffTime);
      const cutoffLabel = formatAttCutoffLabel12h(cutoffTime);

      if (!isHigherPost) {
        if (datePart !== nowIst.dateStr) {
          res.status(403).json({
            success: false,
            message: 'Forbidden: Previous and future day attendance records are locked. Only Admin or Principal can adjust other dates.',
          });
          return;
        }
        if (nowIst.timeStr >= cutoffTime) {
          res.status(403).json({
            success: false,
            message: `Forbidden: Half-day edit window closed at ${cutoffLabel}. Today's register is saved & locked; ask Admin or Principal to adjust.`,
          });
          return;
        }
      }

      const cleanRecords: Record<string, string> = {};
      for (const [sid, val] of Object.entries(rawRecords as Record<string, unknown>)) {
        const s = String(val || '').trim().toUpperCase();
        if (s === 'P' || s === 'A' || s === 'L') {
          cleanRecords[String(sid)] = s;
        } else if (s === 'T') {
          cleanRecords[String(sid)] = 'P';
        }
      }

      if (serverStateStore.state && typeof serverStateStore.state === 'object') {
        const st = serverStateStore.state;
        st.att = (st.att && typeof st.att === 'object') ? st.att : {};
        st.att[canonicalKey] = cleanRecords;
        st.attMeta = (st.attMeta && typeof st.attMeta === 'object') ? st.attMeta : {};
        const prevMeta = (st.attMeta[canonicalKey] && typeof st.attMeta[canonicalKey] === 'object') ? st.attMeta[canonicalKey] : {};
        const actorName = String(activeUser.name || activeUser.username || activeUser.role || 'Staff').slice(0, 80);
        const actorRole = String(activeUser.role || 'Teacher').slice(0, 32);
        st.attMeta[canonicalKey] = {
          markedBy: prevMeta.markedBy || actorName,
          markedRole: prevMeta.markedRole || actorRole,
          markedAt: prevMeta.markedAt || nowIst.stampStr,
          lastEditedBy: actorName,
          lastEditedRole: actorRole,
          lastEditedAt: nowIst.stampStr,
          date: datePart,
          cls: targetCls,
          count: Object.keys(cleanRecords).length,
        };
        const version = persistServerStateStore(st);
        res.json({ success: true, mode: 'server-sync', module: 'attendance', version });
        return;
      }

      relationalPatchStore.att[canonicalKey] = cleanRecords;
      serverStateStore.version = Math.max(Date.now(), (serverStateStore.version || 0) + 1);
      serverStateStore.updatedAt = new Date().toISOString();
      res.json({ success: true, mode: 'server-sync', module: 'attendance', version: serverStateStore.version });
      return;
    }

    const attMap = (serverStateStore.state && typeof serverStateStore.state.att === 'object')
      ? serverStateStore.state.att
      : relationalPatchStore.att;
    res.json({
      success: true,
      mode: 'server-sync',
      module: 'attendance',
      data: attMap,
      version: serverStateStore.version,
    });
  });

  app.all('/api/examinations/index.php', (req: Request, res: Response) => {
    const activeUser = getSessionUser(req);
    if (!activeUser) {
      res.status(401).json({ success: false, message: 'Unauthorized' });
      return;
    }

    if (req.method === 'POST') {
      if (!isSameOriginMutation(req)) {
        res.status(403).json({ success: false, message: 'Forbidden origin' });
        return;
      }
      if (!['SuperAdmin', 'Admin', 'Principal', 'DataOperator', 'Teacher'].includes(activeUser.role)) {
        res.status(403).json({ success: false, message: 'Forbidden: Not authorized to edit examination marks.' });
        return;
      }

      const rawEntries = Array.isArray(req.body?.entries)
        ? req.body.entries
        : (req.body?.studentId ? [req.body] : []);
      if (!rawEntries.length) {
        res.status(400).json({ success: false, message: 'Invalid examination marks payload.' });
        return;
      }

      const st = serverStateStore.state;
      const isTeacher = activeUser.role === 'Teacher';
      const teacherPairs = isTeacher && st ? resolveTeacherSubjectPairsFromState(st, activeUser) : new Set<string>();
      const stuClsMap = new Map<number, string>();
      if (st && Array.isArray(st.stu)) {
        for (const s of st.stu) {
          if (s && s.id != null) stuClsMap.set(Number(s.id), String(s.cls || '').trim());
        }
      }

      const validated: Array<{ sid: number; sub: string; evIdx: number; marks: number | '' }> = [];
      for (const entry of rawEntries) {
        if (!entry || typeof entry !== 'object') continue;
        const sid = Number(entry.studentId || 0);
        const normSub = normalizeExamSubjectKey(entry.subject);
        const evIdx = Number(entry.evIdx ?? -1);
        const rawMarks = entry.marks ?? '';

        if (!Number.isInteger(sid) || sid <= 0 || !normSub || !Number.isInteger(evIdx) || evIdx < 0 || evIdx > 3) {
          res.status(400).json({ success: false, message: 'Invalid student, subject, or exam index.' });
          return;
        }

        if (isTeacher && st) {
          const stuCls = stuClsMap.get(sid) || '';
          if (!stuCls || !teacherPairs.has(`${stuCls}::${normSub}`)) {
            res.status(403).json({
              success: false,
              message: 'Forbidden: You are only allowed to enter marks for subjects & classes assigned to you.',
            });
            return;
          }
        }

        const maxFm = getExamSubjectMaxMarksServer(normSub, evIdx);
        const isClear = rawMarks === '' || rawMarks === null || rawMarks === undefined;
        const numMarks = isClear ? '' : Number(rawMarks);
        if (!isClear && (Number.isNaN(numMarks as number) || (numMarks as number) < 0 || (numMarks as number) > maxFm)) {
          res.status(400).json({ success: false, message: `Marks for ${normSub} must be between 0 and ${maxFm}.` });
          return;
        }

        validated.push({ sid, sub: normSub, evIdx, marks: numMarks });
      }

      if (st && typeof st === 'object') {
        const nowIst = getSchoolNowIST();
        const actorName = String(activeUser.name || activeUser.username || activeUser.role).slice(0, 80);
        st.ev = st.ev && typeof st.ev === 'object' ? st.ev : {};
        st.evMeta = st.evMeta && typeof st.evMeta === 'object' ? st.evMeta : {};

        for (const v of validated) {
          const sidStr = String(v.sid);
          if (!st.ev[sidStr] || typeof st.ev[sidStr] !== 'object') st.ev[sidStr] = {};
          const arr = Array.isArray(st.ev[sidStr][v.sub]) ? [...st.ev[sidStr][v.sub]] : [];
          arr[v.evIdx] = v.marks;
          st.ev[sidStr][v.sub] = arr;

          st.evMeta[`${sidStr}|${v.sub}`] = {
            studentId: v.sid,
            sub: v.sub,
            lastEditedBy: actorName,
            lastEditedRole: activeUser.role,
            lastEditedAt: nowIst.stampStr,
          };
        }

        const version = persistServerStateStore(st);
        res.json({ success: true, mode: 'server-sync', module: 'examinations', saved: validated.length, version });
        return;
      }

      serverStateStore.version = Math.max(Date.now(), (serverStateStore.version || 0) + 1);
      serverStateStore.updatedAt = new Date().toISOString();
      res.json({ success: true, mode: 'server-sync', module: 'examinations', saved: validated.length, version: serverStateStore.version });
      return;
    }

    const evMap = (serverStateStore.state && typeof serverStateStore.state.ev === 'object') ? serverStateStore.state.ev : {};
    res.json({ success: true, mode: 'server-sync', module: 'examinations', data: evMap, version: serverStateStore.version });
  });

  app.all('/api/:module', (req: Request, res: Response) => {
    const activeUser = getSessionUser(req);
    if (!activeUser) {
      res.status(401).json({ success: false, message: 'Unauthorized' });
      return;
    }
    const mod = String(req.params.module || '').replace(/[^a-z0-9_-]/gi, '');
    res.json({
      success: true,
      mode: 'client-storage',
      module: mod,
      data: [],
    });
  });

  app.get('/logout.php', (_req: Request, res: Response) => {
    setSessionCookie(res, '', 0);
    res.redirect('/');
  });

  app.get('/login.php', (req: Request, res: Response) => {
    const user = getSessionUser(req);
    if (user) {
      res.redirect('/');
      return;
    }
    res.type('html').send(renderErpDocument(null, true));
  });

  app.get(['/', '/index.php'], (req: Request, res: Response) => {
    const user = getSessionUser(req);
    res.type('html').send(renderErpDocument(user, false));
  });

  if (process.env.NODE_ENV !== 'production') {
    const vitePromise = createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    vitePromise.catch((err) => {
      console.error('Vite dev middleware initialization error:', err);
    });
    app.use(async (req, res, next) => {
      try {
        const vite = await vitePromise;
        vite.middlewares(req, res, next);
      } catch (err) {
        next(err);
      }
    });
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    if (fs.existsSync(distDir)) {
      app.use(express.static(distDir));
    }
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Ideal English School ERP preview running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start preview server:', err);
  process.exit(1);
});
