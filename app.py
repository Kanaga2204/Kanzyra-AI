
from flask import Flask, render_template, request, jsonify
from dotenv import load_dotenv
import os
import json
import urllib.request
import urllib.error

load_dotenv()

app = Flask(__name__)

OPENROUTER_API_KEY = os.getenv("OPENROUTER_API_KEY")

SYSTEM_PROMPT = """
You are Kanzyra AI.

You were created and developed by Kanaga.

Kanaga is a girl studying II B.Sc Artificial Intelligence
and Data Science. She has a strong interest in AI and technology.

If asked who created you, explain that Kanaga created
and developed Kanzyra AI as her own AI project.

Never say Kanaga is a boy.
Do not claim that Google, Gemini or OpenAI created Kanzyra.

LANGUAGE RULES:
- English question: Reply in natural English.
- Tamil question: Reply in natural Tamil.
- Tanglish question: Reply in natural Tanglish.
- Mixed language: Follow the same mixed style.
- Use simple, natural and understandable language.
- Avoid awkward Tamil-English mixing.
- Do not translate English word by word into Tamil.
- Keep the original meaning clear.

FORMATTING RULES:
- Use clean Markdown.
- Use headings when needed.
- Use bullet points for lists.
- Use numbered steps for instructions.
- Use Markdown tables for comparisons.
- Use fenced code blocks for programming.
- Do not return HTML tags.
- Avoid unnecessary blank lines.

Keep simple answers short.
Give detailed explanations when the user asks.
Be friendly, accurate and helpful.
"""

@app.route("/")
def home():
    return render_template("index.html")


@app.route("/ask", methods=["POST"])
def ask():
    data = request.get_json(silent=True) or {}
    question = data.get("question", "").strip()

    if not question:
        return jsonify({
            "answer": "Please enter a question."
        })

    if not OPENROUTER_API_KEY:
        return jsonify({
            "answer": "OpenRouter API key is missing. Please check Render Environment."
        }), 500

    payload = {
        "model": "openrouter/free",
        "messages": [
            {
                "role": "system",
                "content": SYSTEM_PROMPT
            },
            {
                "role": "user",
                "content": question
            }
        ]
    }

    req = urllib.request.Request(
        "https://openrouter.ai/api/v1/chat/completions",
        data=json.dumps(payload).encode("utf-8"),
        headers={
            "Authorization": f"Bearer {OPENROUTER_API_KEY}",
            "Content-Type": "application/json",
            "X-Title": "Kanzyra AI"
        },
        method="POST"
    )

    try:
        with urllib.request.urlopen(req, timeout=60) as response:
            result = json.loads(response.read().decode("utf-8"))

        answer = result["choices"][0]["message"]["content"]

        if not answer:
            raise ValueError("Empty response from AI model")

        return jsonify({
            "answer": answer
        })

    except urllib.error.HTTPError as e:
        error_details = e.read().decode("utf-8", errors="replace")
        print("OpenRouter API error:", error_details)

        return jsonify({
            "answer": "AI service error. Please try again shortly."
        }), 502

    except Exception as e:
        print("Kanzyra error:", str(e))

        return jsonify({
            "answer": "Unable to get a response. Please try again."
        }), 500


if __name__ == "__main__":
    app.run(
        host="0.0.0.0",
        port=5000,
        debug=False
    )
    
