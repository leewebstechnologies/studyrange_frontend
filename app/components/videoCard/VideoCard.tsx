"use client";
import React, { useEffect, useRef, useState } from "react";
import styles from "./videoCard.module.css";
import { Play, Pause, X } from "lucide-react";

interface VideoCardProps {
  video: {
    id: number;
    videoUrl: string;
    duration: string;
    title: string;
    views: string;
  };
}

const VideoCard: React.FC<VideoCardProps> = ({ video }) => {
  const cardVideoRef = useRef<HTMLVideoElement>(null);
  const modalVideoRef = useRef<HTMLVideoElement>(null);

  const [isPlaying, setIsPlaying] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Play / Pause video preview in the card
  const togglePlay = (e: React.MouseEvent) => {
    e.stopPropagation();

    if (cardVideoRef.current) {
      if (isPlaying) {
        cardVideoRef.current.pause();
        setIsPlaying(false);
      } else {
        cardVideoRef.current.play();
        setIsPlaying(true);
      }
    }
  };

  // Open large video modal
  const openModal = () => {
    setIsModalOpen(true);

    // Pause the small card video
    if (cardVideoRef.current) {
      cardVideoRef.current.pause();
      setIsPlaying(false);
    }
  };

  // Close large video modal
  const closeModal = () => {
    if (modalVideoRef.current) {
      modalVideoRef.current.pause();
    }

    setIsModalOpen(false);
  };

  // Close modal when Escape key is pressed
  useEffect(() => {
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        closeModal();
      }
    };

    if (isModalOpen) {
      document.addEventListener("keydown", handleEscape);

      // Prevent background page from scrolling
      document.body.style.overflow = "hidden";
    }

    return () => {
      document.removeEventListener("keydown", handleEscape);

      // Restore page scrolling
      document.body.style.overflow = "";
    };
  }, [isModalOpen]);

  return (
    <>
    {/* Video Card */}
      <div className={styles.videoCard}>
        <div
          className={styles.videoImgWrapper}
          onClick={openModal}
        >
          <video
            ref={cardVideoRef}
            className={styles.videoImg}
            src={`${video.videoUrl}#t=0.001`}
            preload="metadata"
            playsInline
            onEnded={() => setIsPlaying(false)}
          />

          <div
            className={`${styles.videoImgOverlay} ${
              isPlaying ? styles.hidden : ""
            }`}
          />

          {!isPlaying && (
            <span className={styles.videoDuration}>
              {video.duration}
            </span>
          )}

          <button
            type="button"
            className={`${styles.playBtn} ${
              isPlaying ? styles.isPlaying : ""
            }`}
            onClick={togglePlay}
            aria-label={isPlaying ? "Pause video" : "Play video"}
          >
            {isPlaying ? (
              <Pause size={20} />
            ) : (
              <Play size={20} />
            )}
          </button>

          {/* Watch Large Indicator */}
          <div className={styles.watchText}>
            Click to watch
          </div>
        </div>

        <div className={styles.videoContent}>
          <h3 className={styles.videoTitle}>
            {video.title}
          </h3>

          <p className={styles.videoViews}>
            {video.views}
          </p>
        </div>
      </div>

   {/* Large Video Modal */}
      {isModalOpen && (
        <div
          className={styles.modalOverlay}
          onClick={closeModal}
        >
          <div
            className={styles.modalContent}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Close Button */}
            <button
              type="button"
              className={styles.closeBtn}
              onClick={closeModal}
              aria-label="Close video"
            >
              <X size={24} />
            </button>

            {/* Large Video */}
            <video
              ref={modalVideoRef}
              className={styles.largeVideo}
              src={video.videoUrl}
              controls
              autoPlay
              playsInline
            />

            {/* Video Information */}
            <div className={styles.modalInfo}>
              <h2>{video.title}</h2>
              <p>{video.views}</p>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default VideoCard;
