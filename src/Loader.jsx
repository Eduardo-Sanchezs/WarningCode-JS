import React, { useEffect, useState } from "react";

const Loader = () => {
  const [phase, setPhase] = useState("loading");

  useEffect(() => {
    const timer = setTimeout(() => {
      setPhase("reveal");
    }, 7500); // duración total del loader

    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-white overflow-hidden">
      <style jsx>{`
        /* ===== PERSPECTIVA ===== */
        .perspective {
          perspective: 1400px;
        }

        /* ===== ENERGÍA ===== */
        .energy-core {
          position: absolute;
          width: 300px;
          height: 300px;
          background: radial-gradient(
            circle,
            rgba(250, 204, 21, 0.35),
            transparent 70%
          );
          filter: blur(45px);
          animation: pulse 4.5s ease-in-out infinite;
        }

        @keyframes pulse {
          0% {
            transform: scale(0.9);
            opacity: 0.6;
          }
          50% {
            transform: scale(1.05);
            opacity: 1;
          }
          100% {
            transform: scale(0.9);
            opacity: 0.6;
          }
        }

        /* ===== ANILLOS ===== */
        .ring {
          position: absolute;
          border-radius: 50%;
          box-shadow: 0 0 25px rgba(250, 204, 21, 0.9),
            inset 0 0 20px rgba(250, 204, 21, 0.6);
        }

        .ring-1 {
          width: 200px;
          height: 200px;
          border: 3px solid rgba(250, 204, 21, 0.95);
          animation: spin 12s linear infinite;
        }

        .ring-2 {
          width: 260px;
          height: 260px;
          border: 2px dashed rgba(253, 224, 71, 0.95);
          animation: spin 18s linear infinite reverse;
        }

        .ring-3 {
          width: 320px;
          height: 320px;
          border: 1px solid rgba(250, 204, 21, 0.4);
          animation: spin 26s linear infinite;
        }

        @keyframes spin {
          from {
            transform: rotate(0deg);
          }
          to {
            transform: rotate(360deg);
          }
        }

        /* ===== CUBO ===== */
        .cube {
          position: relative;
          width: 90px;
          height: 90px;
          transform-style: preserve-3d;
          box-shadow: 0 0 60px rgba(250, 204, 21, 0.9);

          animation: cube-spin-slow 6s ease-in-out infinite,
            cube-align 1.2s ease-out forwards;

          animation-delay: 0s, 6s;
        }

        @keyframes cube-spin-slow {
          0% {
            transform: rotateX(0deg) rotateY(0deg);
          }
          100% {
            transform: rotateX(540deg) rotateY(720deg);
          }
        }

        @keyframes cube-align {
          0% {
            transform: rotateX(540deg) rotateY(720deg);
          }
          100% {
            transform: rotateX(0deg) rotateY(0deg);
          }
        }

        .face {
          position: absolute;
          width: 90px;
          height: 90px;
          border-radius: 14px;
          display: flex;
          align-items: center;
          justify-content: center;
          font-weight: bold;
          backface-visibility: hidden;
          background: linear-gradient(135deg, #fde047, #facc15);
          box-shadow: inset 0 0 20px rgba(255, 255, 255, 0.4),
            0 0 25px rgba(250, 204, 21, 0.9);
        }

        .front {
          transform: translateZ(45px);
          font-size: 2rem;
        }
        .back {
          transform: rotateY(180deg) translateZ(45px);
          font-size: 0.7rem;
          font-family: monospace;
        }
        .right {
          transform: rotateY(90deg) translateZ(45px);
          font-size: 1.6rem;
        }
        .left {
          transform: rotateY(-90deg) translateZ(45px);
          font-size: 0.65rem;
          font-family: monospace;
        }
        .top {
          transform: rotateX(90deg) translateZ(45px);
        }
        .bottom {
          transform: rotateX(-90deg) translateZ(45px);
          font-size: 0.7rem;
        }

        /* ===== REVEAL TEXTO ===== */
        .project-name {
          font-size: 3.8rem;
          font-weight: 900;
          letter-spacing: 0.3em;
          color: #facc15;
          text-shadow: 0 0 20px rgba(250, 204, 21, 0.9),
            0 0 50px rgba(250, 204, 21, 0.8), 0 0 90px rgba(250, 204, 21, 0.6);
          animation: reveal-text 1.6s ease-out forwards,
            glitch 2.5s infinite alternate;
          opacity: 0;
        }

        @keyframes reveal-text {
          from {
            opacity: 0;
            transform: scale(0.6);
            filter: blur(12px);
          }
          to {
            opacity: 1;
            transform: scale(1);
            filter: blur(0);
          }
        }

        @keyframes glitch {
          0% {
            transform: translate(0);
          }
          20% {
            transform: translate(-1px, 1px);
          }
          40% {
            transform: translate(1px, -1px);
          }
          60% {
            transform: translate(-1px, 0);
          }
          80% {
            transform: translate(1px, 1px);
          }
          100% {
            transform: translate(0);
          }
        }

        .subtitle {
          margin-top: 1rem;
          font-family: monospace;
          color: #444;
          letter-spacing: 0.3em;
          text-transform: uppercase;
          opacity: 0;
          animation: reveal-text 1.8s ease-out forwards;
          animation-delay: 0.3s;
        }
      `}</style>

      {/* ===== FASE 1: LOADING ===== */}
      {phase === "loading" && (
        <div className="relative perspective flex items-center justify-center mb-16">
          <div className="energy-core" />
          <div className="ring ring-3" />
          <div className="ring ring-2" />
          <div className="ring ring-1" />

          <div className="cube">
            <div className="face front text-black">JS</div>
            <div className="face back text-black/70">{`{ parse() }`}</div>
            <div className="face right text-black">&lt;/&gt;</div>
            <div className="face left text-black/70">OPTIMIZING</div>
            <div className="face top">
              <div className="w-8 h-8 border-4 border-t-black border-black/20 rounded-full animate-spin" />
            </div>
            <div className="face bottom text-black">v1.0.3</div>
          </div>
        </div>
      )}

      {/* ===== FASE 2: REVEAL ===== */}
      {phase === "reveal" && (
        <div className="text-center z-50">
          <div className="project-name">⚠️WarningCode</div>
          <div className="subtitle">Static Analysis Engine Initialized</div>
        </div>
      )}
    </div>
  );
};

export default Loader;
