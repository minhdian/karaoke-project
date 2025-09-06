import React, { useState, useEffect } from 'react';
import { Search, Play, Pause, Volume2, VolumeX, Trash2, ChevronUp, ChevronDown, Plus } from 'lucide-react';

// Mock data cho demo
const mockSongs = [
  { id: 1, title: "Như Anh Đã Thấy Em", artist: "PhucXP", duration: "4:30" },
  { id: 2, title: "Chúng Ta Của Hiện Tại", artist: "Sơn Tùng M-TP", duration: "3:45" },
  { id: 3, title: "Muộn Rồi Mà Sao Còn", artist: "Sơn Tùng M-TP", duration: "4:12" },
  { id: 4, title: "Em Của Ngày Hôm Qua", artist: "Sơn Tùng M-TP", duration: "4:20" },
  { id: 5, title: "Nơi Này Có Anh", artist: "Sơn Tùng M-TP", duration: "5:10" },
  { id: 6, title: "Cô Gái M52", artist: "HuyR", duration: "3:30" },
  { id: 7, title: "Thế Giới Ảo Tình Yêu Thật", artist: "Trịnh Đình Quang", duration: "4:15" },
  { id: 8, title: "Anh Đã Quen Với Cô Đơn", artist: "Soobin Hoàng Sơn", duration: "3:50" }
];

export const KaraokeApp = () => {
  const [currentView, setCurrentView] = useState('main'); // 'main' or 'control'
  const [currentSong, setCurrentSong] = useState(mockSongs[0]);
  const [nextSong, setNextSong] = useState(mockSongs[1]);
  const [queue, setQueue] = useState([mockSongs[2], mockSongs[3]]);
  const [volume, setVolume] = useState(75);
  const [isPlaying, setIsPlaying] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [searchResults, setSearchResults] = useState([]);

  // QR Code generation (simplified)
  const qrCodeUrl = `${window.location.origin}${window.location.pathname}?view=control`;

  // Search functionality
  useEffect(() => {
    if (searchTerm) {
      const results = mockSongs.filter(song => 
        song.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        song.artist.toLowerCase().includes(searchTerm.toLowerCase())
      );
      setSearchResults(results);
    } else {
      setSearchResults([]);
    }
  }, [searchTerm]);

  // Check URL params for view
  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const viewParam = urlParams.get('view');
    if (viewParam === 'control') {
      setCurrentView('control');
    }
  }, []);

  const addToQueue = (song) => {
    if (!queue.find(q => q.id === song.id)) {
      setQueue([...queue, song]);
    }
  };

  const removeFromQueue = (songId) => {
    setQueue(queue.filter(song => song.id !== songId));
  };

  const moveUp = (index) => {
    if (index > 0) {
      const newQueue = [...queue];
      [newQueue[index], newQueue[index - 1]] = [newQueue[index - 1], newQueue[index]];
      setQueue(newQueue);
    }
  };

  const moveDown = (index) => {
    if (index < queue.length - 1) {
      const newQueue = [...queue];
      [newQueue[index], newQueue[index + 1]] = [newQueue[index + 1], newQueue[index]];
      setQueue(newQueue);
    }
  };

  // Main Screen Component
  const MainScreen = () => {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900 text-white relative overflow-hidden">
        {/* Animated background effects */}
        <div className="absolute inset-0 opacity-20">
          <div className="absolute top-10 left-10 w-64 h-64 bg-pink-500 rounded-full blur-3xl animate-pulse"></div>
          <div className="absolute bottom-10 right-10 w-96 h-96 bg-cyan-500 rounded-full blur-3xl animate-pulse delay-1000"></div>
        </div>
        
        {/* Scrolling text for current and next song */}
        <div className="absolute top-0 left-0 w-full bg-black bg-opacity-50 py-4 z-10">
          <div className="flex animate-pulse">
            <div className="whitespace-nowrap animate-marquee">
              <span className="text-2xl font-bold text-yellow-400">🎤 ĐANG PHÁT: </span>
              <span className="text-xl">{currentSong.title} - {currentSong.artist}</span>
              <span className="text-2xl font-bold text-green-400 ml-16">⏭️ TIẾP THEO: </span>
              <span className="text-xl">{nextSong.title} - {nextSong.artist}</span>
            </div>
          </div>
        </div>

        {/* Main content */}
        <div className="flex flex-col items-center justify-center min-h-screen p-8 relative z-10">
          {/* Logo/Title */}
          <div className="text-center mb-12">
            <h1 className="text-6xl font-bold bg-gradient-to-r from-pink-400 to-cyan-400 bg-clip-text text-transparent mb-4">
              🎵 KARAOKE 🎵
            </h1>
            <p className="text-2xl text-gray-300">Quét mã QR để chọn bài hát</p>
          </div>

          {/* QR Code */}
          <div className="bg-white p-8 rounded-2xl shadow-2xl mb-8">
            <div className="w-64 h-64 bg-gray-800 flex items-center justify-center rounded-lg">
              <div className="text-center">
                <div className="text-4xl mb-4">📱</div>
                <div className="text-sm text-gray-400">QR Code</div>
                <div className="text-xs text-gray-500 mt-2 break-all">{qrCodeUrl}</div>
              </div>
            </div>
          </div>

          {/* Current song info */}
          <div className="text-center">
            <h2 className="text-3xl font-bold mb-2">{currentSong.title}</h2>
            <p className="text-xl text-gray-300 mb-4">{currentSong.artist}</p>
            <div className="flex items-center justify-center space-x-4">
              <div className="flex items-center space-x-2">
                <Volume2 size={24} />
                <span>Volume: {volume}%</span>
              </div>
              <div className="flex items-center space-x-2">
                {isPlaying ? <Play size={24} className="text-green-400" /> : <Pause size={24} className="text-red-400" />}
                <span>{isPlaying ? 'Đang phát' : 'Tạm dừng'}</span>
              </div>
            </div>
          </div>

          {/* Switch to control view button */}
          <button 
            onClick={() => setCurrentView('control')}
            className="mt-8 px-6 py-3 bg-gradient-to-r from-pink-500 to-purple-500 rounded-full font-semibold hover:from-pink-600 hover:to-purple-600 transition-all transform hover:scale-105"
          >
            Chuyển sang màn hình điều khiển
          </button>
        </div>

        <style jsx>{`
          @keyframes marquee {
            0% { transform: translateX(100vw); }
            100% { transform: translateX(-100%); }
          }
          .animate-marquee {
            animation: marquee 20s linear infinite;
          }
        `}</style>
      </div>
    );
  };

  // Control Screen Component
  const ControlScreen = () => {
    return (
      <div className="min-h-screen bg-gray-900 text-white">
        {/* Header */}
        <div className="bg-gradient-to-r from-purple-600 to-blue-600 p-4">
          <div className="flex justify-between items-center">
            <h1 className="text-xl font-bold">🎤 Điều khiển Karaoke</h1>
            <button 
              onClick={() => setCurrentView('main')}
              className="px-4 py-2 bg-white bg-opacity-20 rounded-lg text-sm hover:bg-opacity-30 transition-all"
            >
              Về màn hình chính
            </button>
          </div>
        </div>

        <div className="grid md:grid-cols-2 h-screen">
          {/* Left side - Current song info and search */}
          <div className="p-4 border-r border-gray-700">
            {/* Current playing song */}
            <div className="bg-gradient-to-r from-purple-800 to-blue-800 p-4 rounded-lg mb-4">
              <h2 className="text-lg font-bold mb-2">🎵 Đang phát</h2>
              <div className="text-sm mb-2">
                <div className="font-semibold">{currentSong.title}</div>
                <div className="text-gray-300">{currentSong.artist}</div>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  {isPlaying ? 
                    <Play size={16} className="text-green-400" /> : 
                    <Pause size={16} className="text-red-400" />
                  }
                  <span className="text-xs">{isPlaying ? 'Đang phát' : 'Tạm dừng'}</span>
                </div>
                <span className="text-xs text-gray-300">{currentSong.duration}</span>
              </div>
            </div>

            {/* Next song */}
            <div className="bg-gray-800 p-4 rounded-lg mb-4">
              <h3 className="text-sm font-bold mb-2">⏭️ Tiếp theo</h3>
              <div className="text-sm">
                <div className="font-semibold">{nextSong.title}</div>
                <div className="text-gray-400">{nextSong.artist}</div>
              </div>
            </div>

            {/* Search */}
            <div className="mb-4">
              <div className="relative">
                <Search size={20} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  placeholder="Tìm bài hát..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 bg-gray-800 border border-gray-700 rounded-lg focus:border-blue-500 focus:outline-none"
                />
              </div>
            </div>

            {/* Search results */}
            {searchResults.length > 0 && (
              <div className="space-y-2 max-h-64 overflow-y-auto">
                {searchResults.map((song) => (
                  <div key={song.id} className="bg-gray-800 p-3 rounded-lg flex items-center justify-between">
                    <div className="flex-1">
                      <div className="font-medium text-sm">{song.title}</div>
                      <div className="text-gray-400 text-xs">{song.artist}</div>
                    </div>
                    <button
                      onClick={() => addToQueue(song)}
                      className="ml-2 p-1 bg-blue-600 hover:bg-blue-700 rounded text-xs transition-colors"
                    >
                      <Plus size={16} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Right side - Queue */}
          <div className="p-4">
            <h2 className="text-lg font-bold mb-4">📋 Danh sách chờ ({queue.length})</h2>
            <div className="space-y-2 max-h-96 overflow-y-auto">
              {queue.map((song, index) => (
                <div key={song.id} className="bg-gray-800 p-3 rounded-lg flex items-center justify-between">
                  <div className="flex-1">
                    <div className="font-medium text-sm">{song.title}</div>
                    <div className="text-gray-400 text-xs">{song.artist}</div>
                  </div>
                  <div className="flex items-center space-x-1">
                    <button
                      onClick={() => moveUp(index)}
                      disabled={index === 0}
                      className="p-1 bg-gray-700 hover:bg-gray-600 disabled:opacity-50 disabled:cursor-not-allowed rounded text-xs transition-colors"
                    >
                      <ChevronUp size={16} />
                    </button>
                    <button
                      onClick={() => moveDown(index)}
                      disabled={index === queue.length - 1}
                      className="p-1 bg-gray-700 hover:bg-gray-600 disabled:opacity-50 disabled:cursor-not-allowed rounded text-xs transition-colors"
                    >
                      <ChevronDown size={16} />
                    </button>
                    <button
                      onClick={() => removeFromQueue(song.id)}
                      className="p-1 bg-red-600 hover:bg-red-700 rounded text-xs transition-colors"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              ))}
              {queue.length === 0 && (
                <div className="text-center text-gray-500 py-8">
                  <div className="text-4xl mb-2">🎵</div>
                  <div>Chưa có bài hát nào trong hàng đợi</div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Bottom controls */}
        <div className="fixed bottom-0 left-0 right-0 bg-gray-800 border-t border-gray-700 p-4">
          <div className="flex items-center justify-between max-w-4xl mx-auto">
            {/* Play/Pause */}
            <button
              onClick={() => setIsPlaying(!isPlaying)}
              className="flex items-center space-x-2 px-4 py-2 bg-gradient-to-r from-green-600 to-blue-600 rounded-lg hover:from-green-700 hover:to-blue-700 transition-all"
            >
              {isPlaying ? <Pause size={20} /> : <Play size={20} />}
              <span>{isPlaying ? 'Tạm dừng' : 'Phát'}</span>
            </button>

            {/* Volume control */}
            <div className="flex items-center space-x-3">
              <button
                onClick={() => setVolume(volume === 0 ? 75 : 0)}
              >
                {volume === 0 ? <VolumeX size={20} /> : <Volume2 size={20} />}
              </button>
              <input
                type="range"
                min="0"
                max="100"
                value={volume}
                onChange={(e) => setVolume(parseInt(e.target.value))}
                className="w-24 accent-blue-500"
              />
              <span className="text-sm w-12">{volume}%</span>
            </div>

            {/* Queue info */}
            <div className="text-sm text-gray-400">
              {queue.length} bài trong hàng đợi
            </div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div>
      {currentView === 'main' ? <MainScreen /> : <ControlScreen />}
    </div>
  );
};
