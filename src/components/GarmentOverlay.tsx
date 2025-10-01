import { useEffect, useRef } from "react";
import type { NormalizedLandmark } from "@mediapipe/tasks-vision";

interface GarmentOverlayProps {
  video: HTMLVideoElement | null;
  garmentImage: string | null;
  poseLandmarks: NormalizedLandmark[] | null;
  isActive: boolean;
}

export const GarmentOverlay = ({ video, garmentImage, poseLandmarks, isActive }: GarmentOverlayProps) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const garmentImgRef = useRef<HTMLImageElement | null>(null);
  const animationFrameRef = useRef<number>();

  // Load garment image
  useEffect(() => {
    if (garmentImage) {
      const img = new Image();
      img.onload = () => {
        garmentImgRef.current = img;
      };
      img.src = garmentImage;
    }
  }, [garmentImage]);

  useEffect(() => {
    if (!video || !canvasRef.current || !isActive || !garmentImage || !garmentImgRef.current) {
      console.log("Overlay not ready:", { 
        video: !!video, 
        canvas: !!canvasRef.current, 
        isActive, 
        garmentImage: !!garmentImage, 
        garmentImg: !!garmentImgRef.current 
      });
      return;
    }

    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;

    console.log("Starting garment overlay, canvas size:", canvas.width, "x", canvas.height);

    let isRunning = true;

    const drawOverlay = () => {
      if (!isRunning) return;

      ctx.clearRect(0, 0, canvas.width, canvas.height);

      if (poseLandmarks && garmentImgRef.current) {
        // Get key body points
        const leftShoulder = poseLandmarks[11];
        const rightShoulder = poseLandmarks[12];
        const leftHip = poseLandmarks[23];
        const rightHip = poseLandmarks[24];

        if (leftShoulder && rightShoulder && leftHip && rightHip) {
          // Calculate garment position and size
          const shoulderWidth = Math.abs(
            (leftShoulder.x - rightShoulder.x) * canvas.width
          );
          const torsoHeight = Math.abs(
            ((leftShoulder.y + rightShoulder.y) / 2 - (leftHip.y + rightHip.y) / 2) * canvas.height
          );

          const centerX = ((leftShoulder.x + rightShoulder.x) / 2) * canvas.width;
          const centerY = ((leftShoulder.y + rightShoulder.y) / 2) * canvas.height;

          // Add some padding to make garment slightly larger
          const garmentWidth = shoulderWidth * 1.5;
          const garmentHeight = torsoHeight * 1.8;

          // Calculate rotation angle based on shoulder slope
          const angle = Math.atan2(
            (rightShoulder.y - leftShoulder.y) * canvas.height,
            (rightShoulder.x - leftShoulder.x) * canvas.width
          );

          ctx.save();
          ctx.translate(centerX, centerY);
          ctx.rotate(angle);
          
          // Draw garment with preserved aspect ratio
          const aspectRatio = garmentImgRef.current.width / garmentImgRef.current.height;
          let drawWidth = garmentWidth;
          let drawHeight = drawWidth / aspectRatio;
          
          if (drawHeight < garmentHeight) {
            drawHeight = garmentHeight;
            drawWidth = drawHeight * aspectRatio;
          }

          ctx.drawImage(
            garmentImgRef.current,
            -drawWidth / 2,
            -drawHeight / 4,
            drawWidth,
            drawHeight
          );
          
          ctx.restore();
        }
      }

      animationFrameRef.current = requestAnimationFrame(drawOverlay);
    };

    drawOverlay();

    return () => {
      isRunning = false;
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [video, garmentImage, poseLandmarks, isActive]);

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 w-full h-full scale-x-[-1] pointer-events-none"
      style={{ opacity: isActive && garmentImage ? 1 : 0 }}
    />
  );
};
