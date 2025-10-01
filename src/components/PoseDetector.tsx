import { useEffect, useRef, useState } from "react";
import { PoseLandmarker, FilesetResolver, DrawingUtils } from "@mediapipe/tasks-vision";
import type { NormalizedLandmark } from "@mediapipe/tasks-vision";

interface PoseDetectorProps {
  video: HTMLVideoElement | null;
  onPoseDetected: (landmarks: NormalizedLandmark[]) => void;
  isActive: boolean;
}

export const PoseDetector = ({ video, onPoseDetected, isActive }: PoseDetectorProps) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [poseLandmarker, setPoseLandmarker] = useState<PoseLandmarker | null>(null);
  const animationFrameRef = useRef<number>();

  useEffect(() => {
    const initializePoseDetector = async () => {
      try {
        console.log("Initializing pose detector...");
        const vision = await FilesetResolver.forVisionTasks(
          "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@latest/wasm"
        );

        const landmarker = await PoseLandmarker.createFromOptions(vision, {
          baseOptions: {
            modelAssetPath: "https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/latest/pose_landmarker_lite.task",
            delegate: "GPU"
          },
          runningMode: "VIDEO",
          numPoses: 1,
          minPoseDetectionConfidence: 0.5,
          minPosePresenceConfidence: 0.5,
          minTrackingConfidence: 0.5
        });

        console.log("Pose detector initialized successfully");
        setPoseLandmarker(landmarker);
      } catch (error) {
        console.error("Error initializing pose detector:", error);
      }
    };

    initializePoseDetector();

    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (!video || !poseLandmarker || !canvasRef.current) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    
    console.log("Starting pose detection, canvas size:", canvas.width, "x", canvas.height);

    let lastVideoTime = -1;
    let isRunning = true;

    const detectPose = async () => {
      if (!isRunning || !video || video.readyState < 2) {
        if (isRunning) {
          animationFrameRef.current = requestAnimationFrame(detectPose);
        }
        return;
      }

      if (video.currentTime === lastVideoTime) {
        animationFrameRef.current = requestAnimationFrame(detectPose);
        return;
      }

      lastVideoTime = video.currentTime;

      try {
        const result = await poseLandmarker.detectForVideo(video, performance.now());

        ctx.clearRect(0, 0, canvas.width, canvas.height);

        if (result.landmarks && result.landmarks.length > 0) {
          const landmarks = result.landmarks[0];
          onPoseDetected(landmarks);

          if (isActive) {
            // Draw pose landmarks
            const drawingUtils = new DrawingUtils(ctx);
            drawingUtils.drawLandmarks(landmarks, {
              radius: 4,
              color: "rgba(0, 255, 255, 0.8)",
              fillColor: "rgba(0, 255, 255, 0.3)"
            });
            drawingUtils.drawConnectors(
              landmarks,
              PoseLandmarker.POSE_CONNECTIONS,
              { color: "rgba(0, 255, 255, 0.6)", lineWidth: 2 }
            );
          }
        }
      } catch (error) {
        console.error("Error detecting pose:", error);
      }

      animationFrameRef.current = requestAnimationFrame(detectPose);
    };

    detectPose();

    return () => {
      isRunning = false;
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [video, poseLandmarker, onPoseDetected, isActive]);

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 w-full h-full scale-x-[-1] pointer-events-none"
      style={{ opacity: isActive ? 1 : 0 }}
    />
  );
};
