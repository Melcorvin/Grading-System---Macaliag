import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

export default function LandingPage() {
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const [mounted, setMounted] = useState(false);
  const [time, setTime] = useState(new Date());
  const [particles, setParticles] = useState([]);
  const navigate = useNavigate();

  function getRouteForTitle(title) {
    const key = (title || "").toLowerCase();
    if (key.includes("student")) return "/students";
    if (key.includes("subject")) return "/subjects";
    if (key.includes("grade")) return "/grades";
    return "/";
  }

  function handleEnter(card) {
    const route = getRouteForTitle(card.title);
    navigate(route);
  }

  useEffect(() => {
    setMounted(true);
    const handleMouseMove = (e) => {
      setMousePos({ x: e.clientX, y: e.clientY });
    };
    window.addEventListener("mousemove", handleMouseMove);
    
    const timer = setInterval(() => setTime(new Date()), 1000);
    
    // Generate floating particles
    const newParticles = Array.from({ length: 20 }, (_, i) => ({
      id: i,
      x: Math.random() * 100,
      y: Math.random() * 100,
      size: Math.random() * 4 + 2,
      delay: Math.random() * 5,
      duration: Math.random() * 10 + 10
    }));
    setParticles(newParticles)
    
    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      clearInterval(timer);
    };
  }, []);

  const navCards = [
    {
      title: "Students",
      icon: "👥",
      gradient: "from-cyan-500 via-blue-500 to-cyan-600",
      borderGlow: "cyan",
      description: "Neural-linked student database with AI-powered insights",
    },
    {
      title: "Subjects",
      icon: "📚",
      gradient: "from-purple-500 via-pink-500 to-purple-600",
      borderGlow: "purple",
      description: "Quantum curriculum organization and analytics",
    },
    {
      title: "Grades",
      icon: "📊",
      gradient: "from-emerald-500 via-teal-500 to-emerald-600",
      borderGlow: "emerald",
      description: "Predictive performance tracking matrix",
    }
  ];

  return (
    <div className="min-h-screen bg-black relative overflow-hidden">
      {/* Advanced Background Effects */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {/* Animated grid */}
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#0a0a0a_1px,transparent_1px),linear-gradient(to_bottom,#0a0a0a_1px,transparent_1px)] bg-[size:4rem_4rem] opacity-20"></div>
        
        {/* Diagonal scan lines */}
        <div className="absolute inset-0 bg-[linear-gradient(45deg,transparent_48%,rgba(6,182,212,0.03)_49%,rgba(6,182,212,0.03)_51%,transparent_52%)] bg-[size:20px_20px] animate-pulse"></div>
        
        {/* Large glow orbs */}
        <div className="absolute top-1/4 left-1/4 w-[600px] h-[600px] bg-cyan-500/10 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute bottom-1/4 right-1/4 w-[600px] h-[600px] bg-purple-500/10 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }}></div>
        <div className="absolute top-1/2 left-1/2 w-[500px] h-[500px] bg-pink-500/10 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '2s' }}></div>
        
        {/* Floating particles */}
        {particles.map((particle) => (
          <div
            key={particle.id}
            className="absolute rounded-full bg-cyan-400/30"
            style={{
              left: `${particle.x}%`,
              top: `${particle.y}%`,
              width: `${particle.size}px`,
              height: `${particle.size}px`,
              animation: `float ${particle.duration}s ease-in-out infinite`,
              animationDelay: `${particle.delay}s`
            }}
          />
        ))}
        
        {/* Mouse follower with trail effect */}
        <div 
          className="absolute w-[800px] h-[800px] rounded-full blur-3xl transition-all duration-500 pointer-events-none"
          style={{
            left: mousePos.x - 500,
            top: mousePos.y - 500,
            background: 'radial-gradient(circle, rgba(6,182,212,0.1) 0%, transparent 70%)'
          }}
        />
        
        {/* Corner accent lines */}
        <div className="absolute top-0 left-0 w-32 h-32 border-t-2 border-l-2 border-cyan-500/30"></div>
        <div className="absolute top-0 right-0 w-32 h-32 border-t-2 border-r-2 border-purple-500/30"></div>
        <div className="absolute bottom-0 left-0 w-32 h-32 border-b-2 border-l-2 border-purple-500/30"></div>
        <div className="absolute bottom-0 right-0 w-32 h-32 border-b-2 border-r-2 border-cyan-500/30"></div>
      </div>

      {/* Top Navigation Bar */}
      <nav className="relative z-20 border-b border-cyan-500/20 bg-black/40 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            {/* Logo */}
            <div className="flex items-center gap-4">
              <div className="relative">
                <div className="absolute inset-0 bg-gradient-to-r from-cyan-400 to-purple-500 rounded-xl blur-lg opacity-75"></div>
                <div className="relative w-12 h-12 rounded-xl bg-gradient-to-br from-cyan-500 to-purple-600 flex items-center justify-center">
                  <span className="text-white font-black text-xl">M</span>
                </div>
              </div>
              <div>
                <div className="text-white font-black text-lg tracking-tight">MACALIAG SYSTEM</div>
                <div className="text-cyan-400 text-xs font-mono">v4.0-neural</div>
              </div>
            </div>
            
            {/* Status indicators */}
            <div className="flex items-center gap-6">
              <div className="text-cyan-400 font-mono text-sm tabular-nums">
                {time.toLocaleTimeString('en-US', { hour12: false })}
              </div>
              <div className="flex items-center gap-2 px-4 py-2 rounded-lg bg-emerald-500/10 border border-emerald-500/30">
                <div className="relative">
                  <div className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse"></div>
                  <div className="absolute inset-0 w-2 h-2 bg-emerald-400 rounded-full animate-ping"></div>
                </div>
                <span className="text-emerald-400 text-sm font-bold">SYSTEM ONLINE</span>
              </div>
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <div className={`relative z-10 flex flex-col items-center justify-center min-h-[calc(100vh-80px)] px-6 text-center transition-all duration-1000 ${mounted ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'}`}>
        
        {/* Enhanced Profile Section */}
        <div className="mb-12 relative group">
          {/* Multiple glow layers */}
          <div className="absolute -inset-12 bg-gradient-to-r from-cyan-500 via-purple-500 to-pink-500 rounded-full blur-3xl opacity-30 group-hover:opacity-60 transition-all duration-700 animate-pulse"></div>
          <div className="absolute -inset-8 bg-gradient-to-r from-purple-500 via-pink-500 to-cyan-500 rounded-full blur-2xl opacity-40 group-hover:opacity-70 transition-all duration-700 animate-pulse" style={{ animationDelay: '0.5s' }}></div>
          
          {/* Hexagonal border effect */}
          <div className="relative">
            <div className="absolute inset-0 bg-gradient-to-r from-cyan-400 via-purple-500 to-pink-400 rounded-full blur-xl opacity-75 animate-spin-slow"></div>
            
            {/* Image container with multiple borders */}
            <div className="relative p-1 bg-gradient-to-br from-cyan-500 via-purple-500 to-pink-600 rounded-full">
              <div className="p-1 bg-black rounded-full">
                <div className="p-1 bg-gradient-to-br from-slate-800 to-slate-900 rounded-full">
                  <img
                    src="/picture.jpg"
                    alt="Melcorvin Macaliag"
                    className="w-56 h-56 rounded-full object-cover shadow-2xl"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Multiple orbital elements */}
          <div className="absolute inset-0 animate-spin-slow" style={{ animationDuration: '10s' }}>
            <div className="absolute top-0 left-1/2 w-3 h-3 bg-cyan-400 rounded-full -translate-x-1/2 shadow-lg shadow-cyan-500/50"></div>
          </div>
          <div className="absolute inset-0 animate-spin-slow" style={{ animationDuration: '15s', animationDelay: '1s' }}>
            <div className="absolute bottom-0 left-1/2 w-3 h-3 bg-purple-400 rounded-full -translate-x-1/2 shadow-lg shadow-purple-500/50"></div>
          </div>
          <div className="absolute inset-0 animate-spin-slow" style={{ animationDuration: '12s', animationDelay: '0.5s' }}>
            <div className="absolute top-1/2 left-0 w-2 h-2 bg-pink-400 rounded-full shadow-lg shadow-pink-500/50"></div>
          </div>
          <div className="absolute inset-0 animate-spin-slow" style={{ animationDuration: '18s', animationDelay: '2s' }}>
            <div className="absolute top-1/2 right-0 w-2 h-2 bg-emerald-400 rounded-full shadow-lg shadow-emerald-500/50"></div>
          </div>
          
          {/* Rotating ring indicator */}
          <div className="absolute inset-0 rounded-full border-2 border-dashed border-cyan-400/20 animate-spin-slow" style={{ animationDuration: '20s' }}></div>
        </div>

        {/* Enhanced Name Section */}
        <div className="mb-8 space-y-6">
          <div className="relative">
            <div className="absolute inset-0 bg-gradient-to-r from-cyan-400 via-purple-500 to-pink-500 blur-3xl opacity-20"></div>
            <h3 className="relative text-6xl md:text-7xl font-black mb-2">
              <span className="inline-block bg-gradient-to-r from-cyan-400 via-purple-400 to-pink-400 bg-clip-text text-transparent animate-gradient bg-[length:200%_auto] drop-shadow-2xl">
                MELCORVIN CHUA MACALIAG
              </span>
            </h3>
          </div>

          {/* Enhanced status badge */}
          <div className="inline-flex items-center gap-4 px-8 py-4 rounded-2xl bg-gradient-to-r from-slate-900/90 via-purple-900/90 to-slate-900/90 backdrop-blur-xl border-2 border-purple-500/30 shadow-2xl shadow-purple-500/20">
            <div className="relative">
              <div className="w-3 h-3 bg-green-400 rounded-full animate-pulse"></div>
              <div className="absolute inset-0 w-3 h-3 bg-green-400 rounded-full animate-ping"></div>
            </div>
            <span className="text-base font-bold text-white tracking-wide">BACHELOR OF SCIENCE IN INFORMATION TECHNOLOGY</span>
            <div className="w-px h-6 bg-purple-500/50"></div>
            <div className="flex items-center gap-2">
              <span className="text-sm text-cyan-400 font-mono font-bold">YEAR</span>
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-cyan-500 to-purple-600 flex items-center justify-center">
                <span className="text-white font-black">3</span>
              </div>
            </div>
          </div>
        </div>

        {/* Enhanced Description */}
        <p className="max-w-3xl mb-12 text-lg text-gray-300 leading-relaxed px-4">
          I began my IT journey in my first year by exploring programming, databases, and system development. As I progressed, I developed a deep passion for creating intelligent applications that merge{" "}
          <span className="relative inline-block">
            <span className="text-purple-400 font-bold">CREATIVITY</span>
            <span className="absolute bottom-0 left-0 w-full h-0.5 bg-gradient-to-r from-purple-400 to-transparent"></span>
          </span>, and{" "}
          <span className="relative inline-block">
            <span className="text-pink-400 font-bold">TECHNOLOGY</span>
            <span className="absolute bottom-0 left-0 w-full h-0.5 bg-gradient-to-r from-pink-400 to-transparent"></span>
          </span>. Now in my third year of college, I continue to enhance my skills through hands-on projects, focusing on AI-driven systems, modern web applications, and innovative software solutions that make a real impact.
        </p>

        {/* Enhanced Navigation Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 w-full max-w-6xl mb-12">
          {navCards.map((card, idx) => (
            <div
              key={idx}
              className={`group relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-900/60 via-black/60 to-slate-900/60 backdrop-blur-xl border-2 border-${card.borderGlow}-500/30 hover:border-${card.borderGlow}-400 p-8 transition-all duration-500 hover:scale-105 hover:shadow-2xl hover:shadow-${card.borderGlow}-500/30 cursor-pointer`}
              style={{ animationDelay: `${idx * 0.1}s` }}
              onClick={() => handleEnter(card)}
            >
              {/* Animated background layers */}
              <div className={`absolute inset-0 bg-gradient-to-br ${card.gradient} opacity-0 group-hover:opacity-10 transition-opacity duration-500`}></div>
              <div className="absolute inset-0 bg-[linear-gradient(45deg,transparent_48%,rgba(255,255,255,0.05)_49%,rgba(255,255,255,0.05)_51%,transparent_52%)] bg-[size:10px_10px] opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
              
              {/* Corner decorations */}
              <div className={`absolute top-0 left-0 w-16 h-16 border-t-2 border-l-2 border-${card.borderGlow}-400/50 opacity-0 group-hover:opacity-100 transition-all duration-300`}></div>
              <div className={`absolute bottom-0 right-0 w-16 h-16 border-b-2 border-r-2 border-${card.borderGlow}-400/50 opacity-0 group-hover:opacity-100 transition-all duration-300`}></div>
              
              {/* Scan line effect */}
              <div className={`absolute inset-0 translate-y-full group-hover:translate-y-[-100%] bg-gradient-to-b from-transparent via-${card.borderGlow}-400/10 to-transparent transition-transform duration-1000`}></div>
              
              <div className="relative z-10">
                {/* Enhanced Icon */}
                <div className="relative mb-6 inline-block">
                  <div className={`absolute -inset-2 bg-gradient-to-br ${card.gradient} rounded-2xl blur-xl opacity-50 group-hover:opacity-100 transition-opacity`}></div>
                  <div className={`relative w-20 h-20 rounded-2xl bg-gradient-to-br ${card.gradient} flex items-center justify-center shadow-2xl group-hover:scale-110 transition-transform duration-300`}>
                    <span className="text-5xl filter drop-shadow-lg">{card.icon}</span>
                  </div>
                  
                  {/* Rotating border */}
                  <div className={`absolute inset-0 rounded-2xl border-2 border-dashed border-${card.borderGlow}-400/30 animate-spin opacity-0 group-hover:opacity-100 transition-opacity`} style={{ animationDuration: '3s' }}></div>
                </div>
                
                {/* Title and description */}
                <h3 className={`text-3xl font-black text-white mb-3 group-hover:text-transparent group-hover:bg-clip-text group-hover:bg-gradient-to-r group-hover:${card.gradient} transition-all`}>
                  {card.title}
                </h3>
                <p className="text-gray-400 text-sm mb-4 group-hover:text-gray-300 transition-colors leading-relaxed">
                  {card.description}
                </p>
                </div>
                
                {/* Enter button */}
                <div className="flex">
                  <button
                    type="button"
                    onClick={() => handleEnter(card)}
                    className={`w-full flex items-center justify-between px-5 py-3 rounded-xl bg-white/5 border border-white/10 group-hover:border-${card.borderGlow}-400/50 group-hover:bg-${card.borderGlow}-400/10 transition-all focus:outline-none`}
                  >
                    <span className={`text-${card.borderGlow}-400 text-sm font-black tracking-wider`}>ENTER SYSTEM</span>
                    <svg className={`w-5 h-5 text-${card.borderGlow}-400 group-hover:translate-x-2 transition-transform`} fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                    </svg>
                  </button>
                </div>
              </div>

              
          ))}
        </div>
      </div>

      {/* Enhanced Footer */}
      <div className="absolute bottom-0 left-0 right-0 py-3 text-center text-xs text-gray-600 z-10 border-t border-cyan-500/5 bg-black/60 backdrop-blur-xl">
        <p className="font-mono">© 2025 MACALIAG SYSTEM • POWERED BY REACT + TAILWIND + SUPABASE • BUILD v4.0.1</p>
      </div>

      <style jsx>{`
        @keyframes gradient {
          0%, 100% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
        }
        .animate-gradient {
          animation: gradient 2s ease infinite;
        }
        @keyframes spin-slow {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        .animate-spin-slow {
          animation: spin-slow 8s linear infinite;
        }
        @keyframes float {
          0%, 100% { transform: translateY(0px) translateX(0px); }
          25% { transform: translateY(-20px) translateX(10px); }
          50% { transform: translateY(-10px) translateX(-10px); }
          75% { transform: translateY(-30px) translateX(5px); }
        }
      `}</style>
    </div>
  );
}