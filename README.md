# 🌿 Segunbagicha Chat Widget

A floating AI-powered chat widget built for **Segunbagicha Consultancy**, powered by a **Llama 2 RAG model** hosted on Kaggle. Users can ask questions through a clean Bengali-language chat interface embedded on any webpage, and the widget forwards queries to the LLM backend via a lightweight Flask proxy.

---

## Overview

```
Browser (index.html + app.js)
        │
        │  POST /api/chat  {"message": "..."}
        ▼
Flask Proxy (main.py) running locally / on a server
        │
        │  POST /ask  {"prompt": "..."}
        ▼
Kaggle Llama 2 RAG Endpoint (exposed via localtunnel)
        │
        ▼
LLM response returned back to the browser
```

The widget is a self-contained JavaScript class (`SegunChatWidget`) that injects a floating cloud-bubble button into any webpage. Clicking it opens a Bengali-language chat card. Messages are sent to the Flask proxy, which forwards them to the upstream Kaggle LLM endpoint and returns the response.

---

## Project Structure

```
0ASegunbagicha/
├── main.py               # Flask proxy server — bridges frontend ↔ Kaggle LLM
├── app.js                # Standalone ES module — the full chat widget (render + logic)
├── index.html            # Demo page hosting the widget
├── style.css             # Widget styles (floating bubble, chat card, messages)
├── requirements.txt      # Python dependencies (flask, flask-cors, requests)
├── local_test.py         # Quick test: sends a message to the local Flask server
├── upstream_test.py      # Quick test: hits the Kaggle endpoint directly
└── upstream_probe.py     # Diagnostic tool: tries multiple payload formats against the upstream API
```

---

## Tech Stack

- **Widget frontend:** Vanilla JavaScript (ES module), HTML5, CSS3 — zero build step, no frameworks
- **Proxy backend:** Python, Flask, Flask-CORS
- **AI model:** Llama 2 (RAG pipeline hosted on Kaggle, exposed via localtunnel)
- **Language:** Bengali (বাংলা) chat interface

---

## Setup & Installation

**Prerequisites:** Python 3.8+

```bash
pip install -r requirements.txt
```

---

## Running the Project

### Step 1 — Start the Kaggle LLM endpoint
Run your Llama 2 RAG notebook on Kaggle and expose it via localtunnel or ngrok. Note the public URL (e.g. `https://your-tunnel.loca.lt`).

### Step 2 — Configure the API URL
Set the environment variable before starting the server:

```bash
# Windows PowerShell
$env:KAGGLE_LLAMA2_API_URL = "https://your-tunnel-url.loca.lt/ask"

# Linux / macOS
export KAGGLE_LLAMA2_API_URL="https://your-tunnel-url.loca.lt/ask"
```

### Step 3 — Start the Flask proxy
```bash
python main.py
```
The server runs at `http://127.0.0.1:8000`.

### Step 4 — Open the demo page
Open `index.html` directly in a browser (or serve via any static file server). Click the ☁️ cloud bubble at the bottom-right to open the chat.

---

## Embedding the Widget in Any Website

Copy these two lines into any HTML page before the closing `</body>` tag:

```html
<link rel="stylesheet" href="style.css">
<script type="module" src="app.js"></script>
```

The widget auto-mounts itself. By default it calls `http://localhost:8000/api/chat` — update the `fetch` URL inside `app.js` to point to your deployed Flask server when hosting publicly.

---

## API Reference

**Flask proxy endpoint**

`POST /api/chat`

Request:
```json
{ "message": "আপনার প্রশ্ন লিখুন" }
```

Response:
```json
{ "response": "LLM-generated answer..." }
```

The proxy automatically maps `message` → `prompt` when forwarding to the upstream Kaggle API, and handles multiple possible response field names (`response`, `generated_text`, `output`, `text`, `result`, `answer`, `choices`).

---

## Diagnostic Tools

Three helper scripts are included for testing and debugging the pipeline:

**`local_test.py`** — Sends a test message to the running Flask server:
```bash
python local_test.py
```

**`upstream_test.py`** — Hits the Kaggle endpoint directly (bypassing Flask):
```bash
python upstream_test.py
```

**`upstream_probe.py`** — Tries 9 different payload formats against the upstream URL to find which one the Kaggle notebook accepts:
```bash
python upstream_probe.py
```

---

## Known Limitations & Notes

- **Kaggle endpoint is session-dependent** — The localtunnel/ngrok URL changes every time the Kaggle kernel restarts. The `KAGGLE_LLAMA2_API_URL` environment variable must be updated each session.
- **CORS is fully open** (`origins: "*"`) in `main.py` — acceptable for local development and demos; restrict to specific domains before any production deployment.
- **`app.js` uses `http://localhost:8000`** as the hardcoded backend URL — update this constant when deploying the widget to a public server.
- **`.venv` folder** — The virtual environment is excluded from version control via `.gitignore` (add one if not present). Other users should run `pip install -r requirements.txt` in their own environment.

---

## Author

Built by **Sudipta** — a full-stack AI chat widget demonstrating LLM integration, Flask middleware design, and embeddable JavaScript widget architecture.
