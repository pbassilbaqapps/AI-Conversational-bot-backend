# AI Conversational Bot Backend

## 1. De que se trata el proyecto

Este proyecto es un backend en Node.js, Express y TypeScript para un bot conversacional con integracion de OpenAI.

El servidor expone una API REST para validar que esta funcionando y un servidor de Socket.IO para recibir mensajes en tiempo real. Los mensajes los atiende un agente principal de OpenAI, que delega en un agente de ordenes o en un agente de usuarios. Estos dos agentes usan las herramientas de un servidor MCP, y el historial de cada conversacion se guarda en Redis.

Funcionalidades principales:

- Servidor Express en el puerto configurado por `API_PORT` o, por defecto, `3000`.
- Endpoint `GET /api/health` para verificar que el servidor esta activo.
- Servidor Socket.IO en el puerto configurado por `SOCKET_PORT` o, por defecto, `3001`.
- Agente principal con delegacion (handoffs) a los agentes de ordenes y usuarios.
- Memoria de sesion en Redis, separada por `sessionId`.
- Conexion a un servidor MCP en `http://localhost:3002/mcp`.

## 2. Como se ejecuta

### Requisitos previos

- Node en la version indicada en `.nvmrc`: `v26.15.1`.
- Docker Desktop, para levantar Redis.
- El [proyecto del servidor MCP](https://github.com/pbassilbaqapps/AI-Conversational-bot-MCP).
- Una API key de OpenAI.

### Paso 1: instalar las dependencias

```bash
npm install
```

### Paso 2: configurar las variables de entorno

Crea un archivo `.env` tomando como referencia `.env.example`:

```env
API_PORT=3000
SOCKET_PORT=3001
OPENAI_API_KEY=tu_api_key_de_openai
OPENAI_MODEL=gpt-4.1-mini
REDIS_URL=redis://localhost:6379
OLIMPICA_COREEB_MCP_API_KEY=
```

| Variable | Obligatoria | Valor por defecto | Para que sirve |
| --- | --- | --- | --- |
| `API_PORT` | No | `3000` | Puerto de la API REST. |
| `SOCKET_PORT` | No | `3001` | Puerto de Socket.IO. |
| `OPENAI_API_KEY` | Si | | API key de OpenAI. |
| `OPENAI_MODEL` | No | `gpt-4.1-mini` | Modelo del agente principal. |
| `REDIS_URL` | No | `redis://localhost:6379` | Conexion a Redis. |
| `OLIMPICA_COREEB_MCP_API_KEY` | No | | El codigo todavia no la usa. |

### Paso 3: levantar Redis

```bash
npm run docker:compose
```

Esto crea un contenedor llamado `Redis` en el puerto `6379`, con los datos persistidos en un volumen.

### Paso 4: levantar el servidor MCP

En la carpeta del proyecto MCP:

```bash
npm install
npm run dev
```

El servidor MCP debe estar disponible en `http://localhost:3002/mcp` **antes** de iniciar el backend. Si la conexion falla, no se levantan ni la API ni el socket.

### Paso 5: ejecutar el backend

Modo desarrollo (con watch):

```bash
npm run dev
```

Sin modo watch:

```bash
npm start
```

Modo depuracion (tambien esta disponible la configuracion de VS Code en `.vscode/launch.json`):

```bash
npm run debug
```

Compilar TypeScript y ejecutar la version compilada:

```bash
npm run build
npm run start:compiled
```

## 3. Que hay que tener en cuenta para ejecutarlo

- El archivo `.env` debe incluir `OPENAI_API_KEY`; si no esta definida, la aplicacion falla al iniciar.
- `OPENAI_MODEL` solo cambia el modelo del agente principal. Los agentes de ordenes y usuarios usan siempre `gpt-4.1-mini`.
- La URL del servidor MCP esta fija en `src/MCPs/DefaultMCPClient.ts`.

### Como usar el Socket

- El cliente debe conectarse a `http://localhost:3001` (o al puerto definido en `SOCKET_PORT`).
- Los mensajes se envian como un texto en formato JSON.

| Evento que se emite | Contenido | Evento de respuesta |
| --- | --- | --- |
| `message_in` | `{"message": "...", "sessionId": "..."}` | `messages_updated` |
| `clear_session` | `{"sessionId": "..."}` | `messages_updated` |
| `test` | Cualquier valor | `test_response` |

- `message_in` envia un mensaje al bot.
- `clear_session` borra de Redis el historial de la sesion.
- `test` sirve para comprobar que la comunicacion por socket funciona.

Ejemplo de uso desde un cliente Socket.IO:

```ts
import { io } from "socket.io-client";

const socket = io("http://localhost:3001");

const messageObject = {
  message: "Hola!",
  sessionId: "12345",
};

socket.on("messages_updated", (message) => {
  console.log(message);
});

socket.emit("message_in", JSON.stringify(messageObject));
```

### Como usar el API Rest

- La API se ejecuta en `http://localhost:3000` (o en el puerto definido en `API_PORT`).
- El endpoint `GET /api/health` devuelve una respuesta de prueba.

## 4. Flujo de archivos

Se lee de izquierda a derecha. Las lineas continuas son llamadas y las punteadas son las instrucciones de los agentes.

```mermaid
flowchart LR
    index["index.ts"] --> socket["SocketService.ts"] --> agent["AgentService.ts"]

    agent --> handoffs
    subgraph handoffs [Handoffs]
        orders["orders.handoff.ts"]
        users["users.handoff.ts"]
    end
    handoffs --> mcpClient["DefaultMCPClient.ts"]

    agent --> redisSvc["RedisService.ts"] --> redis[("Redis")]
    agent --> openai(["OpenAI"])

    prompts["agents.ts"] -.-> agent
    prompts -.-> handoffs
```

| Archivo | Responsabilidad |
| --- | --- |
| `src/index.ts` | Punto de entrada: conecta el MCP y luego levanta el socket y la API REST. |
| `src/services/SocketService.ts` | Recibe los eventos del cliente y devuelve las respuestas. |
| `src/services/AgentService.ts` | Crea el agente principal, se conecta a Redis y ejecuta cada mensaje. |
| `src/services/RedisService.ts` | Lee, guarda y borra el historial de cada sesion. |
| `src/handoffs/orders.handoff.ts` | Define el agente de ordenes. |
| `src/handoffs/users.handoff.ts` | Define el agente de usuarios. |
| `src/constants/agents.ts` | Instrucciones de los tres agentes. |
| `src/MCPs/DefaultMCPClient.ts` | Cliente del servidor MCP que comparten los agentes de ordenes y usuarios. |
