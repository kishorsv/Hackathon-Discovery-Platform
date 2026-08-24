import React, { useState, useEffect, useRef, useCallback } from 'react';
import { 
  Send, 
  Users, 
  Sparkles, 
  Code, 
  Lightbulb, 
  Copy, 
  Check, 
  X, 
  Wifi, 
  WifiOff, 
  Calendar, 
  MessageSquare, 
  Share2, 
  Plus, 
  Mail, 
  ExternalLink,
  Crown,
  Info,
  Flame,
  Clock
} from 'lucide-react';
import { TeamListing, ChatMessage, TeamOnlineUser, UserProfile } from '../types';
import { teamApi } from '../services/api';
import { triggerConfetti } from '../utils/formatters';

interface TeamChatRoomProps {
  team: TeamListing;
  currentUser?: any;
  userProfile?: UserProfile;
  onClose: () => void;
}

export const TeamChatRoom: React.FC<TeamChatRoomProps> = ({
  team,
  currentUser,
  userProfile,
  onClose,
}) => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputText, setInputText] = useState('');
  const [messageType, setMessageType] = useState<'text' | 'idea' | 'code'>('text');
  const [codeLanguage, setCodeLanguage] = useState('typescript');
  const [isConnected, setIsConnected] = useState(false);
  const [onlineUsers, setOnlineUsers] = useState<TeamOnlineUser[]>([]);
  const [typingUsers, setTypingUsers] = useState<string[]>([]);
  const [showMembersDrawer, setShowMembersDrawer] = useState(false);
  const [copiedCodeId, setCopiedCodeId] = useState<string | null>(null);
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteStatus, setInviteStatus] = useState<string | null>(null);
  const [isSending, setIsSending] = useState(false);

  const socketRef = useRef<WebSocket | null>(null);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const typingTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const reconnectTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const currentUserId = currentUser?.id || userProfile?.id || 'usr-dev-01';
  const currentUserName = currentUser?.name || userProfile?.name || 'Aarav Sharma';
  const currentUserRole = currentUser?.role === 'ADMIN' ? 'Admin' : (userProfile?.role || 'Developer');
  const currentUserAvatar = currentUser?.image || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80';

  // Scroll to bottom smoothly
  const scrollToBottom = useCallback((smooth = true) => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: smooth ? 'smooth' : 'auto' });
    }
  }, []);

  // Fetch initial messages via REST fallback immediately
  useEffect(() => {
    let isMounted = true;
    const fetchHistory = async () => {
      try {
        const data = await teamApi.getMessages(team.id);
        if (isMounted && data) {
          if (Array.isArray(data.messages)) {
            setMessages(data.messages);
          }
          if (Array.isArray(data.onlineUsers)) {
            setOnlineUsers(data.onlineUsers);
          }
        }
      } catch (err) {
        console.error('Error fetching chat history:', err);
      }
    };
    fetchHistory();
    return () => {
      isMounted = false;
    };
  }, [team.id]);

  // Connect WebSocket
  useEffect(() => {
    let ws: WebSocket | null = null;
    let didUnmount = false;

    const connectWs = () => {
      if (didUnmount) return;
      const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
      const wsUrl = `${protocol}//${window.location.host}/ws`;

      try {
        ws = new WebSocket(wsUrl);
        socketRef.current = ws;

        ws.onopen = () => {
          if (didUnmount) return;
          setIsConnected(true);
          // Join the team's room
          ws?.send(
            JSON.stringify({
              type: 'join_team',
              teamId: team.id,
              user: {
                id: currentUserId,
                name: currentUserName,
                role: currentUserRole,
                avatar: currentUserAvatar,
              },
            })
          );
        };

        ws.onmessage = (event) => {
          try {
            const data = JSON.parse(event.data);
            if (data.type === 'init_chat' && data.teamId === team.id) {
              if (Array.isArray(data.messages)) {
                setMessages(data.messages);
              }
              if (Array.isArray(data.onlineUsers)) {
                setOnlineUsers(data.onlineUsers);
              }
            } else if (data.type === 'new_message' && data.teamId === team.id) {
              const incoming: ChatMessage = data.message;
              setMessages((prev) => {
                // Idempotent: prevent duplicate message ID
                if (prev.some((m) => m.id === incoming.id)) return prev;
                return [...prev, incoming];
              });
            } else if (data.type === 'presence_update' && data.teamId === team.id) {
              if (Array.isArray(data.onlineUsers)) {
                setOnlineUsers(data.onlineUsers);
              }
            } else if (data.type === 'typing' && data.teamId === team.id) {
              if (data.userId !== currentUserId) {
                if (data.isTyping) {
                  setTypingUsers((prev) => Array.from(new Set([...prev, data.userName])));
                } else {
                  setTypingUsers((prev) => prev.filter((u) => u !== data.userName));
                }
              }
            }
          } catch (e) {
            console.error('Error handling WS message:', e);
          }
        };

        ws.onclose = () => {
          if (didUnmount) return;
          setIsConnected(false);
          // Auto reconnect after 3 seconds
          reconnectTimeoutRef.current = setTimeout(connectWs, 3000);
        };

        ws.onerror = (err) => {
          console.warn('[TeamChat] WebSocket status:', err);
          ws?.close();
        };
      } catch (e) {
        console.error('WebSocket connection error:', e);
        reconnectTimeoutRef.current = setTimeout(connectWs, 3000);
      }
    };

    connectWs();

    return () => {
      didUnmount = true;
      if (reconnectTimeoutRef.current) clearTimeout(reconnectTimeoutRef.current);
      if (socketRef.current) {
        if (socketRef.current.readyState === WebSocket.OPEN) {
          socketRef.current.send(
            JSON.stringify({
              type: 'leave_team',
              teamId: team.id,
            })
          );
        }
        socketRef.current.close();
      }
    };
  }, [team.id, currentUserId, currentUserName, currentUserRole, currentUserAvatar]);

  // Auto-scroll on new messages
  useEffect(() => {
    scrollToBottom(true);
  }, [messages, scrollToBottom]);

  // Handle typing indicator broadcast
  const handleInputChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setInputText(e.target.value);

    if (socketRef.current?.readyState === WebSocket.OPEN) {
      socketRef.current.send(
        JSON.stringify({
          type: 'typing',
          teamId: team.id,
          user: { id: currentUserId, name: currentUserName },
          isTyping: true,
        })
      );

      if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
      typingTimeoutRef.current = setTimeout(() => {
        if (socketRef.current?.readyState === WebSocket.OPEN) {
          socketRef.current.send(
            JSON.stringify({
              type: 'typing',
              teamId: team.id,
              user: { id: currentUserId, name: currentUserName },
              isTyping: false,
            })
          );
        }
      }, 1800);
    }
  };

  // Send message
  const handleSendMessage = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const content = inputText.trim();
    if (!content || isSending) return;

    setIsSending(true);

    const payload = {
      teamId: team.id,
      senderId: currentUserId,
      senderName: currentUserName,
      senderRole: currentUserRole,
      senderAvatar: currentUserAvatar,
      content,
      type: messageType,
      codeLanguage: messageType === 'code' ? codeLanguage : undefined,
    };

    // Optimistic message update
    const optimisticMsg: ChatMessage = {
      id: `opt-${Date.now()}`,
      teamId: team.id,
      senderId: currentUserId,
      senderName: currentUserName,
      senderRole: currentUserRole,
      senderAvatar: currentUserAvatar,
      content,
      timestamp: new Date().toISOString(),
      type: messageType,
      codeLanguage: messageType === 'code' ? codeLanguage : undefined,
    };

    setMessages((prev) => [...prev, optimisticMsg]);
    setInputText('');

    try {
      // 1. If WebSocket is connected, send via WS
      if (socketRef.current?.readyState === WebSocket.OPEN) {
        socketRef.current.send(
          JSON.stringify({
            type: 'send_message',
            ...payload,
            messageType: messageType,
          })
        );
      } else {
        // 2. Fallback to REST API
        await teamApi.sendMessage(team.id, {
          content,
          type: messageType,
          codeLanguage: messageType === 'code' ? codeLanguage : undefined,
          senderName: currentUserName,
          senderRole: currentUserRole,
          senderAvatar: currentUserAvatar,
        });
      }
    } catch (err) {
      console.error('Error posting chat message:', err);
    } finally {
      setIsSending(false);
      setMessageType('text');
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  // Quick message templates
  const handleSendQuickTemplate = (templateType: 'idea' | 'stack' | 'sync') => {
    if (templateType === 'idea') {
      setInputText(`💡 Feature Proposal:\nWe should build an automated workflow for our hackathon project targeting the ${team.hackathonTitle} tracks. Key capabilities:\n- AI Data Extraction\n- Interactive visual dashboard\n- Live webhook notifications`);
      setMessageType('idea');
    } else if (templateType === 'stack') {
      setInputText(`🛠️ Tech Stack Recommendation:\n- Frontend: React 19 + Tailwind CSS + Lucide Icons\n- Backend: Express + TypeScript\n- AI: Gemini 2.5 Flash API\n- Deploy: Cloud Run`);
      setMessageType('idea');
    } else if (templateType === 'sync') {
      setInputText(`📅 Quick Sync Check-in:\nLet's do a 15-min Discord / Google Meet call at 6:00 PM IST to divide our frontend, backend, and pitch slide milestones.`);
      setMessageType('text');
    }
  };

  const handleCopyCode = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedCodeId(id);
    setTimeout(() => setCopiedCodeId(null), 2000);
  };

  const handleSendInvite = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inviteEmail.trim()) return;
    try {
      await teamApi.invite(team.id, inviteEmail.trim());
      triggerConfetti();
      setInviteStatus(`Invitation dispatched to ${inviteEmail}!`);
      setInviteEmail('');
      setTimeout(() => setInviteStatus(null), 3000);
    } catch (err: any) {
      setInviteStatus(err.message || 'Failed to send invite.');
      setTimeout(() => setInviteStatus(null), 3000);
    }
  };

  const currentMembersList = team.currentMembers || [];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 md:p-6 bg-slate-950/85 backdrop-blur-md animate-in fade-in duration-200">
      <div className="relative w-full max-w-5xl h-[92vh] max-h-[850px] rounded-3xl bg-slate-900 border border-white/15 shadow-2xl flex flex-col overflow-hidden">
        
        {/* TOP BAR */}
        <div className="px-5 py-4 bg-slate-950/90 border-b border-white/10 flex items-center justify-between gap-4 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="relative shrink-0">
              <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-emerald-600 to-cyan-500 flex items-center justify-center text-slate-950 font-black text-sm shadow-md shadow-emerald-500/20">
                {team.teamName.substring(0, 2).toUpperCase()}
              </div>
              <span
                className={`absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 rounded-full border-2 border-slate-950 ${
                  isConnected ? 'bg-emerald-400 animate-pulse' : 'bg-amber-400'
                }`}
                title={isConnected ? 'Real-time WebSocket Live' : 'Reconnecting...'}
              />
            </div>

            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="text-base font-extrabold text-white truncate">{team.teamName}</h3>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 truncate">
                  🎯 {team.hackathonTitle}
                </span>
              </div>
              <div className="flex items-center gap-2 text-[11px] text-slate-400 mt-0.5">
                <span className="flex items-center gap-1">
                  {isConnected ? (
                    <>
                      <Wifi className="w-3 h-3 text-emerald-400" />
                      <span className="text-emerald-300 font-medium">Real-Time Sync Live</span>
                    </>
                  ) : (
                    <>
                      <WifiOff className="w-3 h-3 text-amber-400" />
                      <span className="text-amber-300">Connecting to Squad...</span>
                    </>
                  )}
                </span>
                <span>•</span>
                <span className="text-slate-300 font-medium">
                  {onlineUsers.length > 0 ? `${onlineUsers.length} Online Now` : '1 Active Builder'}
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {/* Toggle Teammates Drawer */}
            <button
              id="team-chat-members-toggle-btn"
              onClick={() => setShowMembersDrawer(!showMembersDrawer)}
              className={`px-3 py-1.5 rounded-xl border text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
                showMembersDrawer
                  ? 'bg-cyan-500/20 border-cyan-400 text-cyan-200'
                  : 'bg-white/5 hover:bg-white/10 border-white/10 text-slate-300'
              }`}
            >
              <Users className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Teammates</span>
              <span className="px-1.5 py-0.2 rounded-full bg-white/10 text-[10px]">
                {currentMembersList.length || 1}
              </span>
            </button>

            {/* Close Chat */}
            <button
              id="team-chat-close-btn"
              onClick={onClose}
              className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white transition-all cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* MAIN BODY: MESSAGES + OPTIONAL MEMBERS DRAWER */}
        <div className="flex-1 flex overflow-hidden relative">
          
          {/* CHAT STREAM CONTAINER */}
          <div className="flex-1 flex flex-col justify-between bg-slate-900/60 overflow-hidden">
            
            {/* Quick Starters & Team Banner */}
            <div className="px-4 py-2.5 bg-slate-950/40 border-b border-white/5 flex items-center justify-between gap-2 overflow-x-auto shrink-0">
              <div className="flex items-center gap-1.5 text-[11px] text-slate-400 shrink-0">
                <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                <span>Quick Prompts:</span>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  onClick={() => handleSendQuickTemplate('idea')}
                  className="px-2.5 py-1 rounded-lg bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/20 text-amber-300 text-[11px] font-medium flex items-center gap-1 cursor-pointer transition-all"
                >
                  <Lightbulb className="w-3 h-3" />
                  <span>Feature Proposal</span>
                </button>
                <button
                  onClick={() => handleSendQuickTemplate('stack')}
                  className="px-2.5 py-1 rounded-lg bg-indigo-500/10 hover:bg-indigo-500/20 border border-indigo-500/20 text-indigo-300 text-[11px] font-medium flex items-center gap-1 cursor-pointer transition-all"
                >
                  <Code className="w-3 h-3" />
                  <span>Tech Stack Vote</span>
                </button>
                <button
                  onClick={() => handleSendQuickTemplate('sync')}
                  className="px-2.5 py-1 rounded-lg bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/20 text-emerald-300 text-[11px] font-medium flex items-center gap-1 cursor-pointer transition-all"
                >
                  <Calendar className="w-3 h-3" />
                  <span>Sync Call</span>
                </button>
              </div>
            </div>

            {/* MESSAGES LIST */}
            <div className="flex-1 p-4 sm:p-5 overflow-y-auto space-y-4">
              {/* Room welcome message */}
              <div className="p-4 rounded-2xl bg-gradient-to-r from-slate-900 to-indigo-950/40 border border-indigo-500/20 text-center space-y-2 my-2">
                <div className="inline-flex p-2 rounded-xl bg-indigo-500/20 text-indigo-300">
                  <Flame className="w-5 h-5 text-indigo-400" />
                </div>
                <h4 className="text-sm font-bold text-white">
                  Welcome to {team.teamName} Squad Channel
                </h4>
                <p className="text-xs text-slate-300 max-w-md mx-auto leading-relaxed">
                  Collaborate in real-time with teammates for <span className="text-indigo-300 font-semibold">{team.hackathonTitle}</span>. Share code snippets, brainstorm project pitches, and schedule syncs!
                </p>
                <div className="flex items-center justify-center gap-2 pt-1">
                  <span className="px-2.5 py-0.5 rounded-md bg-white/5 border border-white/10 text-[10px] text-slate-300">
                    Lead: {team.leadName || team.leaderName || 'Team Lead'}
                  </span>
                  <span className="px-2.5 py-0.5 rounded-md bg-emerald-500/15 border border-emerald-500/30 text-[10px] text-emerald-300">
                    Max: {team.maxMembers || 4} Members
                  </span>
                </div>
              </div>

              {/* Message Feed */}
              {messages.map((msg, idx) => {
                const isMe = msg.senderId === currentUserId;
                const isSystem = msg.type === 'system' || msg.senderId === 'system';

                if (isSystem) {
                  return (
                    <div key={msg.id || idx} className="flex justify-center my-3">
                      <div className="px-3.5 py-1 rounded-full bg-emerald-950/60 border border-emerald-500/30 text-emerald-300 text-[11px] font-medium flex items-center gap-1.5 shadow-sm">
                        <Sparkles className="w-3 h-3 text-emerald-400 shrink-0" />
                        <span>{msg.content}</span>
                        <span className="text-[9px] text-emerald-400/60 ml-1">
                          {new Date(msg.timestamp || Date.now()).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                    </div>
                  );
                }

                return (
                  <div
                    key={msg.id || idx}
                    className={`flex gap-3 items-start ${isMe ? 'flex-row-reverse' : 'flex-row'}`}
                  >
                    {/* Avatar */}
                    <div className="shrink-0 relative">
                      <img
                        src={
                          msg.senderAvatar ||
                          `https://ui-avatars.com/api/?name=${encodeURIComponent(msg.senderName || 'Teammate')}&background=0D8ABC&color=fff`
                        }
                        alt={msg.senderName}
                        referrerPolicy="no-referrer"
                        className="w-8 h-8 rounded-xl object-cover border border-white/10"
                      />
                    </div>

                    {/* Message Bubble Box */}
                    <div className={`max-w-[85%] sm:max-w-[75%] space-y-1 ${isMe ? 'items-end' : 'items-start'}`}>
                      {/* Name & Role Header */}
                      <div className={`flex items-center gap-1.5 text-[10px] ${isMe ? 'justify-end text-slate-300' : 'text-slate-400'}`}>
                        <span className="font-bold text-white">{isMe ? 'You' : msg.senderName}</span>
                        {msg.senderRole && (
                          <span className="px-1.5 py-0.2 rounded bg-white/10 text-slate-300 font-medium text-[9px]">
                            {msg.senderRole}
                          </span>
                        )}
                        <span className="text-[9px] text-slate-400">
                          {new Date(msg.timestamp || Date.now()).toLocaleTimeString([], {
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </span>
                      </div>

                      {/* Content Card */}
                      {msg.type === 'code' ? (
                        <div className="rounded-2xl bg-slate-950 border border-cyan-500/30 overflow-hidden shadow-lg">
                          <div className="px-3 py-1.5 bg-slate-900 border-b border-cyan-500/20 flex items-center justify-between text-[11px] text-cyan-300">
                            <span className="flex items-center gap-1 font-mono font-bold uppercase text-[10px]">
                              <Code className="w-3 h-3" />
                              {msg.codeLanguage || 'Code'}
                            </span>
                            <button
                              onClick={() => handleCopyCode(msg.id, msg.content)}
                              className="px-2 py-0.5 rounded bg-white/10 hover:bg-white/20 text-slate-200 text-[10px] flex items-center gap-1 cursor-pointer transition-all"
                            >
                              {copiedCodeId === msg.id ? (
                                <>
                                  <Check className="w-3 h-3 text-emerald-400" />
                                  <span>Copied</span>
                                </>
                              ) : (
                                <>
                                  <Copy className="w-3 h-3" />
                                  <span>Copy</span>
                                </>
                              )}
                            </button>
                          </div>
                          <pre className="p-3 text-xs font-mono text-cyan-100 overflow-x-auto leading-relaxed bg-black/40 whitespace-pre-wrap">
                            <code>{msg.content}</code>
                          </pre>
                        </div>
                      ) : msg.type === 'idea' ? (
                        <div className="p-3.5 rounded-2xl bg-gradient-to-br from-amber-950/30 via-slate-900 to-indigo-950/30 border border-amber-500/30 text-xs text-slate-200 leading-relaxed shadow-md">
                          <div className="flex items-center gap-1.5 text-amber-300 font-bold text-[11px] mb-1.5 pb-1 border-b border-amber-500/20">
                            <Lightbulb className="w-3.5 h-3.5 text-amber-400" />
                            <span>Brainstorm & Architecture Idea</span>
                          </div>
                          <p className="whitespace-pre-line text-slate-200">{msg.content}</p>
                        </div>
                      ) : (
                        <div
                          className={`p-3 rounded-2xl text-xs leading-relaxed break-words ${
                            isMe
                              ? 'bg-gradient-to-r from-emerald-600 to-teal-600 text-white rounded-tr-none shadow-md shadow-emerald-500/10'
                              : 'bg-slate-800/90 text-slate-100 border border-white/10 rounded-tl-none shadow-sm'
                          }`}
                        >
                          <p className="whitespace-pre-line">{msg.content}</p>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}

              <div ref={messagesEndRef} />
            </div>

            {/* TYPING INDICATOR */}
            {typingUsers.length > 0 && (
              <div className="px-5 py-1 text-[11px] text-cyan-400 italic flex items-center gap-1.5 animate-pulse bg-slate-950/30">
                <span className="w-1.5 h-1.5 rounded-full bg-cyan-400" />
                <span>{typingUsers.join(', ')} {typingUsers.length > 1 ? 'are' : 'is'} typing...</span>
              </div>
            )}

            {/* INPUT COMPOSER */}
            <div className="p-3 sm:p-4 bg-slate-950/95 border-t border-white/10 space-y-2 shrink-0">
              {/* Type Switcher */}
              <div className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setMessageType('text')}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-all cursor-pointer ${
                      messageType === 'text'
                        ? 'bg-white/15 text-white'
                        : 'text-slate-400 hover:text-slate-200 hover:bg-white/5'
                    }`}
                  >
                    💬 Chat
                  </button>
                  <button
                    type="button"
                    onClick={() => setMessageType('idea')}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-all cursor-pointer ${
                      messageType === 'idea'
                        ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                        : 'text-slate-400 hover:text-slate-200 hover:bg-white/5'
                    }`}
                  >
                    💡 Idea / Pitch
                  </button>
                  <button
                    type="button"
                    onClick={() => setMessageType('code')}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-all cursor-pointer ${
                      messageType === 'code'
                        ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/30'
                        : 'text-slate-400 hover:text-slate-200 hover:bg-white/5'
                    }`}
                  >
                    💻 Code Snippet
                  </button>
                </div>

                {messageType === 'code' && (
                  <select
                    value={codeLanguage}
                    onChange={(e) => setCodeLanguage(e.target.value)}
                    className="px-2 py-0.5 rounded-md bg-slate-900 border border-white/10 text-cyan-300 text-[10px] focus:outline-none"
                  >
                    <option value="typescript">TypeScript</option>
                    <option value="python">Python</option>
                    <option value="javascript">JavaScript</option>
                    <option value="rust">Rust</option>
                    <option value="html">HTML / CSS</option>
                    <option value="json">JSON / API</option>
                  </select>
                )}
              </div>

              {/* Input Form */}
              <form onSubmit={handleSendMessage} className="flex items-end gap-2">
                <div className="flex-1 relative">
                  <textarea
                    id="team-chat-input-field"
                    rows={messageType === 'code' ? 3 : 2}
                    value={inputText}
                    onChange={handleInputChange}
                    onKeyDown={handleKeyDown}
                    placeholder={
                      messageType === 'code'
                        ? 'Paste snippet or function here... (Enter to send, Shift+Enter for newline)'
                        : messageType === 'idea'
                        ? 'Describe your feature idea or project milestone...'
                        : 'Message your squad in real-time... (Press Enter to send)'
                    }
                    className="w-full px-3.5 py-2.5 rounded-2xl bg-slate-900 border border-white/10 text-xs text-white placeholder-slate-400 focus:outline-none focus:border-cyan-400 resize-none font-sans leading-relaxed"
                  />
                </div>

                <button
                  type="submit"
                  id="team-chat-send-btn"
                  disabled={!inputText.trim() || isSending}
                  className={`p-3 rounded-2xl font-bold transition-all shrink-0 flex items-center justify-center cursor-pointer ${
                    inputText.trim() && !isSending
                      ? 'bg-gradient-to-r from-emerald-500 to-cyan-500 hover:from-emerald-400 hover:to-cyan-400 text-slate-950 shadow-lg shadow-emerald-500/20'
                      : 'bg-white/10 text-slate-500 cursor-not-allowed'
                  }`}
                >
                  <Send className="w-4 h-4" />
                </button>
              </form>
            </div>
          </div>

          {/* TEAMMATES SIDEBAR / DRAWER */}
          {showMembersDrawer && (
            <div className="w-72 sm:w-80 bg-slate-950 border-l border-white/10 flex flex-col justify-between shrink-0 p-4 space-y-4 overflow-y-auto animate-in slide-in-from-right duration-200">
              <div className="space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-white/10">
                  <h4 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-1.5">
                    <Users className="w-3.5 h-3.5 text-cyan-400" />
                    <span>Squad Members ({currentMembersList.length}/{team.maxMembers || 4})</span>
                  </h4>
                  <button
                    onClick={() => setShowMembersDrawer(false)}
                    className="p-1 text-slate-400 hover:text-white"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                {/* Member Cards */}
                <div className="space-y-2">
                  {currentMembersList.map((member, idx) => {
                    const isLeader = idx === 0 || (typeof member === 'object' && member.role === 'Team Lead');
                    const memberName = typeof member === 'string' ? member : member.name;
                    const memberRole = typeof member === 'string' ? 'Developer' : member.role;
                    const memberAvatar = typeof member === 'string' ? undefined : member.avatar;
                    const isOnline = onlineUsers.some((u) => u.name.toLowerCase() === memberName.toLowerCase());

                    return (
                      <div
                        key={idx}
                        className="p-2.5 rounded-xl bg-slate-900/80 border border-white/5 flex items-center justify-between gap-2.5"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <div className="relative shrink-0">
                            <img
                              src={
                                memberAvatar ||
                                `https://ui-avatars.com/api/?name=${encodeURIComponent(memberName)}&background=0D8ABC&color=fff`
                              }
                              alt={memberName}
                              className="w-8 h-8 rounded-lg object-cover"
                            />
                            <span
                              className={`absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full border border-slate-950 ${
                                isOnline ? 'bg-emerald-400' : 'bg-slate-600'
                              }`}
                            />
                          </div>
                          <div className="min-w-0">
                            <div className="flex items-center gap-1">
                              <span className="text-xs font-bold text-white truncate">{memberName}</span>
                              {isLeader && <Crown className="w-3 h-3 text-amber-400 shrink-0" />}
                            </div>
                            <span className="text-[10px] text-emerald-400 block truncate">{memberRole}</span>
                          </div>
                        </div>

                        <span className="text-[9px] px-1.5 py-0.5 rounded bg-white/5 text-slate-400 shrink-0">
                          {isOnline ? 'Active' : 'Offline'}
                        </span>
                      </div>
                    );
                  })}
                </div>

                {/* Team Tech Stack */}
                <div className="p-3 rounded-xl bg-slate-900/60 border border-white/5 space-y-2">
                  <h5 className="text-[11px] font-semibold text-slate-300 uppercase tracking-wider">
                    Target Tech Stack
                  </h5>
                  <div className="flex flex-wrap gap-1">
                    {(team.skillsRequired || team.requiredSkills || ['React', 'Python', 'AI/ML']).map((s, i) => (
                      <span
                        key={i}
                        className="px-2 py-0.5 rounded-md bg-white/5 border border-white/10 text-slate-300 text-[10px]"
                      >
                        {s}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Invite Teammate by Email */}
                <div className="p-3 rounded-xl bg-gradient-to-b from-slate-900 to-slate-950 border border-white/10 space-y-2">
                  <h5 className="text-[11px] font-semibold text-white flex items-center gap-1">
                    <Mail className="w-3.5 h-3.5 text-cyan-400" />
                    <span>Invite Teammate</span>
                  </h5>
                  <form onSubmit={handleSendInvite} className="space-y-2">
                    <input
                      type="email"
                      required
                      value={inviteEmail}
                      onChange={(e) => setInviteEmail(e.target.value)}
                      placeholder="teammate@college.edu"
                      className="w-full px-2.5 py-1.5 rounded-lg bg-slate-900 border border-white/10 text-xs text-white placeholder-slate-500 focus:outline-none"
                    />
                    <button
                      type="submit"
                      className="w-full py-1.5 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white font-semibold text-[11px] transition-all cursor-pointer flex items-center justify-center gap-1"
                    >
                      <Plus className="w-3 h-3" />
                      <span>Send Direct Invite</span>
                    </button>
                  </form>
                  {inviteStatus && (
                    <p className="text-[10px] text-emerald-400 text-center">{inviteStatus}</p>
                  )}
                </div>
              </div>

              {/* Team Leader Contact */}
              <div className="pt-3 border-t border-white/10 text-[11px] text-slate-400 space-y-1">
                <span className="block text-slate-400 text-[10px]">Leader Contact:</span>
                <span className="font-mono text-cyan-300 block truncate">{team.contactEmail || 'lead@devpulse.io'}</span>
              </div>
            </div>
          )}

        </div>
      </div>
    </div>
  );
};
