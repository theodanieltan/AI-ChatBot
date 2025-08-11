from flask import Flask, render_template, request, jsonify
import requests
import markdown
import html

app = Flask(__name__)

OLLAMA_API_URL = "http://localhost:11434/api/generate"
MODEL_NAME = "deepseek-coder:6.7b"

@app.route("/")
def index():
    return render_template("index.html")

@app.route("/chat", methods=["POST"])
def chat():
    user_input = request.json.get("message", "")

    payload = {
        "model": MODEL_NAME,
        "prompt": user_input,
        "stream": False
    }
    try:
        response = requests.post(OLLAMA_API_URL, json=payload)
        data = response.json()
        bot_raw = data.get("response", "Sorry, I didn't understand that.")

        # Convert Markdown to safe HTML
        bot_html = markdown.markdown(bot_raw, extensions=['fenced_code', 'nl2br'])
        return jsonify({"response": bot_html})
    except Exception as e:
        return jsonify({"response": f"<i>Error: {str(e)}</i>"})

if __name__ == "__main__":
    app.run(debug=True)
