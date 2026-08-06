import { useEffect, useMemo, useRef, useState } from 'react';
import { api, backendEnabled, connectRealtime } from './lib/api.js';

const ACCOUNT_KEY = 'localreach-account-v2';
const SESSION_KEY = 'localreach-session-v2';

const Icon = ({ name, size = 20, strokeWidth = 1.8, className = '' }) => {
  const paths = {
    home: <><path d="m3 10 9-7 9 7"/><path d="M5 9v11h14V9"/><path d="M9 20v-6h6v6"/></>,
    message: <><path d="M20 11.5a7.5 7.5 0 0 1-7.5 7.5H7l-4 3v-10.5A7.5 7.5 0 0 1 10.5 4H13a7 7 0 0 1 7 7.5Z"/><path d="M8 10h.01M12 10h.01M16 10h.01" strokeWidth="3"/></>,
    users: <><path d="M16 20v-1.5a4 4 0 0 0-4-4H7a4 4 0 0 0-4 4V20"/><circle cx="9.5" cy="7" r="3.5"/><path d="M17 11a3.5 3.5 0 0 0 0-7M21 20v-1.5a4 4 0 0 0-3-3.87"/></>,
    bell: <><path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4"/></>,
    user: <><circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/></>,
    settings: <><path d="M12 8.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7Z"/><path d="m19.4 15 .1.1a1.8 1.8 0 0 1-2.5 2.5l-.1-.1a1.8 1.8 0 0 0-3 .9v.2a1.8 1.8 0 0 1-3.6 0v-.2a1.8 1.8 0 0 0-3-.9l-.1.1a1.8 1.8 0 0 1-2.5-2.5l.1-.1a1.8 1.8 0 0 0-.9-3h-.2a1.8 1.8 0 0 1 0-3.6h.2a1.8 1.8 0 0 0 .9-3l-.1-.1A1.8 1.8 0 0 1 7.2 2.8l.1.1a1.8 1.8 0 0 0 3-.9v-.2a1.8 1.8 0 0 1 3.6 0V2a1.8 1.8 0 0 0 3 .9l.1-.1a1.8 1.8 0 0 1 2.5 2.5l-.1.1a1.8 1.8 0 0 0 .9 3h.2a1.8 1.8 0 0 1 0 3.6h-.2a1.8 1.8 0 0 0-.9 3Z"/></>,
    logout: <><path d="M10 17l5-5-5-5M15 12H3"/><path d="M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3"/></>,
    menu: <><path d="M4 6h16M4 12h16M4 18h16"/></>,
    search: <><circle cx="10.8" cy="10.8" r="6.8"/><path d="m16 16 4.5 4.5"/></>,
    sun: <><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.42 1.42M17.65 17.65l1.42 1.42M2 12h2M20 12h2M4.93 19.07l1.42-1.42M17.65 6.35l1.42-1.42"/></>,
    moon: <path d="M20.5 14.5A8.5 8.5 0 0 1 9.5 3.5 8.5 8.5 0 1 0 20.5 14.5Z"/>,
    chevronDown: <path d="m6 9 6 6 6-6"/>,
    chevronRight: <path d="m9 18 6-6-6-6"/>,
    arrowLeft: <><path d="m15 18-6-6 6-6"/><path d="M9 12h11"/></>,
    arrowUpRight: <><path d="M7 17 17 7M7 7h10v10"/></>,
    plus: <><path d="M12 5v14M5 12h14"/></>,
    send: <><path d="m22 2-7 20-4-9-9-4Z"/><path d="M22 2 11 13"/></>,
    smile: <><circle cx="12" cy="12" r="9"/><path d="M8 14s1.5 2 4 2 4-2 4-2M9 9h.01M15 9h.01" strokeWidth="2.5"/></>,
    paperclip: <path d="m20.5 11.5-8.8 8.8a5 5 0 0 1-7.1-7.1l8.9-8.9a3.5 3.5 0 0 1 5 5l-8.9 8.9a2 2 0 0 1-2.8-2.8l8.5-8.5"/>,
    more: <><circle cx="5" cy="12" r="1" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="1" fill="currentColor" stroke="none"/><circle cx="19" cy="12" r="1" fill="currentColor" stroke="none"/></>,
    edit: <><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L8 18l-4 1 1-4Z"/></>,
    copy: <><rect x="9" y="9" width="11" height="11" rx="2"/><path d="M15 9V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h3"/></>,
    check: <path d="m5 12 4 4L19 6"/>,
    checkCircle: <><circle cx="12" cy="12" r="9"/><path d="m8 12 2.5 2.5L16.5 9"/></>,
    x: <><path d="m6 6 12 12M18 6 6 18"/></>,
    lock: <><rect x="5" y="10" width="14" height="10" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/></>,
    key: <><circle cx="8" cy="15" r="4"/><path d="m11 12 7-7M15 8l2 2M17 6l2 2"/></>,
    help: <><circle cx="12" cy="12" r="9"/><path d="M9.8 9a2.3 2.3 0 1 1 3.7 1.8c-.9.7-1.5 1.2-1.5 2.5M12 17h.01"/></>,
    shield: <><path d="M12 21s8-3.5 8-10V5l-8-3-8 3v6c0 6.5 8 10 8 10Z"/><path d="m9 12 2 2 4-4"/></>,
    userPlus: <><circle cx="9" cy="8" r="4"/><path d="M2 21a7 7 0 0 1 14 0M19 8v6M16 11h6"/></>,
    sparkles: <><path d="m12 3-1.2 4.3L7 9l3.8 1.7L12 15l1.2-4.3L17 9l-3.8-1.7Z"/><path d="m19 15-.6 2.1L16 18l2.4.9L19 21l.6-2.1L22 18l-2.4-.9ZM5 3l.4 1.6L7 5.2l-1.6.6L5 7.4 4.6 5.8 3 5.2l1.6-.6Z"/></>,
    trash: <><path d="M4 7h16M10 11v6M14 11v6"/><path d="M6 7l1 13h10l1-13M9 7V4h6v3"/></>,
    forward: <><path d="m14 5 7 7-7 7"/><path d="M21 12H6a3 3 0 0 0-3 3v2"/></>,
    reply: <><path d="m9 7-7 5 7 5v-3c5 0 8 1 11 4-1-5-4-9-11-9Z"/></>,
    download: <><path d="M12 3v12M7 10l5 5 5-5M5 21h14"/></>,
  };
  return <svg className={`icon ${className}`} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name]}</svg>;
};

const directoryPeople = [
  { id: 'rumman', name: 'Rumman Rashid', handle: 'rumman.editz', initials: 'RR', tone: 'amber' },
  { id: 'aman', name: 'Aman Afroz', handle: 'aman.design', initials: 'AA', tone: 'blue' },
  { id: 'shezil', name: 'Shezil Ansari', handle: 'shezil.ansari', initials: 'SA', tone: 'rose' },
  { id: 'abdul', name: 'Abdul Muheed', handle: 'abdul.builds', initials: 'AM', tone: 'slate' },
  { id: 'aqsa', name: 'Aqsa Majid', handle: 'aqsa.works', initials: 'AQ', tone: 'violet' },
  { id: 'zoya', name: 'Zoya Mubeen', handle: 'zoya.writes', initials: 'ZM', tone: 'teal' },
];

const navItems = [
  { id: 'dashboard', label: 'Home', icon: 'home' },
  { id: 'chats', label: 'Chats', icon: 'message' },
  { id: 'people', label: 'People', icon: 'users' },
  { id: 'requests', label: 'Requests', icon: 'bell' },
  { id: 'profile', label: 'Profile', icon: 'user' },
  { id: 'settings', label: 'Settings', icon: 'settings' },
];

function makeInitials(name = '') {
  return name.split(' ').filter(Boolean).slice(0, 2).map((part) => part[0]).join('').toUpperCase() || 'ME';
}

function formatDate(date = new Date()) {
  return new Intl.DateTimeFormat(undefined, { weekday: 'long', month: 'long', day: '2-digit' }).format(date);
}

function formatTime(date = new Date()) {
  return new Intl.DateTimeFormat(undefined, { hour: 'numeric', minute: '2-digit' }).format(date);
}

function getGreeting(date = new Date()) {
  const hour = date.getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 18) return 'Good afternoon';
  return 'Good evening';
}

function createProfile(values) {
  return {
    name: values.name.trim(),
    email: values.email.trim(),
    handle: values.handle.trim().replace(/^@/, '').toLowerCase(),
    bio: values.bio?.trim() || 'Here to keep the good conversations close.',
    initials: makeInitials(values.name),
    avatarUrl: values.avatarUrl || '',
    memberSince: new Intl.DateTimeFormat(undefined, { month: 'long', year: 'numeric' }).format(new Date()),
  };
}

function emptyAccount() {
  return { profile: null, password: '', incomingRequests: [], outgoingRequests: [], conversations: [] };
}

function normalizeAccount(value) {
  const base = emptyAccount();
  const profile = value?.profile ? { ...value.profile, initials: value.profile.initials || makeInitials(value.profile.name) } : null;
  return { ...base, ...value, profile, incomingRequests: value?.incomingRequests || [], outgoingRequests: value?.outgoingRequests || [], conversations: value?.conversations || [] };
}

function userToPerson(user, tone = 'blue') {
  return { id: user.id || user._id, userId: user.id || user._id, name: user.name, handle: user.handle, initials: makeInitials(user.name), tone, avatarUrl: user.avatarUrl || '', connectionStatus: user.connectionStatus || 'none' };
}

function userToProfile(user) {
  return { ...userToPerson(user, 'green'), email: user.email, bio: user.bio || '', memberSince: new Intl.DateTimeFormat(undefined, { month: 'long', year: 'numeric' }).format(new Date(user.memberSince || Date.now())) };
}

function requestToPerson(request, direction) {
  return userToPerson(direction === 'received' ? request.from : request.to, direction === 'received' ? 'blue' : 'teal');
}

function remoteMessage(message) {
  const rawTime = message?.time;
  if (!rawTime) return { ...(message || {}), time: formatTime() };
  const parsedTime = rawTime instanceof Date ? rawTime : new Date(rawTime);
  return { ...(message || {}), time: Number.isNaN(parsedTime.getTime()) ? String(rawTime) : formatTime(parsedTime) };
}

function dedupeConversations(conversations = []) {
  const unique = new Map();
  conversations.forEach((conversation) => {
    const key = conversation.person?.id;
    if (!key) return;
    const previous = unique.get(key);
    if (!previous) {
      unique.set(key, { ...conversation, messages: (conversation.messages || []).map(remoteMessage) });
      return;
    }
    const messages = [...(previous.messages || []), ...(conversation.messages || []).map(remoteMessage)];
    unique.set(key, {
      ...previous,
      ...conversation,
      messages: [...new Map(messages.map((message) => [message.id, message])).values()],
      unread: Math.max(previous.unread || 0, conversation.unread || 0),
    });
  });
  return [...unique.values()];
}

function lastMessageFor(conversation) {
  return (conversation?.messages || []).at(-1);
}

function remoteConversation(conversation) {
  const person = userToPerson(conversation.person, 'blue');
  const lastMessage = conversation.lastMessage ? [remoteMessage({ id: `${conversation.id}-last`, text: conversation.lastMessage.text, time: conversation.lastMessage.time, mine: Boolean(conversation.lastMessage.mine) })] : [];
  return { id: conversation.id, person, unread: conversation.unread || 0, messages: lastMessage };
}

async function loadRemoteAccount(user) {
  const [requestsResult, conversationsResult] = await Promise.all([api.getRequests(), api.getConversations()]);
  return {
    profile: userToProfile(user),
    password: '',
    incomingRequests: requestsResult.received.map((request) => ({ ...requestToPerson(request, 'received'), id: request.id, note: `@${request.from.handle} wants to connect with you` })),
    outgoingRequests: requestsResult.sent.map((request) => ({ ...requestToPerson(request, 'sent'), id: request.to.id, requestId: request.id, note: 'Request sent' })),
    conversations: dedupeConversations(conversationsResult.conversations.map(remoteConversation)),
  };
}

function readAccount() {
  try { return normalizeAccount(JSON.parse(localStorage.getItem(ACCOUNT_KEY) || 'null')); } catch { return emptyAccount(); }
}

function Avatar({ person = {}, size = 'md', online = false }) {
  const imageStyle = person.avatarUrl ? { backgroundImage: `url(${person.avatarUrl})` } : undefined;
  return <div className={`avatar avatar-${size} tone-${person.tone || 'green'} ${person.avatarUrl ? 'has-image' : ''}`} style={imageStyle} aria-label={person.name || 'User'}>{person.avatarUrl ? null : (person.initials || makeInitials(person.name))}<span className={online ? 'online-dot' : ''} /></div>;
}

function Brand({ compact = false }) {
  return <div className={`brand ${compact ? 'brand-compact' : ''}`}><span>Chat.</span><strong>LocalReach</strong><small>Talk. Connect. Collaborate.</small></div>;
}

function Button({ children, variant = 'primary', icon, className = '', type = 'button', onClick, disabled = false }) {
  return <button type={type} className={`button button-${variant} ${className}`} onClick={onClick} disabled={disabled}>{icon && <Icon name={icon} size={16} />}{children}</button>;
}

function App() {
  const [account, setAccount] = useState(() => backendEnabled ? emptyAccount() : readAccount());
  const [authScreen, setAuthScreen] = useState(() => backendEnabled ? 'login' : (localStorage.getItem(SESSION_KEY) === 'true' && readAccount().profile ? null : 'login'));
  const [authReady, setAuthReady] = useState(!backendEnabled);
  const [activeView, setActiveView] = useState('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [selectedPerson, setSelectedPerson] = useState(null);
  const [conversationOpen, setConversationOpen] = useState(false);
  const [theme, setTheme] = useState(() => localStorage.getItem('localreach-theme') || 'light');
  const [toast, setToast] = useState('');
  const [showLogout, setShowLogout] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem('localreach-theme', theme);
  }, [theme]);

  useEffect(() => {
    if (!backendEnabled) return undefined;
    let cancelled = false;
    api.me().then(async ({ user }) => {
      const remoteAccount = await loadRemoteAccount(user);
      if (!cancelled) { setAccount(remoteAccount); setAuthScreen(null); }
    }).catch(() => {}).finally(() => { if (!cancelled) setAuthReady(true); });
    return () => { cancelled = true; };
  }, []);

  useEffect(() => {
    if (!toast) return undefined;
    const timer = setTimeout(() => setToast(''), 2600);
    return () => clearTimeout(timer);
  }, [toast]);

  useEffect(() => {
    if (!backendEnabled || authScreen || !account.profile?.userId) return undefined;
    const refreshLists = async (conversationId = '') => {
      try {
        const [requestsResult, conversationsResult] = await Promise.all([api.getRequests(), api.getConversations()]);
        const summaries = conversationsResult.conversations.map(remoteConversation);
        const detailedMessages = conversationId ? await api.getMessages(conversationId) : null;
        setAccount((current) => ({
          ...current,
          incomingRequests: requestsResult.received.map((request) => ({ ...requestToPerson(request, 'received'), id: request.id, note: `@${request.from.handle} wants to connect with you` })),
          outgoingRequests: requestsResult.sent.map((request) => ({ ...requestToPerson(request, 'sent'), id: request.to.id, requestId: request.id, note: 'Request sent' })),
          conversations: dedupeConversations(summaries.map((summary) => {
            const currentConversation = current.conversations.find((item) => item.person.id === summary.person.id);
            return detailedMessages && summary.id === conversationId
              ? { ...summary, messages: detailedMessages.messages.map(remoteMessage) }
              : { ...summary, messages: currentConversation?.messages?.length ? currentConversation.messages : summary.messages };
          })),
        }));
      } catch { /* The next reconnect or user action will retry. */ }
    };
    const socket = connectRealtime({ onMessage: (event) => refreshLists(event?.conversationId), onRequest: () => refreshLists(), onRequestUpdate: () => refreshLists() });
    return () => socket?.close();
  }, [authScreen, account.profile?.userId]);

  const updateAccount = (updater) => {
    setAccount((current) => {
      const next = normalizeAccount(typeof updater === 'function' ? updater(current) : updater);
      if (!backendEnabled) localStorage.setItem(ACCOUNT_KEY, JSON.stringify(next));
      return next;
    });
  };

  const updateProfile = async (patch) => {
    if (backendEnabled) {
      try { const result = await api.updateProfile(patch); setAccount((current) => ({ ...current, profile: userToProfile(result.user) })); }
      catch (error) { setToast(error.message); }
      return;
    }
    updateAccount((current) => ({ ...current, profile: { ...current.profile, ...patch, initials: patch.name ? makeInitials(patch.name) : current.profile.initials } }));
  };

  const updateAvatar = async (file) => {
    if (backendEnabled) {
      try { const result = await api.uploadAvatar(file); setAccount((current) => ({ ...current, profile: userToProfile(result.user) })); setToast('Profile picture updated'); }
      catch (error) { setToast(error.message); }
      return;
    }
    const reader = new FileReader();
    reader.onload = () => updateProfile({ avatarUrl: reader.result });
    reader.readAsDataURL(file);
  };

  const navigate = (view) => {
    setActiveView(view);
    setMobileMenuOpen(false);
    setNotificationsOpen(false);
    if (view !== 'chats') setConversationOpen(false);
    window.scrollTo?.({ top: 0, behavior: 'smooth' });
  };

  const openChat = async (person) => {
    let conversation = account.conversations.find((item) => item.person.id === person.id);
    setSelectedPerson(conversation?.person || person);
    setConversationOpen(true);
    setActiveView('chats');
    setMobileMenuOpen(false);
    updateAccount((current) => ({ ...current, conversations: current.conversations.map((item) => item.person.id === person.id ? { ...item, unread: 0 } : item) }));
    if (backendEnabled && !conversation && person.connectionStatus === 'connected') {
      try {
        const result = await api.startConversation(person.userId || person.id);
        conversation = remoteConversation(result.conversation);
        updateAccount((current) => ({ ...current, conversations: dedupeConversations([...current.conversations, conversation]) }));
      } catch (error) { setToast(error.message); }
    }
    if (backendEnabled && conversation) {
      try { const result = await api.getMessages(conversation.id); updateAccount((current) => ({ ...current, conversations: dedupeConversations(current.conversations.map((item) => item.id === conversation.id ? { ...item, unread: 0, messages: result.messages.map(remoteMessage) } : item)) })); await api.markRead(conversation.id); }
      catch (error) { setToast(error.message); }
    }
  };

  const sendMessage = async (text) => {
    if (!selectedPerson || !text.trim()) return;
    const value = text.trim();
    if (backendEnabled) {
      const pendingId = `pending-${Date.now()}`;
      try {
        let conversation = account.conversations.find((item) => item.person.id === selectedPerson.id);
        if (!conversation) {
          const result = await api.startConversation(selectedPerson.userId || selectedPerson.id);
          conversation = remoteConversation(result.conversation);
          updateAccount((current) => ({ ...current, conversations: dedupeConversations([...current.conversations, conversation]) }));
        }
        const pendingMessage = { id: pendingId, text: value, time: formatTime(), mine: true, pending: true };
        updateAccount((current) => ({ ...current, conversations: current.conversations.map((item) => item.id === conversation.id ? { ...item, messages: [...(item.messages || []), pendingMessage], unread: 0 } : item) }));
        const result = await api.sendMessage(conversation.id, value);
        updateAccount((current) => ({ ...current, conversations: dedupeConversations(current.conversations.map((item) => item.id === conversation.id ? { ...item, messages: [...(item.messages || []).filter((message) => message.id !== pendingId && message.id !== result.message.id), remoteMessage(result.message)], unread: 0 } : item)) }));
      } catch (error) {
        updateAccount((current) => ({ ...current, conversations: current.conversations.map((item) => ({ ...item, messages: (item.messages || []).filter((message) => message.id !== pendingId) })) }));
        setToast(error.message);
      }
      return;
    }
    const message = { id: `${Date.now()}-${Math.random()}`, text: value, time: formatTime(), mine: true };
    updateAccount((current) => {
      const exists = current.conversations.some((item) => item.person.id === selectedPerson.id);
      const conversations = exists
        ? current.conversations.map((item) => item.person.id === selectedPerson.id ? { ...item, person: selectedPerson, unread: 0, messages: [...(item.messages || []), message] } : item)
        : [...current.conversations, { id: `conversation-${selectedPerson.id}`, person: selectedPerson, unread: 0, messages: [message] }];
      return { ...current, conversations };
    });
  };

  const copyId = async () => {
    try { await navigator.clipboard.writeText(account.profile.handle); } catch { /* local preview can deny clipboard access */ }
    setToast('Your unique ID is copied');
  };

  const decideRequest = async (id, decision) => {
    try {
      const request = account.incomingRequests.find((item) => item.id === id);
      const accepted = decision === 'accept';
      const result = backendEnabled ? await api.decideRequest(id, accepted ? 'accepted' : 'declined') : null;
      const createdConversation = accepted
        ? (result?.conversation ? remoteConversation(result.conversation) : request ? { id: `conversation-${request.userId}`, person: { ...request, id: request.userId }, unread: 0, messages: [] } : null)
        : null;
      updateAccount((current) => ({
        ...current,
        incomingRequests: current.incomingRequests.filter((item) => item.id !== id),
        conversations: createdConversation && !current.conversations.some((item) => item.person.id === createdConversation.person.id)
          ? [createdConversation, ...current.conversations]
          : current.conversations,
      }));
      setToast(decision === 'accept' ? 'Connection accepted' : 'Request declined');
    } catch (error) { setToast(error.message); }
  };

  const connectToPerson = async (person) => {
    if (account.outgoingRequests.some((item) => item.id === person.id)) return;
    try {
      if (backendEnabled) {
        const result = await api.sendRequest(person.handle);
        const target = userToPerson(result.request.to, 'teal');
        updateAccount((current) => ({ ...current, outgoingRequests: [...current.outgoingRequests, { ...target, id: target.id, requestId: result.request.id, note: 'Request sent' }] }));
      } else updateAccount((current) => ({ ...current, outgoingRequests: [...current.outgoingRequests, { ...person, note: 'Request sent' }] }));
      setToast(`Request sent to ${person.name}`);
    } catch (error) { setToast(error.message); }
  };

  const logout = async () => {
    if (backendEnabled) await api.logout().catch(() => {});
    localStorage.removeItem(SESSION_KEY);
    setShowLogout(false);
    setAuthScreen('login');
    setActiveView('dashboard');
    setSelectedPerson(null);
    setConversationOpen(false);
  };

  const notifications = [
    ...account.incomingRequests.map((request) => ({ id: `request-${request.id}`, icon: 'userPlus', title: `${request.name} sent a connection request`, detail: `@${request.handle}`, view: 'requests' })),
    ...account.conversations.filter((item) => item.unread).map((item) => ({ id: `chat-${item.id}`, icon: 'message', title: `New message from ${item.person.name}`, detail: lastMessageFor(item)?.text || 'Open conversation', view: 'chats', person: item.person })),
  ];

  const handleLogin = async (values) => {
    if (backendEnabled) {
      try {
        const result = await api.login(values);
        setAccount({ profile: userToProfile(result.user), password: '', incomingRequests: [], outgoingRequests: [], conversations: [] });
        setAuthScreen(null);
        setToast('Welcome back');
        loadRemoteAccount(result.user).then((remoteAccount) => setAccount(remoteAccount)).catch((error) => setToast(error.message));
        return '';
      }
      catch (error) { return error.message; }
    }
    const stored = readAccount();
    const identifier = values.identifier.trim().replace(/^@/, '').toLowerCase();
    const isMatch = stored.profile && (stored.profile.email.toLowerCase() === values.identifier.trim().toLowerCase() || stored.profile.handle.toLowerCase() === identifier) && stored.password === values.password;
    if (!isMatch) return 'We could not find an account with those details.';
    setAccount(stored);
    localStorage.setItem(SESSION_KEY, 'true');
    setAuthScreen(null);
    setToast('Welcome back');
    return '';
  };

  const handleRegister = async (values) => {
    if (backendEnabled) {
      try {
        const result = await api.register(values);
        setAccount({ profile: userToProfile(result.user), password: '', incomingRequests: [], outgoingRequests: [], conversations: [] });
        setAuthScreen(null);
        setActiveView('dashboard');
        setToast('Your account is ready');
        return '';
      }
      catch (error) { return error.message; }
    }
    const existing = readAccount();
    const handle = values.handle.trim().replace(/^@/, '').toLowerCase();
    if (existing.profile && (existing.profile.email.toLowerCase() === values.email.trim().toLowerCase() || existing.profile.handle.toLowerCase() === handle)) return 'An account with that email or unique ID already exists.';
    const next = { ...emptyAccount(), profile: createProfile({ ...values, handle }), password: values.password };
    localStorage.setItem(ACCOUNT_KEY, JSON.stringify(next));
    localStorage.setItem(SESSION_KEY, 'true');
    setAccount(next);
    setAuthScreen(null);
    setActiveView('dashboard');
    setToast('Your account is ready');
    return '';
  };

  if (!authReady) return <div className="auth-loading">Connecting to Chat.LocalReach…</div>;
  if (authScreen) return <AuthScreen mode={authScreen} setMode={setAuthScreen} onLogin={handleLogin} onRegister={handleRegister} />;

  const requestCount = account.incomingRequests.length;
  return <div className="app-shell">
    <Sidebar activeView={activeView} navigate={navigate} profile={account.profile} requestCount={requestCount} onLogout={() => setShowLogout(true)} />
    <div className="app-main">
      <Topbar profile={account.profile} theme={theme} setTheme={setTheme} onMenu={() => setMobileMenuOpen(true)} onProfile={() => navigate('profile')} onSearch={() => navigate('people')} notifications={notifications} notificationsOpen={notificationsOpen} setNotificationsOpen={setNotificationsOpen} onNotificationClick={(item) => { if (item.person) openChat(item.person); else navigate(item.view); }} />
      <main className={`page-content ${activeView === 'chats' ? 'page-content-chat' : ''}`}>
        {activeView === 'dashboard' && <Dashboard profile={account.profile} requests={account.incomingRequests} conversations={account.conversations} openChat={openChat} navigate={navigate} copyId={copyId} onDecide={decideRequest} />}
        {activeView === 'chats' && <Chats conversations={account.conversations} selectedPerson={selectedPerson} setSelectedPerson={setSelectedPerson} conversationOpen={conversationOpen} setConversationOpen={setConversationOpen} sendMessage={sendMessage} openChat={openChat} navigate={navigate} updateAccount={updateAccount} setToast={setToast} />}
        {activeView === 'people' && <People profile={account.profile} outgoingRequests={account.outgoingRequests} conversations={account.conversations} openChat={openChat} setToast={setToast} copyId={copyId} onConnect={connectToPerson} />}
        {activeView === 'requests' && <Requests requests={account.incomingRequests} outgoingRequests={account.outgoingRequests} onDecide={decideRequest} setToast={setToast} />}
        {activeView === 'profile' && <Profile profile={account.profile} updateProfile={updateProfile} updateAvatar={updateAvatar} copyId={copyId} setToast={setToast} />}
        {activeView === 'settings' && <Settings theme={theme} setTheme={setTheme} navigate={navigate} setToast={setToast} />}
        {activeView === 'support' && <InfoPage type="support" navigate={navigate} />}
        {activeView === 'privacy' && <InfoPage type="privacy" navigate={navigate} />}
        {activeView === 'terms' && <InfoPage type="terms" navigate={navigate} />}
      </main>
    </div>
    <MobileNav activeView={activeView} navigate={navigate} requestCount={requestCount} />
    {mobileMenuOpen && <MobileMenu activeView={activeView} navigate={navigate} close={() => setMobileMenuOpen(false)} onLogout={() => { setMobileMenuOpen(false); setShowLogout(true); }} requestCount={requestCount} />}
    {showLogout && <LogoutModal close={() => setShowLogout(false)} logout={logout} />}
    {toast && <div className="toast"><Icon name="checkCircle" size={18} />{toast}</div>}
  </div>;
}

function Sidebar({ activeView, navigate, profile, requestCount, onLogout }) {
  return <aside className="sidebar">
    <Brand />
    <div className="sidebar-rule" />
    <div className="sidebar-label">Workspace</div>
    <nav className="nav-list" aria-label="Primary navigation">
      {navItems.map((item) => <NavItem key={item.id} item={item} badge={item.id === 'requests' ? requestCount : 0} active={activeView === item.id} onClick={() => navigate(item.id)} />)}
      <NavItem item={{ id: 'logout', label: 'Log out', icon: 'logout' }} onClick={onLogout} />
    </nav>
    <div className="sidebar-bottom">
      <div className="id-card">
        <div className="eyebrow">Your unique ID</div>
        <div className="id-row"><strong>{profile.handle}</strong><button className="icon-button inverse" aria-label="Edit unique ID" onClick={() => navigate('profile')}><Icon name="edit" size={15} /></button></div>
        <p>Share your ID to connect with people you know.</p>
        <Button icon="copy" onClick={() => navigator.clipboard?.writeText(profile.handle)}>Copy my ID</Button>
      </div>
      <button className="sidebar-support" onClick={() => navigate('support')}><Icon name="help" size={16} /><span>Need help?<b>Contact support</b></span></button>
    </div>
  </aside>;
}

function NavItem({ item, active, onClick, badge = 0 }) {
  return <button className={`nav-item ${active ? 'active' : ''}`} onClick={onClick}><Icon name={item.icon} size={18} /><span>{item.label}</span>{badge > 0 && <em>{badge}</em>}</button>;
}

function Topbar({ profile, theme, setTheme, onMenu, onProfile, onSearch, notifications, notificationsOpen, setNotificationsOpen, onNotificationClick }) {
  return <header className="topbar">
    <button className="mobile-menu-button icon-button" onClick={onMenu} aria-label="Open navigation"><Icon name="menu" size={21} /></button>
    <div className="mobile-brand"><Brand compact /></div>
    <div className="topbar-search" role="button" tabIndex="0" onClick={onSearch}><Icon name="search" size={16} /><span>Search people by unique ID...</span><kbd>⌘ K</kbd></div>
    <div className="topbar-actions">
      <button className="theme-toggle" onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')} aria-label="Toggle theme"><Icon name="sun" size={17} /><span className={theme === 'light' ? 'active' : ''} /><Icon name="moon" size={17} /></button>
      <div className="notification-wrap"><button className="icon-button notification-button" onClick={() => setNotificationsOpen((value) => !value)} aria-label="Notifications" aria-expanded={notificationsOpen}><Icon name="bell" size={18} />{notifications.length > 0 && <i />}</button>{notificationsOpen && <div className="notification-popover"><div className="notification-popover-heading"><strong>Notifications</strong>{notifications.length > 0 && <span>{notifications.length} new</span>}</div>{notifications.length ? notifications.map((item) => <button className="notification-item" key={item.id} onClick={() => { onNotificationClick(item); setNotificationsOpen(false); }}><span className="notification-icon"><Icon name={item.icon} size={15} /></span><span><strong>{item.title}</strong><small>{item.detail}</small></span><Icon name="chevronRight" size={15} /></button>) : <div className="notification-empty"><Icon name="checkCircle" size={22} /><p>You’re all caught up.</p></div>}</div>}</div>
      <button className="profile-trigger" onClick={onProfile}><Avatar person={profile} size="sm" /><span className="profile-trigger-name">{profile.name.split(' ')[0]}</span><Icon name="chevronDown" size={15} /></button>
    </div>
  </header>;
}

function MobileNav({ activeView, navigate, requestCount }) {
  const items = navItems.slice(0, 5);
  return <nav className="mobile-nav" aria-label="Mobile navigation">{items.map((item) => <button key={item.id} className={activeView === item.id ? 'active' : ''} onClick={() => navigate(item.id)}><Icon name={item.icon} size={18} />{item.id === 'requests' && requestCount > 0 && <em>{requestCount}</em>}<span>{item.label}</span></button>)}</nav>;
}

function MobileMenu({ activeView, navigate, close, onLogout, requestCount }) {
  return <div className="mobile-menu-backdrop" onClick={close}><aside className="mobile-menu" onClick={(event) => event.stopPropagation()}><div className="mobile-menu-top"><Brand compact /><button className="mobile-menu-close icon-button" onClick={close} aria-label="Close navigation"><Icon name="x" size={19} /></button></div>{navItems.map((item) => <NavItem key={item.id} item={item} badge={item.id === 'requests' ? requestCount : 0} active={activeView === item.id} onClick={() => navigate(item.id)} />)}<NavItem item={{ id: 'logout', label: 'Log out', icon: 'logout' }} onClick={onLogout} /></aside></div>;
}

function PageHeader({ eyebrow, title, description, action }) {
  return <div className="page-header"><div><div className="eyebrow">{eyebrow}</div><h1>{title}</h1>{description && <p>{description}</p>}</div>{action}</div>;
}

function Dashboard({ profile, requests, conversations, openChat, navigate, copyId, onDecide }) {
  return <>
    <PageHeader eyebrow={formatDate()} title={<>{getGreeting()}, <span className="accent-text">{profile.name.split(' ')[0]}.</span></>} description="A calm place for the conversations that matter." action={<Button className="dashboard-start-button" icon="plus" onClick={() => navigate('people')}>Start a conversation</Button>} />
    <div className="dashboard-grid">
      <section className="hero-card card-grid-texture"><div className="hero-copy"><span className="hero-kicker"><span className="status-dot" /> Your space is ready</span><h2>Talk to the people<br /><span>you care about.</span></h2><p>Your unique ID makes finding the right person feel effortless.</p><Button variant="dark" icon="arrowUpRight" onClick={() => navigate('people')}>Find someone</Button></div><div className="hero-art" aria-hidden="true"><div className="speech speech-one">Hi!</div><div className="speech speech-two">•••</div><div className="hero-star">✦</div></div></section>
      <section className="search-card surface-card"><div className="section-heading"><div><div className="eyebrow">Quick connect</div><h3>Find people by ID</h3></div><span className="number-badge">01</span></div><p className="muted">Know their ID? Jump straight into a new connection.</p><div className="inline-form"><input placeholder="e.g. aman.design" aria-label="Unique ID" /><Button icon="search" onClick={() => navigate('people')}>Search</Button></div><div className="hint-row"><Icon name="sparkles" size={14} /> No phone numbers. No noise. Just people.</div></section>
      <section className="requests-card surface-card"><SectionTitle eyebrow="Keep the circle growing" title="Connection requests" action={<button className="text-button" onClick={() => navigate('requests')}>View all <Icon name="arrowUpRight" size={14} /></button>} />{requests.length ? <div className="request-list">{requests.slice(0, 2).map((request) => <MiniRequest key={request.id} request={request} onDecide={onDecide} />)}</div> : <EmptyInline title="No new request" detail="Your connection requests will appear here." />}</section>
      <section className="chats-card surface-card"><SectionTitle eyebrow="Pick up where you left off" title="Recent chats" action={<button className="text-button" onClick={() => navigate('chats')}>View all <Icon name="arrowUpRight" size={14} /></button>} />{conversations.length ? <div className="recent-list">{conversations.slice(0, 4).map((conversation) => { const lastMessage = lastMessageFor(conversation); return <ChatRow key={conversation.id} person={conversation.person} preview={lastMessage?.text} time={lastMessage?.time} unread={conversation.unread} onClick={() => openChat(conversation.person)} />; })}</div> : <EmptyInline title="No Chat" detail="Start a conversation to see it here." />}</section>
      <section className="share-card surface-card"><div><div className="eyebrow">Make it easy to find you</div><h3>Share your<br /><span>unique ID.</span></h3><p className="muted">One short handle is all someone needs to start a conversation.</p><Button icon="copy" onClick={copyId}>Copy my ID</Button></div><div className="share-art"><div className="share-card-shape" /><Icon name="userPlus" size={54} /></div></section>
      <section className="privacy-strip surface-card"><div className="privacy-icon"><Icon name="shield" size={23} /></div><div><strong>Private by design.</strong><span>Your conversations are only for the people in them.</span></div><button className="text-button" onClick={() => navigate('privacy')}>Learn more <Icon name="arrowUpRight" size={14} /></button></section>
    </div>
  </>;
}

function EmptyInline({ title, detail }) {
  return <div className="empty-inline"><Icon name="message" size={18} /><strong>{title}</strong><span>{detail}</span></div>;
}

function SectionTitle({ eyebrow, title, action }) { return <div className="section-heading"><div><div className="eyebrow">{eyebrow}</div><h3>{title}</h3></div>{action}</div>; }

function MiniRequest({ request, onDecide }) {
  return <div className="mini-request"><Avatar person={request} size="sm" /><div><strong>{request.name}</strong><span>@{request.handle}</span></div><div className="mini-request-actions"><button className="mini-action accept" onClick={() => onDecide(request.id, 'accept')} aria-label={`Accept ${request.name}`}><Icon name="check" size={13} /></button><button className="mini-action decline" onClick={() => onDecide(request.id, 'decline')} aria-label={`Decline ${request.name}`}><Icon name="x" size={13} /></button></div></div>;
}

function ChatRow({ person, onClick, active = false, preview = 'No messages yet', time = '', unread = 0 }) {
  return <button className={`chat-row ${active ? 'active' : ''}`} onClick={onClick}><Avatar person={person} size="sm" online={person.id === 'rumman'} /><div className="chat-row-content"><div><strong>{person.name}</strong><time>{time}</time></div><p>{preview}</p></div>{unread > 0 && <span className="unread-badge">{unread}</span>}</button>;
}

function Chats({ conversations, selectedPerson, setSelectedPerson, conversationOpen, setConversationOpen, sendMessage, openChat, navigate, updateAccount, setToast }) {
  const [query, setQuery] = useState('');
  const chatPeople = useMemo(() => conversations.map((conversation) => { const lastMessage = lastMessageFor(conversation); return { ...conversation.person, preview: lastMessage?.text || 'No messages yet', time: lastMessage?.time || '', unread: conversation.unread || 0 }; }), [conversations]);
  const filtered = useMemo(() => chatPeople.filter((person) => `${person.name} ${person.handle}`.toLowerCase().includes(query.toLowerCase())), [chatPeople, query]);
  const selectedConversation = selectedPerson ? conversations.find((conversation) => conversation.person.id === selectedPerson.id) : null;
  const startChat = () => navigate('people');
  return <div className={`chat-layout ${conversationOpen ? 'conversation-is-open' : ''}`}>
    <section className="chat-list-panel"><div className="chat-list-header"><div><div className="eyebrow">Your conversations</div><h1>Chats <span className="count-pill">{chatPeople.length}</span></h1></div><button className="icon-button boxed" onClick={startChat} aria-label="New chat"><Icon name="edit" size={18} /></button></div><div className="chat-search"><Icon name="search" size={17} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search chats..." aria-label="Search chats" /></div><div className="chat-list-scroll">{filtered.length ? filtered.map((person) => <ChatRow key={person.id} person={person} preview={person.preview} time={person.time} unread={person.unread} active={selectedPerson?.id === person.id} onClick={() => { setSelectedPerson(person); setConversationOpen(true); updateAccount((current) => ({ ...current, conversations: current.conversations.map((item) => item.person.id === person.id ? { ...item, unread: 0 } : item) })); }} />) : <div className="chat-list-empty"><Icon name="message" size={22} /><strong>{query ? 'No matching chat' : 'No Chat'}</strong><span>{query ? 'Try another name or ID.' : 'Your conversations will appear here.'}</span>{!query && <Button variant="secondary" icon="plus" onClick={startChat}>Start a chat</Button>}</div>}</div></section>
    <Conversation person={selectedPerson} open={conversationOpen && Boolean(selectedPerson)} close={() => setConversationOpen(false)} messages={selectedConversation?.messages || []} sendMessage={sendMessage} setToast={setToast} updateAccount={updateAccount} onDeleteConversation={async () => {
      if (backendEnabled && selectedConversation?.id) {
        try { await api.deleteConversation(selectedConversation.id); }
        catch (error) { setToast(error.message); return; }
      }
      updateAccount((current) => ({ ...current, conversations: current.conversations.filter((item) => item.person.id !== selectedPerson?.id) }));
      setSelectedPerson(null);
      setConversationOpen(false);
      setToast('Conversation deleted for you');
    }} />
  </div>;
}

function Conversation({ person, open, close, messages, sendMessage, setToast, updateAccount, onDeleteConversation }) {
  const [draft, setDraft] = useState('');
  const [replyTo, setReplyTo] = useState(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [moreOpen, setMoreOpen] = useState(false);
  const [attachmentInput, setAttachmentInput] = useState(null);
  const messageAreaRef = useRef(null);
  const fileRef = useRef(null);

  useEffect(() => {
    if (messageAreaRef.current) messageAreaRef.current.scrollTop = messageAreaRef.current.scrollHeight;
  }, [messages.length, open]);

  if (!person) return <section className="conversation-panel conversation-empty"><div className="conversation-empty-copy"><div className="empty-mark"><Icon name="message" size={25} /></div><h2>Your conversations.</h2><p>Select a chat or find someone new to start talking.</p></div></section>;

  const submit = (event) => { event.preventDefault(); if (draft.trim()) { sendMessage(draft); setDraft(''); setReplyTo(null); } };
  const actionForMessage = async (action, message) => {
    if (action === 'reply') { setReplyTo(message); setDraft(''); return; }
    if (action === 'forward') { setDraft(`Forwarded: ${message.text}`); setToast('Message ready to forward'); return; }
    if (action === 'copy') { try { await navigator.clipboard.writeText(message.text); } catch { /* clipboard can be unavailable */ } setToast('Message copied'); return; }
    if (action === 'delete' || action === 'deleteEveryone') {
      updateAccount((current) => ({ ...current, conversations: current.conversations.map((item) => item.person.id === person.id ? { ...item, messages: (item.messages || []).filter((entry) => entry.id !== message.id) } : item) }));
      setToast(action === 'deleteEveryone' ? 'Message deleted for everyone' : 'Message deleted for you');
    }
  };
  const safeMessages = Array.isArray(messages) ? messages : [];
  const filteredMessages = search.trim() ? safeMessages.filter((message) => String(message.text || '').toLowerCase().includes(search.toLowerCase())) : safeMessages;
  const onAttachment = (event) => { const file = event.target.files?.[0]; if (!file) return; setAttachmentInput(file.name); setDraft(`[Attachment] ${file.name}`); event.target.value = ''; };

  return <section className={`conversation-panel ${open ? 'open' : ''}`}>
    <div className="conversation-header"><button className="mobile-back icon-button" onClick={close} aria-label="Back to chats"><Icon name="arrowLeft" /></button><Avatar person={person} size="md" online /><div className="conversation-person"><strong>{person.name}</strong><span>@{person.handle} <i /> Active now</span></div><div className="conversation-actions"><button className="icon-button" onClick={() => { setSearchOpen((value) => !value); setMoreOpen(false); }} aria-label="Search conversation"><Icon name="search" size={19} /></button><div className="conversation-more-wrap"><button className="icon-button" onClick={() => { setMoreOpen((value) => !value); setSearchOpen(false); }} aria-label="More conversation actions" aria-expanded={moreOpen}><Icon name="more" size={19} /></button>{moreOpen && <div className="conversation-menu"><button onClick={() => { setToast('Conversation notifications muted'); setMoreOpen(false); }}><Icon name="bell" size={15} /> Mute notifications</button><button onClick={() => { onDeleteConversation(); setMoreOpen(false); }}><Icon name="trash" size={15} /> Delete conversation</button></div>}</div></div></div>
    {searchOpen && <div className="conversation-search"><Icon name="search" size={15} /><input autoFocus value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search in conversation..." aria-label="Search in conversation" /><button className="icon-button" onClick={() => { setSearch(''); setSearchOpen(false); }} aria-label="Close search"><Icon name="x" size={15} /></button></div>}
    <div className="message-area" ref={messageAreaRef}>{filteredMessages.length ? <>{filteredMessages.map((message) => <MessageBubble key={message.id} message={message} onAction={actionForMessage} />)}</> : <div className="message-empty"><Icon name="message" size={22} /><strong>{search ? 'No matching messages' : 'Start the conversation'}</strong><span>{search ? 'Try a different search.' : `Say hello to ${person.name.split(' ')[0]}.`}</span></div>}</div>
    {replyTo && <div className="reply-composer"><span>Replying to: {replyTo.text}</span><button className="icon-button" onClick={() => setReplyTo(null)} aria-label="Cancel reply"><Icon name="x" size={15} /></button></div>}
    <form className="message-composer" onSubmit={submit}><input ref={fileRef} className="visually-hidden" type="file" onChange={onAttachment} /><button className="icon-button" type="button" onClick={() => fileRef.current?.click()} aria-label="Add attachment"><Icon name="paperclip" size={19} /></button><input value={draft} onChange={(event) => setDraft(event.target.value)} placeholder={attachmentInput || 'Write a message...'} aria-label="Message" /><button className="icon-button" type="button" onClick={() => setDraft((value) => `${value} 🙂`)} aria-label="Add emoji"><Icon name="smile" size={19} /></button><button className="send-button" type="submit" aria-label="Send message"><Icon name="send" size={18} /></button></form>
  </section>;
}

function MessageBubble({ message, onAction }) {
  const [menuOpen, setMenuOpen] = useState(false);
  return <div className={`message-line ${message.mine ? 'mine' : 'theirs'}`}><div className="message-bubble-wrap"><div className="message-bubble">{message.reply && <div className="reply-preview"><span>Reply</span><strong>{message.reply}</strong></div>}<p>{message.text}</p><time>{message.time}{message.mine && <span className="double-check">✓✓</span>}</time></div><div className="message-actions"><button className="message-menu-trigger" onClick={() => setMenuOpen((value) => !value)} aria-label="Message actions"><Icon name="more" size={15} /></button>{menuOpen && <div className="message-action-menu"><button onClick={() => { onAction('reply', message); setMenuOpen(false); }}><Icon name="reply" size={14} /> Reply</button><button onClick={() => { onAction('forward', message); setMenuOpen(false); }}><Icon name="forward" size={14} /> Forward</button><button onClick={() => { onAction('copy', message); setMenuOpen(false); }}><Icon name="copy" size={14} /> Copy</button><button className="danger" onClick={() => { onAction('deleteEveryone', message); setMenuOpen(false); }}><Icon name="trash" size={14} /> Delete for everyone</button><button className="danger" onClick={() => { onAction('delete', message); setMenuOpen(false); }}><Icon name="trash" size={14} /> Delete for me</button></div>}</div></div></div>;
}

function People({ profile, outgoingRequests, conversations: existingConversations, openChat, setToast, copyId, onConnect }) {
  const [query, setQuery] = useState('');
  const [searched, setSearched] = useState(false);
  const [remotePeople, setRemotePeople] = useState([]);
  useEffect(() => { if (backendEnabled) api.searchUsers('').then(({ users }) => setRemotePeople(users.map((user) => userToPerson(user)))).catch(() => {}); }, []);
  useEffect(() => {
    if (!backendEnabled || !searched) return;
    api.searchUsers(query).then(({ users }) => setRemotePeople(users.map((user) => userToPerson(user)))).catch(() => {});
  }, [searched]);
  const connectedPeople = remotePeople.filter((person) => person.connectionStatus === 'connected' && !existingConversations.some((conversation) => conversation.person.id === person.id)).map((person) => ({ id: `connection-${person.id}`, person, unread: 0, messages: [] }));
  const conversations = [...existingConversations, ...connectedPeople];
  const peopleSource = backendEnabled ? remotePeople : directoryPeople;
  const results = peopleSource.filter((person) => person.handle !== profile.handle && `${person.name} ${person.handle}`.toLowerCase().includes(query.toLowerCase()));
  const knownIds = new Set([...outgoingRequests.map((person) => person.id), ...conversations.map((conversation) => conversation.person.id)]);
  const suggestions = peopleSource.filter((person) => person.handle !== profile.handle && !knownIds.has(person.id));
  const connect = (person) => onConnect(person);
  return <><PageHeader eyebrow="Your network" title="Find people." description="Connect with someone using their unique Chat.LocalReach ID." /><section className="people-search-card surface-card"><div className="people-search-label"><span className="number-badge">01</span><div><h2>Search by unique ID</h2><p>Ask a friend for their handle, then start a conversation.</p></div></div><div className="big-search"><span>@</span><input value={query} onChange={(event) => { setQuery(event.target.value); setSearched(false); }} onKeyDown={(event) => event.key === 'Enter' && setSearched(true)} placeholder="e.g. aman.design" aria-label="Search by unique ID" /><Button icon="search" onClick={() => setSearched(true)}>Search</Button></div>{searched && <div className="search-result-wrap"><div className="eyebrow">{results.length ? 'People you may know' : 'No exact match'}</div>{results.slice(0, 3).map((person) => { const conversation = conversations.find((item) => item.person.id === person.id); const pending = outgoingRequests.some((item) => item.id === person.id); return <div className="search-result" key={person.id}><Avatar person={person} size="md" online={person.id === 'rumman'} /><div><strong>{person.name}</strong><span>@{person.handle}</span><p>Building something thoughtful, one connection at a time.</p></div>{conversation ? <Button onClick={() => openChat(person)} variant="primary" icon="message">Chat</Button> : <Button onClick={() => connect(person)} disabled={pending} variant="secondary" icon="userPlus">{pending ? 'Request sent' : 'Connect'}</Button>}</div>; })}</div>}</section><div className="people-lower-grid"><section className="surface-card people-list-card"><SectionTitle eyebrow="A little closer" title="People you may know" action={<span className="muted small">{suggestions.length} people</span>} />{suggestions.length ? suggestions.slice(0, 5).map((person) => { const conversation = conversations.find((item) => item.person.id === person.id); return <div className="person-list-row" key={person.id}><Avatar person={person} size="sm" /><div><strong>{person.name}</strong><span>@{person.handle}</span></div>{conversation ? <Button variant="ghost" onClick={() => openChat(person)}>Open chat <Icon name="arrowUpRight" size={14} /></Button> : <Button variant="ghost" onClick={() => connect(person)}>Connect <Icon name="userPlus" size={14} /></Button>}</div>; }) : <EmptyInline title="No new people yet" detail="Search by ID to find another connection." />}</section><section className="connect-note"><div className="note-mark">✦</div><div className="eyebrow">A better way to connect</div><h2>No phone number.<br /><span>No algorithm.</span></h2><p>Chat.LocalReach keeps your social graph human: you choose who gets your ID, and you choose who gets your time.</p><Button variant="dark" icon="copy" onClick={copyId}>Share your ID</Button></section></div></>;
}

function Requests({ requests: requestList, outgoingRequests, onDecide, setToast }) {
  const [tab, setTab] = useState('received');
  const decide = (id, decision) => onDecide(id, decision);
  const list = tab === 'received' ? requestList : outgoingRequests;
  return <><PageHeader eyebrow="Your circle" title="Connection requests." description="People who would like to keep in touch with you." action={<div className="segmented-control"><button className={tab === 'received' ? 'active' : ''} onClick={() => setTab('received')}>Received {requestList.length > 0 && <span>{requestList.length}</span>}</button><button className={tab === 'sent' ? 'active' : ''} onClick={() => setTab('sent')}>Sent {outgoingRequests.length > 0 && <span>{outgoingRequests.length}</span>}</button></div>} /><section className="requests-page-grid"><div className="request-cards">{list.length ? list.map((request) => <article className="request-card surface-card" key={request.id}><div className="request-card-top"><Avatar person={request} size="lg" /><span className="request-date">{tab === 'received' ? 'Today' : 'Sent'}</span></div><h2>{request.name}</h2><div className="handle">@{request.handle}</div><p>{request.note || 'Your connection request is on its way. Meaningful conversations start with a hello.'}</p>{tab === 'received' ? <div className="request-actions"><Button onClick={() => decide(request.id, 'accept')} icon="check">Accept</Button><Button variant="secondary" onClick={() => decide(request.id, 'reject')}>Decline</Button></div> : <div className="request-sent-status"><Icon name="checkCircle" size={16} /> Waiting for a response</div>}</article>) : <div className="empty-state surface-card"><div className="empty-mark"><Icon name="checkCircle" size={26} /></div><h2>{tab === 'received' ? 'No new request' : 'No sent request'}</h2><p>{tab === 'received' ? 'New connection requests will show up here.' : 'Requests you send will appear here.'}</p></div>}</div><aside className="requests-aside">{list.length ? <div className="aside-number">{String(list.length).padStart(2, '0')}</div> : <div className="aside-number aside-number-empty"><Icon name="checkCircle" size={17} /></div>}<h3>Connection is a choice.</h3><p>You’ll only receive messages from people you have intentionally connected with.</p><div className="aside-line"><Icon name="lock" size={16} /> Your inbox, your rules.</div></aside></section></>;
}

function Profile({ profile, updateProfile, updateAvatar, copyId, setToast }) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(profile);
  useEffect(() => setDraft(profile), [profile]);
  const save = () => { updateProfile({ name: draft.name.trim() || profile.name, handle: draft.handle.trim().replace(/^@/, '').toLowerCase() || profile.handle, bio: draft.bio }); setEditing(false); setToast('Profile updated'); };
  const onImageChange = (event) => { const file = event.target.files?.[0]; if (!file) return; updateAvatar(file); event.target.value = ''; };
  return <><PageHeader eyebrow="Your identity" title="Profile." description="The details people see when they find you." action={<Button variant={editing ? 'secondary' : 'primary'} icon={editing ? 'x' : 'edit'} onClick={() => setEditing(!editing)}>{editing ? 'Cancel editing' : 'Edit profile'}</Button>} /><div className="profile-grid"><section className="profile-card surface-card"><div className="profile-cover"><div className="profile-cover-shape shape-one" /><div className="profile-cover-shape shape-two" /></div><div className="profile-card-body"><div className="profile-avatar-wrap"><Avatar person={{ ...profile, tone: 'green' }} size="xl" /><label className="avatar-edit" aria-label="Change profile picture"><Icon name="edit" size={15} /><input className="visually-hidden" type="file" accept="image/*" onChange={onImageChange} /></label></div>{editing ? <div className="profile-edit-form"><label>Display name<input value={draft.name} onChange={(event) => setDraft({ ...draft, name: event.target.value })} /></label><label>Unique ID<div className="input-prefix"><span>@</span><input value={draft.handle} onChange={(event) => setDraft({ ...draft, handle: event.target.value })} /></div></label><label>Bio<textarea value={draft.bio} onChange={(event) => setDraft({ ...draft, bio: event.target.value })} /></label><Button onClick={save} icon="check">Save changes</Button></div> : <><h2>{profile.name} <Icon name="checkCircle" size={18} /></h2><div className="profile-handle">@{profile.handle}</div><p className="profile-bio">{profile.bio}</p></>}</div></section><section className="profile-details surface-card"><SectionTitle eyebrow="A few details" title="About you" /><DetailRow icon="user" label="Name" value={profile.name} /><DetailRow icon="message" label="Email" value={profile.email} /><DetailRow icon="key" label="Unique ID" value={`@${profile.handle}`} action={<button className="inline-icon-button" onClick={copyId} aria-label="Copy unique ID"><Icon name="copy" size={15} /></button>} /><DetailRow icon="checkCircle" label="Member since" value={profile.memberSince} /><div className="profile-id-banner"><div><div className="eyebrow">Shareable handle</div><strong>@{profile.handle}</strong><p>Friends can search this exact ID to find you.</p></div><Button variant="dark" icon="copy" onClick={copyId}>Copy ID</Button></div></section></div></>;
}

function DetailRow({ icon, label, value, action }) { return <div className="detail-row"><span className="detail-icon"><Icon name={icon} size={16} /></span><span className="detail-label">{label}</span><strong>{value}</strong>{action}</div>; }

function Settings({ theme, setTheme, navigate, setToast }) {
  return <><PageHeader eyebrow="Make it yours" title="Settings." description="Small choices that make the product feel like home." /><div className="settings-grid"><section className="surface-card settings-card"><div className="eyebrow">Appearance</div><h2>Choose your mood.</h2><p className="muted">Your preference is saved automatically on this device.</p><div className="theme-options"><button className={theme === 'light' ? 'selected' : ''} onClick={() => setTheme('light')}><span className="theme-preview light-preview"><Icon name="sun" size={16} /></span><strong>Light</strong>{theme === 'light' && <Icon name="checkCircle" size={17} />}</button><button className={theme === 'dark' ? 'selected' : ''} onClick={() => setTheme('dark')}><span className="theme-preview dark-preview"><Icon name="moon" size={16} /></span><strong>Dark</strong>{theme === 'dark' && <Icon name="checkCircle" size={17} />}</button></div></section><section className="surface-card settings-card"><div className="eyebrow">Account</div><h2>Keep things up to date.</h2><div className="settings-links"><SettingsLink icon="edit" label="Edit profile" onClick={() => navigate('profile')} /><SettingsLink icon="key" label="Change password" onClick={() => setToast('Password reset flow is ready to connect')} /><SettingsLink icon="lock" label="Privacy & data" onClick={() => navigate('privacy')} /></div></section><section className="surface-card settings-card"><div className="eyebrow">General</div><h2>About LocalReach.</h2><div className="settings-links"><SettingsLink icon="help" label="Help & support" onClick={() => navigate('support')} /><SettingsLink icon="shield" label="Privacy policy" onClick={() => navigate('privacy')} /><SettingsLink icon="arrowUpRight" label="Terms of use" onClick={() => navigate('terms')} /></div></section></div></>;
}

function SettingsLink({ icon, label, onClick }) { return <button className="settings-link" onClick={onClick}><span><Icon name={icon} size={17} />{label}</span><Icon name="chevronRight" size={16} /></button>; }

function InfoPage({ type, navigate }) {
  const content = {
    support: { eyebrow: 'We’re here to help', title: 'Support.', description: 'Find a clear next step whenever something feels stuck.', sections: [['Start here', 'For account access, profile changes, connection requests, or chat issues, check the relevant screen first. Every action in this prototype is kept local until a backend is connected.'], ['Contact support', 'When the production backend is connected, this page can submit a support ticket with the signed-in account ID, browser details, and a short description.']] },
    privacy: { eyebrow: 'Your data, your rules', title: 'Privacy policy.', description: 'A plain-language overview for the Chat.LocalReach prototype.', sections: [['What we collect', 'The prototype stores account details, requests, conversations, theme preference, and profile images in this browser only. Nothing is sent to a server by the current build.'], ['When production is connected', 'The backend should store only the data needed to provide accounts, connections, and conversations. Use encrypted transport, secure password hashing, access checks on every conversation, and explicit retention rules.']] },
    terms: { eyebrow: 'The ground rules', title: 'Terms of use.', description: 'Simple expectations for using Chat.LocalReach responsibly.', sections: [['Use it for real conversations', 'Do not impersonate other people, abuse the connection system, or send content that violates applicable law.'], ['Prototype notice', 'This build is a frontend prototype. Authentication, message delivery, storage, moderation, and deletion must be enforced by the production backend, not only by this browser UI.']] },
  }[type];
  return <><PageHeader eyebrow={content.eyebrow} title={content.title} description={content.description} action={<Button variant="secondary" icon="arrowLeft" onClick={() => navigate('settings')}>Back to settings</Button>} /><section className="info-page surface-card">{content.sections.map(([heading, body], index) => <article key={heading}><div className="number-badge">{String(index + 1).padStart(2, '0')}</div><div><h2>{heading}</h2><p>{body}</p></div></article>)}</section></>;
}

function AuthScreen({ mode, setMode, onLogin, onRegister }) {
  const isRegister = mode === 'register';
  const [form, setForm] = useState({ name: '', email: '', identifier: '', handle: '', password: '', confirmPassword: '' });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const update = (key, value) => setForm((current) => ({ ...current, [key]: value }));
  const submit = async (event) => {
    event.preventDefault();
    if (submitting) return;
    if (isRegister && form.password !== form.confirmPassword) { setError('Passwords do not match.'); return; }
    setSubmitting(true);
    try {
      const result = isRegister ? await onRegister(form) : await onLogin(form);
      setError(result || '');
    } finally { setSubmitting(false); }
  };
  return <div className="auth-screen"><div className="auth-visual"><Brand /><div className="auth-visual-copy"><div className="eyebrow">A quieter kind of social</div><h1>Keep the good<br /><span>conversations close.</span></h1><p>Chat.LocalReach is a private space for the people you actually want to hear from.</p></div><div className="auth-orbit"><div className="orbit-pill">@your.unique.id</div><div className="orbit-pill orbit-pill-two">✦ private by design</div><div className="orbit-disc"><Icon name="message" size={46} /></div></div><div className="auth-footer">© 2026 Chat.LocalReach <span>Made for real conversations.</span></div></div><div className="auth-panel"><div className="auth-security-note"><Icon name="lock" size={16} /> Secure account access</div><div className="auth-form-wrap"><div className="eyebrow">{isRegister ? 'Create your space' : 'Welcome back'}</div><h2>{isRegister ? 'Make an account.' : 'Log in to continue.'}</h2><p className="muted">{isRegister ? 'Your unique ID is your place in the network.' : 'The conversations you care about are waiting.'}</p>{error && <div className="auth-error" role="alert">{error}</div>}<form onSubmit={submit} className="auth-form">{isRegister && <label>Full name<input value={form.name} onChange={(event) => update('name', event.target.value)} placeholder="e.g. Hamza Khan" required /></label>}<label>{isRegister ? 'Email' : 'Email or unique ID'}<input value={isRegister ? form.email : form.identifier} onChange={(event) => update(isRegister ? 'email' : 'identifier', event.target.value)} placeholder={isRegister ? 'you@example.com' : 'you@example.com or @your.id'} required /></label>{isRegister && <label>Choose a unique ID<div className="input-prefix"><span>@</span><input value={form.handle} onChange={(event) => update('handle', event.target.value)} placeholder="your.id" required /></div></label>}{isRegister && <label>About you<textarea value={form.bio || ''} onChange={(event) => update('bio', event.target.value)} placeholder="A short line about yourself (optional)" /></label>}<label>Password<input value={form.password} onChange={(event) => update('password', event.target.value)} type="password" placeholder="••••••••••" required /></label>{isRegister && <label>Confirm password<input value={form.confirmPassword} onChange={(event) => update('confirmPassword', event.target.value)} type="password" placeholder="••••••••••" required /></label>}{!isRegister && <div className="forgot-row"><span>Keep me signed in</span><button type="button" onClick={() => setError('Password reset will connect to the backend email flow.')}>Forgot password?</button></div>}<Button type="submit" className="auth-submit">{isRegister ? 'Create account' : 'Log in'} <Icon name="arrowUpRight" size={17} /></Button></form><div className="auth-switch">{isRegister ? 'Already have an account?' : 'New to LocalReach?'} <button onClick={() => { setError(''); setMode(isRegister ? 'login' : 'register'); }}>{isRegister ? 'Log in' : 'Create an account'}</button></div></div></div></div>;
}

function LogoutModal({ close, logout }) {
  return <div className="modal-backdrop" onClick={close}><div className="logout-modal" onClick={(event) => event.stopPropagation()}><button className="modal-close icon-button" onClick={close} aria-label="Close"><Icon name="x" size={18} /></button><div className="logout-mark"><Icon name="logout" size={26} /></div><div className="eyebrow">Pause here</div><h2>Log out of<br />LocalReach?</h2><p>You can come back whenever you’re ready.</p><Button onClick={logout}>Log out</Button><Button variant="secondary" onClick={close}>Cancel</Button></div></div>;
}

export default App;
