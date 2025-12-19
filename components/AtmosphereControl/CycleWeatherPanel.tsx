// components/AtmosphereControl/CycleWeatherPanel.tsx - Time and Weather effects

import React, { FC, useState, useEffect } from 'react';

type TimeOfDay = 'dawn' | 'day' | 'dusk' | 'night';
type Weather = 'clear' | 'rain' | 'snow' | 'fog' | 'storm';
type Season = 'spring' | 'summer' | 'autumn' | 'winter';

interface AtmosphereState {
  timeOfDay: TimeOfDay;
  weather: Weather;
  season: Season;
  intensity: number; // 0-100 for weather intensity
}

const CycleWeatherPanel: FC<{ onClose?: () => void }> = ({ onClose }) => {
  const [atmosphere, setAtmosphere] = useState<AtmosphereState>({
    timeOfDay: 'day',
    weather: 'clear',
    season: 'summer',
    intensity: 50,
  });

  const [autoMode, setAutoMode] = useState(false);
  const [autoTime, setAutoTime] = useState(0);

  // Auto-cycle time
  useEffect(() => {
    if (!autoMode) return;
    const interval = setInterval(() => {
      setAutoTime((t) => (t + 1) % 100);
    }, 1000);
    return () => clearInterval(interval);
  }, [autoMode]);

  // Update time based on auto mode
  useEffect(() => {
    if (!autoMode) return;
    const timeMap: Record<number, TimeOfDay> = {};
    const times: TimeOfDay[] = ['dawn', 'day', 'dusk', 'night'];
    times.forEach((time, idx) => {
      timeMap[Math.floor((idx * 100) / 4)] = time;
    });

    const nearestTime = times[Math.floor((autoTime / 100) * 4)];
    if (nearestTime) {
      setAtmosphere((prev) => ({ ...prev, timeOfDay: nearestTime }));
    }
  }, [autoTime, autoMode]);

  const getTimeColor = (time: TimeOfDay): string => {
    const colors = {
      dawn: 'from-orange-900 to-orange-400',
      day: 'from-blue-400 to-cyan-300',
      dusk: 'from-purple-600 to-pink-400',
      night: 'from-gray-900 to-blue-900',
    };
    return colors[time];
  };

  const getWeatherIcon = (weather: Weather): string => {
    const icons = {
      clear: '☀️',
      rain: '🌧️',
      snow: '❄️',
      fog: '🌫️',
      storm: '⛈️',
    };
    return icons[weather];
  };

  const getSeasonColor = (season: Season): string => {
    const colors = {
      spring: 'border-green-400 bg-green-900/20',
      summer: 'border-yellow-400 bg-yellow-900/20',
      autumn: 'border-orange-400 bg-orange-900/20',
      winter: 'border-blue-200 bg-blue-900/20',
    };
    return colors[season];
  };

  return (
    <div className="w-full h-full bg-gradient-to-b from-[#1a1a2e] to-[#0f3460] rounded-lg overflow-hidden flex flex-col">
      <div className="bg-gradient-to-r from-[#e94560] to-[#ff6b7a] p-4 flex justify-between items-center">
        <h2 className="text-2xl font-bold text-white">🌍 Atmosphere Control 🌍</h2>
        {onClose && (
          <button
            onClick={onClose}
            className="px-3 py-1 bg-white/20 hover:bg-white/40 text-white font-bold rounded"
          >
            ✕
          </button>
        )}
      </div>

      <div className="flex-1 overflow-y-auto p-6 space-y-6">
        {/* Sky Preview */}
        <div
          className={`w-full h-32 rounded-lg bg-gradient-to-b ${getTimeColor(
            atmosphere.timeOfDay
          )} border-4 border-[#00171f] shadow-lg relative overflow-hidden`}
        >
          {/* Stars for night */}
          {atmosphere.timeOfDay === 'night' && (
            <>
              <div className="absolute top-4 left-8 text-2xl opacity-70">⭐</div>
              <div className="absolute top-8 right-12 text-lg opacity-70">✨</div>
              <div className="absolute bottom-8 left-1/4 text-xl opacity-70">⭐</div>
            </>
          )}

          {/* Sun/Moon */}
          <div className="absolute inset-0 flex items-start justify-center pt-4">
            {atmosphere.timeOfDay === 'night' ? (
              <span className="text-6xl">🌙</span>
            ) : (
              <span className="text-6xl">☀️</span>
            )}
          </div>

          {/* Weather Effect */}
          <div className="absolute inset-0 flex items-center justify-center text-5xl opacity-40">
            {getWeatherIcon(atmosphere.weather)}
          </div>
        </div>

        {/* Time of Day Controls */}
        <div className="bg-[#1a1a2e] border-2 border-[#e94560] rounded-lg p-4">
          <h3 className="text-lg font-bold text-[#e0e1dd] mb-4">⏰ Time of Day</h3>

          <div className="grid grid-cols-4 gap-2 mb-4">
            {(['dawn', 'day', 'dusk', 'night'] as TimeOfDay[]).map((time) => (
              <button
                key={time}
                onClick={() => {
                  setAtmosphere((prev) => ({ ...prev, timeOfDay: time }));
                  setAutoMode(false);
                }}
                className={`py-2 rounded font-bold border-2 transition ${
                  atmosphere.timeOfDay === time
                    ? 'bg-[#e94560] text-white border-[#e94560]'
                    : 'bg-[#0f3460] text-[#7ea8d8] border-[#00171f] hover:border-[#e94560]'
                }`}
              >
                {time.charAt(0).toUpperCase() + time.slice(1)}
              </button>
            ))}
          </div>

          <label className="flex items-center gap-2 text-[#7ea8d8]">
            <input
              type="checkbox"
              checked={autoMode}
              onChange={(e) => setAutoMode(e.target.checked)}
              className="cursor-pointer"
            />
            <span>Auto-cycle</span>
          </label>
        </div>

        {/* Weather Controls */}
        <div className="bg-[#1a1a2e] border-2 border-[#00ff88] rounded-lg p-4">
          <h3 className="text-lg font-bold text-[#00ff88] mb-4">🌦️ Weather</h3>

          <div className="grid grid-cols-5 gap-2 mb-4">
            {(['clear', 'rain', 'snow', 'fog', 'storm'] as Weather[]).map((weather) => (
              <button
                key={weather}
                onClick={() => setAtmosphere((prev) => ({ ...prev, weather }))}
                className={`py-2 rounded font-bold border-2 transition text-sm ${
                  atmosphere.weather === weather
                    ? 'bg-[#00ff88] text-[#1a1a2e] border-[#00ff88]'
                    : 'bg-[#0f3460] text-[#7ea8d8] border-[#00171f] hover:border-[#00ff88]'
                }`}
              >
                {getWeatherIcon(weather)} {weather}
              </button>
            ))}
          </div>

          <div>
            <label className="block text-sm font-bold text-[#7ea8d8] mb-2">Intensity: {atmosphere.intensity}%</label>
            <input
              type="range"
              min="0"
              max="100"
              value={atmosphere.intensity}
              onChange={(e) =>
                setAtmosphere((prev) => ({ ...prev, intensity: Number(e.target.value) }))
              }
              className="w-full"
            />
          </div>
        </div>

        {/* Season Controls */}
        <div className="bg-[#1a1a2e] border-2 border-[#ffd700] rounded-lg p-4">
          <h3 className="text-lg font-bold text-[#ffd700] mb-4">🍂 Season</h3>

          <div className="grid grid-cols-4 gap-2">
            {(['spring', 'summer', 'autumn', 'winter'] as Season[]).map((season) => (
              <button
                key={season}
                onClick={() => setAtmosphere((prev) => ({ ...prev, season }))}
                className={`py-2 rounded font-bold border-2 transition ${
                  atmosphere.season === season
                    ? `bg-gradient-to-r ${getSeasonColor(season)} border-current`
                    : 'bg-[#0f3460] text-[#7ea8d8] border-[#00171f] hover:border-[#ffd700]'
                }`}
              >
                {season.charAt(0).toUpperCase() + season.slice(1)}
              </button>
            ))}
          </div>
        </div>

        {/* Atmospheric Effects */}
        <div className="bg-[#1a1a2e] border-2 border-[#7ea8d8] rounded-lg p-4">
          <h3 className="text-lg font-bold text-[#7ea8d8] mb-4">✨ Effects</h3>

          <div className="space-y-2 text-sm">
            <p className="text-[#e0e1dd]">
              Current: <span className="font-bold text-[#e94560]">{atmosphere.timeOfDay.toUpperCase()}</span>
            </p>
            <p className="text-[#e0e1dd]">
              Weather: <span className="font-bold text-[#00ff88]">{atmosphere.weather.toUpperCase()}</span>
            </p>
            <p className="text-[#e0e1dd]">
              Season: <span className="font-bold text-[#ffd700]">{atmosphere.season.toUpperCase()}</span>
            </p>

            {/* Ambient description */}
            <div className="bg-[#0f3460] p-2 rounded mt-3 text-[#7ea8d8] italic">
              {atmosphere.timeOfDay === 'night' && "🌙 The world sleeps in darkness..."}
              {atmosphere.timeOfDay === 'dawn' && "🌅 A new day awakens..."}
              {atmosphere.timeOfDay === 'day' && "☀️ The sun shines brightly..."}
              {atmosphere.timeOfDay === 'dusk' && "🌆 The day fades to evening..."}
            </div>
          </div>
        </div>

        {/* Preset Presets */}
        <div className="bg-[#1a1a2e] border-2 border-[#c084fc] rounded-lg p-4">
          <h3 className="text-lg font-bold text-[#c084fc] mb-4">🎬 Presets</h3>
          <div className="space-y-2">
            <button
              onClick={() =>
                setAtmosphere({
                  timeOfDay: 'night',
                  weather: 'storm',
                  season: 'winter',
                  intensity: 80,
                })
              }
              className="w-full px-3 py-2 bg-[#0f3460] hover:bg-[#1a5490] text-[#c084fc] font-bold rounded"
            >
              ❄️ Icy Storm
            </button>
            <button
              onClick={() =>
                setAtmosphere({
                  timeOfDay: 'dusk',
                  weather: 'fog',
                  season: 'autumn',
                  intensity: 60,
                })
              }
              className="w-full px-3 py-2 bg-[#0f3460] hover:bg-[#1a5490] text-[#c084fc] font-bold rounded"
            >
              🍂 Autumn Mist
            </button>
            <button
              onClick={() =>
                setAtmosphere({
                  timeOfDay: 'day',
                  weather: 'clear',
                  season: 'spring',
                  intensity: 0,
                })
              }
              className="w-full px-3 py-2 bg-[#0f3460] hover:bg-[#1a5490] text-[#c084fc] font-bold rounded"
            >
              🌸 Spring Day
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CycleWeatherPanel;
