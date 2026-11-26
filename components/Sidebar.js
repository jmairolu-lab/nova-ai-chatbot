"use client";

import { MessageSquare, Plus, Sparkles, Trash2, X } from "lucide-react";
import Link from "next/link";

export default function Sidebar({
  chats,
  activeChatId,
  isOpen,
  isBusy,
  onClose,
  onNewChat,
  onSelectChat,
  onClearChat,
}) {
  return (
    <>
      {isOpen ? (
        <button
          type="button"
          className="sidebar-backdrop lg:hidden"
          onClick={onClose}
          aria-label="Close chat history"
        />
      ) : null}
      <aside
        className={`sidebar-panel ${isOpen ? "sidebar-open" : ""}`}
        aria-label="Chat history"
      >
        <div className="flex h-[76px] items-center justify-between px-5">
          <Link
            href="/"
            className="flex items-center gap-2.5"
            aria-label="Nova AI home"
            onClick={(event) => {
              event.preventDefault();
              onNewChat();
            }}
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-[11px] bg-gradient-to-br from-violet-500 to-indigo-500 text-white shadow-md shadow-violet-500/20">
              <Sparkles size={16} />
            </span>
            <span className="text-[14px] font-semibold tracking-[-0.03em]">
              nova<span className="font-normal text-[var(--sidebar-muted)]">.ai</span>
            </span>
          </Link>
          <button
            type="button"
            onClick={onClose}
            className="icon-button lg:hidden"
            aria-label="Close sidebar"
          >
            <X size={18} />
          </button>
        </div>

        <div className="px-3 pt-3">
          <button
            type="button"
            onClick={onNewChat}
            disabled={isBusy}
            className="new-chat-button"
          >
            <Plus size={17} />
            <span>New chat</span>
          </button>
        </div>

        <div className="mt-8 flex items-center justify-between px-5">
          <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[var(--sidebar-muted)]">
            Recent chats
          </p>
          {activeChatId ? (
            <button
              type="button"
              onClick={onClearChat}
              disabled={isBusy}
              className="sidebar-icon-button"
              aria-label="Clear current chat"
              title="Clear current chat"
            >
              <Trash2 size={14} />
            </button>
          ) : null}
        </div>

        <nav className="mt-3 flex-1 overflow-y-auto px-2.5" aria-label="Saved chats">
          {chats.length ? (
            <ul className="space-y-1">
              {chats.map((chat) => (
                <li key={chat.id}>
                  <button
                    type="button"
                    onClick={() => onSelectChat(chat.id)}
                    className={`chat-history-item ${
                      activeChatId === chat.id ? "chat-history-active" : ""
                    }`}
                    aria-current={activeChatId === chat.id ? "page" : undefined}
                  >
                    <MessageSquare size={15} className="shrink-0 opacity-65" />
                    <span className="truncate">{chat.title}</span>
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <p className="px-3 py-3 text-[12px] leading-5 text-[var(--sidebar-muted)]">
              Your conversations will appear here.
            </p>
          )}
        </nav>

        <div className="m-3 rounded-2xl border border-[var(--sidebar-line)] bg-[var(--sidebar-card)] p-3.5">
          <div className="flex items-center gap-2 text-[11px] font-medium">
            <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-violet-500/15 text-violet-400">
              <Sparkles size={13} />
            </span>
            Your thoughtful companion
          </div>
          <p className="mt-2 text-[10px] leading-[1.65] text-[var(--sidebar-muted)]">
            Ask questions, explore ideas, and make something wonderful.
          </p>
        </div>
        <div className="px-5 pb-4 text-[10px] text-[var(--sidebar-muted)]">
          Powered by Gemini
        </div>
      </aside>
    </>
  );
}
