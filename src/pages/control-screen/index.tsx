import { get, onValue, ref, set } from "firebase/database";
import {
  ChevronDown,
  ChevronUp,
  Pause,
  Play,
  Plus,
  Search,
  Trash2,
  Volume2,
  VolumeX,
} from "lucide-react";
import { useEffect, useState } from "react";
import ReactPlayer from "react-player";
import { database } from "../../firebase";
import { mockSongs } from "../main-screen/mock";
import type { Song } from "../main-screen/type";

export const ControlScreen = () => {
  const [currentSong, setCurrentSong] = useState(mockSongs[0]);
  const [nextSong, setNextSong] = useState(mockSongs[1]);
  const [queue, setQueue] = useState([mockSongs[2], mockSongs[3]]);
  //const [currentView, setCurrentView] = useState("main"); // 'main' or 'control'
  const [volume, setVolume] = useState(0.8);
  //const [isPlaying, setIsPlaying] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [searchResults, setSearchResults] = useState<Song[]>([]);
  const [fileUrl, setFileUrl] = useState<string | null>(null);

  //const qrCodeUrl = `${window.location.origin}${window.location.pathname}?view=control`;

  // Functions
  const skipSong = () => {
    if (queue.length > 0) {
      setCurrentSong(nextSong);
      const newNext = queue[0];
      setNextSong(newNext);
      setQueue(queue.slice(1));
    }

    // gui url qua firebase de truyen sang main screen
    set(ref(database, "youtubeUrl"), nextSong.youtubeUrl);
  };

  const addToQueue = (song: Song) => {
    if (!queue.find((q) => q.id === song.id)) {
      setQueue([...queue, song]);
    }
  };

  const removeFromQueue = (songId: number) => {
    setQueue(queue.filter((song) => song.id !== songId));
  };

  const moveUp = (index: number) => {
    if (index > 0) {
      const newQueue = [...queue];
      [newQueue[index], newQueue[index - 1]] = [
        newQueue[index - 1],
        newQueue[index],
      ];
      setQueue(newQueue);
    }
  };

  const moveDown = (index: number) => {
    if (index < queue.length - 1) {
      const newQueue = [...queue];
      [newQueue[index], newQueue[index + 1]] = [
        newQueue[index + 1],
        newQueue[index],
      ];
      setQueue(newQueue);
    }
  };

  // Search functionality
  useEffect(() => {
    if (searchTerm) {
      const results = mockSongs.filter(
        (song) =>
          song.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
          song.artist.toLowerCase().includes(searchTerm.toLowerCase())
      );
      setSearchResults(results);
    } else {
      setSearchResults([]);
    }
  }, [searchTerm]);

  // Check URL params for view
  // useEffect(() => {
  //   const urlParams = new URLSearchParams(window.location.search);
  //   const viewParam = urlParams.get("view");
  //   if (viewParam === "control") {
  //     setCurrentView("control");
  //   }
  // }, []);

  // Firebase Realtime Database - set display mode
  const [mode, setMode] = useState("1");
  const [playerState, setPlayerState] = useState(true);
  useEffect(() => {
    get(ref(database, "displayMode")).then((snapshot) => {
      if (snapshot.exists()) {
        setMode(snapshot.val());
      }
    });
    get(ref(database, "playerState")).then((snapshot) => {
      if (snapshot.exists()) setPlayerState(snapshot.val());
    });

    const unsubscribeMode = onValue(
      ref(database, "displayMode"),
      (snapshot) => {
        const value = snapshot.val();
        if (value) setMode(value.toString());
      }
    );
    // const unsubscribeState = onValue(
    //   ref(database, "playerState"),
    //   (snapshot) => {
    //     const value = snapshot.val();
    //     if (value) setPlayerState(value);
    //   }
    // );

    return () => {
      unsubscribeMode();
      //unsubscribeState();
    };
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const value = e.target.value;
    setMode(value);
    set(ref(database, "displayMode"), value); // update firebase realtime
  };

  // Toggle play/pause

  const togglePlayPause = () => {
    const newState = playerState === true ? false : true;
    setPlayerState(newState);
    set(ref(database, "playerState"), newState);
  };

  // volume
  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newVolume = parseFloat(e.target.value);
    setVolume(newVolume);
    set(ref(database, "volume"), newVolume); // lưu vào firebase
  };

  // seek
  const handleSeek = async (seconds: number) => {
    // lấy thời gian hiện tại từ firebase
    const snap = await get(ref(database, "currentTime"));
    let current = snap.exists() ? snap.val() : 0;
    const newTime = Math.max(0, current + seconds); // không cho < 0
    set(ref(database, "seekTo"), newTime);
  };

  // Firebase Realtime Database - YouTube ID
  useEffect(() => {
    set(ref(database, "youtubeUrl"), currentSong.youtubeUrl);
  }, []);

  // chon file
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const url = URL.createObjectURL(file); // tạo link tạm từ file
      setFileUrl(url);
    }
  };

  return (
    <div className="min-h-screen bg-gray-900 text-white">
      <div className="absolute bottom-20 right-8 z-30">
        <div className="bg-white p-4 rounded-xl shadow-2xl">
          <div className="w-32 h-32 bg-gray-800 flex items-center justify-center rounded-lg">
            <div className="text-center text-xs">
              <div className="text-lg mb-1">📱</div>
              <div className="text-gray-400">Quét để</div>
              <div className="text-gray-400">điều khiển</div>
            </div>
          </div>
        </div>
      </div>
      {/* test chay video/audio */}
      <div style={{ padding: 20 }}>
        <h2>Chọn Video hoặc Audio</h2>
        <input
          type="file"
          accept="video/*,audio/*"
          onChange={handleFileChange}
        />

        {fileUrl && (
          <div style={{ marginTop: 20 }}>
            <ReactPlayer src={fileUrl} controls width="640px" height="360px" />
          </div>
        )}
      </div>

      {/* Header */}
      <div className="bg-gradient-to-r from-purple-600 to-blue-600 p-4">
        <div className="flex justify-between items-center">
          <h1 className="text-xl font-bold">🎤 Điều khiển Karaoke</h1>
          <button
            // onClick={() => setCurrentView("main")}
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
              <div className="text-blue-400 text-xs mt-1">
                🎬 {currentSong.youtubeUrl}
              </div>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                {playerState === true ? (
                  <Play size={16} className="text-green-400" />
                ) : (
                  <Pause size={16} className="text-red-400" />
                )}
                <span className="text-xs">
                  {playerState === true ? "Đang phát" : "Tạm dừng"}
                </span>
              </div>
              <span className="text-xs text-gray-300">
                {currentSong.duration}
              </span>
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
              <Search
                size={20}
                className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"
              />
              <input
                type="text"
                placeholder="Tìm bài hát..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-3 bg-gray-800 border border-gray-700 rounded-lg focus:border-blue-500 focus:outline-none"
              />
            </div>
          </div>
          {/* select mode */}
          <div>
            <select
              name="modes"
              className="p-2 rounded-lg bg-white text-black shadow-md"
              value={mode}
              onChange={handleChange}
            >
              <option className="text-black" value="1">
                giao dien 1
              </option>
              <option className="text-black" value="2">
                giao dien 2
              </option>
              <option className="text-black" value="3">
                giao dien 3
              </option>
            </select>
          </div>

          {/* Search results */}
          {searchResults.length > 0 && (
            <div className="space-y-2 max-h-64 overflow-y-auto">
              {searchResults.map((song) => (
                <div
                  key={song.id}
                  className="bg-gray-800 p-3 rounded-lg flex items-center justify-between"
                >
                  <div className="flex-1">
                    <div className="font-medium text-sm">{song.title}</div>
                    <div className="text-gray-400 text-xs">{song.artist}</div>
                    <div className="text-blue-400 text-xs mt-1">
                      🎬 {song.youtubeUrl}
                    </div>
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
          <h2 className="text-lg font-bold mb-4">
            📋 Danh sách chờ ({queue.length})
          </h2>
          <div className="space-y-2 max-h-96 overflow-y-auto">
            {queue.map((song, index) => (
              <div
                key={song.id}
                className="bg-gray-800 p-3 rounded-lg flex items-center justify-between"
              >
                <div className="flex-1">
                  <div className="font-medium text-sm">{song.title}</div>
                  <div className="text-gray-400 text-xs">{song.artist}</div>
                  <div className="text-blue-400 text-xs mt-1">🎬 YouTube</div>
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
          {/* Skip to next song */}
          {/* Play/Pause */}
          <button
            onClick={togglePlayPause}
            className="flex items-center space-x-2 px-4 py-2 bg-gradient-to-r from-green-600 to-emerald-600 rounded-lg hover:from-green-700 hover:to-emerald-700 transition-all"
          >
            {playerState === true ? <Pause size={20} /> : <Play size={20} />}
            <span>{playerState === true ? "Tạm dừng" : "Phát"}</span>
          </button>
          <button
            onClick={skipSong}
            className="flex items-center space-x-2 px-4 py-2 bg-gradient-to-r from-orange-600 to-red-600 rounded-lg hover:from-orange-700 hover:to-red-700 transition-all"
          >
            <span>⏭️ Bỏ qua</span>
          </button>

          <div className="space-x-2">
            <button
              onClick={() => handleSeek(-10)}
              className="px-4 py-2 bg-yellow-500 text-white rounded"
            >
              ⏪ -10s
            </button>
            <button
              onClick={() => handleSeek(10)}
              className="px-4 py-2 bg-yellow-500 text-white rounded"
            >
              +10s ⏩
            </button>
          </div>

          {/* Volume control */}
          <div className="flex items-center space-x-3">
            <button onClick={() => setVolume(volume === 0 ? 0.75 : 0)}>
              {volume === 0 ? <VolumeX size={20} /> : <Volume2 size={20} />}
            </button>
            <input
              type="range"
              min="0"
              max="1"
              step="0.01"
              value={volume}
              onChange={handleVolumeChange}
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
