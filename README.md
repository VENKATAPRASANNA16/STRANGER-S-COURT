# 👁️ The Stranger's Court — AI-Driven Gaze-Based Psychological Thriller RPG

The Stranger's Court is a browser-based psychological thriller role-playing game that transforms **player gaze into a core gameplay mechanic**. Instead of relying solely on keyboards or mouse input, the game continuously analyzes the player's eye movements using a standard webcam and interprets them as meaningful social behavior.

Built around real-time eye tracking, adaptive NPC intelligence, and AI-powered narrative guidance, the game creates a dynamic medieval court where every glance, stare, and hesitation influences how characters perceive and judge the player.

---

# 🚀 Project Overview

Unlike traditional RPGs that respond only to explicit player choices, **The Stranger's Court** allows NPCs to react to subconscious player behavior through gaze analysis.

Players assume the role of **Lord Aldric Vane**, a nobleman whose body has been possessed by a mysterious soul. Trapped inside a royal court filled with political intrigue, deception, and suspicion, survival depends not only on dialogue choices but also on where the player looks and for how long.

The system continuously tracks gaze behavior, extracts social interaction features, predicts expected attention patterns, and dynamically adjusts NPC emotions, suspicion levels, relationships, and the player's survival probability.

The game demonstrates how **Computer Vision, Human-Computer Interaction (HCI), Artificial Intelligence, and Interactive Narrative Design** can be combined to create an immersive next-generation storytelling experience.

---

# ✨ Key Features

* 👁️ Real-time webcam-based eye tracking
* 🎯 Gaze Area-of-Interest (AOI) detection
* 🧠 NPC behavioral expectation modeling
* 🎭 Dynamic suspicion and trust system
* 📈 Live Death Probability Meter (DPM)
* 🤖 AI-powered Oracle assistant
* 🏰 Branching medieval narrative
* 🎮 Multiple story endings
* 📊 Real-time behavioral analytics
* 💾 Persistent NPC memory
* 🌐 Browser-based gameplay
* 📱 Responsive modern interface

---

# 🏗️ System Architecture

```text
Webcam Input
      ↓
WebGazer.js Eye Tracking
      ↓
Gaze Processing Engine
      ↓
Behavioral Feature Extraction
      ↓
NPC Expectation Model
      ↓
Emotion & Suspicion Engine
      ↓
Death Probability Calculator
      ↓
Node.js Backend
      ↓
React + Phaser 3 Frontend
      ↓
LLaMA Oracle AI
      ↓
Interactive Narrative & Multiple Endings
```

The system follows a modular architecture where gaze data is continuously processed into behavioral signals that directly influence NPC decision-making and story progression.

---

# 🧰 Technology Stack

## Frontend

* React.js
* Phaser 3
* Vite
* Tailwind CSS
* Framer Motion

## Backend

* Node.js
* Express.js
* REST APIs

## AI Integration

* LLaMA API
* Prompt Engineering
* AI-powered Oracle Assistant
* Context-aware Narrative Guidance

## Computer Vision

* WebGazer.js
* Webcam Eye Tracking
* Gaze Calibration
* Area-of-Interest Detection

## Database

* MongoDB

---

# 👁️ Gaze Features Extracted

The system continuously analyzes six behavioral metrics:

| Feature           | Description                       |
| ----------------- | --------------------------------- |
| Fixation Duration | Time spent looking at an object   |
| Eye Contact Ratio | Direct attention toward NPC faces |
| Avoidance Score   | Degree of gaze avoidance          |
| Scan Rate         | Frequency of gaze movement        |
| Weapon Attention  | Time spent observing weapons      |
| Dwell Volatility  | Stability of gaze behavior        |

These behavioral signals determine how NPCs interpret the player's intentions.

---

# 🎭 NPC Behavioral Modeling

Each NPC maintains an internal behavioral model consisting of:

* Personality profile
* Emotional state
* Trust level
* Suspicion level
* Court influence
* Social memory

NPCs compare expected gaze behavior with observed player behavior. Unexpected gaze patterns increase suspicion and alter future interactions.

---

# ☠️ Death Probability Meter (DPM)

The Death Probability Meter continuously evaluates the player's survival based on:

* NPC suspicion
* Gaze anomalies
* Social interactions
* Relationship status
* Story progression
* Court influence

As suspicion rises, survival chances decrease, creating constant psychological tension throughout the game.

---

# 🤖 AI Oracle Integration

The Oracle is an AI-powered in-world advisor built using the **LLaMA API**.

Rather than acting as a generic chatbot, the Oracle provides immersive, lore-consistent hints while remaining faithful to the game's narrative world.

Features include:

* Character-aware responses
* Story-consistent guidance
* Limited consultation system
* Context-sensitive hints
* Dynamic narrative assistance

---

# 📂 Project Structure

```bash
STRANGER'S COURT/

├── entities/
├── PPT & Report/
├── Screenshots/
├── src/
│   ├── components/
│   ├── pages/
│   ├── assets/
│   ├── hooks/
│   ├── utils/
│   ├── App.jsx
│   └── main.jsx
│
├── package.json
├── vite.config.js
├── tailwind.config.js
├── eslint.config.js
├── jsconfig.json
└── README.md
```

---

# ⚙️ Installation & Setup

## 1️⃣ Clone Repository

```bash
git clone https://github.com/your-username/strangers-court.git

cd strangers-court
```


## 2️⃣ Install Dependencies

```bash
npm install
```

---

## 3️⃣ Start Development Server

```bash
npm run dev
```

---

## 4️⃣ Build for Production

```bash
npm run build
```

---

# ▶️ How to Run the Application

1. Install all dependencies.
2. Launch the development server.
3. Open the local browser URL.
4. Allow webcam access.
5. Complete gaze calibration.
6. Begin the story.
7. Interact with NPCs using natural gaze behavior.
8. Reach one of the multiple endings.

---

# 🔄 Gameplay Workflow

1. Webcam captures player gaze.
2. WebGazer estimates gaze coordinates.
3. Gaze is mapped to Areas of Interest (AOIs).
4. Behavioral features are extracted.
5. NPC expectation models evaluate gaze.
6. Suspicion and emotions update dynamically.
7. Death Probability Meter recalculates.
8. AI Oracle provides contextual guidance.
9. Narrative branches according to accumulated player behavior.

---

# 📊 System Performance

| Metric                       | Result                   |
| ---------------------------- | ------------------------ |
| Gaze Classification Accuracy | 78.4%                    |
| Webcam Requirement           | Standard Consumer Webcam |
| AOI Categories               | 4                        |
| Behavioral Signals           | 6                        |
| Story Endings                | 5                        |
| Real-Time Processing         | Yes                      |

Performance values are based on the project evaluation using consumer-grade webcams.

---

# 🧪 Testing & Validation

The application has been evaluated using:

* Webcam calibration testing
* Gaze classification testing
* NPC behavioral validation
* Story progression testing
* Browser compatibility testing
* Performance testing
* User interaction testing

---

# 🧠 Core Concepts Implemented

* Human-Computer Interaction (HCI)
* Eye Tracking
* Computer Vision
* WebGazer.js
* Gaze-Based Interaction
* NPC Artificial Intelligence
* Behavioral Modeling
* Psychological Computing
* Interactive Storytelling
* Branching Narrative
* AI-Assisted Gameplay
* Real-Time Decision Systems

---

# 🌍 Future Enhancements

* 🎥 Improved gaze estimation using deep learning
* 🧠 Emotion recognition integration
* 🎭 Fully AI-generated NPC dialogue
* 🌐 Multiplayer court interactions
* 📱 Mobile device support
* 🎙️ Voice interaction
* ☁️ Cloud save functionality
* 🕶️ VR eye-tracking support
* 📊 Advanced player behavior analytics

---

# ⚠️ Disclaimer

This project has been developed for **educational, research, and academic purposes**.

Eye tracking is performed using standard webcam estimation and should not be considered a replacement for dedicated eye-tracking hardware. The game is intended to demonstrate concepts in Human-Computer Interaction, Artificial Intelligence, and adaptive narrative systems.

---

# 👨‍💻 Authors

### Prasanna Badi

**Data Science & Cyber Security**

### Aalkha KP

**Data Science & Cyber Security**

### Sarthak Bansod

**Artificial Intelligence & Big Data**

### Nishant More

**Artificial Intelligence & Big Data**

---

# 📸 Application Screenshots

## 🏰 Main Menu

![Main Menu](Screenshots/Screenshot%202026-08-20%20103230.png)

---

## 🎯 Gaze Calibration

![Gaze Calibration](Screenshots/Screenshot%202026-08-20%20103714.png)

---

## 👑 Character Selection

![Character Selection](Screenshots/Screenshot%202026-08-20%20103628.png)

---

## ⚖️ Court Gameplay

![Court Gameplay](Screenshots/Screenshot%202026-08-20%20103538.png)

---

## 👻 Ghost Interaction

![Ghost Interaction](Screenshots/Screenshot%202026-08-20%20103948.png)

---

## ☠️ Banished Ending

![Banished Ending](Screenshots/Screenshot%202026-08-20%20103934.png)

# 📄 License

This project is developed for **academic, educational, and research purposes only**.
