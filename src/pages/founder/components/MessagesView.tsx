import React, { useState, useEffect, useRef } from 'react';
import { Search, Filter, MessageSquare, Reply, Send } from 'lucide-react';
import { conversationService, Conversation, ConversationMessage } from '../../../services/conversationService';
import { websocketService } from '../../../services/websocketService';

const MessagesView: React.FC = () => {
    const [conversations, setConversations] = useState<Conversation[]>([]);
    const [loading, setLoading] = useState(true);
    const [selectedConversation, setSelectedConversation] = useState<Conversation | null>(null);
    const [messages, setMessages] = useState<ConversationMessage[]>([]);
    const [replyContent, setReplyContent] = useState('');
    const [sendingReply, setSendingReply] = useState(false);
    const [filter, setFilter] = useState<'all' | 'unread'>('all');
    const messagesEndRef = useRef<HTMLDivElement>(null);

    const currentUser = JSON.parse(localStorage.getItem('invest_rwanda_user') || localStorage.getItem('user') || '{}');

    useEffect(() => {
        fetchConversations();

        const handleNewMessage = () => fetchConversations();
        websocketService.on('new_message', handleNewMessage);
        websocketService.on('messages_read', handleNewMessage);

        return () => {
            websocketService.off('new_message', handleNewMessage);
            websocketService.off('messages_read', handleNewMessage);
        };
    }, []);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);

    const fetchConversations = async () => {
        try {
            setLoading(true);
            const data = await conversationService.getConversations({ limit: 50 });
            setConversations(data.conversations || []);
        } catch (error) {
            console.error('Failed to fetch conversations:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleSelectConversation = async (conversation: Conversation) => {
        setSelectedConversation(conversation);
        try {
            const detail = await conversationService.getConversation(conversation.id);
            setMessages(detail.messages || []);
            // Mark as read
            if (conversation.unread_count > 0) {
                await conversationService.markAsRead(conversation.id);
                setConversations(prev => prev.map(c =>
                    c.id === conversation.id ? { ...c, unread_count: 0 } : c
                ));
            }
        } catch (error) {
            console.error('Failed to load conversation:', error);
            setMessages([]);
        }
    };

    const handleSendReply = async () => {
        if (!selectedConversation || !replyContent.trim()) return;

        try {
            setSendingReply(true);
            const newMessage = await conversationService.sendMessage(selectedConversation.id, {
                content: replyContent
            });
            setMessages(prev => [...prev, newMessage]);
            setReplyContent('');
            // Update last message in sidebar
            setConversations(prev => prev.map(c =>
                c.id === selectedConversation.id
                    ? { ...c, last_message: replyContent, last_message_at: new Date().toISOString() }
                    : c
            ));
        } catch (error) {
            console.error('Failed to send reply:', error);
            alert('Failed to send reply. Please try again.');
        } finally {
            setSendingReply(false);
        }
    };

    const filteredConversations = conversations.filter(c =>
        filter === 'all' || (filter === 'unread' && c.unread_count > 0)
    );

    if (loading) {
        return <div className="p-8 text-center text-slate-500">Loading messages...</div>;
    }

    return (
        <div className="h-[calc(100vh-100px)] flex gap-6 p-6">
            {/* Conversations List */}
            <div className="w-1/3 bg-white rounded-2xl border border-slate-200 shadow-sm flex flex-col overflow-hidden">
                <div className="p-4 border-b border-slate-100">
                    <h2 className="text-lg font-bold text-slate-900 mb-4">Messages</h2>
                    <div className="flex gap-2 mb-4">
                        <div className="relative flex-1">
                            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                            <input
                                type="text"
                                placeholder="Search conversations..."
                                className="w-full pl-9 pr-4 py-2 bg-slate-50 border-none rounded-xl text-sm focus:ring-2 focus:ring-blue-100"
                            />
                        </div>
                        <button className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-xl transition-colors">
                            <Filter className="w-4 h-4" />
                        </button>
                    </div>
                    <div className="flex gap-2">
                        <button
                            onClick={() => setFilter('all')}
                            className={`flex-1 py-1.5 text-xs font-bold rounded-lg transition-colors ${filter === 'all' ? 'bg-blue-50 text-blue-600' : 'text-slate-500 hover:bg-slate-50'}`}
                        >
                            All
                        </button>
                        <button
                            onClick={() => setFilter('unread')}
                            className={`flex-1 py-1.5 text-xs font-bold rounded-lg transition-colors ${filter === 'unread' ? 'bg-blue-50 text-blue-600' : 'text-slate-500 hover:bg-slate-50'}`}
                        >
                            Unread
                        </button>
                    </div>
                </div>

                <div className="flex-1 overflow-y-auto">
                    {filteredConversations.length === 0 ? (
                        <div className="p-8 text-center text-slate-400 text-sm">No conversations found</div>
                    ) : (
                        filteredConversations.map(conversation => (
                            <div
                                key={conversation.id}
                                onClick={() => handleSelectConversation(conversation)}
                                className={`p-4 border-b border-slate-50 cursor-pointer transition-colors hover:bg-slate-50 ${selectedConversation?.id === conversation.id ? 'bg-blue-50/50' : ''} ${conversation.unread_count > 0 ? 'bg-blue-50/10' : ''}`}
                            >
                                <div className="flex justify-between items-start mb-1">
                                    <div className="flex items-center gap-2">
                                        {conversation.unread_count > 0 && <div className="w-2 h-2 bg-blue-600 rounded-full" />}
                                        <span className={`text-xs font-bold ${conversation.unread_count > 0 ? 'text-slate-900' : 'text-slate-600'}`}>
                                            {conversation.other_user_name || 'Unknown User'}
                                        </span>
                                    </div>
                                    <span className="text-[10px] text-slate-400">
                                        {conversation.last_message_at ? new Date(conversation.last_message_at).toLocaleDateString() : ''}
                                    </span>
                                </div>
                                {conversation.listing_title && (
                                    <h3 className={`text-sm mb-1 line-clamp-1 ${conversation.unread_count > 0 ? 'font-bold text-slate-900' : 'font-medium text-slate-700'}`}>
                                        {conversation.listing_title}
                                    </h3>
                                )}
                                <p className="text-xs text-slate-500 line-clamp-2">
                                    {conversation.last_message || 'No messages yet'}
                                </p>
                                {conversation.unread_count > 0 && (
                                    <span className="inline-block mt-1 text-[10px] font-bold bg-blue-600 text-white px-2 py-0.5 rounded-full">
                                        {conversation.unread_count} new
                                    </span>
                                )}
                            </div>
                        ))
                    )}
                </div>
            </div>

            {/* Conversation Detail */}
            <div className="flex-1 bg-white rounded-2xl border border-slate-200 shadow-sm flex flex-col overflow-hidden">
                {selectedConversation ? (
                    <>
                        <div className="p-6 border-b border-slate-100 flex justify-between items-start">
                            <div>
                                <h2 className="text-xl font-bold text-slate-900 mb-1">
                                    {selectedConversation.other_user_name || 'Conversation'}
                                </h2>
                                {selectedConversation.listing_title && (
                                    <p className="text-xs text-blue-600 font-medium">Re: {selectedConversation.listing_title}</p>
                                )}
                                <p className="text-xs text-slate-400 mt-1">{selectedConversation.other_user_email}</p>
                            </div>
                        </div>

                        <div className="flex-1 p-6 overflow-y-auto space-y-4">
                            {messages.length === 0 ? (
                                <div className="text-center text-slate-400 text-sm py-8">No messages in this conversation</div>
                            ) : (
                                messages.map(msg => {
                                    const isMe = msg.sender_id === currentUser.id;
                                    return (
                                        <div key={msg.id} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
                                            <div className={`max-w-[70%] rounded-2xl px-4 py-3 ${isMe ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-800'}`}>
                                                {!isMe && (
                                                    <div className="text-[10px] font-bold mb-1 opacity-60">{msg.sender_name}</div>
                                                )}
                                                <p className="text-sm whitespace-pre-wrap">{msg.content}</p>
                                                <div className={`text-[10px] mt-1 ${isMe ? 'text-blue-200' : 'text-slate-400'}`}>
                                                    {new Date(msg.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                                </div>
                                            </div>
                                        </div>
                                    );
                                })
                            )}
                            <div ref={messagesEndRef} />
                        </div>

                        <div className="p-4 border-t border-slate-100 bg-slate-50">
                            <div className="flex gap-3 items-end">
                                <textarea
                                    className="flex-1 p-3 rounded-xl border border-slate-200 focus:border-blue-500 focus:ring-blue-500 text-sm resize-none"
                                    rows={2}
                                    placeholder="Type your message..."
                                    value={replyContent}
                                    onChange={(e) => setReplyContent(e.target.value)}
                                    onKeyDown={(e) => {
                                        if (e.key === 'Enter' && !e.shiftKey) {
                                            e.preventDefault();
                                            handleSendReply();
                                        }
                                    }}
                                />
                                <button
                                    onClick={handleSendReply}
                                    disabled={sendingReply || !replyContent.trim()}
                                    className="px-4 py-3 bg-blue-600 text-white text-sm font-bold rounded-xl hover:bg-blue-700 transition-colors disabled:opacity-50 flex items-center gap-2"
                                >
                                    <Send className="w-4 h-4" />
                                </button>
                            </div>
                        </div>
                    </>
                ) : (
                    <div className="flex-1 flex flex-col items-center justify-center text-slate-400">
                        <div className="w-16 h-16 bg-slate-50 rounded-2xl flex items-center justify-center mb-4">
                            <MessageSquare className="w-8 h-8 text-slate-300" />
                        </div>
                        <p className="font-medium">Select a conversation to read</p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default MessagesView;
