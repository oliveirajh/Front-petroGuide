# PetroGuide Chat Front-end

Interface web inspirada em chats de IA para conversar com o agente PetroGuide.

## Pré-requisitos

- Node.js 18 ou superior
- npm 9 ou superior (ou pnpm/yarn se preferir)

## Configuração

1. Instale as dependências:

`ash
npm install
`

2. Configure o endpoint da API do agente criando um arquivo .env.local (ou exportando a variável de ambiente) na raiz do front-end:

`ash
# .env.local
VITE_PETROGUIDE_API_URL=http://localhost:8000/agent
`

A variável VITE_PETROGUIDE_API_URL deve apontar para o endpoint HTTP que expõe o agente gentPetrobras. O projeto envia requisições POST com o payload { conversation_id, actor_id, session_id, input } e espera a resposta no formato { result, session_id?, actor_id?, links? }.

3. Execute o servidor de desenvolvimento:

`ash
npm run dev
`

O Vite abrirá a aplicação em http://localhost:5173.

## Estrutura

- src/App.tsx – gerencia múltiplas conversas, histórico e integrações com a API.
- src/components/ – componentes de layout (ChatSidebar, ChatWindow).
- src/hooks/usePetroGuideClient.ts – comunicação HTTP com o agente, incluindo tratamento de erro e loading.
- src/styles.css – tema baseado na paleta Petrobras (verde e amarelo), responsivo e pronto para personalização.

## Funcionalidades

- Histórico de conversas com possibilidade de renomear ou excluir.
- Criação de novas conversas ao estilo ChatGPT.
- Persistência local (localStorage) para manter o histórico entre sessões.
- Feedback visual de carregamento e mensagens de erro.
- Indicação explícita de quem falou (usuário versus PetroGuide) e horário de cada mensagem.

## Personalização

- Ajuste rapidamente as cores em src/styles.css.
- Para alterar o título exibido no cabeçalho lateral, modifique components/ChatSidebar.tsx.
- Se o backend exigir campos adicionais (ex.: token, cabeçalhos), adapte usePetroGuideClient conforme necessário.

## Deploy

Para gerar os arquivos estáticos otimizados:

`ash
npm run build
`

Os arquivos finais ficarão em dist/, prontos para publicação em qualquer CDN/servidor estático.

---

Integre este front-end a partir do mesmo repositório (petroGuide-chat) ou publique separadamente; a única dependência é o endpoint HTTP do agente.
