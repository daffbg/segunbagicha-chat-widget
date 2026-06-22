from flask import Flask, request, jsonify
from flask_cors import CORS
import os
import requests
import json


app = Flask(__name__)
CORS(app, resources={r"/api/*": {"origins": "*"}})


# Configure the Kaggle Llama 2 RAG API URL via environment variable.
# Set `KAGGLE_LLAMA2_API_URL` to your Kaggle endpoint.
KAGGLE_API_URL = os.environ.get("KAGGLE_LLAMA2_API_URL", "https://blue-spies-pump.loca.lt/ask")
# Optional API key (if Kaggle endpoint requires authentication)
KAGGLE_API_KEY = os.environ.get("KAGGLE_LLAMA2_API_KEY")


@app.route("/api/chat", methods=["POST"])
def chat():
    payload = request.get_json(silent=True)
    if not payload or "message" not in payload:
        return jsonify({"response": "Invalid request: missing 'message'"}), 400

    if not KAGGLE_API_URL or KAGGLE_API_URL.startswith("PASTE"):
        return jsonify({
            "response": (
                "Kaggle API URL not configured. Set KAGGLE_LLAMA2_API_URL environment variable."
            )
        })

    # The upstream Kaggle endpoint expects `prompt` as the input field.
    forward_payload = {"prompt": payload["message"]}
    headers = {"Content-Type": "application/json"}
    if KAGGLE_API_KEY:
        headers["Authorization"] = f"Bearer {KAGGLE_API_KEY}"

    try:
        resp = requests.post(KAGGLE_API_URL, json=forward_payload, headers=headers, timeout=30)
        resp.raise_for_status()
    except requests.exceptions.RequestException as exc:
        return jsonify({"response": f"Error contacting Kaggle API: {exc}"}), 502

    try:
        data = resp.json()
    except ValueError:
        return jsonify({"response": resp.text})

    extracted = None
    if isinstance(data, dict):
        for key in ("response", "generated_text", "output", "text", "result", "answer"):
            if key in data and data[key]:
                extracted = data[key]
                break

        if extracted is None and "choices" in data and isinstance(data["choices"], list) and data["choices"]:
            first = data["choices"][0]
            if isinstance(first, dict):
                extracted = first.get("text") or first.get("message") or str(first)
            else:
                extracted = str(first)
    else:
        extracted = data

    if extracted is None:
        try:
            extracted = json.dumps(data, ensure_ascii=False)
        except Exception:
            extracted = str(data)

    if isinstance(extracted, (list, dict)):
        extracted = json.dumps(extracted, ensure_ascii=False)

    return jsonify({"response": extracted})


if __name__ == "__main__":
    app.run(host="127.0.0.1", port=8000)
