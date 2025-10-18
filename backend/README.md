# 🧠 PerplexityX  
### _“Smarter Conversations. Better Memory.”_



---

## 🚀 Overview
**PerplexityX** is a conversational AI assistant built with the **Perplexity API Platform**.  
It combines *retrieval-augmented reasoning* with *user-specific memory persistence* to deliver deeper, contextual, and intelligent responses — like a researcher that remembers every conversation.

Users can **sign up**, **sign in**, and **chat** with Perplexity’s reasoning models through an elegant, futuristic UI inspired by **Perplexity.ai**’s design language.

---

## ⚙️ Tech Stack

| Layer | Tools Used |
|-------|-------------|
| **Frontend** | React + Vite, Tailwind-inspired custom CSS |
| **Backend** | FastAPI (Python), HTTPX |
| **API** | [Perplexity API – Sonar Reasoning Pro](https://docs.perplexity.ai) |
| **Containerization** | Docker |
| **Hosting Ready For** | Render / Railway / Docker Hub / AWS |

---

## 🧩 Architecture & System Design  

1️⃣ Context (C4-Level 1)
        C4Context
    title PerplexityX – System Context
    Person(user, "End User", "Premium user who chats with PerplexityX")
    System_Boundary(app, "PerplexityX") {
    System(frontend, "Frontend (React + Vite)", "SPA UI")
    System(backend, "Backend (FastAPI)", "API + Context Orchestration")
    }
    System_Ext(perplexity, "Perplexity API", "Sonar Reasoning Pro")
    Rel(user, frontend, "Uses via browser")
    Rel(frontend, backend, "POST /api/query\nJSON over HTTPS")
    Rel(backend, perplexity, "Chat Completions API\nBearer Token")

2️⃣ Containers (C4-Level 2)
    C4Container
    title PerplexityX – Container Diagram
    Person(user, "End User")

    Container(frontend, "React SPA", "Vite/JS", "Login/Signup, Memory Toggle, Query UI, Loading, Rendering")
    Container_Backend(api, "FastAPI", "Python", "Routes, auth (demo), memory context merge, error handling")
    ContainerDb(local, "Browser Storage", "localStorage", "Per-user ephemeral memory, login state")
    System_Ext(pplx, "Perplexity API", "HTTP(S)", "sonar-reasoning-pro")

    Rel(user, frontend, "HTTP(S)")
    Rel(frontend, api, "JSON: /api/query, /api/login")
    Rel(frontend, local, "Read/Write per-user memory + session")
    Rel(api, pplx, "HTTP(S) with Bearer token")

3️⃣ Request Flow (Sequence)
    sequenceDiagram
    autonumber
    actor U as User
    participant FE as Frontend (React)
    participant BE as Backend (FastAPI)
    participant PPLX as Perplexity API

    U->>FE: Type question + (Memory On/Off)
    FE->>FE: Load per-user memory from localStorage (if enabled)
    FE->>BE: POST /api/query { user_id, query, memory_enabled }
    BE->>BE: Build prompt (prepend user context if memory_enabled)
    BE->>PPLX: POST /chat/completions (model=sonar-reasoning-pro)
    PPLX-->>BE: JSON response (choices[0].message.content)
    BE-->>FE: { response }
    FE->>FE: Render response + (persist memory per-user if enabled)
    FE-->>U: Answer displayed

4️⃣ Deployment View
    flowchart LR
    subgraph Client
        B[Browser]
    end

    subgraph Server
        A[FastAPI (Uvicorn)]
    end

    subgraph Perplexity Cloud
        P[(Perplexity API)]
    end

    B <--> A
    A <--> P

5️⃣ Component Responsibilities
    Frontend (React + Vite)

    Handles login/signup with local persistence

    Memory toggle + Clear Memory per user

    Loading animation with Perplexity-style cursor

    Calls backend /api/query and renders responses

    Uses localStorage to store sessions & memory

    Backend (FastAPI)

    Endpoints: /api/query, /api/login (demo auth)

    Builds context-aware prompts and forwards to Perplexity API

    Uses async I/O (httpx) for efficient network calls

    Handles errors gracefully and returns clean JSON

    Perplexity API (Sonar Reasoning Pro)

    Provides advanced reasoning, summarization, and grounded responses

6️⃣ Data Model

Request → /api/query

    {
    "user_id": "joel",
    "query": "Explain transformers",
    "memory_enabled": true
    }


Response
    { "response": "Transformers are deep learning models that use attention..." }


Client-side Memory (localStorage)
    {
    "joel": "User: ...\nAssistant: ...",
    "umashankar": "User: ...\nAssistant: ..."
    }

7️⃣ Security & Config

Store API keys in .env → PERPLEXITY_API_KEY

Enable CORS for local development

Use HTTPS in production

Demo auth only → can be extended to JWT/OAuth

8️⃣ Scalability & Performance

Stateless backend → horizontal scaling

Async httpx for concurrent API calls

Optional caching (query hash → TTL cache)

Client-side memory = zero backend storage overhead

9️⃣ Observability & Reliability

Logging: request timestamps, API latency, response size

Health check route: GET /

Optional metrics: latency, error rate, API quota usage

🔟 Error Handling
Code	Case	Description
400	Empty query	Validation failed
401	Invalid login	Demo auth rejection
404	Perplexity API not found	Upstream issue
500	Internal error	Network/API failure

1️⃣1️⃣ Environment Variables

PERPLEXITY_API_KEY=<your_api_key_here>
PERPLEXITY_MODEL=sonar-reasoning-pro

1️⃣2️⃣ Future Enhancements

🔁 Real-time streaming (token-by-token responses)

🧠 Persistent user memory using vector DB (Postgres + embeddings)

🐳 Docker Compose for unified backend + frontend containers

🚀 GitHub Actions for CI/CD + Docker Hub image publishing

📊 Analytics dashboard for usage insights

🌐 Add role-based access and API analytics


## ✨ Features

✅ **Premium Login & Signup** — Secure user authentication with local persistence  
✅ **Memory Toggle** — Users can turn AI memory on/off dynamically  
✅ **Interactive Query Flow** — Real-time “Perplexity-style” loading animation  
✅ **Polished UI** — Glowing toggle, floating logo, comet/sonar animated background  
✅ **Containerized Deployment** — Lightweight and production-ready Docker build  
✅ **Multi-User Support** — Each user has isolated memory context  
---

## 🔗 Perplexity API Integration

PerplexityX uses the **Sonar Reasoning Pro** model from the **Perplexity API Platform**.

### 🔍 How It Works

1. The frontend sends a POST request to the backend with:
   ```json
   {
     "user_id": "joel",
     "query": "Explain quantum entanglement",
     "memory_enabled": true
   }
    ```
2. The FastAPI backend routes this to the Perplexity API:

   ```python
   import httpx

   async with httpx.AsyncClient() as client:
       res = await client.post(
           "https://api.perplexity.ai/chat/completions",
           headers={"Authorization": f"Bearer {API_KEY}"},
           json={
               "model": "sonar-reasoning-pro",
               "messages": [{"role": "user", "content": query}],
           },
       )
       return res.json()
     ```

 3. The model returns a structured reasoning response, which is displayed beautifully on the React UI.
    The memory toggle lets users persist their context between queries, giving each session personalized reasoning continuity — a key differentiator inspired by Perplexity’s own conversational intelligence.      



---

## ⚙️ Installation & Setup

### 🖥️ Backend (FastAPI)

1. Navigate to the backend directory:
   ```bash
   cd backend
2. Install dependencies
   pip install -r requirements.txt
3. Create a .env file inside backend/ and add your Perplexity API key:
   PERPLEXITY_API_KEY=your_api_key_here
4. uvicorn app.main:app --reload


💻 Frontend (React + Vite)
1. Navigate to the frontend folder:
   cd frontend
2. Install dependencies:
   npm install
3. Start the dev server:
   npm run dev





## 📸 Demo Video
🎥 [Watch on YouTube](https://your-video-link.com)  
_A 3–5 minute demo walkthrough showcasing login, chat, and memory toggle._

---


PerplexityX redefines conversational reasoning by integrating the **Perplexity Sonar Reasoning Pro API** with a **custom FastAPI backend** and an **interactive React frontend**.  
It allows premium users to experience persistent, context-aware dialogue through memory toggles, delivering deeper and more coherent AI reasoning.  
The frontend mirrors Perplexity’s intuitive design language, while the backend leverages async HTTPX calls for real-time responses.  
The project demonstrates scalable architecture, containerized deployment, and a thoughtful UX inspired by Perplexity’s curiosity-driven mission.  

---

## 👥 Team
**Developed by:**  
- 🧑‍💻 Joel Joyston – AI Engineer 
- 🧑‍💻 UmaShankar – Backend Engineer 


---

## 📦 Repository
🔗 GitHub Repo → [https://github.com/yourusername/PerplexityX](https://github.com/yourusername/PerplexityX)
  
