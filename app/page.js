"use client";

import { useEffect, useRef, useState } from "react";
import { Menu, Moon, Sparkles, Sun, X } from "lucide-react";
import ChatInput from "@/components/ChatInput";
import ChatMessage from "@/components/ChatMessage";
import ErrorBanner from "@/components/ErrorBanner";
import Sidebar from "@/components/Sidebar";
import TypingIndicator from "@/components/TypingIndicator";
import WelcomeScreen from "@/components/WelcomeScreen";

const CHAT_STORAGE_KEY = "nova-ai-chats";
const THEME_STORAGE_KEY = "nova-ai-theme";
const EMPTY_MESSAGES = [];

function createId() {
  return crypto.randomUUID();
}

function updateChatMessages(chats, chatId, messages) {
  return chats.map((chat) =>
    chat.id === chatId
      ? { ...chat, messages, updatedAt: new Date().toISOString() }
      : chat,
  );
}

export default function Home() {
  const [chats, setChats] = useState([]);
  const [activeChatId, setActiveChatId] = useState(null);
  const [isDark, setIsDark] = useState(false);
  const [isHydrated, setIsHydrated] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [streamingChatId, setStreamingChatId] = useState(null);
  const [error, setError] = useState(null);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const abortControllerRef = useRef(null);
  // Keep the accumulating text out of render state while still updating the UI per chunk.
  const responseTextRef = useRef("");
  const bottomRef = useRef(null);

  const activeChat = chats.find((chat) => chat.id === activeChatId);
  const messages = activeChat?.messages ?? EMPTY_MESSAGES;

  useEffect(() => {
    // Load browser-only preferences after hydration so the server and first client render match.
    const timer = window.setTimeout(() => {
      try {
        const savedChats = localStorage.getItem(CHAT_STORAGE_KEY);
        if (savedChats) {
          const parsedChats = JSON.parse(savedChats);
          if (Array.isArray(parsedChats)) setChats(parsedChats);
        }
        setIsDark(localStorage.getItem(THEME_STORAGE_KEY) === "dark");
      } catch {
        setChats([]);
        setIsDark(false);
      } finally {
        setIsHydrated(true);
      }
    }, 0);

    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!isHydrated) return;
    localStorage.setItem(CHAT_STORAGE_KEY, JSON.stringify(chats));
  }, [chats, isHydrated]);

  useEffect(() => {
    if (isHydrated) {
      localStorage.setItem(THEME_STORAGE_KEY, isDark ? "dark" : "light");
    }
  }, [isDark, isHydrated]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, isLoading]);

  async function handleSend(rawText, options = {}) {
    const text = rawText.trim();
    if (!text || isLoading) return;

    const chatId = activeChat?.id ?? createId();
    let history = activeChat?.messages ?? [];

    if (
      (options.regenerate || options.retry) &&
      history.at(-1)?.role === "assistant"
    ) {
      history = history.slice(0, -1);
    }

    if (!options.retry && !options.regenerate) {
      const userMessage = {
        id: createId(),
        role: "user",
        content: text,
        createdAt: new Date().toISOString(),
      };
      history = [...history, userMessage];
    }

    if (!history.length || history[0].role !== "user") {
      setError({ message: "Start with a message before asking Nova to reply." });
      return;
    }

    const title =
      activeChat?.title ??
      (history.find((message) => message.role === "user")?.content || "New chat")
        .slice(0, 48);
    const assistantMessage = {
      id: createId(),
      role: "assistant",
      content: "",
      createdAt: new Date().toISOString(),
    };

    setActiveChatId(chatId);
    setError(null);
    setIsLoading(true);
    setStreamingChatId(chatId);
    abortControllerRef.current = new AbortController();

    setChats((previousChats) => {
      const existingChat = previousChats.some((chat) => chat.id === chatId);
      if (existingChat) {
        return updateChatMessages(previousChats, chatId, [
          ...history,
          assistantMessage,
        ]);
      }

      return [
        {
          id: chatId,
          title,
          messages: [...history, assistantMessage],
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        },
        ...previousChats,
      ];
    });

    responseTextRef.current = "";

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: history.map(({ role, content }) => ({ role, content })),
        }),
        signal: abortControllerRef.current.signal,
      });

      if (!response.ok) {
        const result = await response.json().catch(() => ({}));
        const message =
          result.error ||
          (response.status === 429
            ? "Nova is receiving too many requests right now. Please try again shortly."
            : "Nova couldn’t answer just now. Please try again.");
        const detail =
          typeof result.detail === "string" && result.detail
            ? ` Details: ${result.detail}`
            : "";
        throw new Error(`${message}${detail}`);
      }

      if (!response.body) {
        throw new Error("The response stream was unavailable. Please try again.");
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        responseTextRef.current += decoder.decode(value, { stream: true });
        const currentResponse = responseTextRef.current;
        setChats((previousChats) =>
          previousChats.map((chat) => {
            if (chat.id !== chatId) return chat;
            return {
              ...chat,
              updatedAt: new Date().toISOString(),
              messages: chat.messages.map((message) =>
                message.id === assistantMessage.id
                  ? { ...message, content: currentResponse }
                  : message,
              ),
            };
          }),
        );
      }

      responseTextRef.current += decoder.decode();
      if (!responseTextRef.current.trim()) {
        throw new Error("Nova returned an empty response. Please try again.");
      }

      const finalResponse = responseTextRef.current;
      setChats((previousChats) =>
        previousChats.map((chat) => {
          if (chat.id !== chatId) return chat;
          return {
            ...chat,
            messages: chat.messages.map((message) =>
              message.id === assistantMessage.id
                ? { ...message, content: finalResponse }
                : message,
            ),
          };
        }),
      );
    } catch (requestError) {
      const hasPartialResponse = responseTextRef.current.trim().length > 0;
      if (!abortControllerRef.current?.signal.aborted) {
        setChats((previousChats) =>
          previousChats.map((chat) => {
            if (chat.id !== chatId) return chat;
            return {
              ...chat,
              messages: chat.messages.filter(
                (message) =>
                  message.id !== assistantMessage.id || hasPartialResponse,
              ),
            };
          }),
        );
        setError({
          message:
            requestError instanceof TypeError
              ? "A network error interrupted the response. Check your connection and retry."
              : requestError instanceof Error
                ? requestError.message
                : "A network error interrupted the response. Check your connection and retry.",
          retryText: text,
          chatId,
        });
      } else if (!hasPartialResponse) {
        setChats((previousChats) =>
          previousChats.map((chat) =>
            chat.id === chatId
              ? {
                  ...chat,
                  messages: chat.messages.filter(
                    (message) => message.id !== assistantMessage.id,
                  ),
                }
              : chat,
          ),
        );
      }
    } finally {
      setIsLoading(false);
      setStreamingChatId(null);
      abortControllerRef.current = null;
    }
  }

  function handleNewChat() {
    setActiveChatId(null);
    setError(null);
    setIsSidebarOpen(false);
  }

  function handleClearChat() {
    if (!activeChatId || isLoading) return;
    setChats((previousChats) =>
      previousChats.filter((chat) => chat.id !== activeChatId),
    );
    setActiveChatId(null);
    setError(null);
  }

  function handleStop() {
    abortControllerRef.current?.abort();
  }

  function handleRegenerate() {
    const lastUserMessage = [...messages]
      .reverse()
      .find((message) => message.role === "user");
    if (lastUserMessage) {
      handleSend(lastUserMessage.content, { regenerate: true });
    }
  }

  const visibleError = error && (!error.chatId || error.chatId === activeChatId);

  return (
    <div className={`app-shell${isDark ? " dark" : ""}`}>
      <div className="flex h-dvh min-h-[520px] overflow-hidden">
        <Sidebar
          chats={chats}
          activeChatId={activeChatId}
          isOpen={isSidebarOpen}
          isBusy={isLoading}
          onClose={() => setIsSidebarOpen(false)}
          onNewChat={handleNewChat}
          onSelectChat={(chatId) => {
            setActiveChatId(chatId);
            setError(null);
            setIsSidebarOpen(false);
          }}
          onClearChat={handleClearChat}
        />

        <main className="flex min-w-0 flex-1 flex-col">
          <header className="flex h-[76px] shrink-0 items-center justify-between border-b border-[var(--line)] px-4 sm:px-7">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setIsSidebarOpen(true)}
                className="icon-button lg:hidden"
                aria-label="Open chat history"
              >
                <Menu size={19} />
              </button>
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500 to-indigo-500 text-white shadow-md shadow-violet-500/20">
                <Sparkles size={18} />
              </div>
              <div>
                <h1 className="text-[15px] font-semibold tracking-[-0.02em]">Nova AI</h1>
                <p className="mt-0.5 flex items-center gap-1.5 text-[11px] text-[var(--muted)]">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                  Ready to help
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              {isLoading && streamingChatId === activeChatId ? (
                <button
                  type="button"
                  onClick={handleStop}
                  className="quiet-button hidden sm:inline-flex"
                  aria-label="Stop generating response"
                >
                  <X size={15} />
                  Stop
                </button>
              ) : null}
              <button
                type="button"
                onClick={() => setIsDark((current) => !current)}
                className="icon-button"
                aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
                title={isDark ? "Switch to light mode" : "Switch to dark mode"}
              >
                {isDark ? <Sun size={18} /> : <Moon size={18} />}
              </button>
            </div>
          </header>

          <section
            className="flex min-h-0 flex-1 flex-col"
            aria-label="Chat conversation"
          >
            <div className="conversation-scroll flex-1 overflow-y-auto px-4 sm:px-7">
              <div className="mx-auto flex min-h-full w-full max-w-[820px] flex-col">
                {messages.length === 0 ? (
                  <WelcomeScreen
                    onSelect={(prompt) => handleSend(prompt)}
                    disabled={isLoading}
                  />
                ) : (
                  <div className="flex flex-col gap-7 py-8 sm:py-10">
                    {messages.map((message, index) => (
                      <ChatMessage
                        key={message.id}
                        message={message}
                        isLatest={index === messages.length - 1}
                        isStreaming={
                          isLoading &&
                          streamingChatId === activeChatId &&
                          message.id === messages.at(-1)?.id &&
                          message.role === "assistant"
                        }
                        onRegenerate={handleRegenerate}
                        canRegenerate={
                          message.role === "assistant" &&
                          index === messages.length - 1 &&
                          !isLoading
                        }
                      />
                    ))}
                    {isLoading &&
                    streamingChatId === activeChatId &&
                    messages.at(-1)?.role === "user" ? (
                      <TypingIndicator />
                    ) : null}
                    <div ref={bottomRef} />
                  </div>
                )}
              </div>
            </div>

            <div className="shrink-0 px-4 pb-4 pt-2 sm:px-7 sm:pb-6">
              <div className="mx-auto w-full max-w-[820px]">
                {visibleError ? (
                  <ErrorBanner
                    message={error.message}
                    onRetry={
                      error.retryText
                        ? () => handleSend(error.retryText, { retry: true })
                        : undefined
                    }
                    disabled={isLoading}
                    onDismiss={() => setError(null)}
                  />
                ) : null}
                <ChatInput
                  onSend={(text) => handleSend(text)}
                  onStop={handleStop}
                  isLoading={isLoading}
                />
                <p className="mt-2.5 text-center text-[10px] tracking-wide text-[var(--muted)]">
                  Nova can make mistakes. Double-check important information.
                </p>
              </div>
            </div>
          </section>
        </main>
      </div>
    </div>
  );
}
