import { FormEvent, Fragment, useRef } from "react";
import { clsx } from "clsx";
import { Message } from "../types";

export interface ChatWindowProps {
  title: string;
  messages: Message[];
  isLoading: boolean;
  onSend: (message: string) => void;
  onRetry?: () => void;
  error?: string | null;
}

export function ChatWindow({
  title,
  messages,
  isLoading,
  onSend,
  onRetry,
  error,
}: ChatWindowProps) {
  const formRef = useRef<HTMLFormElement | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = formRef.current;
    const textarea = textareaRef.current;
    if (!form || !textarea) return;
    const text = textarea.value.trim();
    if (!text) return;
    onSend(text);
    textarea.value = "";
    textarea.focus();
  };

  return (
    <section className="chat">
      <header className="chat__header">
        <div>
          <h2>{title}</h2>
          <p>Converse com o PetroGuide sobre processos e beneficios.</p>
        </div>
        {isLoading && <span className="chat__status">PetroGuide esta respondendo...</span>}
      </header>

      <main className="chat__messages" aria-live="polite">
        {messages.length === 0 && (
          <div className="chat__placeholder">
            <h3>Bem-vindo ao PetroGuide</h3>
            <p>
              Comece perguntando sobre beneficios, politicas internas, acessos ou prazos de onboarding.
              O PetroGuide vai consultar os documentos oficiais para ajudar voce.
            </p>
          </div>
        )}
        {messages.map((message) => (
          <article
            key={message.id}
            className={clsx("chat__bubble", `chat__bubble--${message.role}`)}
          >
            <div className="chat__bubble-meta">
              <span className="chat__bubble-author">
                {message.role === "user" ? "Voce" : "PetroGuide"}
              </span>
              <time>
                {new Date(message.createdAt).toLocaleTimeString("pt-BR", {
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </time>
            </div>
            <div className="chat__bubble-content">
              {message.content
                .split(/\n{2,}/)
                .filter((paragraph) => paragraph.trim().length > 0)
                .map((paragraph, index) => {
                  const lines = paragraph.split(/\n/);
                  return (
                    <p key={index}>
                      {lines.map((line, lineIndex) => (
                        <Fragment key={lineIndex}>
                          {line}
                          {lineIndex < lines.length - 1 && <br />}
                        </Fragment>
                      ))}
                    </p>
                  );
                })}
            </div>
          </article>
        ))}
      </main>

      <footer className="chat__composer">
        {error && (
          <div className="chat__error" role="alert">
            <p>{error}</p>
            {onRetry && (
              <button type="button" onClick={onRetry}>
                Tentar novamente
              </button>
            )}
          </div>
        )}
        <form ref={formRef} onSubmit={handleSubmit}>
          <textarea
            ref={textareaRef}
            name="message"
            placeholder="Digite sua mensagem e pressione Enter..."
            rows={3}
            required
            onKeyDown={(event) => {
              if (event.key === "Enter" && !event.shiftKey) {
                event.preventDefault();
                formRef.current?.requestSubmit();
              }
            }}
          />
          <div className="chat__composer-actions">
            <span>Shift + Enter para nova linha</span>
            <button type="submit" disabled={isLoading}>
              Enviar
            </button>
          </div>
        </form>
      </footer>
    </section>
  );
}
