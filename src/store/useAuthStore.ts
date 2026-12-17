import { useCallback, useEffect, useState } from 'react';
import { MemberUser } from '../types/shop';

interface StoredMemberRecord extends MemberUser {
  passwordHash: string;
  salt: string;
}

const MEMBERS_KEY = 'framepark_members_v1';
const SESSION_KEY = 'framepark_session_v1';
const AUTH_CHANNEL = 'framepark_auth_sync_v1';

async function hashPassword(password: string, salt: string): Promise<string> {
  const data = new TextEncoder().encode(`${salt}:${password}`);
  if (typeof crypto !== 'undefined' && crypto.subtle) {
    const digest = await crypto.subtle.digest('SHA-256', data);
    return Array.from(new Uint8Array(digest))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  // Deterministic fallback if SubtleCrypto is unavailable in non-secure context
  let h = 2166136261;
  for (let i = 0; i < data.length; i++) {
    h ^= data[i];
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0).toString(16);
}

function generateSalt(): string {
  if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
    const arr = new Uint8Array(12);
    crypto.getRandomValues(arr);
    return Array.from(arr, (b) => b.toString(16).padStart(2, '0')).join('');
  }
  return `${Date.now().toString(16)}${Math.random().toString(16).slice(2, 10)}`;
}

function loadMembers(): StoredMemberRecord[] {
  try {
    const raw = localStorage.getItem(MEMBERS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function loadSession(): MemberUser | null {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as MemberUser;
    return parsed && parsed.id && parsed.email ? parsed : null;
  } catch {
    return null;
  }
}

export function useAuthStore() {
  const [members, setMembers] = useState<StoredMemberRecord[]>(loadMembers);
  const [currentUser, setCurrentUser] = useState<MemberUser | null>(loadSession);

  useEffect(() => {
    let channel: BroadcastChannel | null = null;
    if (typeof BroadcastChannel !== 'undefined') {
      channel = new BroadcastChannel(AUTH_CHANNEL);
      channel.onmessage = (e) => {
        if (e.data?.type === 'AUTH_UPDATED') {
          setCurrentUser(e.data.user ?? null);
          if (Array.isArray(e.data.members)) {
            setMembers(e.data.members);
          }
        }
      };
    }

    const handleStorage = (e: StorageEvent) => {
      if (e.key === SESSION_KEY) {
        setCurrentUser(loadSession());
      }
      if (e.key === MEMBERS_KEY) {
        setMembers(loadMembers());
      }
    };
    window.addEventListener('storage', handleStorage);
    return () => {
      window.removeEventListener('storage', handleStorage);
      channel?.close();
    };
  }, []);

  const broadcastAuth = (user: MemberUser | null, nextMembers: StoredMemberRecord[]) => {
    try {
      if (user) {
        localStorage.setItem(SESSION_KEY, JSON.stringify(user));
      } else {
        localStorage.removeItem(SESSION_KEY);
      }
      localStorage.setItem(MEMBERS_KEY, JSON.stringify(nextMembers));
      if (typeof BroadcastChannel !== 'undefined') {
        const channel = new BroadcastChannel(AUTH_CHANNEL);
        channel.postMessage({ type: 'AUTH_UPDATED', user, members: nextMembers });
        channel.close();
      }
    } catch {
      // ignore storage quota errors
    }
  };

  const register = useCallback(
    async (
      name: string,
      email: string,
      password: string
    ): Promise<{ ok: true; user: MemberUser } | { ok: false; errorCode: 'INVALID' | 'SHORT_PW' | 'EXISTS' }> => {
      const cleanName = name.trim();
      const cleanEmail = email.trim().toLowerCase();
      if (!cleanName || !cleanEmail.includes('@')) {
        return { ok: false, errorCode: 'INVALID' };
      }
      if (password.length < 6) {
        return { ok: false, errorCode: 'SHORT_PW' };
      }
      const existing = loadMembers();
      if (existing.some((m) => m.email.toLowerCase() === cleanEmail)) {
        return { ok: false, errorCode: 'EXISTS' };
      }

      const salt = generateSalt();
      const passwordHash = await hashPassword(password, salt);
      const record: StoredMemberRecord = {
        id: `usr-${Date.now()}`,
        name: cleanName,
        email: cleanEmail,
        createdAt: new Date().toISOString(),
        salt,
        passwordHash,
      };
      const publicUser: MemberUser = {
        id: record.id,
        name: record.name,
        email: record.email,
        createdAt: record.createdAt,
      };
      const nextMembers = [record, ...existing];
      setMembers(nextMembers);
      setCurrentUser(publicUser);
      broadcastAuth(publicUser, nextMembers);
      return { ok: true, user: publicUser };
    },
    []
  );

  const login = useCallback(
    async (
      email: string,
      password: string
    ): Promise<{ ok: true; user: MemberUser } | { ok: false; errorCode: 'BAD_CREDENTIALS' }> => {
      const cleanEmail = email.trim().toLowerCase();
      const existing = loadMembers();
      const found = existing.find((m) => m.email.toLowerCase() === cleanEmail);
      if (!found) {
        return { ok: false, errorCode: 'BAD_CREDENTIALS' };
      }
      const candidateHash = await hashPassword(password, found.salt);
      if (candidateHash !== found.passwordHash) {
        return { ok: false, errorCode: 'BAD_CREDENTIALS' };
      }
      const publicUser: MemberUser = {
        id: found.id,
        name: found.name,
        email: found.email,
        createdAt: found.createdAt,
      };
      setCurrentUser(publicUser);
      broadcastAuth(publicUser, existing);
      return { ok: true, user: publicUser };
    },
    []
  );

  const loginDemoMember = useCallback(async (displayName = 'Creator Member'): Promise<MemberUser> => {
    const demoEmail = 'creator@visualpark-member.jp';
    const existing = loadMembers();
    let found = existing.find((m) => m.email === demoEmail);
    let nextMembers = existing;

    if (!found) {
      const salt = generateSalt();
      const passwordHash = await hashPassword(`demo-${salt}`, salt);
      found = {
        id: 'usr-demo-creator',
        name: displayName,
        email: demoEmail,
        createdAt: new Date().toISOString(),
        salt,
        passwordHash,
      };
      nextMembers = [found, ...existing];
      setMembers(nextMembers);
    }

    const publicUser: MemberUser = {
      id: found.id,
      name: found.name,
      email: found.email,
      createdAt: found.createdAt,
    };
    setCurrentUser(publicUser);
    broadcastAuth(publicUser, nextMembers);
    return publicUser;
  }, []);

  const logout = useCallback(() => {
    setCurrentUser(null);
    broadcastAuth(null, loadMembers());
  }, []);

  const publicMembers: MemberUser[] = members.map(({ id, name, email, createdAt }) => ({
    id,
    name,
    email,
    createdAt,
  }));

  return {
    currentUser,
    members: publicMembers,
    register,
    login,
    loginDemoMember,
    logout,
  };
}
