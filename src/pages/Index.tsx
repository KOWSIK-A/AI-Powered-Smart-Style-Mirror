import { useState, useCallback } from "react";
import { WebcamFeed } from "@/components/WebcamFeed";
import { PoseDetector } from "@/components/PoseDetector";
import { GarmentOverlay } from "@/components/GarmentOverlay";
import { captureGarmentFromVideo, removeBackground, loadImage } from "@/components/GarmentCapture";
import { Button } from "@/components/ui/button";
import { Camera, Shirt, Eye, EyeOff, Trash2 } from "lucide-react";
import { toast } from "sonner";
import type { NormalizedLandmark } from "@mediapipe/tasks-vision";

const Index = () => {
  const [video, setVideo] = useState<HTMLVideoElement | null>(null);
  const [garmentImage, setGarmentImage] = useState<string | null>(null);
  const [poseLandmarks, setPoseLandmarks] = useState<NormalizedLandmark[] | null>(null);
  const [isCapturing, setIsCapturing] = useState(false);
  const [showPose, setShowPose] = useState(true);
  const [showOverlay, setShowOverlay] = useState(false);

  const handleVideoReady = useCallback((videoElement: HTMLVideoElement) => {
    setVideo(videoElement);
  }, []);

  const handlePoseDetected = useCallback((landmarks: NormalizedLandmark[]) => {
    setPoseLandmarks(landmarks);
  }, []);

  const captureGarment = async () => {
    if (!video) {
      toast.error("Video not ready");
      return;
    }

    setIsCapturing(true);
    const captureToast = toast.loading("Capturing garment...");

    try {
      // Capture frame from video
      const capturedBlob = await captureGarmentFromVideo(video);
      
      // Load as image
      const imageElement = await loadImage(capturedBlob);
      
      // Remove background with progress updates
      const processedBlob = await removeBackground(imageElement, (status) => {
        toast.loading(status, { id: captureToast });
      });
      
      // Convert to data URL for display
      const reader = new FileReader();
      reader.onload = () => {
        setGarmentImage(reader.result as string);
        setShowOverlay(true);
        setShowPose(false);
        toast.success("Garment captured! Try-on active", { id: captureToast });
      };
      reader.readAsDataURL(processedBlob);
      
    } catch (error) {
      console.error("Error capturing garment:", error);
      toast.error("Failed to capture garment", { id: captureToast });
    } finally {
      setIsCapturing(false);
    }
  };

  const clearGarment = () => {
    setGarmentImage(null);
    setShowOverlay(false);
    setShowPose(true);
    toast.success("Garment cleared");
  };

  const togglePoseOverlay = () => {
    setShowPose(!showPose);
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4 gap-6">
      {/* Header */}
      <div className="text-center">
        <h1 className="text-5xl font-bold mb-2 bg-gradient-to-r from-primary via-primary-glow to-secondary bg-clip-text text-transparent">
          Smart Style Mirror
        </h1>
        <p className="text-muted-foreground text-lg">
          AI-Powered Virtual Garment Try-On
        </p>
      </div>

      {/* Main Mirror Container */}
      <div className="relative w-full max-w-4xl aspect-video rounded-xl overflow-hidden shadow-[0_0_40px_rgba(0,255,255,0.3)] border border-primary/30">
        <WebcamFeed onVideoReady={handleVideoReady} />
        <PoseDetector 
          video={video} 
          onPoseDetected={handlePoseDetected} 
          isActive={showPose}
        />
        <GarmentOverlay 
          video={video}
          garmentImage={garmentImage}
          poseLandmarks={poseLandmarks}
          isActive={showOverlay}
        />
      </div>

      {/* Controls */}
      <div className="flex flex-wrap items-center justify-center gap-4 p-6 rounded-xl bg-card/50 backdrop-blur-sm border border-border shadow-lg">
        <Button
          onClick={captureGarment}
          disabled={isCapturing || !video}
          size="lg"
          className="bg-gradient-to-r from-primary to-primary-glow hover:opacity-90 transition-all shadow-glow"
        >
          <Camera className="mr-2 h-5 w-5" />
          {isCapturing ? "Capturing..." : "Capture Garment"}
        </Button>

        {garmentImage && (
          <>
            <Button
              onClick={togglePoseOverlay}
              variant="outline"
              size="lg"
              className="border-primary/50 hover:bg-primary/10"
            >
              {showPose ? <EyeOff className="mr-2 h-5 w-5" /> : <Eye className="mr-2 h-5 w-5" />}
              {showPose ? "Hide" : "Show"} Pose
            </Button>
            
            <Button
              onClick={clearGarment}
              variant="outline"
              size="lg"
              className="border-destructive/50 hover:bg-destructive/10"
            >
              <Trash2 className="mr-2 h-5 w-5" />
              Clear Garment
            </Button>
          </>
        )}
      </div>

      {/* Instructions */}
      <div className="max-w-2xl p-6 rounded-xl bg-card/30 backdrop-blur-sm border border-border">
        <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
          <Shirt className="h-5 w-5 text-primary" />
          How to Use
        </h2>
        <ol className="space-y-2 text-sm text-muted-foreground list-decimal list-inside">
          <li>Stand in front of your webcam and allow camera access</li>
          <li>Hold a garment in front of you (centered on your torso)</li>
          <li>Click "Capture Garment" to extract the design</li>
          <li>The AI will remove the background and preserve all details</li>
          <li>Move the garment away - it stays overlaid on your body!</li>
          <li>Toggle pose detection or clear to try another garment</li>
        </ol>
      </div>
    </div>
  );
};

export default Index;
