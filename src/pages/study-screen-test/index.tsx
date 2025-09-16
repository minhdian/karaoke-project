import {
  Bell,
  ChevronDown,
  ChevronRight,
  Download,
  Grid3X3,
  Headphones,
  List,
  Menu,
  Music,
  Pause,
  Play,
  Plus,
  Repeat,
  Search,
  Shuffle,
  SkipBack,
  SkipForward,
  Volume2,
  X,
  Youtube,
} from "lucide-react";
import { useState } from "react";

export function StudyScreenTest() {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentSong, setCurrentSong] = useState(0);
  const [isNavCollapsed, setIsNavCollapsed] = useState(false);

  const songs = [
    { id: 1, title: "E.T.M", duration: "04:35" },
    { id: 2, title: "Vestibulum id ligula porta", duration: "04:15" },
    { id: 3, title: "Praesent commodo cursus magna", duration: "02:25" },
    { id: 4, title: "Curabitur blandit tempus", duration: "05:00" },
    { id: 5, title: "Faucibus dolor auctor", duration: "03:50" },
    { id: 6, title: "Get lacinia odio sem nec elit cibus dolor auctor sed odio dui mollis ornare", duration: "04:05" },
    { id: 7, title: "Faucibus dolor auctor", duration: "02:55" },
    { id: 8, title: "Donec sed odio dui", duration: "04:35" },
    { id: 9, title: "Urna mollis ornare vel eu leo", duration: "05:10" },
    { id: 10, title: "Vivamus sagittis lacus vel augue", duration: "02:35" },
  ];

  const recentSongs = [
    { title: "Little Town", artist: "Soph Ashe", image: "bg-gradient-to-br from-purple-500 to-pink-500" },
    { title: "Get lacinia odio sem nec elit", artist: "Filex", image: "bg-gradient-to-br from-blue-500 to-cyan-500" },
    { title: "Donec sed odio du", artist: "Dan Doorack", image: "bg-gradient-to-br from-green-500 to-teal-500" },
    { title: "Curabitur blandit tempu", artist: "Foxes", image: "bg-gradient-to-br from-orange-500 to-red-500" },
    { title: "Urna mollis ornare vel eu leo", artist: "Chris Fox", image: "bg-gradient-to-br from-indigo-500 to-purple-500" },
    { title: "Faucibus dolor auctor", artist: "Lauren Taylor", image: "bg-gradient-to-br from-pink-500 to-rose-500" },
    { title: "Praesent commodo cursus magn", artist: "Chris Fox", image: "bg-gradient-to-br from-yellow-500 to-orange-500" },
    { title: "Vestibulum id", artist: "Milian", image: "bg-gradient-to-br from-teal-500 to-green-500" },
    { title: "Blandit tempu", artist: "Amanda Conlan", image: "bg-gradient-to-br from-red-500 to-pink-500" },
    { title: "Vestibulum ullamcorpe quis malesuada augue mco rpe", artist: "Dan Doorack", image: "bg-gradient-to-br from-cyan-500 to-blue-500" },
    { title: "Natis ipsum ac feugiat", artist: "Hamburg", image: "bg-gradient-to-br from-violet-500 to-purple-500" },
    { title: "Sec condimentum au", artist: "Amanda Conlan", image: "bg-gradient-to-br from-emerald-500 to-teal-500" },
  ];

  const promotionalCards = [
    {
      title: "Find",
      subtitle: "Search the music you like",
      bgClass: "bg-blue-600",
      textClass: "text-blue-100",
      image: "bg-gradient-to-br from-blue-400 to-blue-600"
    },
    {
      title: "Listen",
      subtitle: "Find the peace in your heart",
      bgClass: "bg-orange-600",
      textClass: "text-orange-100",
      image: "bg-gradient-to-br from-orange-400 to-orange-600"
    },
    {
      title: "Share",
      subtitle: "Share the good songs with your loves",
      bgClass: "bg-green-600",
      textClass: "text-green-100",
      image: "bg-gradient-to-br from-green-400 to-green-600"
    },
    {
      title: "2014",
      subtitle: "Find, Listen & Share",
      bgClass: "bg-gray-800",
      textClass: "text-white",
      image: "bg-gradient-to-br from-gray-600 to-gray-800"
    },
    {
      title: "Top10",
      subtitle: "Selected songs",
      bgClass: "bg-red-600",
      textClass: "text-red-100",
      image: "bg-gradient-to-br from-red-400 to-red-600"
    }
  ];

  return (
    <div className="h-screen bg-black text-white flex flex-col">
      {/* Header */}
      <header className="bg-black border-b border-gray-800 px-4 py-3 flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <button 
            onClick={() => setIsNavCollapsed(!isNavCollapsed)}
            className="text-gray-400 hover:text-white lg:hidden"
          >
            <Menu size={20} />
          </button>
          
          <div className="flex items-center space-x-2">
            <Headphones className="text-green-500" size={24} />
            <span className="text-white font-bold text-lg">Musik</span>
          </div>
          
          <button className="text-gray-400 hover:text-white hidden lg:block">
            <Menu size={20} />
          </button>
        </div>

        <form className="hidden md:flex items-center flex-1 max-w-md mx-8">
          <div className="relative w-full">
            <input 
              type="text" 
              placeholder="Search songs, albums..."
              className="w-full bg-white text-black px-4 py-2 pr-10 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
            />
            <button 
              type="submit"
              className="absolute right-2 top-1/2 transform -translate-y-1/2 bg-white p-1 rounded"
            >
              <Search className="text-gray-600" size={16} />
            </button>
          </div>
        </form>

        <div className="flex items-center space-x-4">
          <button className="relative text-gray-400 hover:text-white">
            <Bell size={20} />
            <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">2</span>
          </button>
          
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-gradient-to-br from-purple-500 to-pink-500 rounded-full flex items-center justify-center">
              <span className="text-white text-xs font-bold">U</span>
            </div>
            <span className="hidden sm:block">John.Smith</span>
            <ChevronDown size={16} className="text-gray-400" />
          </div>
        </div>
      </header>

      <div className="flex flex-1 overflow-hidden">
        {/* Left Sidebar Navigation */}
        <aside className={`bg-black w-64 border-r border-gray-800 overflow-y-auto ${isNavCollapsed ? 'hidden lg:block' : 'block'}`}>
          <div className="p-4">
            {/* Discover Section */}
            <div className="mb-6">
              <h3 className="text-xs text-gray-500 uppercase mb-3 px-2">Discover</h3>
              <nav className="space-y-1">
                <a href="#" className="flex items-center space-x-3 px-2 py-2 text-gray-300 hover:text-white hover:bg-gray-800 rounded">
                  <div className="w-5 h-5 bg-green-500 rounded-full flex items-center justify-center">
                    <div className="w-2 h-2 bg-white rounded-full"></div>
                  </div>
                  <span className="font-medium">What's new</span>
                </a>
                <a href="#" className="flex items-center space-x-3 px-2 py-2 text-gray-300 hover:text-white hover:bg-gray-800 rounded">
                  <Music className="text-blue-500" size={20} />
                  <span className="font-medium">Genres</span>
                </a>
                <a href="#" className="flex items-center space-x-3 px-2 py-2 text-gray-300 hover:text-white hover:bg-gray-800 rounded">
                  <Grid3X3 className="text-purple-500" size={20} />
                  <span className="font-medium">Events</span>
                  <span className="bg-blue-500 text-white text-xs px-2 py-1 rounded-full ml-auto">6</span>
                </a>
                <a href="#" className="flex items-center space-x-3 px-2 py-2 text-blue-400 bg-gray-800 rounded">
                  <List className="text-blue-400" size={20} />
                  <span className="font-medium">Listen</span>
                </a>
                <a href="#" className="flex items-center space-x-3 px-2 py-2 text-gray-300 hover:text-white hover:bg-gray-800 rounded">
                  <Youtube className="text-red-500" size={20} />
                  <span className="font-medium">Video</span>
                </a>
              </nav>
            </div>

            {/* Interface Section */}
            <div className="mb-6">
              <h3 className="text-xs text-gray-500 uppercase mb-3 px-2">Interface</h3>
              <nav className="space-y-1">
                <div className="px-2 py-2 text-gray-300">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <Grid3X3 size={20} />
                      <span>Layouts</span>
                    </div>
                    <ChevronRight size={16} />
                  </div>
                </div>
                <div className="px-2 py-2 text-gray-300">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <div className="w-5 h-5 bg-purple-500 rounded"></div>
                      <span>UI Kit</span>
                    </div>
                    <ChevronRight size={16} />
                  </div>
                </div>
                <div className="px-2 py-2 text-gray-300">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <Grid3X3 size={20} />
                      <span>Pages</span>
                    </div>
                    <ChevronRight size={16} />
                  </div>
                </div>
              </nav>
            </div>

            {/* Playlist Section */}
            <div>
              <div className="flex items-center justify-between mb-3 px-2">
                <h3 className="text-xs text-gray-500 uppercase">Playlist</h3>
                <Plus size={16} className="text-gray-500 hover:text-white cursor-pointer" />
              </div>
              <nav className="space-y-1">
                <a href="#" className="flex items-center space-x-3 px-2 py-2 text-gray-300 hover:text-white hover:bg-gray-800 rounded">
                  <Music size={20} />
                  <span>Hip-Pop</span>
                </a>
                <a href="#" className="flex items-center space-x-3 px-2 py-2 text-gray-300 hover:text-white hover:bg-gray-800 rounded">
                  <List className="text-green-500" size={20} />
                  <span>Jazz</span>
                  <span className="bg-green-500 text-white text-xs px-2 py-1 rounded-full ml-auto">9</span>
                </a>
              </nav>
            </div>
          </div>

          {/* User Profile at Bottom */}
          <div className="p-4 border-t border-gray-800 mt-auto">
            <div className="flex items-center space-x-3">
              <div className="relative">
                <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-500 rounded-full flex items-center justify-center">
                  <span className="text-white font-bold">JS</span>
                </div>
                <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 border-2 border-black rounded-full"></div>
              </div>
              <div className="flex-1">
                <div className="font-medium text-white">John.Smith</div>
                <div className="text-xs text-gray-400">Art Director</div>
              </div>
              <ChevronDown size={16} className="text-gray-400" />
            </div>
          </div>
        </aside>

        {/* Main Content Area */}
        <div className="flex-1 flex overflow-hidden">
          {/* Left Panel - Artist & Songs */}
          <section className="w-2/5 bg-black border-r border-gray-800 overflow-y-auto">
            {/* Artist Header */}
            <div className="relative">
              <div className="w-full h-64 bg-gradient-to-br from-purple-600 via-blue-600 to-green-500"></div>
              <div className="absolute inset-0 bg-gradient-to-t from-blue-600 to-transparent"></div>
              <div className="absolute top-4 right-4">
                <div className="flex space-x-1">
                  {[1,2,3,4,5].map((bar) => (
                    <div key={bar} className={`w-1 bg-green-500 animate-pulse`} style={{height: `${Math.random() * 20 + 10}px`}}></div>
                  ))}
                </div>
              </div>
              <div className="absolute bottom-0 left-0 right-0 p-6">
                <div className="flex items-end justify-between">
                  <div>
                    <h1 className="text-2xl font-light text-white">Soph Ashe</h1>
                  </div>
                  <div className="text-right text-sm text-white">
                    <div>101,400</div>
                    <div>Followers</div>
                  </div>
                </div>
              </div>
            </div>

            {/* Songs List */}
            <div className="p-0">
              {songs.map((song, index) => (
                <div key={song.id} className="flex items-center px-4 py-3 hover:bg-gray-900 border-b border-gray-800 group">
                  <button 
                    className="mr-4 text-gray-400 hover:text-white"
                    onClick={() => setCurrentSong(index)}
                  >
                    {currentSong === index && isPlaying ? (
                      <Pause size={16} />
                    ) : (
                      <Play size={16} />
                    )}
                  </button>
                  
                  <div className="flex-1">
                    <div className="text-white truncate">{song.title}</div>
                    <div className="text-gray-400 text-sm">-- {song.duration}</div>
                  </div>
                  
                  <div className="flex items-center space-x-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button className="text-gray-400 hover:text-white">
                      <Download size={16} />
                    </button>
                    <button className="text-gray-400 hover:text-white">
                      <Plus size={16} />
                    </button>
                    <button className="text-gray-400 hover:text-white">
                      <X size={16} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Center Panel - Recently Played */}
          <section className="w-2/5 bg-gray-900 overflow-y-auto">
            <div className="p-0">
              {recentSongs.map((song, index) => (
                <div key={index} className="flex items-center p-4 hover:bg-gray-800 border-b border-gray-700 group">
                  <button className="mr-4 text-gray-400 hover:text-white opacity-0 group-hover:opacity-100 transition-opacity">
                    <Play size={16} />
                  </button>
                  
                  <div className={`w-12 h-12 rounded mr-4 ${song.image} flex items-center justify-center`}>
                    <Music className="text-white" size={20} />
                  </div>
                  
                  <div className="flex-1">
                    <div className="text-white truncate">{song.title}</div>
                    <div className="text-gray-400 text-sm">by {song.artist}</div>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Right Panel - Promotional Cards */}
          <section className="w-1/5 bg-gray-100 overflow-y-auto">
            <div className="p-0">
              {promotionalCards.map((card, index) => (
                <div key={index} className="relative h-48 overflow-hidden group cursor-pointer">
                  <div className={`w-full h-full ${card.image}`}></div>
                  <div className={`absolute inset-0 ${card.bgClass} bg-opacity-80 opacity-0 group-hover:opacity-100 transition-opacity duration-300`}>
                    <div className="p-6 h-full flex flex-col justify-between">
                      <div>
                        <h3 className={`text-xl font-bold ${card.textClass} uppercase`}>{card.title}</h3>
                        <p className={`text-sm ${card.textClass} mt-2`}>{card.subtitle}</p>
                      </div>
                      <div className="flex justify-end">
                        <ChevronRight className={card.textClass} size={24} />
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>

      {/* Bottom Music Player */}
      <footer className="bg-green-600 p-4">
        <div className="flex items-center justify-between">
          {/* Previous/Play/Next Controls */}
          <div className="flex items-center space-x-4">
            <button className="text-white hover:text-gray-200">
              <SkipBack size={20} />
            </button>
            <button 
              onClick={() => setIsPlaying(!isPlaying)}
              className="text-white hover:text-gray-200"
            >
              {isPlaying ? <Pause size={32} /> : <Play size={32} />}
            </button>
            <button className="text-white hover:text-gray-200">
              <SkipForward size={20} />
            </button>
            <button className="text-white hover:text-gray-200">
              <List size={20} />
            </button>
          </div>

          {/* Progress Bar & Song Info */}
          <div className="flex-1 mx-8">
            <div className="flex items-center space-x-4">
              <div className="flex-1">
                <div className="bg-black bg-opacity-30 rounded-full h-1">
                  <div className="bg-white h-1 rounded-full w-1/3"></div>
                </div>
                <div className="text-white text-sm mt-1">
                  {songs[currentSong]?.title || "No song selected"}
                </div>
              </div>
              <div className="text-white text-xs">1:45</div>
              <div className="text-white text-xs">4:35</div>
            </div>
          </div>

          {/* Volume & Additional Controls */}
          <div className="flex items-center space-x-4">
            <button className="text-white hover:text-gray-200">
              <Volume2 size={20} />
            </button>
            <div className="w-20 bg-black bg-opacity-30 rounded-full h-1">
              <div className="bg-white h-1 rounded-full w-3/4"></div>
            </div>
            <button className="text-white hover:text-gray-200">
              <Shuffle size={20} />
            </button>
            <button className="text-white hover:text-gray-200">
              <Repeat size={20} />
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
