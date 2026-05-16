'use client';

import { useState, useRef, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MessageCircle, X, Send, Bot, User, Loader2, AlertCircle, RefreshCw } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { API } from '@/lib/api-config';

interface Message {
  role: 'user' | 'assistant';
  content: string;
  isError?: boolean;
}

const WELCOME_MESSAGE: Message = {
  role: 'assistant',
  content:
    "Hi! 👋 I'm Ganesh's AI assistant. Ask me about his projects, skills, or how to get in touch!",
};

export default function AIChatbot() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([WELCOME_MESSAGE]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const lastFailedMessageRef = useRef<string | null>(null);

  // Auto-scroll to bottom when messages change
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const sendMessage = useCallback(async (message: string) => {
    if (!message.trim() || isLoading) return;

    const userMessage: Message = { role: 'user', content: message.trim() };
    setMessages((prev) => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);
    lastFailedMessageRef.current = null;

    try {
      // Build conversation history (excluding the welcome message)
      const history = messages
        .filter((m) => m !== WELCOME_MESSAGE && !m.isError)
        .map((m) => ({ role: m.role, content: m.content }));

      const res = await fetch(API.CHAT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: message.trim(), history }),
      });

      const data = await res.json();

      if (!res.ok) {
        // API returned an error status
        const errorMsg = data?.details
          ? `Service error: ${data.details}`
          : data?.error || 'Failed to get response';
        const errorMessage: Message = {
          role: 'assistant',
          content: `⚠️ ${errorMsg}. Please try again in a moment.`,
          isError: true,
        };
        lastFailedMessageRef.current = message.trim();
        setMessages((prev) => [...prev, errorMessage]);
        return;
      }

      const aiMessage: Message = {
        role: 'assistant',
        content:
          typeof data.reply === 'string' && data.reply.trim()
            ? data.reply
            : "I couldn't generate a proper response. Could you try rephrasing your question?",
      };
      setMessages((prev) => [...prev, aiMessage]);
    } catch (err) {
      // Network or unexpected error
      console.error('Chat request failed:', err);
      const errorMessage: Message = {
        role: 'assistant',
        content: '⚠️ Unable to reach the AI service. This might be a temporary network issue. Please try again.',
        isError: true,
      };
      lastFailedMessageRef.current = message.trim();
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  }, [isLoading, messages]);

  const handleRetry = useCallback(() => {
    if (lastFailedMessageRef.current) {
      // Remove the last error message
      setMessages((prev) => {
        const newMessages = [...prev];
        // Remove the last message if it's an error
        if (newMessages.length > 0 && newMessages[newMessages.length - 1].isError) {
          newMessages.pop();
        }
        // Also remove the user message that preceded the error
        if (newMessages.length > 0 && newMessages[newMessages.length - 1].role === 'user') {
          newMessages.pop();
        }
        return newMessages;
      });
      // Re-send the failed message
      const retryMsg = lastFailedMessageRef.current;
      lastFailedMessageRef.current = null;
      // Use setTimeout to allow state to update before sending
      setTimeout(() => sendMessage(retryMsg), 100);
    }
  }, [sendMessage]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    sendMessage(input);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage(input);
    }
  };

  return (
    <>
      {/* Floating chat button */}
      <motion.button
        className="fixed bottom-6 right-6 z-50 flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-r from-purple-600 to-cyan-500 shadow-lg glow"
        onClick={() => setIsOpen(!isOpen)}
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
        aria-label={isOpen ? 'Close chat' : 'Open chat'}
      >
        {isOpen ? (
          <X className="h-6 w-6 text-white" />
        ) : (
          <MessageCircle className="h-6 w-6 text-white" />
        )}
      </motion.button>

      {/* Chat window */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.9 }}
            transition={{ type: 'spring', stiffness: 300, damping: 25 }}
            className="fixed bottom-24 right-6 z-50 flex w-[360px] max-h-[500px] flex-col overflow-hidden rounded-2xl glass-card border border-border/50"
            style={{ backdropFilter: 'blur(20px)' }}
          >
            {/* Header */}
            <div className="border-b border-border/50 bg-gradient-to-r from-purple-600/20 to-cyan-500/20 p-4">
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-r from-purple-600 to-cyan-500">
                  <Bot className="h-5 w-5 text-white" />
                </div>
                <div>
                  <h3 className="font-semibold">AI Assistant</h3>
                  <p className="text-xs text-muted-foreground">
                    Ask me anything about Ganesh&apos;s work
                  </p>
                </div>
              </div>
            </div>

            {/* Messages */}
            <div className="custom-scrollbar flex-1 overflow-y-auto p-4 space-y-4 max-h-80">
              {messages.map((msg, i) => (
                <div
                  key={i}
                  className={`flex gap-2 ${
                    msg.role === 'user' ? 'justify-end' : 'justify-start'
                  }`}
                >
                  {msg.role === 'assistant' && (
                    <div className="flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-full bg-gradient-to-r from-purple-600/30 to-cyan-500/30">
                      {msg.isError ? (
                        <AlertCircle className="h-4 w-4 text-amber-500" />
                      ) : (
                        <Bot className="h-4 w-4 dark:text-purple-400 text-purple-600" />
                      )}
                    </div>
                  )}
                  <div
                    className={`max-w-[80%] rounded-2xl px-4 py-2 text-sm leading-relaxed ${
                      msg.role === 'user'
                        ? 'bg-gradient-to-r from-purple-600 to-cyan-500 text-white'
                        : msg.isError
                        ? 'bg-amber-500/10 text-amber-700 dark:text-amber-400 border border-amber-500/20'
                        : 'bg-muted/50 text-foreground'
                    }`}
                  >
                    {msg.content}
                  </div>
                  {msg.role === 'user' && (
                    <div className="flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-full bg-muted/50">
                      <User className="h-4 w-4 text-muted-foreground" />
                    </div>
                  )}
                </div>
              ))}

              {/* Typing indicator */}
              {isLoading && (
                <div className="flex gap-2 justify-start">
                  <div className="flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-full bg-gradient-to-r from-purple-600/30 to-cyan-500/30">
                    <Bot className="h-4 w-4 dark:text-purple-400 text-purple-600" />
                  </div>
                  <div className="flex items-center gap-1 rounded-2xl bg-muted/50 px-4 py-3">
                    <span className="h-2 w-2 animate-bounce rounded-full bg-muted-foreground/50 [animation-delay:0ms]" />
                    <span className="h-2 w-2 animate-bounce rounded-full bg-muted-foreground/50 [animation-delay:150ms]" />
                    <span className="h-2 w-2 animate-bounce rounded-full bg-muted-foreground/50 [animation-delay:300ms]" />
                  </div>
                </div>
              )}

              {/* Retry button for last error */}
              {!isLoading && messages.length > 0 && messages[messages.length - 1].isError && (
                <div className="flex justify-center">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleRetry}
                    className="gap-2 text-xs"
                  >
                    <RefreshCw className="h-3 w-3" />
                    Retry
                  </Button>
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>

            {/* Input */}
            <div className="border-t border-border/50 p-4">
              <form onSubmit={handleSubmit} className="flex gap-2">
                <Input
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder="Ask me anything..."
                  className="flex-1"
                  disabled={isLoading}
                />
                <Button
                  type="submit"
                  size="icon"
                  disabled={isLoading || !input.trim()}
                  className="bg-gradient-to-r from-purple-600 to-cyan-500 hover:from-purple-700 hover:to-cyan-600"
                >
                  {isLoading ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Send className="h-4 w-4" />
                  )}
                </Button>
              </form>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
