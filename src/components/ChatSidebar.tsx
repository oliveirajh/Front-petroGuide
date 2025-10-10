import { clsx } from "clsx";
import { Conversation } from "../types";

export interface ChatSidebarProps {
  conversations: Conversation[];
  activeConversationId: string | null;
  onSelectConversation: (conversationId: string) => void;
  onCreateConversation: () => void;
  onRenameConversation: (conversationId: string, nextTitle: string) => void;
  onDeleteConversation: (conversationId: string) => void;
}

export function ChatSidebar({
  conversations,
  activeConversationId,
  onSelectConversation,
  onCreateConversation,
  onRenameConversation,
  onDeleteConversation,
}: ChatSidebarProps) {
  const handleRename = (conversation: Conversation) => {
    const nextTitle = window.prompt("Renomear conversa:", conversation.title.trim());
    if (nextTitle && nextTitle.trim() && nextTitle.trim() !== conversation.title) {
      onRenameConversation(conversation.id, nextTitle.trim());
    }
  };

  const handleDelete = (conversation: Conversation) => {
    const confirmed = window.confirm(
      `Tem certeza que deseja excluir a conversa "${conversation.title}"?`
    );
    if (confirmed) {
      onDeleteConversation(conversation.id);
    }
  };

  return (
    <aside className="sidebar">
      <div className="sidebar__header">
        <h1>PetroGuide</h1>
        <p>Assistente de Onboarding</p>
        <button className="sidebar__new" onClick={onCreateConversation}>
          + Nova conversa
        </button>
      </div>

      <nav className="sidebar__conversations" aria-label="Historico de conversas">
        {conversations.length === 0 && (
          <p className="sidebar__empty">Nenhuma conversa ainda. Comece uma nova!</p>
        )}
        {conversations.map((conversation) => {
          const isActive = conversation.id === activeConversationId;
          const lastMessage = conversation.messages.at(-1);
          return (
            <article
              key={conversation.id}
              className={clsx("sidebar__item", isActive && "sidebar__item--active")}
              onClick={() => onSelectConversation(conversation.id)}
            >
          <div className="sidebar__item-header">
            <h2>{conversation.title}</h2>
            <span className="sidebar__item-actions">
              <button
                type="button"
                className="sidebar__icon"
                title="Renomear conversa"
                aria-label="Renomear conversa"
                onClick={(event) => {
                  event.stopPropagation();
                  handleRename(conversation);
                }}
              >
                <span aria-hidden="true">✏</span>
              </button>
              <button
                type="button"
                className="sidebar__icon"
                title="Excluir conversa"
                aria-label="Excluir conversa"
                onClick={(event) => {
                  event.stopPropagation();
                  handleDelete(conversation);
                }}
              >
                <span aria-hidden="true">🗑</span>
              </button>
            </span>
          </div>
              <p className="sidebar__item-preview">
                {lastMessage ? lastMessage.content.slice(0, 80) : "Sem mensagens"}
              </p>
              <time className="sidebar__item-date">
                {new Date(conversation.updatedAt ?? conversation.createdAt).toLocaleString(
                  "pt-BR",
                  {
                    dateStyle: "short",
                    timeStyle: "short",
                  }
                )}
              </time>
            </article>
          );
        })}
      </nav>
    </aside>
  );
}
