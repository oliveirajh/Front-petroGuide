import { useCallback, useMemo, useRef, useState } from "react";
import axios from "axios";
import { AgentResponse } from "../types";

const DEFAULT_API_URL = "http://localhost:8080/invocations";

export interface SendMessageOptions {
  conversationId: string;
  actorName?: string | null;
  sessionId?: string;
}

export function usePetroGuideClient(baseUrl?: string) {
  const controllerRef = useRef<AbortController | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const apiUrl = baseUrl || import.meta.env.VITE_PETROGUIDE_API_URL || DEFAULT_API_URL;

  const cancel = useCallback(() => {
    controllerRef.current?.abort();
    controllerRef.current = null;
  }, []);

  const sendMessage = useCallback(
    async (message: string, options: SendMessageOptions): Promise<AgentResponse> => {
      if (!message.trim()) {
        throw new Error("Mensagem vazia");
      }

      controllerRef.current?.abort();
      const controller = new AbortController();
      controllerRef.current = controller;

      setIsLoading(true);
      setError(null);

      try {
        const payload = {
          conversation_id: options.conversationId,
          actor_id: options.actorName ?? undefined,
          session_id: options.sessionId,
          input: message,
        };

        const response = await axios.post<AgentResponse>(apiUrl, payload, {
          signal: controller.signal,
          timeout: 60_000,
        });
        return response.data;
      } catch (err) {
        const messageError = axios.isAxiosError(err)
          ? err.response?.data?.message || err.message
          : (err as Error).message;
        setError(messageError || "Falha ao contactar o PetroGuide.");
        throw err;
      } finally {
        setIsLoading(false);
      }
    },
    [apiUrl]
  );

  return useMemo(
    () => ({
      apiUrl,
      isLoading,
      error,
      sendMessage,
      cancel,
      clearError: () => setError(null),
    }),
    [apiUrl, isLoading, error, sendMessage, cancel]
  );
}
