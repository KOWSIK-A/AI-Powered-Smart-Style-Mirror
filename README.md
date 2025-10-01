# Smart Style Mirror - AI-Powered AR Virtual Try-On ✨🪞

## Overview 📝

Smart Style Mirror is an AI-powered augmented reality (AR) virtual try-on system that allows users to see their exact outfit design in real-time without physically wearing it. Using a webcam or camera, the system detects the user's pose, captures the garment, and overlays it seamlessly onto the user’s body.

This prototype demonstrates the core offline functionality and can be extended for online features in the future.

---

## Features ⭐

- 🕒 **Real-Time Garment Overlay:** Users can hold a garment in front of the camera, and the system overlays it onto their torso in real-time.
- 🤖 **AI Pose Detection:** Uses AI-based pose detection for accurate placement of garments.
- 📴 **Offline Functionality:** Fully functional offline prototype.
- 🔧 **Flexible Architecture:** Can be extended for online AR try-on and cloud storage of garments.
- 💻 **Cross-Platform:** Developed using Python (OpenCV, MediaPipe) for easy integration with desktop setups.

---

## Technology Stack 🛠️

| Component | Technology |
|-----------|------------|
| Programming Language | Python 3 🐍 |
| Pose Detection | MediaPipe / OpenCV |
| Image Processing | OpenCV |
| AR Overlay | Real-time garment warping and resizing |
| Hardware (optional) | Jetson Orin Nano/NX 🖥️ |
| Prototype Testing | Mac M4 Laptop 🍏 |

---

## How It Works ⚙️

1. 🙋 **User Interaction:** The user holds a garment in front of a camera/webcam.
2. 📸 **Capture Garment Design:** Press `c` to capture the garment design.
3. 🤖 **AI Pose Detection:** The system detects key points on the user's body (shoulders, hips, torso).
4. 🪞 **Overlay Garment:** The captured garment is resized and overlaid on the user's body in real-time.
5. ❌ **Exit:** Press `q` to quit the application.

**Workflow Diagram:**
```
[User holds garment] → [Webcam captures image] → [Pose Detection] → [Garment Resizing & Overlay] → [Display Result in Real-Time]
```

---

## Installation & Setup 💻

1. Clone the Repository:
```bash
git clone https://github.com/KOWSIK-A/AI-Powered-Smart-Style-Mirror.git
cd AI_Powered_Smart_Style_Mirror
```

2. Create Virtual Environment (Recommended):
```bash
python3 -m venv smartmirror
source smartmirror/bin/activate  # macOS/Linux
```

3. Install Dependencies:
```bash
pip install opencv-python mediapipe numpy
```

4. Run the Prototype:
```bash
python3 main.py
```

5. Instructions While Running:
- 🙆‍♂️ Hold your garment in front of the webcam.
- 📸 Press `c` to capture the garment design.
- 🪞 The garment will overlay on your torso in real-time.
- ❌ Press `q` to quit.

---

## Advantages Over Competitors 💪

| Feature | Competitors | Smart Style Mirror |
|---------|------------|------------------|
| Real-Time AR Overlay | Often delayed or offline | Instant overlay in real-time 🕒 |
| Custom Garment Capture | Preloaded designs only | Capture user's exact design 👕 |
| Offline Functionality | Usually cloud-based | Fully functional offline 📴 |
| Edge Deployment | Limited | Compatible with Jetson Orin Nano/NX 🖥️ |
| Ease of Integration | Complex SDKs | Simple Python + OpenCV pipeline 🔧 |

---

## Future Scope 🚀

- 🌐 **Online Virtual Try-On:** Integrate cloud storage and online garment database.
- 📱 **Mobile Deployment:** Port to iOS/Android with real-time ARKit/ARCore support.
- 🧥 **Multiple Garment Layers:** Support jackets, accessories, and multi-layer outfits.
- 🎨 **AI Style Suggestions:** Recommend color and style combinations based on the captured garment.

---

## License ⚖️

This project is for educational and prototype purposes. A patent provision has already been applied for this project (Application No: 202541045240) 📝. No commercial license is provided.

---

## Author 👤

Project developed as a prototype for AI-powered AR virtual try-on.
