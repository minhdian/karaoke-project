import {
  Calendar,
  Heart,
  Home,
  MoreHorizontal,
  Music,
  Pause,
  Play,
  Radio,
  Repeat,
  Search,
  Shuffle,
  SkipBack,
  SkipForward,
  User,
} from "lucide-react";
import { useState } from "react";

export function StudyScreenTest() {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentSong, setCurrentSong] = useState(0);

  const songs = [
    {
      id: 1,
      title: "E.T.M",
      artist: "Soph Ashe",
      duration: "04:35",
      album: "Little Town",
      image: "/api/placeholder/50/50",
    },
    {
      id: 2,
      title: "Vestibulum id ligula porta",
      artist: "Milian",
      duration: "04:15",
      album: "New Album",
      image: "/api/placeholder/50/50",
    },
    {
      id: 3,
      title: "Praesent commodo cursus magna",
      artist: "Chris Fox",
      duration: "02:25",
      album: "Greatest Hits",
      image: "/api/placeholder/50/50",
    },
    {
      id: 4,
      title: "Curabitur blandit tempus",
      artist: "Foxes",
      duration: "05:00",
      album: "Blandit tempu",
      image: "/api/placeholder/50/50",
    },
    {
      id: 5,
      title: "Faucibus dolor auctor",
      artist: "Lauren Taylor",
      duration: "03:50",
      album: "Pain & Joy",
      image: "/api/placeholder/50/50",
    },
    {
      id: 6,
      title: "Get lacinia odio sem nec elit",
      artist: "Filex",
      duration: "04:05",
      album: "Electronic Dreams",
      image: "/api/placeholder/50/50",
    },
  ];

  const recentSongs = [
    { title: "Little Town", artist: "Soph Ashe" },
    { title: "Get lacinia odio sem nec elit", artist: "Filex" },
    { title: "Donec sed odio du", artist: "Dan Doorack" },
    { title: "Curabitur blandit tempu", artist: "Foxes" },
    { title: "Urna mollis ornare vel eu leo", artist: "Chris Fox" },
  ];

  return (
    <div className="h-screen bg-gray-900 text-white flex">
      {/* Sidebar */}
      <div className="w-64 bg-gray-800 p-6">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-blue-400">MUSIK</h1>
        </div>

        <nav className="space-y-4">
          <div className="flex items-center space-x-3 text-gray-300 hover:text-white cursor-pointer">
            <Home size={20} />
            <span>What's new</span>
          </div>
          <div className="flex items-center space-x-3 text-gray-300 hover:text-white cursor-pointer">
            <Music size={20} />
            <span>Genres</span>
          </div>
          <div className="flex items-center space-x-3 text-gray-300 hover:text-white cursor-pointer">
            <Calendar size={20} />
            <span>Events</span>
            <span className="bg-blue-500 text-xs px-2 py-1 rounded-full">
              6
            </span>
          </div>
          <div className="flex items-center space-x-3 text-blue-400 cursor-pointer">
            <Radio size={20} />
            <span>Listen</span>
          </div>
          <div className="flex items-center space-x-3 text-gray-300 hover:text-white cursor-pointer">
            <User size={20} />
            <span>Video</span>
          </div>
        </nav>

        <div className="mt-8">
          <h3 className="text-gray-400 text-sm mb-4">GENRES</h3>
          <div className="space-y-2 text-sm">
            <div className="text-gray-300 hover:text-white cursor-pointer">
              Hip-Pop
            </div>
            <div className="text-gray-300 hover:text-white cursor-pointer flex items-center">
              Jazz{" "}
              <span className="bg-gray-600 text-xs px-2 py-1 rounded-full ml-2">
                9
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex">
        {/* Center Content */}
        <div className="flex-1 p-6">
          {/* Search Bar */}
          <div className="relative mb-6">
            <Search className="absolute left-3 top-3 text-gray-400" size={20} />
            <input
              type="text"
              placeholder="Search the music you like"
              className="w-full bg-gray-800 text-white pl-10 pr-4 py-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {/* Now Playing */}
          <div className="mb-6">
            <h2 className="text-xl font-semibold mb-4">Now Playing</h2>
            <div className="bg-gray-800 rounded-lg p-4 flex items-center space-x-4">
              <img
                src="/api/placeholder/60/60"
                alt="Album cover"
                className="w-15 h-15 rounded-lg"
              />
              <div className="flex-1">
                <h3 className="font-semibold">{songs[currentSong].title}</h3>
                <p className="text-gray-400">{songs[currentSong].artist}</p>
              </div>
              <div className="flex items-center space-x-2">
                <Heart
                  size={20}
                  className="text-gray-400 hover:text-red-500 cursor-pointer"
                />
                <MoreHorizontal
                  size={20}
                  className="text-gray-400 hover:text-white cursor-pointer"
                />
              </div>
            </div>
          </div>

          {/* Playlist */}
          <div>
            <h2 className="text-xl font-semibold mb-4">Playlist</h2>
            <div className="space-y-2">
              {songs.map((song, index) => (
                <div
                  key={song.id}
                  className={`flex items-center space-x-4 p-3 rounded-lg hover:bg-gray-800 cursor-pointer ${
                    currentSong === index ? "bg-gray-800" : ""
                  }`}
                  onClick={() => setCurrentSong(index)}
                >
                  <div className="w-12 h-12 bg-gray-700 rounded-lg flex items-center justify-center">
                    <img
                      src={song.image}
                      alt="Album"
                      className="w-full h-full rounded-lg object-cover"
                    />
                  </div>
                  <div className="flex-1">
                    <h4 className="font-medium">{song.title}</h4>
                    <p className="text-gray-400 text-sm">{song.artist}</p>
                  </div>
                  <span className="text-gray-400 text-sm">{song.duration}</span>
                  <MoreHorizontal
                    size={16}
                    className="text-gray-400 hover:text-white"
                  />
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Sidebar - Artist Info */}
        <div className="w-80 bg-gray-800 p-6">
          <div className="text-center mb-6">
            <img
              src="/api/placeholder/120/120"
              alt="Artist"
              className="w-30 h-30 rounded-full mx-auto mb-4"
            />
            <h3 className="font-semibold text-lg">John.Smith</h3>
            <p className="text-gray-400">101,400 Followers</p>
          </div>

          <div className="mb-6">
            <h4 className="font-semibold mb-3">Recently Played</h4>
            <div className="space-y-3">
              {recentSongs.map((song, index) => (
                <div key={index} className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-gray-700 rounded"></div>
                  <div className="flex-1">
                    <p className="text-sm font-medium">{song.title}</p>
                    <p className="text-xs text-gray-400">{song.artist}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-4 text-center text-sm">
            <div className="bg-gray-700 p-4 rounded-lg">
              <Search className="mx-auto mb-2" size={24} />
              <p className="font-medium">LISTEN</p>
              <p className="text-gray-400">Find the peace in your heart</p>
            </div>
            <div className="bg-gray-700 p-4 rounded-lg">
              <Heart className="mx-auto mb-2" size={24} />
              <p className="font-medium">SHARE</p>
              <p className="text-gray-400">
                Share the good songs with your loves
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Music Player */}
      <div className="fixed bottom-0 left-0 right-0 bg-gray-800 border-t border-gray-700 p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <img
              src="/api/placeholder/50/50"
              alt="Now playing"
              className="w-12 h-12 rounded-lg"
            />
            <div>
              <h4 className="font-medium">{songs[currentSong].title}</h4>
              <p className="text-gray-400 text-sm">
                {songs[currentSong].artist}
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-6">
            <Shuffle
              size={20}
              className="text-gray-400 hover:text-white cursor-pointer"
            />
            <SkipBack
              size={20}
              className="text-gray-400 hover:text-white cursor-pointer"
            />
            <button
              onClick={() => setIsPlaying(!isPlaying)}
              className="bg-blue-500 hover:bg-blue-600 rounded-full p-3"
            >
              {isPlaying ? <Pause size={20} /> : <Play size={20} />}
            </button>
            <SkipForward
              size={20}
              className="text-gray-400 hover:text-white cursor-pointer"
            />
            <Repeat
              size={20}
              className="text-gray-400 hover:text-white cursor-pointer"
            />
          </div>

          <div className="flex items-center space-x-4">
            <Heart
              size={20}
              className="text-gray-400 hover:text-red-500 cursor-pointer"
            />
            <div className="w-32 bg-gray-600 rounded-full h-1">
              <div className="bg-blue-500 h-1 rounded-full w-1/3"></div>
            </div>
            <span className="text-sm text-gray-400">1:45 / 4:35</span>
          </div>
        </div>
      </div>
    </div>
  );
}
