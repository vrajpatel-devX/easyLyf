"use client";

import React, { useRef, useState, useEffect } from "react";
import "./mobile-view.css";

interface RoadmapStep {
  id: number | string;
  label: string;
  status: "completed" | "active" | "upcoming";
}

interface GoalRoadmapProps {
  steps: RoadmapStep[];
  goalColor: string;
}

export default function GoalRoadmap({ steps, goalColor }: GoalRoadmapProps) {
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const [showLeftArrow, setShowLeftArrow] = useState(false);
  const [showRightArrow, setShowRightArrow] = useState(true);

  const checkScroll = () => {
    if (scrollContainerRef.current) {
      const { scrollLeft, scrollWidth, clientWidth } = scrollContainerRef.current;
      setShowLeftArrow(scrollLeft > 10);
      setShowRightArrow(scrollLeft < scrollWidth - clientWidth - 10);
    }
  };

  useEffect(() => {
    checkScroll();
    window.addEventListener("resize", checkScroll);
    return () => window.removeEventListener("resize", checkScroll);
  }, [steps]);

  const scroll = (direction: "left" | "right") => {
    if (scrollContainerRef.current) {
      const scrollAmount = direction === "left" ? -300 : 300;
      scrollContainerRef.current.scrollBy({ left: scrollAmount, behavior: "smooth" });
    }
  };

  return (
    <div style={styles.roadmapContainer} className="goal-roadmap-container">
      {showLeftArrow && (
        <button style={styles.scrollArrowLeft} className="goal-roadmap-scroll-arrow" onClick={() => scroll("left")}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="15 18 9 12 15 6"></polyline>
          </svg>
        </button>
      )}

      <div 
        ref={scrollContainerRef} 
        style={styles.scrollArea} 
        onScroll={checkScroll}
        className="custom-scrollbar goal-roadmap-scroll"
      >
        <div style={styles.stepsWrapper}>
          {/* Connecting Line (Background) */}
          <div style={styles.connectingLineBase} />
          
          {/* Active Connecting Line (Segmented based on progress) */}
          <div 
            style={{ 
              ...styles.connectingLineActive, 
              background: goalColor,
              boxShadow: `0 0 10px ${goalColor}66`,
              width: `${calculateProgressWidth(steps)}%`
            }} 
          />

          {steps.map((step, index) => (
            <div key={step.id} style={styles.stepNode} className="goal-roadmap-step">
              <div 
                style={{
                  ...styles.circle,
                  ...(step.status === "active" ? { 
                    borderColor: goalColor, 
                    background: goalColor, 
                    boxShadow: `0 0 20px ${goalColor}88, inset 0 0 10px rgba(255,255,255,0.3)` 
                  } : {}),
                  ...(step.status === "completed" ? { 
                    background: goalColor, 
                    borderColor: goalColor 
                  } : {}),
                  ...(step.status === "upcoming" ? { 
                    background: "rgba(255, 255, 255, 0.05)",
                    borderColor: "rgba(255, 255, 255, 0.1)"
                  } : {})
                }}
                className="goal-roadmap-circle"
              >
                {step.status === "completed" ? (
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="20 6 9 17 4 12"></polyline>
                  </svg>
                ) : (
                  <span style={{ color: step.status === "active" ? "white" : "rgba(255,255,255,0.4)" }}>
                    {index + 1}
                  </span>
                )}
              </div>
              <div style={{
                ...styles.label,
                color: step.status === "upcoming" ? "rgba(255, 255, 255, 0.4)" : "white",
                fontWeight: step.status === "active" ? 700 : 500
              }} className="goal-roadmap-label">
                {step.label}
              </div>
            </div>
          ))}
        </div>
      </div>

      {showRightArrow && (
        <button style={styles.scrollArrowRight} className="goal-roadmap-scroll-arrow" onClick={() => scroll("right")}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="9 18 15 12 9 6"></polyline>
          </svg>
        </button>
      )}
    </div>
  );
}

function calculateProgressWidth(steps: RoadmapStep[]) {
  const activeIndex = steps.findIndex(s => s.status === "active");
  const completedCount = steps.filter(s => s.status === "completed").length;
  
  if (activeIndex !== -1) {
    return (activeIndex / Math.max(1, steps.length - 1)) * 100;
  }
  
  if (completedCount === steps.length) {
    return 100;
  }
  
  return ((completedCount - 1) / Math.max(1, steps.length - 1)) * 100;
}

const styles: { [key: string]: React.CSSProperties } = {
  roadmapContainer: {
    position: "relative",
    background: "rgba(255, 255, 255, 0.02)",
    backdropFilter: "blur(12px)",
    border: "1px solid rgba(255, 255, 255, 0.05)",
    borderRadius: "24px",
    padding: "32px 0 20px 0",
    width: "100%",
    boxSizing: "border-box",
    overflow: "hidden",
  },
  scrollArea: {
    display: "flex",
    overflowX: "auto",
    padding: "0 80px",
    gap: "0",
    scrollBehavior: "smooth",
    msOverflowStyle: "none",
    scrollbarWidth: "none",
    WebkitMaskImage: "linear-gradient(to right, transparent, black 100px, black calc(100% - 100px), transparent)",
    maskImage: "linear-gradient(to right, transparent, black 100px, black calc(100% - 100px), transparent)",
  },
  stepsWrapper: {
    display: "flex",
    position: "relative",
    paddingBottom: "24px",
    minWidth: "max-content",
    alignItems: "flex-start",
  },
  connectingLineBase: {
    position: "absolute",
    top: "24px",
    left: "75px",
    right: "75px",
    height: "2px",
    background: "rgba(255, 255, 255, 0.1)",
    zIndex: 0,
  },
  connectingLineActive: {
    position: "absolute",
    top: "24px",
    left: "75px",
    height: "2px",
    zIndex: 1,
    transition: "width 0.6s cubic-bezier(0.4, 0, 0.2, 1)",
  },
  stepNode: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    width: "150px",
    flexShrink: 0,
    zIndex: 2,
    gap: "16px",
  },
  circle: {
    width: "48px",
    height: "48px",
    borderRadius: "50%",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    border: "2px solid transparent",
    fontSize: "15px",
    fontWeight: 700,
    transition: "all 0.4s cubic-bezier(0.4, 0, 0.2, 1)",
    cursor: "pointer",
    position: "relative",
  },
  label: {
    fontSize: "12px",
    textAlign: "center",
    maxWidth: "120px",
    lineHeight: "1.5",
    transition: "all 0.3s",
    textTransform: "capitalize",
    letterSpacing: "0.2px",
  },
  scrollArrowLeft: {
    position: "absolute",
    left: "12px",
    top: "50%",
    transform: "translateY(-50%) translateY(-15px)",
    width: "40px",
    height: "40px",
    borderRadius: "12px",
    background: "#111111",
    border: "1px solid rgba(255, 255, 255, 0.1)",
    color: "white",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    cursor: "pointer",
    zIndex: 20,
    transition: "all 0.2s",
    boxShadow: "0 4px 12px rgba(0, 0, 0, 0.5)",
  },
  scrollArrowRight: {
    position: "absolute",
    right: "12px",
    top: "50%",
    transform: "translateY(-50%) translateY(-15px)",
    width: "40px",
    height: "40px",
    borderRadius: "12px",
    background: "#111111",
    border: "1px solid rgba(255, 255, 255, 0.1)",
    color: "white",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    cursor: "pointer",
    zIndex: 20,
    transition: "all 0.2s",
    boxShadow: "0 4px 12px rgba(0, 0, 0, 0.5)",
  },
};
