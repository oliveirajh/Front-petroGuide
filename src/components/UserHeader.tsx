import { FormEvent, useMemo, useState } from "react";

export interface UserHeaderProps {
  actorName: string | null;
  onChangeActorName: (name: string | null) => void;
}

const NAME_REGEX = /^[\p{L}\p{M}'\s`\-]{2,}$/u;

export function UserHeader({ actorName, onChangeActorName }: UserHeaderProps) {
  const [value, setValue] = useState(actorName ?? "");
  const [error, setError] = useState<string | null>(null);

  const placeholder = useMemo(
    () => "Digite o seu nome para personalizar a conversa",
    []
  );

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = value.trim();
    if (!trimmed) {
      setError(null);
      onChangeActorName(null);
      return;
    }
    if (!NAME_REGEX.test(trimmed)) {
      setError("Use ao menos duas letras; voce pode incluir espacos, hifen e acentos.");
      return;
    }
    setError(null);
    onChangeActorName(trimmed);
  };

  return (
    <header className="user-header">
      <form onSubmit={handleSubmit} className="user-header__form">
        <label htmlFor="actor-name">Identifique-se</label>
        <div className="user-header__input">
          <input
            id="actor-name"
            name="actor-name"
            value={value}
            placeholder={placeholder}
            onChange={(event) => setValue(event.target.value)}
          />
          <button type="submit">Salvar</button>
        </div>
        <p className="user-header__helper">
          Nome do usuário
        </p>
        {actorName && !error && (
          <p className="user-header__status">
            Usando o identificador: <strong>{actorName}</strong>
          </p>
        )}
        {error && (
          <p className="user-header__error" role="alert">
            {error}
          </p>
        )}
      </form>
    </header>
  );
}
