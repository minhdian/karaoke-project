import {
  Bell,
  BookOpen,
  List,
  Menu,
  Mic,
  Pause,
  Play,
  Plus,
  Repeat,
  RotateCcw,
  Search,
  Settings,
  SkipBack,
  SkipForward,
  User,
  Video,
  Volume2,
  VolumeX,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import ReactPlayer from "react-player";
import { Panel, PanelGroup, PanelResizeHandle } from "react-resizable-panels";
import { Virtuoso } from "react-virtuoso";
import mockCourseData from "./mock-course.json";
import { subtitles } from "./mock-sub";
import { useUIStore } from "./store";

// Type definitions
interface Lesson {
  id: number;
  title: string;
  type: "video" | "audio";
  url: string;
  subtitle: string;
}

interface Chapter {
  id: number;
  title: string;
  lessons: Lesson[];
}

interface Course {
  id: number;
  title: string;
  image: string;
  description: string;
  chapters: Chapter[];
}

export default function StudyScreenTest() {
  // UI Store
  const {
    activeTabs,
    showSidebar,
    showBottomBar,
    showCourseList,
    toggleTab,
    clearAllTabs,
  } = useUIStore();

  const initialState = {
    played: 0,
    playedSeconds: 0,
    seeking: false,
    loop: false,
  };
  const [state, setState] = useState(initialState);

  // Navigation state
  const [isNavCollapsed, setIsNavCollapsed] = useState(false);

  // Player state
  const [isPlaying, setIsPlaying] = useState(false);

  // Educational content state
  const [selectedCourse, setSelectedCourse] = useState<Course | null>(null);
  const [activeChapter, setActiveChapter] = useState<Chapter | null>(null);
  const [currentLesson, setCurrentLesson] = useState<Lesson | null>(null);
  const [rewindSeconds, setRewindSeconds] = useState(5); // State cho số giây lùi lại

  const [currentSubtitle, setCurrentSubtitle] = useState<number | null>(null);
  const [manualSubtitleTime, setManualSubtitleTime] = useState<number | null>(
    null
  ); // Thời gian khi user click subtitle thủ công
  const [isRepeating, setIsRepeating] = useState(false);
  const [isChapterLooping, setIsChapterLooping] = useState(false); // State cho lặp lại toàn bộ chapter
  const [isFocusMode, setIsFocusMode] = useState(false); // State cho Focus mode
  const [repeatSubtitle, setRepeatSubtitle] = useState<
    (typeof subtitles)[0] | null
  >(null); // State cho subtitle đang repeat

  const [currentSubtitles, setCurrentSubtitles] = useState<typeof subtitles>(
    []
  );
  const [subtitleDisplayMode, setSubtitleDisplayMode] = useState<
    "both" | "english" | "vietnamese"
  >("both");
  const [volume, setVolume] = useState(0.8); // State cho volume (0-1)
  const [duration, setDuration] = useState(0); // State cho tổng thời gian video
  const playerRef = useRef<any>(null);
  const audioRef = useRef<HTMLAudioElement>(null);
  const virtuosoRef = useRef<any>(null);

  // Convert mock data to proper types
  const courses: Course[] = mockCourseData.courses.map((course) => ({
    ...course,
    chapters: course.chapters.map((chapter) => ({
      ...chapter,
      lessons: chapter.lessons.map((lesson) => ({
        ...lesson,
        type: lesson.type as "video" | "audio",
      })),
    })),
  }));

  // Event handlers
  const handleCourseSelect = (course: Course) => {
    setSelectedCourse(course);
    if (course.chapters.length > 0) {
      setActiveChapter(course.chapters[0]);
      setCurrentLesson(null);
    }
    setCurrentSubtitles([]);
  };

  const handleChapterSelect = (chapter: Chapter) => {
    setActiveChapter(chapter);
    setCurrentLesson(null);
    setCurrentSubtitles([]);
  };

  const handleLessonSelect = (lesson: Lesson, autoPlay: boolean = false) => {
    console.log("handleLessonSelect called:", {
      lesson: lesson.title,
      autoPlay,
    });
    setCurrentLesson(lesson);
    setCurrentSubtitles(subtitles);
    setIsPlaying(autoPlay); // Chỉ phát nếu autoPlay = true

    // Reset thời gian và duration khi chuyển lesson
    setState((prevState) => ({
      ...prevState,
      played: 0,
      playedSeconds: 0,
      seeking: false,
    }));
    setDuration(0);
  };

  // Hàm lấy lesson trước đó trong chapter
  const getPreviousLesson = () => {
    if (!activeChapter || !currentLesson) return null;

    const currentIndex = activeChapter.lessons.findIndex(
      (lesson) => lesson.id === currentLesson.id
    );

    if (currentIndex === -1 || currentIndex === 0) {
      return null; // Không tìm thấy hoặc đã là lesson đầu tiên
    }

    return activeChapter.lessons[currentIndex - 1];
  };

  // Xử lý skip đến lesson tiếp theo
  const handleSkipForward = () => {
    const nextLesson = getNextLesson();
    if (nextLesson) {
      console.log("Skipping to next lesson:", nextLesson.title);
      handleLessonSelect(nextLesson, isPlaying); // Giữ nguyên trạng thái play/pause
    } else {
      console.log("No next lesson available");
    }
  };

  // Xử lý skip về lesson trước đó
  const handleSkipBack = () => {
    const previousLesson = getPreviousLesson();
    if (previousLesson) {
      console.log("Skipping to previous lesson:", previousLesson.title);
      handleLessonSelect(previousLesson, isPlaying); // Giữ nguyên trạng thái play/pause
    } else {
      console.log("No previous lesson available");
    }
  };

  const handleSubtitleClick = (subtitle: (typeof subtitles)[0]) => {
    // Convert subtitle start time (HH:MM:SS,mmm) to seconds with milliseconds precision
    const totalSeconds = timeToSeconds(subtitle.start);

    console.log("Seeking to subtitle:", {
      subtitle: subtitle.text,
      timeString: subtitle.start,
      totalSeconds: totalSeconds,
    });

    // Set manual selection time để khóa auto update trong 500ms
    setManualSubtitleTime(totalSeconds);

    // Set highlight cho subtitle được click
    setCurrentSubtitle(subtitle.id);

    // Seek video player
    if (currentLesson?.type === "video" && playerRef.current) {
      playerRef.current.currentTime = totalSeconds;
    }

    // Seek audio player
    if (currentLesson?.type === "audio" && audioRef.current) {
      audioRef.current.currentTime = totalSeconds;
    }

    // Clear manual time sau 1 giây để cho phép auto update trở lại
    setTimeout(() => {
      setManualSubtitleTime(null);
    }, 1000);
  };

  // Hàm xử lý lùi lại video
  const handleRewind = () => {
    if (playerRef.current) {
      // @ts-ignore
      const currentTime = playerRef.current.currentTime;
      const newTime = Math.max(0, currentTime - rewindSeconds); // Không cho phép thời gian âm
      // @ts-ignore
      playerRef.current.currentTime = newTime;
    }
  };

  // Hàm xử lý lặp lại subtitle
  const handleRepeat = () => {
    setIsRepeating(!isRepeating);
    // Khi bật repeat, tắt các chế độ loop khác để tránh xung đột
    if (!isRepeating) {
      setState((prevState) => ({ ...prevState, loop: false }));
      setIsChapterLooping(false);
    }
  };

  // Hàm xử lý lặp lại video
  const handleVideoLoop = () => {
    setState((prevState) => ({ ...prevState, loop: !prevState.loop }));
    // Nếu bật video loop thì tắt chapter loop
    if (!state.loop) {
      setIsChapterLooping(false);
    }
  };

  // Hàm xử lý lặp lại chapter (toàn bộ video trong chương)
  const handleChapterLoop = () => {
    setIsChapterLooping(!isChapterLooping);
    // Nếu bật chapter loop thì tắt video loop
    if (!isChapterLooping) {
      setState((prevState) => ({ ...prevState, loop: false }));
    }
  };

  // Hàm xử lý thay đổi volume
  const handleVolumeChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const newVolume = parseFloat(event.target.value);
    setVolume(newVolume);
  };

  // Chuyển đổi thời gian từ "00:00:00,000" sang giây
  const timeToSeconds = (timeString: string) => {
    const [hours, minutes, seconds] = timeString.split(":");
    const [secs, ms] = seconds.split(",");

    return (
      Number(hours) * 3600 +
      Number(minutes) * 60 +
      Number(secs) +
      Number(ms) / 1000
    );
  };

  // Hàm format thời gian từ giây sang MM:SS hoặc HH:MM:SS
  const formatTime = (seconds: number) => {
    if (isNaN(seconds)) return "0:00";

    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = Math.floor(seconds % 60);

    if (hours > 0) {
      return `${hours}:${minutes.toString().padStart(2, "0")}:${secs
        .toString()
        .padStart(2, "0")}`;
    } else {
      return `${minutes}:${secs.toString().padStart(2, "0")}`;
    }
  };
  // Hàm theo dõi subtitle dựa trên thời gian hiện tại
  const updateCurrentSubtitle = (
    currentTime: number,
    prioritySubtitleId?: number
  ) => {
    console.log(
      "Updating subtitle for time:",
      currentTime,
      "Priority ID:",
      prioritySubtitleId
    );

    // Nếu vừa click subtitle thủ công (trong vòng 500ms), không auto update
    if (
      manualSubtitleTime &&
      Math.abs(currentTime - manualSubtitleTime) < 0.5
    ) {
      console.log("Skipping auto update due to recent manual selection");
      return;
    }

    // Tìm tất cả subtitle phù hợp với thời gian hiện tại
    const matchingSubtitles = subtitles.filter((sub) => {
      const startTime = timeToSeconds(sub.start);
      const endTime = timeToSeconds(sub.end);
      return currentTime >= startTime && currentTime <= endTime;
    });

    let current = null;

    if (matchingSubtitles.length > 0) {
      if (prioritySubtitleId) {
        // Nếu có priority subtitle và nó trong danh sách phù hợp, chọn nó
        current =
          matchingSubtitles.find((sub) => sub.id === prioritySubtitleId) ||
          matchingSubtitles[0];
      } else {
        // Không có priority, chọn subtitle đầu tiên trong danh sách
        current = matchingSubtitles[0];
      }
    }

    if (current && current.id !== currentSubtitle) {
      console.log("Setting current subtitle:", current.id, current.text);
      setCurrentSubtitle(current.id);

      // Auto scroll to current subtitle when Focus mode is enabled
      if (isFocusMode && virtuosoRef.current && currentSubtitles.length > 0) {
        const currentIndex = currentSubtitles.findIndex(
          (sub) => sub.id === current.id
        );
        if (currentIndex !== -1) {
          console.log("Auto-scrolling to subtitle index:", currentIndex);
          virtuosoRef.current.scrollToIndex({
            index: currentIndex,
            align: "center",
            behavior: "smooth",
          });
        }
      }
    } else if (!current && currentSubtitle && !manualSubtitleTime) {
      // Chỉ xóa highlight khi không có subtitle nào đang phát và không phải manual selection
      console.log("Clearing current subtitle");
      setCurrentSubtitle(null);
    }
  };

  // Theo dõi thời gian video để xác định subtitle hiện tại
  const handleProgress = (_state: any) => {
    // const currentTime = state.playedSeconds;
    // updateCurrentSubtitle(currentTime);
  };

  // Hàm lấy lesson tiếp theo trong chapter
  const getNextLesson = () => {
    if (!activeChapter || !currentLesson) return null;

    const currentIndex = activeChapter.lessons.findIndex(
      (lesson) => lesson.id === currentLesson.id
    );

    if (
      currentIndex === -1 ||
      currentIndex === activeChapter.lessons.length - 1
    ) {
      return null; // Không tìm thấy hoặc đã là lesson cuối
    }

    return activeChapter.lessons[currentIndex + 1];
  };

  // Hàm lấy lesson đầu tiên trong chapter
  const getFirstLessonInChapter = () => {
    if (!activeChapter || activeChapter.lessons.length === 0) return null;
    return activeChapter.lessons[0];
  };

  // Xử lý khi video kết thúc
  const handleEnded = () => {
    console.log("Video ended, checking conditions:", {
      isRepeating,
      loop: state.loop,
      isChapterLooping,
      hasRepeatSubtitle: !!repeatSubtitle,
    });

    // Xử lý lặp lại subtitle - KHÔNG làm gì vì logic repeat đã tự xử lý
    if (isRepeating && repeatSubtitle) {
      console.log("Subtitle repeat mode active - letting repeat logic handle");
      return;
    }

    // Nếu chapter looping được bật và video loop tắt
    if (isChapterLooping && !state.loop) {
      const nextLesson = getNextLesson();

      if (nextLesson) {
        console.log("Chapter loop: Playing next lesson:", nextLesson.title);
        handleLessonSelect(nextLesson, true);
      } else {
        // Đã hết lesson trong chapter, quay lại lesson đầu tiên
        const firstLesson = getFirstLessonInChapter();
        if (firstLesson) {
          console.log(
            "Chapter loop: Restarting chapter with first lesson:",
            firstLesson.title
          );
          handleLessonSelect(firstLesson, true);
        }
      }
      return;
    }

    // Logic mặc định: không loop gì cả
    if (!state.loop) {
      console.log("No loop enabled, stopping playback");
      setIsPlaying(false);
    }
  };

  // Xử lý khi bật/tắt repeat mode
  useEffect(() => {
    if (isRepeating) {
      // Khi bật repeat, tìm subtitle hiện tại để repeat
      if (playerRef.current || audioRef.current) {
        const currentTime =
          playerRef.current?.currentTime || audioRef.current?.currentTime || 0;
        const current = subtitles.find((sub) => {
          const startTime = timeToSeconds(sub.start);
          const endTime = timeToSeconds(sub.end);
          return currentTime >= startTime && currentTime <= endTime;
        });

        if (current) {
          setRepeatSubtitle(current);
          setCurrentSubtitle(current.id);
          console.log("Repeat mode ON - Selected subtitle:", current.text);
        }
      }
    } else {
      // Khi tắt repeat, clear subtitle được repeat
      setRepeatSubtitle(null);
      console.log("Repeat mode OFF");
    }
  }, [isRepeating]);

  // Logic repeat subtitle đơn giản
  useEffect(() => {
    if (!isRepeating || !repeatSubtitle) return;

    const checkRepeat = () => {
      const player = playerRef.current || audioRef.current;
      if (!player) return;

      const currentTime = player.currentTime;
      const endTime = timeToSeconds(repeatSubtitle.end);

      // Nếu đã phát hết subtitle, quay lại đầu
      if (currentTime >= endTime) {
        const startTime = timeToSeconds(repeatSubtitle.start);
        player.currentTime = startTime;
        console.log("Repeating subtitle:", repeatSubtitle.text);
      }
    };

    const interval = setInterval(checkRepeat, 100);
    return () => clearInterval(interval);
  }, [isRepeating, repeatSubtitle]);

  // Điều khiển volume cho audio/video elements
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = volume;
    }
  }, [volume]);

  const handleTimeUpdate = () => {
    const player = playerRef.current;
    // Chỉ update khi không kéo thanh seekbar
    if (!player || state.seeking) return;
    if (!player.duration) return;

    setState((prevState) => ({
      ...prevState,
      playedSeconds: player.currentTime,
      played: player.currentTime / player.duration,
    }));

    // Cập nhật subtitle highlight cho video
    updateCurrentSubtitle(player.currentTime);

    // Cập nhật duration nếu chưa có
    if (duration === 0 && player.duration) {
      setDuration(player.duration);
    }
  };

  // Hàm xử lý khi video load và có duration
  const handleDuration = (duration: number) => {
    setDuration(duration);
  };
  const handleSeekMouseDown = () => {
    setState((prevState) => ({ ...prevState, seeking: true }));
  };

  const handleSeekChange = (event: React.SyntheticEvent<HTMLInputElement>) => {
    const inputTarget = event.target as HTMLInputElement;
    setState((prevState) => ({
      ...prevState,
      played: Number.parseFloat(inputTarget.value),
    }));
  };

  const handleSeekMouseUp = (event: React.SyntheticEvent<HTMLInputElement>) => {
    const inputTarget = event.target as HTMLInputElement;
    setState((prevState) => ({ ...prevState, seeking: false }));
    if (playerRef.current) {
      playerRef.current.currentTime =
        Number.parseFloat(inputTarget.value) * playerRef.current.duration;
    }
  };
  const seekbarRef = useRef<HTMLInputElement>(null);
  const [hoverTime, setHoverTime] = useState<number | null>(null);
  const [hoverX, setHoverX] = useState(0);

  const handleSeekbarHover = (e: React.MouseEvent<HTMLInputElement>) => {
    if (!seekbarRef.current) return;

    // Lấy duration thực từ player (ưu tiên player duration hơn state duration)
    let actualDuration = duration;
    if (currentLesson?.type === "video" && playerRef.current?.duration) {
      actualDuration = playerRef.current.duration;
    } else if (currentLesson?.type === "audio" && audioRef.current?.duration) {
      actualDuration = audioRef.current.duration;
    }

    if (!actualDuration) return; // Không có duration thì không tính được

    const rect = seekbarRef.current.getBoundingClientRect();
    let x = e.clientX - rect.left; // khoảng cách từ đầu thanh
    x = Math.max(0, Math.min(x, rect.width)); // Clamp x trong bounds
    const percent = x / rect.width; // tỉ lệ %
    const hoverTime = percent * actualDuration; // tính ra thời gian tại vị trí chuột

    console.log("Seekbar hover fixed:", {
      stateDuration: duration,
      actualDuration,
      percent: percent.toFixed(3),
      hoverTime: hoverTime.toFixed(2),
      currentTime: state.playedSeconds?.toFixed(2),
      difference:
        Math.abs(hoverTime - (state.playedSeconds || 0)).toFixed(2) + "s",
    });

    setHoverTime(hoverTime); // lưu vào state để hiển thị
    setHoverX(x); // để căn tooltip gần chuột
  };
  const { played, loop } = state;

  return (
    <div className="flex flex-col h-screen bg-black text-white">
      {/* Top Navigation */}
      <nav className="bg-black border-b border-gray-800 px-3 lg:px-6 py-2 lg:py-3">
        <div className="flex items-center justify-between">
          {/* Left Side */}
          <div className="flex items-center space-x-3 lg:space-x-6">
            <button
              onClick={() => setIsNavCollapsed(!isNavCollapsed)}
              className="text-gray-400 hover:text-white xl:hidden"
            >
              <Menu className="w-5 h-5 lg:w-6 lg:h-6" />
            </button>

            <div className="flex items-center space-x-2 lg:space-x-4">
              <div className="w-6 h-6 lg:w-8 lg:h-8 bg-green-500 rounded-full flex items-center justify-center">
                <BookOpen className="w-3 h-3 lg:w-4 lg:h-4 text-white" />
              </div>
              <span className="text-lg lg:text-xl font-bold hidden sm:block">
                EduPlatform
              </span>
            </div>
          </div>

          {/* Center - Search */}
          <div className="flex-1 max-w-md lg:max-w-xl mx-3 lg:mx-6">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4 lg:w-5 lg:h-5" />
              <input
                type="text"
                placeholder="Search courses, lessons..."
                className="w-full bg-gray-800 text-white pl-9 lg:pl-12 pr-4 py-2 lg:py-3 rounded-full text-sm lg:text-base focus:outline-none focus:ring-2 focus:ring-green-500"
              />
            </div>
          </div>

          {/* Right Side */}
          <div className="flex items-center space-x-2 lg:space-x-4">
            <button className="text-gray-400 hover:text-white">
              <Bell className="w-4 h-4 lg:w-5 lg:h-5" />
            </button>

            {/* 3 Tabs */}
            <div
              className="hidden md:flex items-center bg-gray-800 rounded-lg p-1 ml-4 relative"
              onDoubleClick={clearAllTabs}
              title="Double-click to clear all tabs"
            >
              {activeTabs.length > 0 && (
                <span className="absolute -top-2 -right-2 bg-green-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center font-bold">
                  {activeTabs.length}
                </span>
              )}
              <button
                onClick={() => toggleTab("overview")}
                className={`px-3 py-1.5 text-sm rounded-md transition-all ${
                  activeTabs.includes("overview")
                    ? "bg-green-600 text-white shadow-md"
                    : "text-gray-400 hover:text-white hover:bg-gray-700"
                }`}
              >
                Overview
              </button>
              <button
                onClick={() => toggleTab("lessons")}
                className={`px-3 py-1.5 text-sm rounded-md transition-all ${
                  activeTabs.includes("lessons")
                    ? "bg-green-600 text-white shadow-md"
                    : "text-gray-400 hover:text-white hover:bg-gray-700"
                }`}
              >
                Lessons
              </button>
              <button
                onClick={() => toggleTab("transcript")}
                className={`px-3 py-1.5 text-sm rounded-md transition-all ${
                  activeTabs.includes("transcript")
                    ? "bg-green-600 text-white shadow-md"
                    : "text-gray-400 hover:text-white hover:bg-gray-700"
                }`}
              >
                Transcript
              </button>
            </div>

            <button className="text-gray-400 hover:text-white">
              <Settings className="w-4 h-4 lg:w-5 lg:h-5" />
            </button>
            <button className="text-gray-400 hover:text-white">
              <User className="w-4 h-4 lg:w-5 lg:h-5" />
            </button>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <div className="flex-1 flex overflow-hidden">
        <PanelGroup autoSaveId="conditional" direction="horizontal">
          {/* Sidebar Navigation */}
          {showSidebar && (
            <>
              <Panel id="left" order={1} maxSize={20}>
                <aside
                  className={`fixed xl:static inset-y-0 left-0 z-40 w-60 lg:w-72 bg-gray-900 border-r border-gray-800 transform transition-all duration-300 ease-in-out ${
                    isNavCollapsed
                      ? "-translate-x-full xl:translate-x-0"
                      : "translate-x-0"
                  } overflow-y-auto animate-in slide-in-from-left`}
                >
                  <div className="p-3 lg:p-6">
                    <h2 className="text-white font-semibold mb-4 lg:mb-6 flex items-center">
                      <BookOpen className="w-5 h-5 mr-2" />
                      Learning Dashboard
                    </h2>

                    <nav className="space-y-1 lg:space-y-2">
                      {[
                        { id: "dashboard", label: "Dashboard", icon: BookOpen },
                        { id: "courses", label: "My Courses", icon: Video },
                        { id: "progress", label: "Progress", icon: List },
                        {
                          id: "certificates",
                          label: "Certificates",
                          icon: Plus,
                        },
                      ].map((item) => (
                        <button
                          key={item.id}
                          className="w-full text-left px-3 lg:px-4 py-2 lg:py-3 text-sm lg:text-base text-gray-300 hover:text-white hover:bg-gray-800 rounded-lg transition-colors flex items-center"
                        >
                          <item.icon className="w-4 h-4 lg:w-5 lg:h-5 mr-2 lg:mr-3" />
                          {item.label}
                        </button>
                      ))}
                    </nav>
                  </div>
                </aside>
              </Panel>
              <PanelResizeHandle className="w-2 bg-blue-800" />
            </>
          )}
          <Panel id="center" order={2}>
            {/* Main Content Area */}
            <div
              className={`flex-1 flex overflow-hidden transition-all duration-300 ${
                !isNavCollapsed ? "xl:ml-0" : "ml-0"
              }`}
            >
              {/* Left Panel - Course Content or Video Player */}
              <section
                className={`w-full ${
                  showCourseList ? "md:w-2/5" : "md:w-1/2"
                } bg-black border-r border-gray-800 overflow-y-auto`}
              >
                {selectedCourse ? (
                  <>
                    {/* Course/Lesson Header */}
                    <div className="relative">
                      {currentLesson ? (
                        // Video/Audio Player
                        <div className="w-full h-48 sm:h-56 lg:h-64 bg-black flex items-center justify-center">
                          {currentLesson.type === "video" ? (
                            <ReactPlayer
                              ref={playerRef}
                              src={currentLesson.url}
                              width="100%"
                              height="100%"
                              controls={true}
                              playing={isPlaying}
                              volume={volume}
                              loop={loop}
                              onProgress={handleProgress}
                              onTimeUpdate={handleTimeUpdate}
                              onDuration={handleDuration}
                              onEnded={handleEnded}
                              onPlay={() => setIsPlaying(true)}
                              onPause={() => setIsPlaying(false)}
                              {...({} as any)}
                            />
                          ) : (
                            <div className="w-full h-full bg-gradient-to-br from-orange-500 to-red-500 flex items-center justify-center">
                              <div className="text-center">
                                <Mic className="w-16 h-16 text-white mx-auto mb-4" />
                                <h3 className="text-white text-lg font-medium">
                                  {currentLesson.title}
                                </h3>
                                <p className="text-gray-200 text-sm">
                                  Audio Lesson
                                </p>
                                <audio
                                  ref={audioRef}
                                  className="mt-4"
                                  controls
                                  loop={loop}
                                  src={currentLesson.url}
                                  onPlay={() => setIsPlaying(true)}
                                  onPause={() => setIsPlaying(false)}
                                  onDurationChange={(e) =>
                                    handleDuration(
                                      (e.target as HTMLAudioElement).duration
                                    )
                                  }
                                  onTimeUpdate={(e) => {
                                    const audio = e.target as HTMLAudioElement;
                                    if (!state.seeking && audio.duration) {
                                      setState((prevState) => ({
                                        ...prevState,
                                        playedSeconds: audio.currentTime,
                                        played:
                                          audio.currentTime / audio.duration,
                                      }));
                                      // Cập nhật subtitle highlight cho audio
                                      updateCurrentSubtitle(audio.currentTime);
                                    }
                                  }}
                                />
                              </div>
                            </div>
                          )}
                        </div>
                      ) : (
                        // Course Image
                        <div className="w-full h-48 sm:h-56 lg:h-64 bg-gradient-to-br from-indigo-600 via-purple-600 to-pink-600 relative">
                          <div className="absolute inset-0 bg-black bg-opacity-40"></div>
                          <div className="absolute bottom-0 left-0 right-0 p-4 lg:p-6">
                            <div className="flex items-end justify-between">
                              <div>
                                <h1 className="text-xl lg:text-2xl font-bold text-white">
                                  {selectedCourse.title}
                                </h1>
                                <p className="text-gray-200 text-sm mt-2">
                                  {selectedCourse.description}
                                </p>
                              </div>
                              <div className="text-right text-sm text-white">
                                <div className="text-base lg:text-lg">
                                  {selectedCourse.chapters.length}
                                </div>
                                <div className="text-xs lg:text-sm">
                                  Chapters
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Chapter Tabs */}
                    <div className="bg-black border-b border-gray-800">
                      <div className="flex space-x-0 overflow-x-auto">
                        {selectedCourse.chapters.map((chapter) => (
                          <button
                            key={chapter.id}
                            onClick={() => handleChapterSelect(chapter)}
                            className={`px-4 lg:px-6 py-3 lg:py-4 text-sm lg:text-base font-medium whitespace-nowrap border-b-2 transition-colors ${
                              activeChapter?.id === chapter.id
                                ? "text-green-400 border-green-400 bg-gray-900"
                                : "text-gray-400 border-transparent hover:text-white hover:bg-gray-900"
                            }`}
                          >
                            <span>{chapter.title}</span>
                            <span className="ml-2 text-xs bg-gray-700 text-gray-300 px-2 py-1 rounded-full">
                              {chapter.lessons.length}
                            </span>
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Lessons List */}
                    {activeChapter && (
                      <div className="p-0">
                        {activeChapter.lessons.map((lesson) => (
                          <div
                            key={lesson.id}
                            className={`flex items-center px-3 lg:px-4 py-2 lg:py-3 hover:bg-gray-900 border-b border-gray-800 group cursor-pointer ${
                              currentLesson?.id === lesson.id
                                ? "bg-gray-900 border-green-500"
                                : ""
                            }`}
                            onClick={() => handleLessonSelect(lesson)}
                          >
                            <button className="mr-3 lg:mr-4 text-gray-400 hover:text-white">
                              {lesson.type === "video" ? (
                                <Video className="w-4 h-4 text-blue-400" />
                              ) : (
                                <Mic className="w-4 h-4 text-orange-400" />
                              )}
                            </button>

                            <div className="flex-1 min-w-0">
                              <div className="text-white truncate text-sm lg:text-base">
                                {lesson.title}
                              </div>
                              <div className="text-gray-400 text-xs lg:text-sm">
                                {lesson.type === "video"
                                  ? "Video Lesson"
                                  : "Audio Lesson"}
                              </div>
                            </div>

                            <div className="flex items-center space-x-1 lg:space-x-2">
                              <button
                                className="text-gray-400 hover:text-white p-1"
                                onClick={(e) => {
                                  e.stopPropagation(); // Ngăn click event lan ra div cha
                                  console.log("Play button clicked:", {
                                    currentLessonId: currentLesson?.id,
                                    clickedLessonId: lesson.id,
                                    isCurrentLesson:
                                      currentLesson?.id === lesson.id,
                                    isPlaying: isPlaying,
                                  });

                                  if (currentLesson?.id === lesson.id) {
                                    // Nếu là lesson đang được chọn, chỉ toggle play/pause
                                    console.log(
                                      "Same lesson - Toggling play/pause:",
                                      !isPlaying
                                    );
                                    setIsPlaying(!isPlaying);
                                  } else {
                                    // Nếu là lesson khác, chọn lesson này và phát luôn
                                    console.log(
                                      "Different lesson - Selecting and playing"
                                    );
                                    handleLessonSelect(lesson, true);
                                  }
                                }}
                              >
                                {currentLesson?.id === lesson.id &&
                                isPlaying ? (
                                  <Pause className="w-4 h-4" />
                                ) : (
                                  <Play className="w-4 h-4" />
                                )}
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </>
                ) : (
                  // Default Course Selection State
                  <div className="flex items-center justify-center h-full">
                    <div className="text-center">
                      <BookOpen className="w-16 h-16 text-gray-500 mx-auto mb-4" />
                      <h3 className="text-gray-400 text-lg font-medium">
                        Select a Course
                      </h3>
                      <p className="text-gray-500 text-sm">
                        Choose a course from the right panel to start learning
                      </p>
                    </div>
                  </div>
                )}
              </section>

              {/* Center Panel - Subtitles */}
              <section
                className={`hidden md:block w-full ${
                  showCourseList ? "md:w-2/5" : "md:w-1/2"
                } bg-gray-900 flex flex-col`}
              >
                <div className="p-4 flex-shrink-0">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center space-x-3">
                      <h3 className="text-white font-semibold flex items-center">
                        <List className="w-5 h-5 mr-2" />
                        Subtitles & Transcript
                      </h3>

                      {/* Focus Mode Button */}
                      <button
                        onClick={() => setIsFocusMode(!isFocusMode)}
                        className={`px-3 py-1.5 text-xs rounded-md transition-all border ${
                          isFocusMode
                            ? "bg-orange-600 text-white border-orange-500 shadow-md"
                            : "bg-transparent text-orange-400 border-orange-400 hover:bg-orange-600 hover:text-white"
                        }`}
                        title="Focus mode: Highlight only current subtitle"
                      >
                        Focus
                      </button>
                    </div>

                    {/* Subtitle Language Tabs */}
                    <div className="flex items-center bg-gray-800 rounded-lg p-1">
                      <button
                        onClick={() => setSubtitleDisplayMode("both")}
                        className={`px-2 py-1 text-xs rounded-md transition-all ${
                          subtitleDisplayMode === "both"
                            ? "bg-green-600 text-white shadow-md"
                            : "text-gray-400 hover:text-white hover:bg-gray-700"
                        }`}
                      >
                        EN+VI
                      </button>
                      <button
                        onClick={() => setSubtitleDisplayMode("english")}
                        className={`px-2 py-1 text-xs rounded-md transition-all ${
                          subtitleDisplayMode === "english"
                            ? "bg-green-600 text-white shadow-md"
                            : "text-gray-400 hover:text-white hover:bg-gray-700"
                        }`}
                      >
                        EN
                      </button>
                      <button
                        onClick={() => setSubtitleDisplayMode("vietnamese")}
                        className={`px-2 py-1 text-xs rounded-md transition-all ${
                          subtitleDisplayMode === "vietnamese"
                            ? "bg-green-600 text-white shadow-md"
                            : "text-gray-400 hover:text-white hover:bg-gray-700"
                        }`}
                      >
                        VI
                      </button>
                    </div>
                  </div>
                </div>

                {currentLesson ? (
                  <div className="flex-1 px-4 pb-4">
                    <Virtuoso
                      ref={virtuosoRef}
                      data={currentSubtitles}
                      style={{ height: "500px" }}
                      itemContent={(_, subtitle) => (
                        <div
                          key={subtitle.id}
                          className={`p-3 mb-2 rounded-lg hover:bg-gray-700 cursor-pointer transition-colors group ${
                            currentSubtitle === subtitle.id
                              ? "bg-green-800 border border-green-600"
                              : "bg-gray-800"
                          }`}
                          onClick={() => handleSubtitleClick(subtitle)}
                        >
                          {(subtitleDisplayMode === "both" ||
                            subtitleDisplayMode === "english") && (
                            <div
                              className={`text-white text-sm group-hover:text-green-400 ${
                                subtitleDisplayMode === "both" &&
                                subtitle.textVi
                                  ? "mb-2"
                                  : ""
                              }`}
                            >
                              {subtitle.text}
                            </div>
                          )}
                          {(subtitleDisplayMode === "both" ||
                            subtitleDisplayMode === "vietnamese") &&
                            subtitle.textVi && (
                              <div className="text-yellow-300 text-sm group-hover:text-yellow-200 italic">
                                {subtitle.textVi}
                              </div>
                            )}
                        </div>
                      )}
                    />
                  </div>
                ) : (
                  <div className="flex-1 flex items-center justify-center">
                    <div className="text-center">
                      <div className="text-gray-500">
                        <List className="w-12 h-12 mx-auto mb-3 opacity-50" />
                        <p>Select a lesson to view subtitles</p>
                      </div>
                    </div>
                  </div>
                )}
              </section>

              {/* Right Panel - Course List */}
              {showCourseList && (
                <section className="hidden lg:block w-full lg:w-1/5 bg-gray-100 overflow-y-auto animate-in slide-in-from-right duration-300">
                  <div className="p-4">
                    <h3 className="text-gray-800 font-semibold mb-4 flex items-center">
                      <BookOpen className="w-5 h-5 mr-2" />
                      Available Courses
                    </h3>

                    <div className="space-y-3">
                      {courses.map((course) => (
                        <div
                          key={course.id}
                          className={`bg-white rounded-lg p-4 cursor-pointer transition-all hover:shadow-md ${
                            selectedCourse?.id === course.id
                              ? "ring-2 ring-green-500 shadow-lg"
                              : "hover:bg-gray-50"
                          }`}
                          onClick={() => handleCourseSelect(course)}
                        >
                          <div className="bg-gradient-to-br from-blue-500 to-purple-500 h-24 rounded-lg mb-3"></div>
                          <h4 className="font-semibold text-gray-800 text-sm mb-2 line-clamp-2">
                            {course.title}
                          </h4>
                          <p className="text-gray-600 text-xs mb-2 line-clamp-2">
                            {course.description}
                          </p>
                          <div className="flex justify-between items-center">
                            <span className="text-xs text-gray-500">
                              {course.chapters.length} chapters
                            </span>
                            <span className="text-xs bg-green-100 text-green-600 px-2 py-1 rounded-full">
                              {course.chapters.reduce(
                                (total, chapter) =>
                                  total + chapter.lessons.length,
                                0
                              )}{" "}
                              lessons
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </section>
              )}
            </div>
          </Panel>
        </PanelGroup>
      </div>

      {/* Bottom Control Bar */}
      {showBottomBar && (
        <footer className="bg-green-600 p-2 sm:p-3 lg:p-4 animate-in slide-in-from-bottom duration-300">
          <div className="flex items-center justify-between">
            {/* Lesson Controls */}
            <div className="flex items-center space-x-2 sm:space-x-3 lg:space-x-4">
              {/* Button lùi lại với input số giây */}
              <div className="flex items-center space-x-1">
                <button
                  className="text-white hover:text-gray-200"
                  title="Lùi lại"
                  onClick={handleRewind}
                >
                  <RotateCcw className="w-4 h-4 sm:w-5 sm:h-5" />
                </button>
                <input
                  type="number"
                  defaultValue="5"
                  min="1"
                  max="60"
                  onChange={(e) => setRewindSeconds(Number(e.target.value))}
                  className="w-8 sm:w-10 h-6 sm:h-7 text-xs bg-black bg-opacity-50 text-white text-center rounded border border-white border-opacity-30 focus:outline-none focus:border-green-400"
                />
                <span className="text-white text-xs hidden sm:inline">
                  giây
                </span>
              </div>

              <button
                className="text-white hover:text-gray-200"
                onClick={handleSkipBack}
                disabled={!getPreviousLesson()}
                title={
                  getPreviousLesson()
                    ? `Previous: ${getPreviousLesson()?.title}`
                    : "No previous lesson"
                }
              >
                <SkipBack
                  className={`w-4 h-4 sm:w-5 sm:h-5 ${
                    !getPreviousLesson() ? "opacity-50" : ""
                  }`}
                />
              </button>

              <button
                onClick={() => setIsPlaying(!isPlaying)}
                className="text-white hover:text-gray-200"
              >
                {isPlaying ? (
                  <Pause className="w-6 h-6 sm:w-7 sm:h-7 lg:w-8 lg:h-8" />
                ) : (
                  <Play className="w-6 h-6 sm:w-7 sm:h-7 lg:w-8 lg:h-8" />
                )}
              </button>
              <button
                className="text-white hover:text-gray-200"
                onClick={handleSkipForward}
                disabled={!getNextLesson()}
                title={
                  getNextLesson()
                    ? `Next: ${getNextLesson()?.title}`
                    : "No next lesson"
                }
              >
                <SkipForward
                  className={`w-4 h-4 sm:w-5 sm:h-5 ${
                    !getNextLesson() ? "opacity-50" : ""
                  }`}
                />
              </button>

              {/* Button lặp lại sub */}
              <button
                className={` ${
                  isRepeating ? "text-yellow-300" : ""
                } text-white hover:text-yellow-300 transition-colors`}
                title="Lặp lại"
                onClick={handleRepeat}
              >
                <Repeat className="w-4 h-4 sm:w-5 sm:h-5" />
              </button>

              {/* Button lặp lại video*/}
              <button
                className={` ${
                  loop ? "text-yellow-300" : ""
                } text-white hover:text-blue-300 transition-colors`}
                title="Lặp lại video"
                onClick={handleVideoLoop}
              >
                <RotateCcw className="w-4 h-4 sm:w-5 sm:h-5" />
              </button>

              {/* Button lặp lại video trong chương*/}
              <button
                className={` ${
                  isChapterLooping ? "text-yellow-300" : ""
                } text-white hover:text-blue-300 transition-colors`}
                title="Lặp lại video trong chương"
                onClick={handleChapterLoop}
              >
                <RotateCcw className="w-4 h-4 sm:w-5 sm:h-5" />
              </button>
            </div>

            {/* Progress & Current Info */}
            <div className="flex-1 mx-3 sm:mx-4 lg:mx-8">
              <div className="flex items-center space-x-2 sm:space-x-4">
                <div className="flex-1">
                  <div style={{ position: "relative", width: "100%" }}>
                    <input
                      type="range"
                      min={0}
                      max={1}
                      step="any"
                      className="w-full h-1 bg-black bg-opacity-30 rounded-full cursor-pointer appearance-none"
                      value={played}
                      ref={seekbarRef}
                      onMouseMove={handleSeekbarHover}
                      onMouseDown={handleSeekMouseDown}
                      onChange={handleSeekChange}
                      onMouseUp={handleSeekMouseUp}
                      onMouseLeave={() => setHoverTime(null)}
                      style={{ width: "100%" }}
                    />
                    {hoverTime !== null && (
                      <div
                        style={{
                          position: "absolute",
                          left: hoverX,
                          top: -28,
                          background: "#222",
                          color: "#fff",
                          fontSize: 12,
                          padding: "2px 6px",
                          borderRadius: 4,
                          pointerEvents: "none",
                          transform: "translateX(-50%)",
                          whiteSpace: "nowrap",
                        }}
                      >
                        {formatTime(hoverTime)}
                      </div>
                    )}
                  </div>
                  <div className="flex justify-between items-center mt-1">
                    <div className="text-white text-xs sm:text-sm truncate flex-1 mr-2">
                      {currentLesson
                        ? `${currentLesson.title} - ${selectedCourse?.title}`
                        : "Select a lesson to start learning"}
                    </div>
                    <div className="text-white text-xs sm:text-sm whitespace-nowrap">
                      {formatTime(state.playedSeconds || 0)} /{" "}
                      {formatTime(duration)}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Additional Controls */}
            <div className="flex items-center space-x-2 sm:space-x-3 lg:space-x-4">
              <button
                className="text-white hover:text-gray-200 hidden md:block"
                onClick={() => setVolume(volume === 0 ? 0.75 : 0)}
              >
                {volume === 0 ? (
                  <VolumeX size={20} />
                ) : (
                  <Volume2 size={20} className="w-4 h-4 sm:w-5 sm:h-5" />
                )}
              </button>
              <div className="w-12 sm:w-16 lg:w-20 bg-black bg-opacity-30 rounded-full h-1 hidden md:block relative">
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.01"
                  value={volume}
                  onChange={handleVolumeChange}
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                  title={`Volume: ${Math.round(volume * 100)}%`}
                />
                <div
                  className="bg-white h-1 rounded-full transition-all duration-150"
                  style={{ width: `${volume * 100}%` }}
                ></div>
              </div>
            </div>
          </div>
        </footer>
      )}

      {/* Mobile Overlay */}
      {!isNavCollapsed && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 z-30 xl:hidden"
          onClick={() => setIsNavCollapsed(true)}
        />
      )}
    </div>
  );
}
