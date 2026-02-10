import React, { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { useAuthStore, useChatStore } from '../store';
import { chatAPI } from '../api';
import { Send, Search, MessageCircle, Plus, Phone, Video, MoreVertical, Loader } from 'lucide-react';

const ChatPage = () => {
  const user = useAuthStore((state) => state.user);
  const [conversations, setConversations] = useState([]);
  const [selectedConversation, setSelectedConversation] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [typing, setTyping] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const messagesEndRef = useRef(null);

  useEffect(() => {
    fetchConversations();
  }, []);

  useEffect(() => {
    if (selectedConversation) {
      fetchMessages(selectedConversation.other_user_id);
    }
  }, [selectedConversation]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const fetchConversations = async () => {
    try {
      setLoading(true);
      const res = await chatAPI.getConversations();
      setConversations(res.data.conversations);
      if (res.data.conversations.length > 0) {
        setSelectedConversation(res.data.conversations[0]);
      }
    } catch (error) {
      console.error('Fetch Conversations Error:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchMessages = async (otherUserId) => {
    try {
      const res = await chatAPI.getConversation(otherUserId);
      setMessages(res.data.messages);
    } catch (error) {
      console.error('Fetch Messages Error:', error);
    }
  };

  const handleSendMessage = async () => {
    if (!newMessage.trim() || !selectedConversation) return;

    try {
      setSending(true);
      await chatAPI.sendMessage({
        receiver_id: selectedConversation.other_user_id,
        message: newMessage
      });

      // Add message to local state immediately
      setMessages([
        ...messages,
        {
          id: Date.now(),
          sender_id: user.id,
          receiver_id: selectedConversation.other_user_id,
          message: newMessage,
          created_at: new Date()
        }
      ]);

      setNewMessage('');
      setTyping(false);
    } catch (error) {
      console.error('Send Message Error:', error);
    } finally {
      setSending(false);
    }
  };

  const handleTyping = (value) => {
    setNewMessage(value);
    setTyping(value.length > 0);
  };

  const filteredConversations = conversations.filter(conv =>
    conv.other_user_name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { staggerChildren: 0.1 } }
  };

  const itemVariants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1 }
  };

  return (
    <motion.div
      initial="hidden"
      animate="visible"
      variants={containerVariants}
      className="h-screen bg-white flex overflow-hidden"
    >
      {/* Sidebar */}
      <motion.div variants={itemVariants} className="hidden md:flex md:w-80 border-r border-dark-200 flex-col bg-white">
        {/* Header */}
        <div className="p-6 border-b border-dark-200">
          <h2 className="font-display text-2xl font-bold text-dark-900 mb-4">Messages</h2>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-dark-400" />
            <input
              type="text"
              placeholder="Search conversations..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 border border-dark-200 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent transition"
            />
          </div>
        </div>

        {/* Conversations List */}
        <div className="flex-1 overflow-y-auto">
          {loading ? (
            <div className="p-4 text-center text-dark-600">
              <Loader className="w-5 h-5 animate-spin mx-auto mb-2" />
              Loading...
            </div>
          ) : filteredConversations.length > 0 ? (
            <div className="space-y-2 p-2">
              {filteredConversations.map((conversation) => (
                <motion.button
                  key={conversation.other_user_id}
                  whileHover={{ backgroundColor: '#f3f4f6' }}
                  onClick={() => setSelectedConversation(conversation)}
                  className={`w-full p-4 rounded-lg text-left transition ${
                    selectedConversation?.other_user_id === conversation.other_user_id
                      ? 'bg-primary-50 border-l-4 border-primary-500'
                      : 'hover:bg-dark-50'
                  }`}
                >
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 rounded-full bg-gradient-hero flex items-center justify-center text-white font-bold text-sm flex-shrink-0">
                      {conversation.other_user_name.charAt(0)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-dark-900 truncate">
                        {conversation.other_user_name}
                      </p>
                      <p className="text-xs text-dark-500">
                        {new Date(conversation.last_message_time).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                </motion.button>
              ))}
            </div>
          ) : (
            <div className="p-8 text-center text-dark-600">
              <MessageCircle className="w-12 h-12 text-dark-300 mx-auto mb-4" />
              <p>No conversations yet</p>
            </div>
          )}
        </div>
      </motion.div>

      {/* Chat Area */}
      {selectedConversation ? (
        <motion.div variants={itemVariants} className="flex-1 flex flex-col bg-white">
          {/* Chat Header */}
          <div className="border-b border-dark-200 p-4 sm:p-6 flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="w-12 h-12 rounded-full bg-gradient-hero flex items-center justify-center text-white font-bold">
                {selectedConversation.other_user_name.charAt(0)}
              </div>
              <div>
                <h3 className="font-semibold text-dark-900">
                  {selectedConversation.other_user_name}
                </h3>
                <p className="text-sm text-green-600">Active now</p>
              </div>
            </div>

            <div className="flex items-center space-x-2">
              <button className="p-2 hover:bg-dark-100 rounded-lg transition">
                <Phone className="w-5 h-5 text-dark-600" />
              </button>
              <button className="p-2 hover:bg-dark-100 rounded-lg transition">
                <Video className="w-5 h-5 text-dark-600" />
              </button>
              <button className="p-2 hover:bg-dark-100 rounded-lg transition">
                <MoreVertical className="w-5 h-5 text-dark-600" />
              </button>
            </div>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4">
            {messages.length > 0 ? (
              messages.map((msg, index) => {
                const isOwn = msg.sender_id === user.id;
                return (
                  <motion.div
                    key={msg.id || index}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className={`flex ${isOwn ? 'justify-end' : 'justify-start'}`}
                  >
                    <div
                      className={`max-w-xs px-4 py-2 rounded-lg ${
                        isOwn
                          ? 'bg-gradient-hero text-white rounded-br-none'
                          : 'bg-dark-100 text-dark-900 rounded-bl-none'
                      }`}
                    >
                      <p className="text-sm">{msg.message}</p>
                      <p className={`text-xs mt-1 ${isOwn ? 'text-blue-100' : 'text-dark-500'}`}>
                        {new Date(msg.created_at).toLocaleTimeString([], {
                          hour: '2-digit',
                          minute: '2-digit'
                        })}
                      </p>
                    </div>
                  </motion.div>
                );
              })
            ) : (
              <div className="flex items-center justify-center h-full text-dark-500">
                <p>No messages yet. Start the conversation!</p>
              </div>
            )}
            {typing && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="flex items-center space-x-1"
              >
                <div className="w-2 h-2 bg-dark-400 rounded-full animate-bounce" />
                <div className="w-2 h-2 bg-dark-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }} />
                <div className="w-2 h-2 bg-dark-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }} />
              </motion.div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Message Input */}
          <div className="border-t border-dark-200 p-4 sm:p-6 bg-white">
            <div className="flex items-center space-x-2">
              <button className="p-2 hover:bg-dark-100 rounded-lg transition">
                <Plus className="w-5 h-5 text-dark-600" />
              </button>
              <input
                type="text"
                value={newMessage}
                onChange={(e) => handleTyping(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                placeholder="Type a message..."
                className="flex-1 px-4 py-2.5 border border-dark-200 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent transition"
              />
              <button
                onClick={handleSendMessage}
                disabled={sending || !newMessage.trim()}
                className="p-2.5 bg-gradient-hero text-white rounded-lg hover:shadow-medium transition disabled:opacity-50"
              >
                <Send className="w-5 h-5" />
              </button>
            </div>
          </div>
        </motion.div>
      ) : (
        <motion.div variants={itemVariants} className="flex-1 flex items-center justify-center bg-gradient-to-br from-dark-50 to-white">
          <div className="text-center">
            <MessageCircle className="w-16 h-16 text-dark-300 mx-auto mb-4" />
            <p className="text-dark-600 text-lg">Select a conversation to start chatting</p>
          </div>
        </motion.div>
      )}
    </motion.div>
  );
};

export default ChatPage;
