import { useCallback, useEffect, useMemo, useState } from "react";
import { ChatSidebar } from "./components/ChatSidebar";
import { ChatWindow } from "./components/ChatWindow";
import { UserHeader } from "./components/UserHeader";
import { Conversation, Message } from "./types";
import { usePetroGuideClient } from "./hooks/usePetroGuideClient";

const STORAGE_KEY = "petroguide.chat.history.v1";
const ACTOR_STORAGE_KEY = "petroguide.chat.actor.v1";
const MAX_TITLE_LENGTH = 42;

const timestamp = () => new Date().toISOString();

function createConversation(initialTitle?: string): Conversation {
  const iso = timestamp();
  return {
    id: crypto.randomUUID(),
    title: initialTitle && initialTitle.trim() ? initialTitle.trim() : "Nova conversa",
    createdAt: iso,
    updatedAt: iso,
    messages: [],
  };
}

function createMessage(role: Message["role"], content: string): Message {
  return {
    id: crypto.randomUUID(),
    role,
    content,
    createdAt: timestamp(),
  };
}

function loadStoredConversations(): Conversation[] {
  if (typeof window === "undefined") {
    return [];
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as Conversation[];
    return Array.isArray(parsed) ? parsed : [];
  } catch (error) {
    console.warn("Nao foi possivel ler o historico de conversas:", error);
    return [];
  }
}

function storeConversations(conversations: Conversation[]) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(conversations));
}

export default function App() {
  const [actorName, setActorName] = useState<string | null>(() => {
    if (typeof window === "undefined") return null;
    return window.localStorage.getItem(ACTOR_STORAGE_KEY);
  });
  const [conversations, setConversations] = useState<Conversation[]>(() => {
    const stored = loadStoredConversations();
    if (stored.length > 0) {
      return stored;
    }
    return [createConversation("Conversa inicial")];
  });
  const [activeConversationId, setActiveConversationId] = useState<string | null>(
    () => conversations[0]?.id ?? null
  );

  const { sendMessage, isLoading, error, clearError } = usePetroGuideClient();

  const handleChangeActorName = useCallback((name: string | null) => {
    setActorName(name);
    clearError();
  }, [clearError]);

  useEffect(() => {
    storeConversations(conversations);
    if (typeof window !== "undefined") {
      if (actorName) {
        window.localStorage.setItem(ACTOR_STORAGE_KEY, actorName);
      } else {
        window.localStorage.removeItem(ACTOR_STORAGE_KEY);
      }
    }
  }, [conversations, actorName]);

  useEffect(() => {
    if (!activeConversationId && conversations.length > 0) {
      setActiveConversationId(conversations[0].id);
    }
  }, [activeConversationId, conversations]);

  const activeConversation = useMemo(
    () => conversations.find((conversation) => conversation.id === activeConversationId) ?? null,
    [conversations, activeConversationId]
  );

  const updateConversation = useCallback(
    (conversationId: string, updater: (conversation: Conversation) => Conversation) => {
      setConversations((prev) => {
        const next = prev
          .map((conversation) =>
            conversation.id === conversationId ? updater(conversation) : conversation
          )
          .sort((a, b) => {
            const dateA = a.updatedAt ?? a.createdAt;
            const dateB = b.updatedAt ?? b.createdAt;
            return dateB.localeCompare(dateA);
          });
        return next;
      });
    },
    []
  );

  const ensureActiveConversation = useCallback((): string => {
    if (activeConversationId) return activeConversationId;
    const conversation = createConversation();
    setConversations((prev) => [conversation, ...prev]);
    setActiveConversationId(conversation.id);
    return conversation.id;
  }, [activeConversationId]);

  const handleCreateConversation = useCallback(() => {
    const conversation = createConversation();
    setConversations((prev) => [conversation, ...prev]);
    setActiveConversationId(conversation.id);
  }, []);

  const handleSelectConversation = useCallback((conversationId: string) => {
    clearError();
    setActiveConversationId(conversationId);
  }, [clearError]);

  const handleRenameConversation = useCallback((conversationId: string, title: string) => {
    updateConversation(conversationId, (conversation) => ({
      ...conversation,
      title,
    }));
  }, [updateConversation]);

  const handleDeleteConversation = useCallback(
    (conversationId: string) => {
      setConversations((prev) => prev.filter((conversation) => conversation.id !== conversationId));
      if (conversationId === activeConversationId) {
        setTimeout(() => {
          setActiveConversationId((current) => {
            const nextList = conversations.filter((c) => c.id !== conversationId);
            return nextList[0]?.id ?? null;
          });
        }, 0);
      }
    },
    [activeConversationId, conversations]
  );

  const handleSendMessage = useCallback(
    async (text: string) => {
      const conversationId = activeConversation?.id ?? ensureActiveConversation();
      const trimmed = text.trim();
      if (!trimmed) return;

      const userMessage = createMessage("user", trimmed);

      updateConversation(conversationId, (conversation) => {
        const nextMessages = [...conversation.messages, userMessage];
        const nextTitle = conversation.messages.length === 0
          ? `${trimmed.slice(0, MAX_TITLE_LENGTH)}${trimmed.length > MAX_TITLE_LENGTH ? "…" : ""}`
          : conversation.title;
        return {
          ...conversation,
          title: conversation.title === "Nova conversa" ? nextTitle : conversation.title,
          messages: nextMessages,
          updatedAt: userMessage.createdAt,
        };
      });

      try {
        const response = await sendMessage(trimmed, {
          conversationId,
          actorName,
        });
        const answer = response.result?.trim();
        if (answer) {
          const assistantMessage = createMessage("assistant", answer);
          updateConversation(conversationId, (conversation) => ({
            ...conversation,
            messages: [...conversation.messages, assistantMessage],
            updatedAt: assistantMessage.createdAt,
          }));
        }
      } catch (err) {
        console.error(err);
      }
    },
    [activeConversation, ensureActiveConversation, sendMessage, updateConversation]
  );

  const handleRetry = useCallback(() => {
    clearError();
  }, [clearError]);

  return (
    <div className="app">
      <ChatSidebar
        conversations={conversations}
        activeConversationId={activeConversationId}
        onSelectConversation={handleSelectConversation}
        onCreateConversation={handleCreateConversation}
        onRenameConversation={handleRenameConversation}
        onDeleteConversation={handleDeleteConversation}
      />

      <div className="chat-layout">
        <UserHeader actorName={actorName} onChangeActorName={handleChangeActorName} />
        <ChatWindow
          title={activeConversation?.title ?? "PetroGuide"}
          messages={activeConversation?.messages ?? []}
          isLoading={isLoading}
          onSend={handleSendMessage}
          onRetry={error ? handleRetry : undefined}
          error={error}
        />
      </div>
    </div>
  );
}
