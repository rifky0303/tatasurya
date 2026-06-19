import React, { useState, useEffect, useRef } from "react";
import {
  Sun,
  Moon,
  Play,
  Pause,
  Volume2,
  VolumeX,
  HelpCircle,
  Trophy,
  Send,
  Sparkles,
  RotateCcw,
  Compass,
  BookOpen,
  ChevronRight,
  Flame,
  Info,
  RefreshCw,
  Zap
} from "lucide-react";
import { PLANETS, SUN_DATA, PlanetData, SPACE_QUIZ, QuizQuestion } from "./data";

// Sound Engine using Web Audio API
class SpaceSoundGenerator {
  private ctx: AudioContext | null = null;
  private ambientOsc: OscillatorNode | null = null;
  private ambientGain: GainNode | null = null;
  public isInitialized = false;

  init() {
    if (this.isInitialized) return;
    try {
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioContextClass) return;
      this.ctx = new AudioContextClass();
      
      // Create a soft glowing ambient drone (Space hum)
      this.ambientOsc = this.ctx.createOscillator();
      this.ambientGain = this.ctx.createGain();
      
      this.ambientOsc.type = "sine";
      this.ambientOsc.frequency.setValueAtTime(55, this.ctx.currentTime); // A1 note
      
      this.ambientGain.gain.setValueAtTime(0, this.ctx.currentTime); // start silent
      
      this.ambientOsc.connect(this.ambientGain);
      this.ambientGain.connect(this.ctx.destination);
      this.ambientOsc.start();
      
      this.isInitialized = true;
    } catch (e) {
      console.warn("Web Audio API not supported or blocked by browser policies.", e);
    }
  }

  playCosmicPing(freq: number = 330) {
    this.init();
    if (!this.ctx) return;
    
    // Resume context if suspended (browser security)
    if (this.ctx.state === "suspended") {
      this.ctx.resume();
    }

    try {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const delay = this.ctx.createDelay();
      const feedback = this.ctx.createGain();
      const gain = this.ctx.createGain();

      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, now);
      // Sweeping celestial glide
      osc.frequency.exponentialRampToValueAtTime(freq * 1.5, now + 0.12);
      osc.frequency.exponentialRampToValueAtTime(freq, now + 0.3);

      gain.gain.setValueAtTime(0.18, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.8);

      // Simple space retro delay echo
      delay.delayTime.setValueAtTime(0.2, now);
      feedback.gain.setValueAtTime(0.3, now);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      // Delay path for extra space atmosphere
      gain.connect(delay);
      delay.connect(feedback);
      feedback.connect(delay);
      delay.connect(this.ctx.destination);

      osc.start(now);
      osc.stop(now + 0.82);
    } catch (e) {
      // safe fallback
    }
  }

  playQuizChime(isCorrect: boolean) {
    this.init();
    if (!this.ctx) return;
    
    if (this.ctx.state === "suspended") {
      this.ctx.resume();
    }

    try {
      const now = this.ctx.currentTime;
      if (isCorrect) {
        // Happy C Major scale run
        const notes = [523.25, 659.25, 783.99, 1046.50]; // C5, E5, G5, C6
        notes.forEach((freq, idx) => {
          const osc = this.ctx!.createOscillator();
          const gain = this.ctx!.createGain();
          osc.type = "sine";
          osc.frequency.setValueAtTime(freq, now + idx * 0.08);
          gain.gain.setValueAtTime(0.08, now + idx * 0.08);
          gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.08 + 0.4);
          osc.connect(gain);
          gain.connect(this.ctx!.destination);
          osc.start(now + idx * 0.08);
          osc.stop(now + idx * 0.08 + 0.4);
        });
      } else {
        // Fun cartoon decline buzzer
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(180, now);
        osc.frequency.linearRampToValueAtTime(90, now + 0.4);
        gain.gain.setValueAtTime(0.15, now);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.46);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now);
        osc.stop(now + 0.46);
      }
    } catch (e) {}
  }

  playJetLaunch() {
    this.init();
    if (!this.ctx) return;
    if (this.ctx.state === "suspended") this.ctx.resume();

    try {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(80, now);
      osc.frequency.exponentialRampToValueAtTime(880, now + 0.6);
      
      gain.gain.setValueAtTime(0.1, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.65);
      
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.65);
    } catch (e) {}
  }

  setAmbient(enable: boolean) {
    this.init();
    if (!this.ctx || !this.ambientGain) return;
    if (this.ctx.state === "suspended") {
      this.ctx.resume();
    }
    const targetGain = enable ? 0.012 : 0;
    this.ambientGain.gain.setTargetAtTime(targetGain, this.ctx.currentTime, 0.4);
  }
}

// Global single instance for persistent sound state
const spaceSounds = new SpaceSoundGenerator();

export default function App() {
  // Navigation & Modes
  const [selectedPlanet, setSelectedPlanet] = useState<PlanetData | typeof SUN_DATA>(SUN_DATA);
  const [viewMode, setViewMode] = useState<"orbit" | "compare">("orbit");
  const [activeTab, setActiveTab] = useState<"about" | "facts" | "earth-vs">("about");
  
  // Camera Perspective states (tilted by default for 3D look)
  const [viewTilt, setViewTilt] = useState(40); 
  const [viewRotation, setViewRotation] = useState(15); 
  const [isDragging, setIsDragging] = useState(false);
  const dragStart = useRef({ x: 0, y: 0, tilt: 0, rotation: 0 });
  const viewTiltRad = (viewTilt * Math.PI) / 180;

  const handleMouseDown = (e: React.MouseEvent) => {
    if (viewMode !== "orbit" || e.button !== 0) return;
    setIsDragging(true);
    dragStart.current = {
      x: e.clientX,
      y: e.clientY,
      tilt: viewTilt,
      rotation: viewRotation
    };
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging) return;
    const deltaX = e.clientX - dragStart.current.x;
    const deltaY = e.clientY - dragStart.current.y;

    const newRotation = (dragStart.current.rotation - deltaX * 0.4 + 360) % 360;
    const newTilt = Math.max(0, Math.min(75, dragStart.current.tilt + deltaY * 0.35));

    setViewRotation(newRotation);
    setViewTilt(newTilt);
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    if (viewMode !== "orbit" || e.touches.length !== 1) return;
    setIsDragging(true);
    dragStart.current = {
      x: e.touches[0].clientX,
      y: e.touches[0].clientY,
      tilt: viewTilt,
      rotation: viewRotation
    };
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (!isDragging || e.touches.length !== 1) return;
    const deltaX = e.touches[0].clientX - dragStart.current.x;
    const deltaY = e.touches[0].clientY - dragStart.current.y;

    const newRotation = (dragStart.current.rotation - deltaX * 0.4 + 360) % 360;
    const newTilt = Math.max(0, Math.min(75, dragStart.current.tilt + deltaY * 0.35));

    setViewRotation(newRotation);
    setViewTilt(newTilt);
  };
  
  // Simulation speed & states
  const [orbitalTime, setOrbitalTime] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [speedMultiplier, setSpeedMultiplier] = useState(1);
  const [useLogscale, setUseLogscale] = useState(true);
  const [soundEnabled, setSoundEnabled] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  
  // Quiz states
  const [showQuiz, setShowQuiz] = useState(false);
  const [quizIndex, setQuizIndex] = useState(0);
  const [userAnswers, setUserAnswers] = useState<number[]>([]);
  const [quizFinished, setQuizFinished] = useState(false);
  const [selectedQuizOption, setSelectedQuizOption] = useState<number | null>(null);
  const [quizExplanation, setQuizExplanation] = useState<string | null>(null);
  const [quizScore, setQuizScore] = useState(0);

  // Chat with Cosmo
  const [showChat, setShowChat] = useState(false);
  const [chatMessages, setChatMessages] = useState<Array<{ role: "user" | "cosmo"; content: string }>>([
    {
      role: "cosmo",
      content: "Halo Kapten Penjelajah Cilik! Aku Cosmo robo-astronot asistenmu. Ada yang ingin kamu tanyakan tentang planet-planet luar angkasa kita yang super keren ini? Tulis di bawah ya!"
    }
  ]);
  const [userInput, setUserInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [chatError, setChatError] = useState<string | null>(null);

  // Layout References
  const svgRef = useRef<SVGSVGElement>(null);
  const chatBottomRef = useRef<HTMLDivElement>(null);

  // Atmospheric items
  const [stars, setStars] = useState<Array<{ x: number; y: number; size: number; opacity: number; delay: number }>>([]);
  const [asteroids, setAsteroids] = useState<Array<{ originalAngle: number; distance: number; size: number; speedOffset: number }>>([]);
  const [comet, setComet] = useState<{ x: number; y: number; active: boolean; scale: number }>({ x: 0, y: 0, active: false, scale: 1 });

  // Native Speech Synthesis reference
  const speechRef = useRef<SpeechSynthesisUtterance | null>(null);

  // Generate random atmospheric stars & asteroids
  useEffect(() => {
    const starList = [];
    for (let i = 0; i < 200; i++) {
      starList.push({
        x: Math.random() * 100,
        y: Math.random() * 100,
        size: Math.random() * 1.5 + 0.5,
        opacity: Math.random() * 0.8 + 0.2,
        delay: Math.random() * 5
      });
    }
    setStars(starList);

    // Asteroid belt between Mars (orbit radius ~190) and Jupiter (orbit radius ~245)
    const asteroidList = [];
    for (let i = 0; i < 120; i++) {
      const distance = 195 + Math.random() * 35; // placement between orbits
      asteroidList.push({
        originalAngle: Math.random() * 360,
        distance,
        size: Math.random() * 1.6 + 0.6,
        speedOffset: 0.8 + Math.random() * 0.4
      });
    }
    setAsteroids(asteroidList);
  }, []);

  // Update real-time orbits
  useEffect(() => {
    if (isPaused) return;
    let animId: number;
    let lastTime = performance.now();
    const tick = (now: number) => {
      const delta = (now - lastTime) / 1000;
      lastTime = now;
      // Normal orbital baseline unit progression
      setOrbitalTime(prev => prev + delta * speedMultiplier * 1.5);
      animId = requestAnimationFrame(tick);
    };
    animId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(animId);
  }, [isPaused, speedMultiplier]);

  // Audio system state sync
  useEffect(() => {
    spaceSounds.setAmbient(soundEnabled);
  }, [soundEnabled]);

  // Random shooting comet animation loop
  useEffect(() => {
    const triggerComet = () => {
      if (Math.random() > 0.45) {
        setComet({
          x: Math.random() * 30,
          y: Math.random() * 20,
          active: true,
          scale: 0.8 + Math.random() * 0.6
        });
        setTimeout(() => {
          setComet(prev => ({ ...prev, active: false }));
        }, 3200);
      }
    };
    const interval = setInterval(triggerComet, 12000);
    return () => clearInterval(interval);
  }, []);

  // Scroll chat drawer to bottom on new messages
  useEffect(() => {
    if (chatBottomRef.current) {
      chatBottomRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [chatMessages, isTyping]);

  // Play click audio feedback
  const handlePlanetSelect = (planet: PlanetData | typeof SUN_DATA) => {
    setSelectedPlanet(planet);
    setActiveTab("about");
    
    // Play procedurally generated space ping note
    if (soundEnabled) {
      const frequencies: { [key: string]: number } = {
        sun: 196.00, // G3
        mercury: 293.66, // D4
        venus: 329.63, // E4
        earth: 349.23, // F4
        mars: 392.00, // G4
        jupiter: 440.00, // A4
        saturn: 493.88, // B4
        uranus: 523.25, // C5
        neptune: 587.33, // D5
        pluto: 659.25, // E5
      };
      spaceSounds.playCosmicPing(frequencies[planet.id] || 440);
    }

    // Automatically stop speech synthesis when switching planets
    stopReading();
  };

  // Robot Read Out Loud system (`window.speechSynthesis`)
  const readOutLoud = () => {
    if (!window.speechSynthesis) {
      alert("Oh tidak! Browser ini belum mendukung pembacaan suara!");
      return;
    }

    window.speechSynthesis.cancel(); // Stop anything current

    const detailsText = 
      selectedPlanet.id === "sun"
        ? `${selectedPlanet.name}. ${selectedPlanet.nickname}. ${selectedPlanet.description}`
        : `${selectedPlanet.name}. ${selectedPlanet.nickname}. ${selectedPlanet.description} Planet ini memiliki ${selectedPlanet.moonsCount} satelit alami.`;
    
    const utter = new SpeechSynthesisUtterance(detailsText);
    utter.lang = "id-ID";
    utter.rate = 1.05;
    utter.pitch = 1.15; // slightly cuter and high-pitched for kids helper

    utter.onstart = () => setIsSpeaking(true);
    utter.onend = () => setIsSpeaking(false);
    utter.onerror = () => setIsSpeaking(false);

    speechRef.current = utter;
    window.speechSynthesis.speak(utter);
    
    if (soundEnabled) {
      spaceSounds.playJetLaunch();
    }
  };

  const stopReading = () => {
    if (window.speechSynthesis) {
      window.speechSynthesis.cancel();
    }
    setIsSpeaking(false);
  };

  // Send message to Cosmo AI Chat
  const handleSendMessage = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!userInput.trim() || isTyping) return;

    const userText = userInput.trim();
    setUserInput("");
    setChatError(null);

    // Update locally
    setChatMessages(prev => [...prev, { role: "user", content: userText }]);
    setIsTyping(true);

    if (soundEnabled) {
      spaceSounds.playCosmicPing(523);
    }

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: [
            ...chatMessages.map(m => ({
              role: m.role === "user" ? "user" : "model",
              content: m.content
            })),
            { role: "user", content: userText }
          ],
          planetContext: `${selectedPlanet.name} (${selectedPlanet.nickname})`
        })
      });

      if (!response.ok) {
        throw new Error("Gagal terhubung dengan server");
      }

      const data = await response.json();
      setIsTyping(false);
      setChatMessages(prev => [...prev, { role: "cosmo", content: data.reply }]);
      
      if (soundEnabled) {
        spaceSounds.playCosmicPing(587); // high pleasant synth sound
      }
    } catch (err: any) {
      setIsTyping(false);
      setChatMessages(prev => [
        ...prev,
        {
          role: "cosmo",
          content: "Aduh, robot Cosmo kehilangan sinyal radio wifi ke bumi sebentar! 📡 Tapi tenang sapaan robot tetap menyemangatimu: Kamu sungguh ahli astronomi hebat!"
        }
      ]);
    }
  };

  // Ask suggestion bubble click
  const askCosmoSuggestion = (question: string) => {
    setUserInput(question);
    setTimeout(() => {
      // Trigger send automatically
      const form = document.getElementById("chat-form") as HTMLFormElement;
      if (form) {
        form.requestSubmit();
      }
    }, 100);
  };

  // Quiz interactive dynamics
  const handleQuizAnswer = (optionIdx: number) => {
    if (selectedQuizOption !== null) return; // Answered already
    
    setSelectedQuizOption(optionIdx);
    const correctIdx = SPACE_QUIZ[quizIndex].correctAnswerIndex;
    const isCorrect = optionIdx === correctIdx;

    if (soundEnabled) {
      spaceSounds.playQuizChime(isCorrect);
    }

    if (isCorrect) {
      setQuizScore(prev => prev + 20); // 5 questions, total 100
    }

    setQuizExplanation(SPACE_QUIZ[quizIndex].explanation);
  };

  const handleNextQuizQuestion = () => {
    setSelectedQuizOption(null);
    setQuizExplanation(null);
    
    if (quizIndex < SPACE_QUIZ.length - 1) {
      setQuizIndex(prev => prev + 1);
    } else {
      setQuizFinished(true);
    }
  };

  const restartQuiz = () => {
    setQuizIndex(0);
    setUserAnswers([]);
    setQuizFinished(false);
    setSelectedQuizOption(null);
    setQuizExplanation(null);
    setQuizScore(0);
  };

  return (
    <div className="min-h-screen bg-space-dark text-white font-sans flex flex-col overflow-x-hidden relative selection:bg-blue-600 selection:text-white">
      {/* Stars Twinkle Background */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        {stars.map((star, index) => (
          <div
            key={index}
            className="absolute rounded-full bg-white glow-star"
            style={{
              left: `${star.x}%`,
              top: `${star.y}%`,
              width: `${star.size}px`,
              height: `${star.size}px`,
              opacity: star.opacity,
              animation: `pulse ${2 + star.size * 2}s infinite ease-in-out`,
              animationDelay: `${star.delay}s`
            }}
          />
        ))}
      </div>

      {/* Comet / Shooting Star animation */}
      {comet.active && (
        <div
          className="absolute w-24 h-0.5 bg-gradient-to-r from-cyan-400 via-blue-500 to-transparent pointer-events-none transform -rotate-45"
          style={{
            top: `${comet.y * 3}%`,
            left: `${comet.x * 2}%`,
            animation: "comet-fly 3s linear forwards",
            transform: `scale(${comet.scale}) rotate(-35deg)`
          }}
        />
      )}

      {/* Header Bar */}
      <header className="relative z-10 border-b border-white/10 bg-slate-900/50 backdrop-blur-md px-4 py-3 md:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="bg-gradient-to-tr from-amber-400 via-orange-500 to-yellow-300 p-2.5 rounded-2xl shadow-lg ring-4 ring-orange-500/20 glow-sun animate-pulse">
            <Compass className="w-6 h-6 text-slate-950" />
          </div>
          <div>
            <h1 className="text-xl md:text-2xl font-black font-display tracking-tight bg-gradient-to-r from-yellow-200 via-orange-400 to-cyan-300 bg-clip-text text-transparent">
              PETUALANGAN TATA SURYA
            </h1>
            <p className="text-[10px] md:text-xs text-slate-400 uppercase tracking-widest font-bold flex items-center gap-1">
              ✨ Kelas Antariksa Cilik bersama Robot Cosmo <span className="text-emerald-400">● LIVE</span>
            </p>
          </div>
        </div>

        {/* Global Controls HUD */}
        <div className="flex flex-wrap items-center justify-center gap-2">
          {/* Sounds trigger */}
          <button
            id="sound-trigger"
            onClick={() => {
              const newState = !soundEnabled;
              setSoundEnabled(newState);
              spaceSounds.setAmbient(newState);
              if (newState) spaceSounds.playCosmicPing(440);
            }}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-xl transition-all duration-300 text-xs font-bold border ${
              soundEnabled
                ? "bg-cyan-500/20 border-cyan-400 text-cyan-200 shadow-[0_0_15px_rgba(34,211,238,0.2)]"
                : "bg-slate-800/40 border-white/10 text-slate-400 hover:text-white"
            }`}
          >
            {soundEnabled ? <Volume2 className="w-4 h-4 text-cyan-400 animate-bounce" /> : <VolumeX className="w-4 h-4 text-slate-500" />}
            <span>{soundEnabled ? "Suara: Aktif 🔊" : "Nyalakan Suara"}</span>
          </button>

          {/* Quiz Game Trigger */}
          <button
            id="quiz-trigger"
            onClick={() => {
              setShowQuiz(!showQuiz);
              if (soundEnabled) spaceSounds.playCosmicPing(523);
            }}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-xl transition-all duration-300 text-xs font-bold border ${
              showQuiz
                ? "bg-yellow-500/20 border-yellow-400 text-yellow-200 shadow-[0_0_15px_rgba(234,179,8,0.2)]"
                : "bg-slate-800/40 border-white/10 text-slate-400 hover:text-yellow-400 hover:border-yellow-400/50"
            }`}
          >
            <Trophy className="w-4 h-4 text-yellow-400" />
            <span>Kuis Antariksa 🏆</span>
          </button>

          {/* Chat with Cosmo Toggle */}
          <button
            id="chat-trigger"
            onClick={() => {
              setShowChat(true);
              if (soundEnabled) spaceSounds.playCosmicPing(587);
            }}
            className="flex items-center gap-2 px-3.5 py-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 border border-blue-400/30 text-white rounded-xl text-xs font-bold shadow-lg shadow-blue-900/30 hover:scale-105 active:scale-95 transition-all"
          >
            <Sparkles className="w-4 h-4 text-blue-200 animate-spin-slow" />
            <span>Tanya Cosmo AI 🤖</span>
          </button>
        </div>
      </header>

      {/* Main Body */}
      <main className="flex-1 flex flex-col lg:flex-row relative z-10 h-full">
        
        {/* Left Side: interactive Visualizer */}
        <div className="flex-1 flex flex-col justify-between p-4 md:p-6 min-h-[450px] lg:min-h-0 relative select-none">
          
          {/* Sub menu controls */}
          <div className="flex items-center justify-between gap-3 bg-slate-900/60 p-2.5 rounded-2xl border border-white/5 backdrop-blur-md shadow-xl z-20">
            <div className="flex items-center gap-1.5 bg-slate-950/70 p-1 rounded-xl">
              <button
                id="view-orbit"
                onClick={() => {
                  setViewMode("orbit");
                  if (soundEnabled) spaceSounds.playCosmicPing(330);
                }}
                className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-bold tracking-wide transition-all ${
                  viewMode === "orbit"
                    ? "bg-blue-600 text-white shadow-md shadow-blue-800/50"
                    : "text-slate-400 hover:text-slate-200"
                }`}
              >
                <Compass className="w-3.5 h-3.5" />
                <span>Peta Orbit Angkasa</span>
              </button>
              <button
                id="view-compare"
                onClick={() => {
                  setViewMode("compare");
                  if (soundEnabled) spaceSounds.playCosmicPing(392);
                }}
                className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-bold tracking-wide transition-all ${
                  viewMode === "compare"
                    ? "bg-blue-600 text-white shadow-md shadow-blue-800/50"
                    : "text-slate-400 hover:text-slate-200"
                }`}
              >
                <BookOpen className="w-3.5 h-3.5" />
                <span>Perbandingan Logam/Ukuran</span>
              </button>
            </div>

            {/* Orbit Engine Controls (Only visible in orbit mode) */}
            {viewMode === "orbit" && (
              <div className="flex items-center gap-2">
                <button
                  id="toggle-paused"
                  onClick={() => setIsPaused(!isPaused)}
                  className="p-1.5 sm:px-3 sm:py-1.5 bg-slate-800/80 hover:bg-slate-700/80 rounded-xl border border-white/10 text-slate-200 hover:text-white transition-all text-xs font-bold flex items-center gap-1"
                  title={isPaused ? "Jalankan Putaran" : "Hentikan Sementara"}
                >
                  {isPaused ? <Play className="w-3.5 h-3.5 text-emerald-400" /> : <Pause className="w-3.5 h-3.5 text-amber-400" />}
                  <span className="hidden sm:inline">{isPaused ? "Mulai" : "Jeda"}</span>
                </button>

                {/* Speed indicator */}
                <div className="flex items-center bg-slate-800/60 border border-white/5 rounded-xl px-1 py-1">
                  {[0.5, 1, 3, 7].map((speed) => (
                    <button
                      key={speed}
                      onClick={() => setSpeedMultiplier(speed)}
                      className={`px-2 py-0.5 rounded-lg text-[10px] font-black transition-all ${
                        speedMultiplier === speed
                          ? "bg-orange-500/30 text-orange-200 border border-orange-400/50"
                          : "text-slate-400 hover:text-slate-200"
                      }`}
                    >
                      {speed === 0.5 ? "S-l-o-w" : speed === 1 ? "1x" : speed === 3 ? "Cepat" : "Super!"}
                    </button>
                  ))}
                </div>

                {/* Scale modifier */}
                <button
                  id="toggle-scale"
                  onClick={() => setUseLogscale(!useLogscale)}
                  className={`hidden md:flex items-center gap-1.5 px-3 py-1.5 border rounded-xl text-xs font-bold transition-all ${
                    useLogscale
                      ? "bg-indigo-600/20 border-indigo-500 text-indigo-300"
                      : "bg-slate-800/40 border-white/10 text-slate-400"
                  }`}
                  title="Tekan untuk merubah tata letak agar planet kecil / jauh mudah dilihat"
                >
                  <Zap className="w-3.5 h-3.5" />
                  <span>{useLogscale ? "Rapi (Rekomendasi!)" : "Skala Nyata"}</span>
                </button>
              </div>
            )}
          </div>

          {/* Outer Presenter Box */}
          <div
            onMouseDown={handleMouseDown}
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUp}
            onMouseLeave={handleMouseUp}
            onTouchStart={handleTouchStart}
            onTouchMove={handleTouchMove}
            onTouchEnd={handleMouseUp}
            className="flex-1 flex items-center justify-center relative my-4 overflow-hidden rounded-3xl bg-radial from-slate-950 via-space-dark to-slate-950 border border-white/5 shadow-2xl p-2 min-h-[350px] cursor-grab active:cursor-grabbing"
          >
            
            {/* 3D-Look Glowing Center Sun Ray */}
            <div className="absolute w-96 h-96 rounded-full bg-orange-600/5 filter blur-[100px] pointer-events-none" />

            {/* Scale disclaimer helper */}
            <div className="absolute top-3 left-4 pointer-events-none text-[10px] text-slate-500 tracking-wide select-none z-10 flex flex-col gap-0.5">
              <span>💡 Tips: Klik lingkaran planet atau nama planet untuk belajar rahasianya!</span>
              <span>🪐 Seluruh lintasan bergerak otomatis secara mandiri demi keamanan astronot.</span>
            </div>

            {/* Camera View Orbit Slider & presets HUD */}
            {viewMode === "orbit" && (
              <div className="absolute bottom-3 left-3 right-3 sm:left-auto sm:right-3 bg-slate-950/85 backdrop-blur-md p-3.5 rounded-2xl border border-white/10 z-20 flex flex-col gap-2.5 max-w-sm shadow-xl">
                <div className="flex items-center justify-between gap-4">
                  <span className="text-[11px] font-black tracking-widest text-cyan-400 uppercase flex items-center gap-1">
                    🎥 Sudut Pandang 3D
                  </span>
                  <div className="flex gap-1.5">
                    <button
                      onClick={() => {
                        setViewTilt(0);
                        setViewRotation(0);
                        if (soundEnabled) spaceSounds.playCosmicPing(293);
                      }}
                      className={`px-2 py-1 text-[10px] font-bold rounded-lg border transition-all ${
                        viewTilt === 0 && viewRotation === 0
                          ? "bg-cyan-500/20 border-cyan-400 text-cyan-200 shadow-[0_0_8px_rgba(34,211,238,0.25)]"
                          : "bg-slate-900 border-white/5 text-slate-400 hover:text-white"
                      }`}
                    >
                      Datar (2D)
                    </button>
                    <button
                      onClick={() => {
                        setViewTilt(45);
                        setViewRotation(30);
                        if (soundEnabled) spaceSounds.playCosmicPing(349);
                      }}
                      className={`px-2 py-1 text-[10px] font-bold rounded-lg border transition-all ${
                        viewTilt === 45 && viewRotation === 30
                          ? "bg-cyan-500/20 border-cyan-400 text-cyan-200 shadow-[0_0_8px_rgba(34,211,238,0.25)]"
                          : "bg-slate-900 border-white/5 text-slate-400 hover:text-white"
                      }`}
                    >
                      Miring (3D)
                    </button>
                    <button
                      onClick={() => {
                        setViewTilt(68);
                        setViewRotation(60);
                        if (soundEnabled) spaceSounds.playCosmicPing(440);
                      }}
                      className={`px-2 py-1 text-[10px] font-bold rounded-lg border transition-all ${
                        viewTilt === 68 && viewRotation === 60
                          ? "bg-cyan-500/20 border-cyan-400 text-cyan-200 shadow-[0_0_8px_rgba(34,211,238,0.25)]"
                          : "bg-slate-900 border-white/5 text-slate-400 hover:text-white"
                      }`}
                    >
                      Cinema
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3 text-[10px]">
                  {/* Slider Tilt */}
                  <div className="flex flex-col gap-1">
                    <div className="flex justify-between text-slate-400 font-bold">
                      <span>Kemiringan (Tilt):</span>
                      <span className="text-cyan-300">{Math.round(viewTilt)}°</span>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max="75"
                      value={viewTilt}
                      onChange={(e) => setViewTilt(Number(e.target.value))}
                      className="w-full accent-cyan-400 bg-slate-800 h-1 rounded-lg cursor-pointer"
                    />
                  </div>

                  {/* Slider Rotation */}
                  <div className="flex flex-col gap-1">
                    <div className="flex justify-between text-slate-400 font-bold">
                      <span>Putar Kamera (Spin):</span>
                      <span className="text-cyan-300">{Math.round(viewRotation)}°</span>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max="360"
                      value={viewRotation}
                      onChange={(e) => setViewRotation(Number(e.target.value))}
                      className="w-full accent-cyan-400 bg-slate-800 h-1 rounded-lg cursor-pointer"
                    />
                  </div>
                </div>

                <div className="text-[9px] text-slate-400 text-center italic border-t border-white/5 pt-1.5">
                  👉 Geser / sentuh seret langsung di area hitam langit untuk memutar kamera!
                </div>
              </div>
            )}

            {/* Orbit Map View mode */}
            {viewMode === "orbit" ? (
              <svg
                ref={svgRef}
                viewBox="-250 -250 500 500"
                className="w-full h-full max-w-2xl max-h-[85vh] select-none"
                style={{ direction: "ltr" }}
                id="space-viewport"
              >
                {/* 1. Orbit Paths / Rings representing distance to Sun */}
                {PLANETS.map((planet) => {
                  // If real scale is selected, we map scale logically
                  const orbitRadiusCalculated = useLogscale
                    ? planet.orbitRadius * 0.52 // log/designed scaling fits inside SVG
                    : Math.max(25, Math.log10(planet.distanceFromSunMillionKm) * 55); // log scale for visibility
                  
                  return (
                    <ellipse
                      key={`path-${planet.id}`}
                      cx="0"
                      cy="0"
                      rx={orbitRadiusCalculated}
                      ry={orbitRadiusCalculated * Math.cos(viewTiltRad)}
                      fill="none"
                      stroke={selectedPlanet.id === planet.id ? planet.color : "rgba(255,255,255,0.06)"}
                      strokeWidth={selectedPlanet.id === planet.id ? "1.5" : "0.5"}
                      strokeDasharray={selectedPlanet.id !== planet.id ? "3 3" : undefined}
                      className="transition-all duration-300 pointer-events-none"
                    />
                  );
                })}

                {/* 2. Asteroid Belt */}
                {asteroids.map((ast, idx) => {
                  const currentAngle = (ast.originalAngle + orbitalTime * 0.2 * ast.speedOffset) % 360;
                  const combinedAngle = (currentAngle + viewRotation) % 360;
                  const distanceAdjust = useLogscale ? ast.distance * 0.52 : Math.max(25, Math.log10(300) * 55);
                  const rad = combinedAngle * Math.PI / 180;
                  const ax = Math.cos(rad) * distanceAdjust;
                  const ay = Math.sin(rad) * distanceAdjust * Math.cos(viewTiltRad);

                  return (
                    <circle
                      key={`asteroid-${idx}`}
                      cx={ax}
                      cy={ay}
                      r={ast.size}
                      fill="#9ca3af"
                      opacity="0.35"
                      className="transition-all duration-300 pointer-events-none"
                    />
                  );
                })}

                {/* 3. Central Sun */}
                <g
                  className="cursor-pointer group"
                  onClick={() => handlePlanetSelect(SUN_DATA)}
                >
                  {/* Sun Glow Outer circle */}
                  <circle
                    cx="0"
                    cy="0"
                    r="25"
                    fill="url(#sundecor)"
                    className="glow-sun animate-pulse cursor-pointer transition-all duration-300 group-hover:scale-110"
                  />
                  <text
                    x="0"
                    y="3"
                    textAnchor="middle"
                    className="text-[12px] select-none pointer-events-none font-bold"
                    fill="#1e1b4b"
                  >
                    ☀️
                  </text>
                  
                  {/* Sun label overlay on hover/click */}
                  <ellipse
                    cx="0"
                    cy="0"
                    rx={selectedPlanet.id === "sun" ? 21 : 16}
                    ry={(selectedPlanet.id === "sun" ? 21 : 16) * Math.cos(viewTiltRad)}
                    fill="none"
                    stroke="#fb923c"
                    strokeWidth="1.5"
                    className="animate-spin-slow"
                  />
                </g>

                {/* 4. Planetary bodies */}
                {PLANETS.map((planet) => {
                  // Determine mapped radius
                  const orbitRadius = useLogscale
                    ? planet.orbitRadius * 0.52
                    : Math.max(25, Math.log10(planet.distanceFromSunMillionKm) * 55);
                  
                  // Orbit speed representation: 360 degrees divided by period
                  // inner planets move faster, outer are slower
                  const baseAngle = (orbitalTime * (36 / planet.orbitPeriod)) % 360;
                  const totalAngle = (baseAngle + viewRotation) % 360;
                  const rad = totalAngle * Math.PI / 180;
                  const px = Math.cos(rad) * orbitRadius;
                  const py = Math.sin(rad) * orbitRadius * Math.cos(viewTiltRad);

                  const isCurrent = selectedPlanet.id === planet.id;

                  // Planet click trigger target size to be comfortable for kids
                  const interactionHitRadius = Math.max(16, planet.size * 0.7);

                  return (
                    <g
                      key={`body-${planet.id}`}
                      className="cursor-pointer group transition-transform duration-300"
                      onClick={() => handlePlanetSelect(planet)}
                    >
                      {/* Active orbital target selector rings */}
                      {isCurrent && (
                        <ellipse
                          cx={px}
                          cy={py}
                          rx={planet.size * 0.5 + 8}
                          ry={(planet.size * 0.5 + 8) * Math.cos(viewTiltRad)}
                          fill="none"
                          stroke={planet.color}
                          strokeWidth="1.5"
                          strokeDasharray="4 2"
                          className="animate-spin"
                        />
                      )}

                      {/* Small planet shadows (gives depth) */}
                      <circle
                        cx={px + 1}
                        cy={py + 1}
                        r={planet.size * 0.48}
                        fill="#03040c"
                        opacity="0.6"
                      />

                      {/* Planet main sphere layout */}
                      <circle
                        cx={px}
                        cy={py}
                        r={planet.size * 0.45}
                        fill={planet.color}
                        className={`transition-all duration-300 ${planet.elementGlowClass}`}
                      />

                      {/* Cool planet surface gradient shading patterns */}
                      <circle
                        cx={px}
                        cy={py}
                        r={planet.size * 0.45}
                        fill={`url(#grad-${planet.id})`}
                        opacity="0.8"
                      />

                      {/* Beautiful unique rings for Saturnus & Uranus */}
                      {planet.id === "saturn" && (
                        <ellipse
                          cx={px}
                          cy={py}
                          rx={planet.size * 0.9}
                          ry={planet.size * 0.22 * Math.max(0.12, Math.cos(viewTiltRad))}
                          fill="none"
                          stroke="#eab308"
                          strokeWidth="2.5"
                          opacity="0.8"
                          transform={`rotate(-15, ${px}, ${py})`}
                        />
                      )}

                      {planet.id === "uranus" && (
                        <ellipse
                          cx={px}
                          cy={py}
                          rx={planet.size * 0.7}
                          ry={planet.size * 0.15 * Math.max(0.12, Math.cos(viewTiltRad))}
                          fill="none"
                          stroke="#0891b2"
                          strokeWidth="1.2"
                          opacity="0.5"
                          transform={`rotate(78, ${px}, ${py})`} // Miring maut!
                        />
                      )}

                      {/* Earth's Luna Moon orbit representation */}
                      {planet.id === "earth" && (
                        <g>
                          {/* Moon speed factor is faster */}
                          {(() => {
                            const moonAngle = (orbitalTime * 8) % 360;
                            const totalMoonAngle = (moonAngle + viewRotation) % 360;
                            const moonRad = totalMoonAngle * Math.PI / 180;
                            const mx = px + Math.cos(moonRad) * (planet.size * 0.7 + 6);
                            const my = py + Math.sin(moonRad) * (planet.size * 0.7 + 6) * Math.cos(viewTiltRad);
                            return (
                              <circle
                                cx={mx}
                                cy={my}
                                r="2"
                                fill="#e5e7eb"
                                className="glow-star animation-pulse"
                              />
                            );
                          })()}
                        </g>
                      )}

                      {/* Text Label helper with clean typography */}
                      <text
                        x={px}
                        y={py - planet.size * 0.6 - 4}
                        textAnchor="middle"
                        className={`text-[9px] font-bold tracking-tight transition-all duration-300 select-none ${
                          isCurrent
                            ? "fill-white scale-110 shadow-lg"
                            : "fill-slate-400 group-hover:fill-slate-200"
                        }`}
                      >
                        {planet.name}
                      </text>

                      {/* Invisible larger hit target area (crucial for children tablets/clicks) */}
                      <circle
                        cx={px}
                        cy={py}
                        r={interactionHitRadius}
                        fill="transparent"
                        className="cursor-pointer"
                      />
                    </g>
                  );
                })}

                {/* SVG Definitions for custom gradients rendering of planets */}
                <defs>
                  <radialGradient id="sundecor">
                    <stop offset="0%" stopColor="#fef08a" />
                    <stop offset="60%" stopColor="#f97316" />
                    <stop offset="100%" stopColor="#ef4444" />
                  </radialGradient>

                  {PLANETS.map((planet) => (
                    <radialGradient
                      key={`grad-def-${planet.id}`}
                      id={`grad-${planet.id}`}
                      cx="30%"
                      cy="30%"
                      r="70%"
                    >
                      <stop offset="0%" stopColor="#ffffff" stopOpacity="0.4" />
                      <stop offset="50%" stopColor={planet.color} stopOpacity="0.1" />
                      <stop offset="100%" stopColor={planet.secColor} stopOpacity="0.9" />
                    </radialGradient>
                  ))}
                </defs>
              </svg>
            ) : (
              /* Parallel Kid-friendly Size Comparison view Mode */
              <div className="w-full h-full p-4 md:p-6 overflow-y-auto flex flex-col items-center justify-start max-h-[82vh] space-y-8 scroll-smooth select-none">
                <div className="text-center max-w-md">
                  <h3 className="text-lg font-black text-amber-300">Skala Perbandingan Ukuran Nyata 📏</h3>
                  <p className="text-xs text-slate-300 mt-1">
                    Bumi dan Merkurius ternyata sangat mungil dibandingkan Matahari dan Jupiter loh! Tarik layar ke bawah untuk melihat semuanya!
                  </p>
                </div>

                <div className="w-full space-y-5 max-w-xl">
                  {/* Matahari comparative container */}
                  <div
                    onClick={() => handlePlanetSelect(SUN_DATA)}
                    className={`flex items-center justify-between p-3.5 rounded-2xl cursor-pointer transition-all border ${
                      selectedPlanet.id === "sun"
                        ? "bg-amber-950/30 border-amber-500 shadow-[0_0_15px_rgba(245,158,11,0.15)]"
                        : "bg-slate-900/40 border-white/5 hover:border-white/10 hover:bg-slate-900/60"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-16 h-16 flex items-center justify-center bg-gradient-to-tr from-yellow-300 via-orange-500 to-red-600 rounded-full glow-sun text-2xl shadow-xl">
                        ☀️
                      </div>
                      <div className="text-left">
                        <div className="text-sm font-black flex items-center gap-1.5 text-amber-300">
                          {SUN_DATA.name} <span className="bg-amber-400 text-slate-950 text-[9px] px-1.5 py-0.5 rounded font-black">IBU BINTANG 🌟</span>
                        </div>
                        <p className="text-xs text-slate-400 mt-0.5">Diameter: ~1.392.700 km</p>
                      </div>
                    </div>
                    <div className="text-slate-400 text-[10px] sm:text-xs">Besar Banget! 🍉</div>
                  </div>

                  {/* Rest of the Planets Comparative */}
                  {PLANETS.map((planet) => {
                    const isSelected = selectedPlanet.id === planet.id;
                    // Render comparative width bars to visualize scale
                    const scalePercentage = (planet.realSizeKm / 139820) * 100; // mapped to Jupiter width

                    return (
                      <div
                        key={`compare-${planet.id}`}
                        onClick={() => handlePlanetSelect(planet)}
                        className={`flex flex-col p-4 rounded-2xl cursor-pointer transition-all border gap-2 ${
                          isSelected
                            ? "bg-blue-950/30 border-blue-500 shadow-[0_0_15px_rgba(59,130,246,0.15)]"
                            : "bg-slate-900/40 border-white/5 hover:border-white/10 hover:bg-slate-900/60"
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <span className="text-2xl">{planet.emoji}</span>
                            <div className="text-left">
                              <h4 className="text-sm font-black text-slate-200">{planet.name}</h4>
                              <p className="text-[10px] text-slate-400">Diameter: {planet.realSizeKm.toLocaleString()} km</p>
                            </div>
                          </div>
                          <div className="text-right">
                            <span className="text-[10px] bg-slate-800 text-slate-300 px-2 py-0.5 rounded font-bold">
                              {planet.id === "jupiter" ? "Terbesar Ke-1" : planet.id === "saturn" ? "Terbesar Ke-2" : "Mungil 🧸"}
                            </span>
                          </div>
                        </div>

                        {/* Comparative Visual Bar */}
                        <div className="w-full bg-slate-950 rounded-full h-2 overflow-hidden flex items-center">
                          <div
                            className="h-full rounded-full transition-all duration-500"
                            style={{
                              width: `${Math.max(4, scalePercentage)}%`,
                              backgroundColor: planet.color
                            }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Quick Planet Footer Carousel */}
          <div className="relative z-10 w-full overflow-x-auto pb-1 flex gap-2 scroll-smooth">
            {/* Sun carousel button */}
            <button
              id="carousel-sun"
              onClick={() => handlePlanetSelect(SUN_DATA)}
              className={`flex-shrink-0 flex items-center gap-2 px-3.5 py-2.5 rounded-2xl border text-xs font-black tracking-wide transition-all ${
                selectedPlanet.id === "sun"
                  ? "bg-amber-600/25 border-amber-400 text-amber-200 shadow-lg scale-105"
                  : "bg-slate-900/40 border-white/5 text-slate-400 hover:text-white"
              }`}
            >
              <span>☀️</span>
              <span>{SUN_DATA.name}</span>
            </button>

            {/* Planets Carousel buttons */}
            {PLANETS.map((planet) => (
              <button
                key={`btn-${planet.id}`}
                id={`carousel-${planet.id}`}
                onClick={() => handlePlanetSelect(planet)}
                className={`flex-shrink-0 flex items-center gap-2 px-3.5 py-2.5 rounded-2xl border text-xs font-black tracking-wide transition-all ${
                  selectedPlanet.id === planet.id
                    ? "bg-slate-800 border-white/30 text-white shadow-lg shadow-black/40 scale-105"
                    : "bg-slate-900/40 border-white/5 text-slate-400 hover:text-slate-200 hover:border-white/10"
                }`}
                style={{
                  borderLeftColor: selectedPlanet.id === planet.id ? planet.color : undefined,
                  borderLeftWidth: selectedPlanet.id === planet.id ? "4px" : undefined
                }}
              >
                <span>{planet.emoji}</span>
                <span>{planet.name}</span>
              </button>
            ))}
          </div>

        </div>

        {/* Right Side: Informative Explorer Panel / Detail Sheet for Children */}
        <div id="planet-detail-panel" className="w-full lg:w-[420px] bg-slate-900/85 backdrop-blur-md border-t lg:border-t-0 lg:border-l border-white/10 flex flex-col justify-between overflow-y-auto selection:bg-slate-850 p-4 md:p-6 shadow-2xl relative">
          
          <div className="space-y-6">
            
            {/* Header of Detail */}
            <div className="relative overflow-hidden p-4 rounded-3xl bg-slate-950/60 border border-white/5 flex flex-col gap-3">
              {/* Decorative accent color backdrop glow */}
              <div
                className="absolute -top-10 -right-10 w-28 h-28 rounded-full filter blur-[40px] opacity-40"
                style={{ backgroundColor: selectedPlanet.color }}
              />

              <div className="flex items-center justify-between">
                <span className="text-4xl filter drop-shadow animate-bounce">{selectedPlanet.emoji}</span>
                <span className="text-[10px] font-black uppercase text-slate-400 tracking-widest bg-slate-900 px-2.5 py-1 rounded-xl">
                  {selectedPlanet.id === "sun" ? "Bintang Pusat ☀️" : `PLANET KE-${PLANETS.findIndex(p => p.id === selectedPlanet.id) + 1} 🪐`}
                </span>
              </div>

              <div>
                <h2 className="text-2xl font-black font-display tracking-tight text-white flex items-center gap-2">
                  {selectedPlanet.name}
                  <span className="text-xs text-slate-400 font-bold italic">({selectedPlanet.englishName})</span>
                </h2>
                <p className="text-sm font-bold text-slate-300 mt-1 flex items-center gap-1.5" style={{ color: selectedPlanet.color }}>
                  <Sparkles className="w-3.5 h-3.5 text-yellow-400 animate-spin-slow" />
                  {selectedPlanet.nickname}
                </p>
              </div>

              {/* Speech Synthesis Voice utility triggers */}
              <div className="mt-1 pb-1 flex items-center gap-2">
                {isSpeaking ? (
                  <button
                    onClick={stopReading}
                    className="flex items-center gap-1.5 px-3 py-1.5 bg-red-600 hover:bg-red-500 rounded-xl text-xs font-black text-white hover:scale-105 active:scale-95 transition-all shadow-md shadow-red-900/25"
                  >
                    <VolumeX className="w-3.5 h-3.5" />
                    <span>Hentikan Suara Robot 🔇</span>
                  </button>
                ) : (
                  <button
                    onClick={readOutLoud}
                    className="flex items-center gap-1.5 px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 rounded-xl text-xs font-black text-indigo-100 hover:scale-105 active:scale-95 transition-all shadow-md shadow-indigo-900/25 border border-indigo-400/20"
                  >
                    <Volume2 className="w-3.5 h-3.5 animate-pulse" />
                    <span>Bacakan Untukku 🔊</span>
                  </button>
                )}
              </div>
            </div>

            {/* Quick Stats Grid tailored for kids */}
            <div className="grid grid-cols-2 gap-2 text-left">
              {selectedPlanet.id !== "sun" && (
                <>
                  <div className="bg-slate-950/40 p-2.5 rounded-xl border border-white/5">
                    <span className="text-[10px] text-slate-500 uppercase font-black">Jarak Ke Matahari</span>
                    <p className="text-xs font-bold text-white mt-0.5">
                      {(selectedPlanet as PlanetData).distanceFromSunMillionKm} Juta Km 🛣️
                    </p>
                  </div>
                  <div className="bg-slate-950/40 p-2.5 rounded-xl border border-white/5">
                    <span className="text-[10px] text-slate-500 uppercase font-black">Waktu Rotasi (1 Hari)</span>
                    <p className="text-xs font-bold text-white mt-0.5">
                      {(selectedPlanet as PlanetData).rotationPeriodHours >= 24
                        ? `${Math.round((selectedPlanet as PlanetData).rotationPeriodHours / 24)} Hari Bumi ⏳`
                        : `${(selectedPlanet as PlanetData).rotationPeriodHours} Jam ⚡`}
                    </p>
                  </div>
                  <div className="bg-slate-950/40 p-2.5 rounded-xl border border-white/5">
                    <span className="text-[10px] text-slate-500 uppercase font-black">Jumlah Bulan 🌙</span>
                    <p className="text-xs font-bold text-white mt-0.5">
                      {(selectedPlanet as PlanetData).moonsCount === 0 ? "Tidak ada bulan 🧸" : `${(selectedPlanet as PlanetData).moonsCount} Bulan`}
                    </p>
                  </div>
                </>
              )}
              <div className="bg-slate-950/40 p-2.5 rounded-xl border border-white/5 col-span-1">
                <span className="text-[10px] text-slate-500 uppercase font-black">Suhu Rata-rata</span>
                <p className="text-xs font-bold text-orange-400 mt-0.5 flex items-center gap-1">
                  <Flame className="w-3 h-3 text-red-500 animate-pulse" />
                  {selectedPlanet.temperatureRange}
                </p>
              </div>
            </div>

            {/* Kid Information Tabs Selection */}
            <div className="flex border-b border-white/10 pb-0.5">
              {[
                { id: "about", label: "📝 Tentang Aku", visible: true },
                { id: "facts", label: "💡 Fakta Unik", visible: true },
                { id: "earth-vs", label: "⚖️ Aku vs Bumi", visible: selectedPlanet.id !== "sun" }
              ].map((tab) => {
                if (!tab.visible) return null;
                return (
                  <button
                    key={tab.id}
                    onClick={() => {
                      setActiveTab(tab.id as any);
                      if (soundEnabled) spaceSounds.playCosmicPing(440);
                    }}
                    className={`flex-1 text-center py-2 text-xs font-black tracking-wide border-b-2 transition-all ${
                      activeTab === tab.id
                        ? "border-blue-500 text-white"
                        : "border-transparent text-slate-400 hover:text-slate-200"
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            {/* Tab Descriptions Content */}
            <div className="space-y-4 text-left">
              
              {/* ABOUT TAB */}
              {activeTab === "about" && (
                <div className="space-y-3">
                  <p className="text-sm text-slate-200 leading-relaxed font-semibold bg-slate-950/20 p-4 rounded-2xl border border-white/5">
                    {selectedPlanet.description}
                  </p>
                </div>
              )}

              {/* FUN FACTS TAB */}
              {activeTab === "facts" && (
                <div className="space-y-2">
                  <h4 className="text-xs font-black text-amber-400 tracking-wider flex items-center gap-1 uppercase">
                    <Sparkles className="w-3.5 h-3.5 text-amber-500" /> Tahukah Kamu?
                  </h4>
                  <div className="space-y-2">
                    {selectedPlanet.funFacts.map((fact, idx) => (
                      <div
                        key={idx}
                        className="flex gap-2.5 p-3 rounded-xl bg-slate-950/40 border-l-4 border-yellow-500 text-xs font-semibold leading-relaxed text-slate-200"
                      >
                        <span className="text-amber-400 font-black">{idx + 1}.</span>
                        <p>{fact}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* COMPARISONS VS EARTH */}
              {activeTab === "earth-vs" && selectedPlanet.id !== "sun" && (
                <div className="space-y-3.5">
                  <h4 className="text-xs font-black text-cyan-400 tracking-wider uppercase">
                    ⚖️ Perbedaan Seru dengan Rumah Kita (Bumi)
                  </h4>
                  
                  <div className="space-y-3 text-xs">
                    {/* Size Comparer bubble */}
                    <div className="bg-slate-950/50 p-3 rounded-2xl border border-white/5 space-y-1">
                      <span className="font-black text-slate-400 block uppercase text-[10px]">Ukuran Tubuh</span>
                      <p className="text-slate-200 leading-relaxed mt-0.5">{(selectedPlanet as PlanetData).comparisons.size}</p>
                    </div>

                    {/* Temp Comparer bubble */}
                    <div className="bg-slate-950/50 p-3 rounded-2xl border border-white/5 space-y-1">
                      <span className="font-black text-slate-400 block uppercase text-[10px]">Keadaan Suhu</span>
                      <p className="text-slate-200 leading-relaxed mt-0.5">{(selectedPlanet as PlanetData).comparisons.temperature}</p>
                    </div>

                    {/* Day length bubble */}
                    <div className="bg-slate-950/50 p-3 rounded-2xl border border-white/5 space-y-1">
                      <span className="font-black text-slate-400 block uppercase text-[10px]">Lama Satu Hari</span>
                      <p className="text-slate-200 leading-relaxed mt-0.5">{(selectedPlanet as PlanetData).comparisons.dayLength}</p>
                    </div>
                  </div>
                </div>
              )}

            </div>

          </div>

          {/* Call-to-action button ask AI */}
          <div className="mt-8 border-t border-white/10 pt-4 flex flex-col gap-3">
            <div className="flex items-center gap-3 bg-slate-950/50 p-3 rounded-2xl border border-white/5">
              <div className="w-10 h-10 rounded-full bg-blue-600 flex items-center justify-center text-lg animate-bounce shadow">
                🤖
              </div>
              <div className="text-left flex-1">
                <h4 className="text-xs font-black text-slate-200">Ingin Menguak Rahasia Lebih Detik?</h4>
                <p className="text-[10px] text-slate-400 mt-0.5">Mari berbincang asyik dengan Robot Cosmo!</p>
              </div>
              <button
                onClick={() => {
                  setShowChat(true);
                  if (soundEnabled) spaceSounds.playCosmicPing(523);
                }}
                className="px-3 py-1.5 bg-blue-600 hover:bg-blue-500 active:scale-95 text-white font-black text-[10px] rounded-xl tracking-wide transition-all"
              >
                TANYA
              </button>
            </div>
          </div>

        </div>

      </main>

      {/* Quiz Modal / Container Overlay */}
      {showQuiz && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-space-card w-full max-w-lg border border-yellow-500/30 rounded-3xl p-5 md:p-6 shadow-[0_0_50px_rgba(234,179,8,0.15)] flex flex-col gap-4 text-center">
            
            {/* Header */}
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <div className="flex items-center gap-2">
                <Trophy className="w-6 h-6 text-yellow-400" />
                <h3 className="text-lg font-black text-yellow-300">Asah Otak Antariksa Cilik 🚀</h3>
              </div>
              <button
                onClick={() => {
                  setShowQuiz(false);
                  restartQuiz();
                }}
                className="text-slate-400 hover:text-white font-black text-xs px-2.5 py-1 bg-slate-800 rounded-lg"
              >
                Keluar ✕
              </button>
            </div>

            {/* Quiz Not Finished active state */}
            {!quizFinished ? (
              <div className="space-y-4">
                {/* Question progress counter bar */}
                <div className="w-full flex justify-between items-center text-xs text-slate-400">
                  <span>Pertanyaan {quizIndex + 1} dari {SPACE_QUIZ.length}</span>
                  <span className="font-extrabold text-yellow-400">Skor Saat Ini: {quizScore} ⭐</span>
                </div>
                <div className="w-full bg-slate-900 h-2 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-yellow-500 transition-all duration-300"
                    style={{ width: `${((quizIndex) / SPACE_QUIZ.length) * 100}%` }}
                  />
                </div>

                {/* Question Text */}
                <div className="bg-slate-950/60 p-4 rounded-2xl border border-white/5 text-slate-200 text-sm font-black leading-relaxed text-left">
                  {SPACE_QUIZ[quizIndex].question}
                </div>

                {/* Question Options */}
                <div className="grid grid-cols-1 gap-2 text-left">
                  {SPACE_QUIZ[quizIndex].options.map((option, idx) => {
                    const isSelected = selectedQuizOption === idx;
                    const isCorrectOption = idx === SPACE_QUIZ[quizIndex].correctAnswerIndex;
                    
                    let buttonStyle = "bg-slate-900/60 border-white/5 text-slate-300 hover:bg-slate-800 hover:text-white";
                    
                    if (selectedQuizOption !== null) {
                      if (isCorrectOption) {
                        buttonStyle = "bg-emerald-600/30 border-emerald-400 text-emerald-200 font-extrabold";
                      } else if (isSelected) {
                        buttonStyle = "bg-red-600/30 border-red-400 text-red-200 font-extrabold";
                      } else {
                        buttonStyle = "bg-slate-900/10 border-transparent text-slate-500 pointer-events-none";
                      }
                    }

                    return (
                      <button
                        key={idx}
                        onClick={() => handleQuizAnswer(idx)}
                        disabled={selectedQuizOption !== null}
                        className={`p-3.5 rounded-2xl border transition-all duration-200 text-xs font-semibold flex items-center justify-between ${buttonStyle}`}
                      >
                        <span>{option}</span>
                        {selectedQuizOption !== null && isCorrectOption && <span className="text-xs text-emerald-400">✓ Betul!</span>}
                        {selectedQuizOption !== null && isSelected && !isCorrectOption && <span className="text-xs text-red-400">✕ Salah</span>}
                      </button>
                    );
                  })}
                </div>

                {/* Answer Explanation */}
                {quizExplanation && (
                  <div className="p-3.5 rounded-2xl bg-slate-900 text-xs font-semibold leading-relaxed text-slate-300 border border-slate-700/50 text-left animate-fade-in space-y-1">
                    <span className="font-black text-amber-400 uppercase block text-[10px]">Penjelasan Cosmo:</span>
                    <p>{quizExplanation}</p>
                  </div>
                )}

                {/* Next button */}
                {selectedQuizOption !== null && (
                  <button
                    onClick={handleNextQuizQuestion}
                    className="w-full mt-2 py-3 bg-gradient-to-r from-yellow-500 to-amber-600 hover:from-yellow-400 hover:to-amber-500 text-slate-950 font-black rounded-2xl text-xs tracking-wider shadow-lg active:scale-95 transition-all flex items-center justify-center gap-1.5"
                  >
                    <span>{quizIndex < SPACE_QUIZ.length - 1 ? "LANJUTKAN PETUALANGAN" : "LIHAT PENCAPAIAN AKHIR"}</span>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                )}
              </div>
            ) : (
              /* High Score Showcase */
              <div className="space-y-6 py-4 animate-scale-up text-left">
                <div className="flex flex-col items-center justify-center text-center gap-3">
                  <div className="w-20 h-20 bg-yellow-500/20 border-2 border-yellow-400 rounded-full flex items-center justify-center text-4xl animate-bounce">
                    🏆
                  </div>
                  <div>
                    <h4 className="text-xl font-black text-yellow-300">Selamat, Kamu Hebat! 🎉</h4>
                    <p className="text-xs text-slate-300 mt-1">Kamu telah menyelesaikan Kuis Asah Otak Tata Surya.</p>
                  </div>
                </div>

                <div className="bg-slate-950/60 p-4 rounded-3xl border border-white/5 space-y-3.5">
                  <div className="flex items-center justify-between font-black text-sm text-slate-200">
                    <span>Skor Kamu:</span>
                    <span className="text-yellow-400 text-lg">{quizScore} / 100 Poin</span>
                  </div>

                  <div className="bg-slate-900 border border-white/5 p-3 rounded-2xl flex items-center gap-3">
                    <span className="text-2xl">🤖</span>
                    <p className="text-xs font-semibold text-slate-300 italic">
                      {quizScore >= 80 
                        ? '"Luar biasa! Kamu resmi menjadi Kapten Pengamat Bintang Kehormatan di Stasiun Luar Angkasaku!" - Cosmo'
                        : '"Keren sekali belajarnya! Dengan sedikit petualangan lagi, kamu akan segera mengenali seluruh bintang di galaksi!" - Cosmo'}
                    </p>
                  </div>
                </div>

                <div className="flex gap-2.5">
                  <button
                    onClick={restartQuiz}
                    className="flex-1 py-3 bg-slate-800 hover:bg-slate-700 text-white font-black rounded-2xl text-xs tracking-wider transition-all flex items-center justify-center gap-2"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>ULANGI KUIS</span>
                  </button>
                  <button
                    onClick={() => {
                      setShowQuiz(false);
                      restartQuiz();
                    }}
                    className="flex-1 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-black rounded-2xl text-xs tracking-wider transition-all flex items-center justify-center"
                  >
                    KEMBALI KE PETA
                  </button>
                </div>
              </div>
            )}

          </div>
        </div>
      )}

      {/* Chat Drawers Modal (Tanya Cosmo AI Chatbox) */}
      {showChat && (
        <div className="fixed inset-y-0 right-0 z-50 w-full sm:w-[480px] bg-slate-950/95 backdrop-blur-lg border-l border-white/10 flex flex-col justify-between shadow-[0_0_60px_rgba(30,144,255,0.2)] animate-slide-in">
          
          {/* Header of Drawer */}
          <div className="p-4 border-b border-white/10 flex items-center justify-between bg-slate-900">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-blue-600 flex items-center justify-center text-lg shadow-lg shadow-blue-500/20">
                🤖
              </div>
              <div className="text-left">
                <div className="flex items-center gap-1.5">
                  <h3 className="text-sm font-black text-white">Cosmo Robot AI</h3>
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                </div>
                <p className="text-[10px] text-slate-400">Siap menjelaskan keajaiban angkasa cilik!</p>
              </div>
            </div>
            
            <button
              onClick={() => {
                setShowChat(false);
                if (soundEnabled) spaceSounds.playCosmicPing(330);
              }}
              className="px-3 py-1.5 bg-slate-800/80 hover:bg-slate-700 text-slate-300 hover:text-white rounded-xl text-xs font-black transition-all"
            >
              Tutup ✕
            </button>
          </div>

          {/* Context Banner */}
          <div className="bg-blue-950/40 p-2.5 px-4 text-left border-b border-blue-900/30 flex items-center justify-between gap-1.5">
            <div className="flex items-center gap-1.5">
              <Info className="w-3.5 h-3.5 text-blue-400" />
              <span className="text-[10px] text-blue-200 font-semibold">
                Konteks Aktif: <strong className="text-white font-extrabold">{selectedPlanet.name} ({selectedPlanet.emoji})</strong>
              </span>
            </div>
            <span className="text-[9px] text-slate-500 italic">Bahasa Indonesia Utama</span>
          </div>

          {/* Message Area */}
          <div className="flex-1 p-4 overflow-y-auto space-y-4">
            {chatMessages.map((msg, idx) => {
              const isCosmo = msg.role === "cosmo";
              
              return (
                <div
                  key={idx}
                  className={`flex gap-3 text-sm leading-relaxed text-left ${
                    isCosmo ? "justify-start" : "justify-end"
                  }`}
                >
                  {isCosmo && (
                    <div className="w-7 h-7 rounded-lg bg-indigo-600 flex-shrink-0 flex items-center justify-center text-sm shadow">
                      🤖
                    </div>
                  )}

                  <div
                    className={`p-3.5 rounded-2xl max-w-[85%] font-semibold shadow-md whitespace-pre-line border text-xs leading-relaxed ${
                      isCosmo
                        ? "bg-slate-900 border-white/5 text-slate-200 rounded-tl-none"
                        : "bg-blue-600 border-blue-500 text-white rounded-tr-none"
                    }`}
                  >
                    {msg.content}
                  </div>
                </div>
              );
            })}

            {/* Simulated typing dot effect */}
            {isTyping && (
              <div className="flex gap-3 justify-start items-center">
                <div className="w-7 h-7 rounded-lg bg-indigo-600 flex-shrink-0 flex items-center justify-center text-sm">
                  🤖
                </div>
                <div className="bg-slate-900 p-3.5 rounded-2xl border border-white/5 rounded-tl-none flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-slate-400 animate-bounce" style={{ animationDelay: "0s" }} />
                  <span className="w-1.5 h-1.5 rounded-full bg-slate-400 animate-bounce" style={{ animationDelay: "0.2s" }} />
                  <span className="w-1.5 h-1.5 rounded-full bg-slate-400 animate-bounce" style={{ animationDelay: "0.4s" }} />
                </div>
              </div>
            )}

            <div ref={chatBottomRef} />
          </div>

          {/* Quick interactive questions pool for kids click ease */}
          <div className="p-3 bg-slate-900/80 border-t border-white/5 text-left max-h-[140px] overflow-y-auto flex flex-col gap-1.5">
            <span className="text-[9px] uppercase tracking-wide font-black text-slate-400 block pl-1">Pertanyaan Pintas Anak-Anak 💡:</span>
            <div className="flex flex-wrap gap-1">
              {[
                `Kenapa ${selectedPlanet.name} istimewa?`,
                "Berapa lama kalau naik roket ke sana?",
                "Ada alien atau monster tidak di sana?",
                "Mengapa Saturnus memiliki cincin?"
              ].map((q, idx) => (
                <button
                  key={idx}
                  onClick={() => askCosmoSuggestion(q)}
                  className="px-2.5 py-1 bg-slate-950/70 border border-white/5 rounded-xl text-[10px] font-bold text-slate-300 hover:text-white hover:bg-slate-850 hover:border-blue-400/30 transition-all cursor-pointer"
                >
                  {q}
                </button>
              ))}
            </div>
          </div>

          {/* Message Input Form */}
          <form
            id="chat-form"
            onSubmit={handleSendMessage}
            className="p-4 border-t border-white/10 bg-slate-900 flex gap-2"
          >
            <input
              type="text"
              value={userInput}
              onChange={(e) => setUserInput(e.target.value)}
              placeholder="Tanya apa saja kepada Cosmo..."
              className="flex-1 bg-slate-950 border border-white/10 rounded-xl px-4 py-2.5 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500 placeholder-slate-500"
              disabled={isTyping}
            />
            <button
              type="submit"
              disabled={isTyping || !userInput.trim()}
              className="px-4 py-2.5 bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white font-black text-xs rounded-xl tracking-wide shadow transition-all active:scale-95 flex items-center justify-center gap-1.5"
            >
              <span>Kirim</span>
              <Send className="w-3.5 h-3.5" />
            </button>
          </form>

        </div>
      )}

      {/* Styled Footer */}
      <footer className="mt-auto border-t border-white/5 py-4 px-4 bg-slate-950/90 text-center text-xs text-slate-500 flex flex-col sm:flex-row items-center justify-between gap-2 relative z-10">
        <p className="flex items-center gap-1">
          Made with 💙 by AI Studio Build for Astro-Kids 🪐
        </p>
        <p className="items-center gap-1 hidden sm:flex">
          Poros Rotasi Berdasarkan Perbandingan Waktu Angkasa Nyata
        </p>
      </footer>
    </div>
  );
}
