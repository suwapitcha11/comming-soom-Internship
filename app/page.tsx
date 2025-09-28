"use client";

import { useState, useEffect, useRef, useCallback } from 'react';

interface TimeLeft {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}

interface MousePosition {
  x: number;
  y: number;
}

interface Particle {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
}

export default function ComingSoon() {
  const [timeLeft, setTimeLeft] = useState<TimeLeft>({
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0
  });

  const [mousePos, setMousePos] = useState<MousePosition>({ x: 0, y: 0 });
  const [particles, setParticles] = useState<Particle[]>([]);
  const [theme, setTheme] = useState<'blue' | 'purple' | 'green'>('blue');
  const [showNotification, setShowNotification] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const particleIdRef = useRef(0);

  const targetDate = new Date('2025-10-03T00:00:00').getTime();

  // Theme configurations
  const themes = {
    blue: {
      primary: 'from-blue-600 via-sky-600 to-blue-700',
      secondary: 'from-blue-500 to-sky-500',
      accent: 'from-blue-300 to-sky-400',
      bg: 'from-amber-50 via-white to-yellow-100',
      sparkle: 'from-blue-300 to-sky-400'
    },
    purple: {
      primary: 'from-purple-600 via-violet-600 to-purple-700',
      secondary: 'from-purple-500 to-violet-500',
      accent: 'from-purple-300 to-violet-400',
      bg: 'from-purple-50 via-white to-pink-100',
      sparkle: 'from-purple-300 to-violet-400'
    },
    green: {
      primary: 'from-emerald-600 via-teal-600 to-emerald-700',
      secondary: 'from-emerald-500 to-teal-500',
      accent: 'from-emerald-300 to-teal-400',
      bg: 'from-emerald-50 via-white to-teal-100',
      sparkle: 'from-emerald-300 to-teal-400'
    }
  };

  const currentTheme = themes[theme];

  // Mouse tracking
  const handleMouseMove = useCallback((e: MouseEvent) => {
    setMousePos({ x: e.clientX, y: e.clientY });
    
    // Create particles on mouse move
    if (Math.random() < 0.3) {
      const newParticle: Particle = {
        id: particleIdRef.current++,
        x: e.clientX,
        y: e.clientY,
        vx: (Math.random() - 0.5) * 4,
        vy: (Math.random() - 0.5) * 4,
        life: 60,
        maxLife: 60
      };
      setParticles(prev => [...prev.slice(-20), newParticle]);
    }
  }, []);

  // Sound effect
  const playSound = () => {
    // Create a simple beep sound using Web Audio API
    const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();
    
    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);
    
    oscillator.frequency.setValueAtTime(800, audioContext.currentTime);
    oscillator.frequency.exponentialRampToValueAtTime(400, audioContext.currentTime + 0.1);
    
    gainNode.gain.setValueAtTime(0.1, audioContext.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.1);
    
    oscillator.start(audioContext.currentTime);
    oscillator.stop(audioContext.currentTime + 0.1);
  };

  useEffect(() => {
    document.addEventListener('mousemove', handleMouseMove);
    return () => document.removeEventListener('mousemove', handleMouseMove);
  }, [handleMouseMove]);

  // Particle animation
  useEffect(() => {
    const animateParticles = () => {
      setParticles(prev => 
        prev.map(particle => ({
          ...particle,
          x: particle.x + particle.vx,
          y: particle.y + particle.vy,
          life: particle.life - 1
        })).filter(particle => particle.life > 0)
      );
    };

    const interval = setInterval(animateParticles, 16);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const timer = setInterval(() => {
      const now = new Date().getTime();
      const distance = targetDate - now;

      if (distance > 0) {
        setTimeLeft({
          days: Math.floor(distance / (1000 * 60 * 60 * 24)),
          hours: Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)),
          minutes: Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60)),
          seconds: Math.floor((distance % (1000 * 60)) / 1000)
        });
        
        // Show notification when less than 7 days left
        if (Math.floor(distance / (1000 * 60 * 60 * 24)) <= 7 && !showNotification) {
          setShowNotification(true);
        }
      }
    }, 1000);

    return () => clearInterval(timer);
  }, [targetDate, showNotification]);

  // Generate sparkle positions
  const sparkles = Array.from({ length: 50 }, (_, i) => ({
    id: i,
    left: Math.random() * 100,
    top: Math.random() * 100,
    animationDelay: Math.random() * 4,
    animationDuration: 2 + Math.random() * 2
  }));

  // Calculate progress percentage
  const startDate = new Date('2024-01-01').getTime();
  const totalDuration = targetDate - startDate;
  const elapsed = new Date().getTime() - startDate;
  const progressPercentage = Math.max(10, Math.min(90, (elapsed / totalDuration) * 100));

  return (
    <div className={`min-h-screen relative overflow-hidden bg-gradient-to-br ${currentTheme.bg} transition-all duration-1000`}>
      
      {/* Mouse follower effect */}
      <div 
        className="fixed w-6 h-6 pointer-events-none z-50 mix-blend-difference"
        style={{
          left: mousePos.x - 12,
          top: mousePos.y - 12,
          transition: 'all 0.1s ease-out'
        }}
      >
        <div className="w-full h-full bg-white rounded-full opacity-80" />
      </div>

      {/* Particle system */}
      {particles.map(particle => (
        <div
          key={particle.id}
          className="fixed w-2 h-2 bg-gradient-to-r from-white to-blue-300 rounded-full pointer-events-none z-40"
          style={{
            left: particle.x,
            top: particle.y,
            opacity: particle.life / particle.maxLife,
            transform: `scale(${particle.life / particle.maxLife})`
          }}
        />
      ))}

      {/* Notification */}
      {showNotification && (
        <div className="fixed top-4 right-4 z-50 bg-gradient-to-r from-orange-400 to-red-500 text-white px-6 py-3 rounded-full shadow-lg animate-bounce">
          <div className="flex items-center space-x-2">
            <span className="text-lg">🔥</span>
            <span className="font-semibold">เหลือเวลาไม่มาก!</span>
            <button 
              onClick={() => setShowNotification(false)}
              className="ml-2 text-white hover:text-gray-200"
            >
              ✕
            </button>
          </div>
        </div>
      )}

      {/* Theme switcher */}
      <div className="fixed top-4 left-4 z-50 flex space-x-2">
        {(['blue', 'purple', 'green'] as const).map((themeOption) => (
          <button
            key={themeOption}
            onClick={() => {
              setTheme(themeOption);
              playSound();
            }}
            className={`w-8 h-8 rounded-full border-2 border-white shadow-lg transition-all duration-300 hover:scale-110 ${
              theme === themeOption ? 'ring-4 ring-white/50' : ''
            }`}
            style={{
              background: themeOption === 'blue' ? 'linear-gradient(45deg, #3b82f6, #0ea5e9)' :
                         themeOption === 'purple' ? 'linear-gradient(45deg, #8b5cf6, #a855f7)' :
                         'linear-gradient(45deg, #10b981, #14b8a6)'
            }}
          />
        ))}
      </div>

      {/* Animated Sparkles Background */}
      <div className="absolute inset-0">
        {sparkles.map((sparkle) => (
          <div
            key={sparkle.id}
            className={`absolute w-2 h-2 bg-gradient-to-r ${currentTheme.sparkle} rounded-full animate-pulse opacity-70`}
            style={{
              left: `${sparkle.left}%`,
              top: `${sparkle.top}%`,
              animationDelay: `${sparkle.animationDelay}s`,
              animationDuration: `${sparkle.animationDuration}s`
            }}
          />
        ))}
        
        {/* Larger floating sparkles */}
        {Array.from({ length: 20 }, (_, i) => (
          <div
            key={`large-${i}`}
            className="absolute animate-bounce opacity-40"
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
              animationDelay: `${Math.random() * 3}s`,
              animationDuration: `${3 + Math.random() * 2}s`
            }}
          >
            <div className={`w-4 h-4 bg-gradient-to-r ${currentTheme.accent} rounded-full blur-sm`} />
          </div>
        ))}
      </div>

      {/* Floating gradient orbs */}
      <div className={`absolute top-20 left-20 w-72 h-72 bg-gradient-to-r ${currentTheme.accent}/30 rounded-full blur-3xl animate-pulse`} />
      <div className={`absolute bottom-20 right-20 w-96 h-96 bg-gradient-to-r ${currentTheme.accent}/20 rounded-full blur-3xl animate-pulse`} style={{ animationDelay: '1s' }} />
      <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-80 h-80 bg-gradient-to-r from-white/40 to-white/20 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '2s' }} />
      
      {/* Complementary orange accents */}
      <div className="absolute top-40 right-40 w-48 h-48 bg-gradient-to-r from-orange-200/20 to-amber-300/20 rounded-full blur-2xl animate-pulse" style={{ animationDelay: '0.5s' }} />
      <div className="absolute bottom-40 left-40 w-64 h-64 bg-gradient-to-r from-amber-200/15 to-orange-300/15 rounded-full blur-2xl animate-pulse" style={{ animationDelay: '1.5s' }} />

      {/* Main Content */}
      <div className="relative z-10 flex flex-col items-center justify-center min-h-screen px-4 text-center">
        <div className="max-w-4xl mx-auto">
          
          {/* Header Badge */}
          <div className={`inline-flex items-center px-6 py-2 mb-8 bg-gradient-to-r ${currentTheme.accent}/20 rounded-full border border-current/20 backdrop-blur-sm hover:scale-105 transition-transform duration-300`}>
            <div className={`w-2 h-2 bg-gradient-to-r ${currentTheme.secondary} rounded-full animate-pulse mr-3`} />
            <span className={`bg-gradient-to-r ${currentTheme.primary} bg-clip-text text-transparent font-medium text-sm tracking-wide`}>Coming Soon</span>
          </div>

          {/* Main Title */}
          <h1 className={`text-6xl md:text-8xl font-bold mb-6 bg-gradient-to-r ${currentTheme.primary} bg-clip-text text-transparent leading-tight hover:scale-105 transition-transform duration-500 cursor-default`}>
            ฝึกสหกิจศึกษา
          </h1>
          
          {/* Subtitle */}
          <p className="text-xl md:text-2xl text-gray-600 mb-4 max-w-2xl mx-auto leading-relaxed">
            การฝึกประสบการณ์วิชาชีพที่จะเปิดโลกใหม่ให้คุณ
          </p>
          
          <p className={`text-lg bg-gradient-to-r ${currentTheme.primary} bg-clip-text text-transparent font-medium mb-12`}>
            จะเสร็จสิ้นในวันที่ 3 ตุลาคม 2025
          </p>

          {/* Countdown Timer */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-8 mb-12 max-w-2xl mx-auto">
            {[
              { value: timeLeft.days, label: 'วัน', unit: 'Days' },
              { value: timeLeft.hours, label: 'ชั่วโมง', unit: 'Hours' },
              { value: timeLeft.minutes, label: 'นาที', unit: 'Minutes' },
              { value: timeLeft.seconds, label: 'วินาที', unit: 'Seconds' }
            ].map((item, index) => (
              <div
                key={index}
                className="group bg-white/60 backdrop-blur-sm rounded-2xl p-4 md:p-6 border border-current/20 shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-110 hover:border-orange-300/50 cursor-pointer"
                onClick={playSound}
              >
                <div className={`text-3xl md:text-5xl font-bold bg-gradient-to-r ${currentTheme.primary} bg-clip-text text-transparent mb-2 group-hover:scale-110 transition-transform duration-300`}>
                  {String(item.value).padStart(2, '0')}
                </div>
                <div className="text-sm md:text-base text-gray-600 font-medium">
                  {item.label}
                </div>
                <div className={`text-xs bg-gradient-to-r ${currentTheme.secondary} bg-clip-text text-transparent uppercase tracking-wide mt-1`}>
                  {item.unit}
                </div>
              </div>
            ))}
          </div>

          {/* Progress Bar */}
          <div className="max-w-md mx-auto mb-12 group">
            <div className="bg-white/40 rounded-full h-4 backdrop-blur-sm border border-current/20 overflow-hidden">
              <div 
                className={`bg-gradient-to-r ${currentTheme.secondary} h-full rounded-full transition-all duration-1000 relative overflow-hidden group-hover:animate-pulse`}
                style={{ 
                  width: `${progressPercentage}%` 
                }}
              >
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/40 to-transparent animate-pulse" />
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-orange-200/60 to-transparent animate-pulse" style={{ animationDelay: '0.5s' }} />
              </div>
            </div>
            <div className="flex justify-between items-center mt-2">
              <p className="text-sm text-gray-500">ความคืบหน้าสู่วันสำเร็จการศึกษา</p>
              <p className={`text-sm font-semibold bg-gradient-to-r ${currentTheme.primary} bg-clip-text text-transparent`}>
                {Math.round(progressPercentage)}%
              </p>
            </div>
          </div>

          {/* Call to Action */}
          <div className="space-y-4 mb-8">
            <button 
              onClick={() => {
                playSound();
                // Add ripple effect
                const button = document.activeElement as HTMLElement;
                button?.classList.add('animate-ping');
                setTimeout(() => button?.classList.remove('animate-ping'), 600);
              }}
              className={`group inline-flex items-center px-8 py-4 bg-gradient-to-r ${currentTheme.secondary} text-white font-semibold rounded-full hover:shadow-orange-200/50 transform hover:scale-110 transition-all duration-300 shadow-lg hover:shadow-2xl relative overflow-hidden`}
            >
              <div className="absolute inset-0 bg-gradient-to-r from-white/0 via-white/20 to-white/0 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-700" />
              <span>เตรียมพร้อมสำหรับการฝึกงาน</span>
              <svg className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10.293 3.293a1 1 0 011.414 0l6 6a1 1 0 010 1.414l-6 6a1 1 0 01-1.414-1.414L14.586 11H3a1 1 0 110-2h11.586l-4.293-4.293a1 1 0 010-1.414z" clipRule="evenodd" />
              </svg>
            </button>
            
            {/* Social Share Buttons */}
            <div className="flex justify-center space-x-4 mt-6">
              {[
                { name: 'Facebook', icon: '📘', color: 'from-blue-600 to-blue-700' },
                { name: 'Twitter', icon: '🐦', color: 'from-sky-400 to-sky-600' },
                { name: 'Line', icon: '💬', color: 'from-green-500 to-green-600' }
              ].map((social) => (
                <button
                  key={social.name}
                  onClick={() => {
                    playSound();
                    // Simulate share functionality
                    navigator.share?.({
                      title: 'ฝึกสหกิจศึกษา - Coming Soon',
                      text: 'เตรียมพร้อมสำหรับการฝึกงานที่จะเปลี่ยนแปลงอนาคต!',
                      url: window.location.href
                    }).catch(() => {
                      // Fallback for browsers that don't support Web Share API
                      navigator.clipboard.writeText(window.location.href);
                    });
                  }}
                  className={`w-12 h-12 bg-gradient-to-r ${social.color} rounded-full flex items-center justify-center text-white hover:scale-110 transition-all duration-300 shadow-lg hover:shadow-xl`}
                  title={`Share on ${social.name}`}
                >
                  <span className="text-lg">{social.icon}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Footer Message */}
          <div className="mt-8 p-6 bg-white/30 backdrop-blur-sm rounded-2xl border border-current/20 max-w-xl mx-auto hover:border-orange-300/50 transition-all duration-300 hover:scale-105 group">
            <p className="text-gray-600 leading-relaxed">
              <span className={`bg-gradient-to-r ${currentTheme.primary} bg-clip-text text-transparent font-semibold group-hover:scale-105 transition-transform duration-300 inline-block`}>💼 เตรียมตัวให้พร้อม</span><br />
              ประสบการณ์การทำงานจริงที่จะเปลี่ยนแปลงอนาคตของคุณ
            </p>
          </div>
        </div>
      </div>

      {/* Animated CSS */}
    </div>
  );
}