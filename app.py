# =====================================================
# MindAI Therapy - Flask Backend with Login + AI
# =====================================================

from flask import Flask, render_template, request, redirect, session
from langchain_ollama import OllamaLLM
from langchain_core.prompts import ChatPromptTemplate
import pyttsx3
import threading


# ================= FLASK APP =================

app = Flask(__name__)
app.secret_key = "mindai_secret_key"
app.static_folder = "static"


# ================= TEXT TO SPEECH =================

def speak_response(text):

    def run_tts():
        try:
            engine = pyttsx3.init()
            engine.setProperty("rate", 170)
            engine.setProperty("volume", 1.0)

            engine.say(text)
            engine.runAndWait()

        except Exception as e:
            print("TTS Error:", e)

    # Run speech in background so Flask doesn't freeze
    threading.Thread(target=run_tts).start()


# ================= LOAD OLLAMA MODEL =================

print("Loading Ollama Model...")

llm = OllamaLLM(
    model="llama3:8b-instruct-q4_0",
    request_timeout=120,
    num_gpu=0,
    num_predict=150,
    num_ctx=1024,
    temperature=0.5,
    repeat_penalty=1.1
)

print("Model Loaded!")


# ================= PROMPT =================

SYSTEM_PROMPT = """
You are a helpful AI therapist.
Give short supportive advice.
End with a short action plan.
"""

prompt = ChatPromptTemplate.from_template("""
{system}

User: {question}

Therapist:
""")

chain = prompt | llm


# ================= ROUTES =================

# Landing Page
@app.route("/")
def landing():
    return render_template("landing_page.html")


# ================= LOGIN =================

@app.route("/login", methods=["GET", "POST"])
def login():

    if request.method == "POST":

        email = request.form.get("username", "").strip()
        password = request.form.get("password", "").strip()

        # Demo login
        if email == "om@gmail.com" and password == "mindai123":

            session["user"] = email
            return redirect("/index")

        else:
            return render_template("login.html", error="Invalid Email or Password")

    return render_template("login.html")


# ================= LOGOUT =================

@app.route("/logout")
def logout():

    session.pop("user", None)
    return redirect("/login")


# ================= CHAT PAGE =================

@app.route("/index")
def chat():

    if "user" not in session:
        return redirect("/login")

    return render_template("index.html")


# ================= AI RESPONSE =================

@app.route("/get")
def get_bot_response():

    try:

        user_text = request.args.get("msg", "").strip()
        user_gender = request.args.get("gender", "client")

        if not user_text:
            return "Please say something."

        final_prompt = f"""
User prefers to be addressed as {user_gender}

{SYSTEM_PROMPT}
"""

        response = chain.invoke({
            "system": final_prompt,
            "question": user_text
        })

        answer = str(response)

        # Speak response
        speak_response(answer)

        return answer

    except Exception as e:

        print("AI Error:", e)
        return "Server error. Try again."


# ================= RUN SERVER =================

if __name__ == "__main__":

    print("MindAI Server Running...")

    app.run(
        host="0.0.0.0",
        port=5000,
        debug=False
    )