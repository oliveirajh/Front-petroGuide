import { FormEvent, useMemo, useState } from "react";

export interface UserHeaderProps {
  actorName: string | null;
  onChangeActorName: (name: string | null) => void;
}

const NAME_REGEX = /^[a-zÀ-ÿ'`\-\s]{2,}$/i;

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
      setError("Use ao menos duas letras (pode incluir espaços e acentos).");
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
          O nome informado será usado como `actor_id`/`collaborator_id` ao falar com o PetroGuide.
        </p>
        {actorName && !error && (
          <p className="user-header__status">Usando o identificador: <strong>{actorName}</strong></p>
        )}
        {error && (
          <p className="user-header__error" role="alert">{error}</p>
        )}
      </form>
    </header>
  );
}
