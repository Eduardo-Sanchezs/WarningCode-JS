import React from "react";

const Loader = () => {
  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-white overflow-hidden">
      <style jsx>{`
        .perspective {
          perspective: 1400px;
        }

        /* ===== ENERGÍA DE FONDO ===== */
        .energy-core {
          position: absolute;
          width: 280px;
          height: 280px;
          background: radial-gradient(
            circle,
            rgba(250, 204, 21, 0.35),
            transparent 70%
          );
          filter: blur(40px);
          animation: pulse 3s infinite ease-in-out;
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
            inset 0 0 15px rgba(250, 204, 21, 0.6);
        }

        .ring-1 {
          width: 200px;
          height: 200px;
          border: 3px solid rgba(250, 204, 21, 0.9);
          animation: spin 6s linear infinite;
        }

        .ring-2 {
          width: 260px;
          height: 260px;
          border: 2px dashed rgba(253, 224, 71, 0.9);
          animation: spin 10s linear infinite reverse;
        }

        .ring-3 {
          width: 320px;
          height: 320px;
          border: 1px solid rgba(250, 204, 21, 0.4);
          animation: spin 14s linear infinite;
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

          animation: cube-spin-slow 6s ease-in-out infinite,
            cube-align 1.2s ease-out forwards;

          animation-delay: 0s, 6s;
        }

        /* Giro principal: lento y pesado */
        @keyframes cube-spin-slow {
          0% {
            transform: rotateX(0deg) rotateY(0deg);
          }
          100% {
            transform: rotateX(540deg) rotateY(720deg);
          }
        }

        /* Snap final elegante */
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
            0 0 20px rgba(250, 204, 21, 0.8);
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

        /* ===== TEXTO ===== */
        .cursor {
          animation: blink 1s infinite;
        }

        @keyframes blink {
          50% {
            opacity: 0;
          }
        }
      `}</style>

      {/* ===== NÚCLEO VISUAL ===== */}
      <div className="relative perspective flex items-center justify-center mb-14">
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

      {/* ===== TEXTO ===== */}
      <div className="text-center">
        <h2 className="text-2xl font-bold tracking-[0.3em] text-gray-900 pt-25">
          COMPILING
        </h2>
        <p className="mt-3 font-mono text-gray-600">
          Generating optimized bytecode
          <span className="cursor">|</span>
        </p>
      </div>
    </div>
  );
};

export default Loader;
