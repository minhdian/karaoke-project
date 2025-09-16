import { get, onValue, ref, set } from "firebase/database";
import { useEffect, useRef, useState } from "react";
import ReactPlayer from "react-player";
import { database } from "../../firebase";
import "./index.css";

type ProgressState = {
  played: number;
  playedSeconds: number;
  loaded: number;
  loadedSeconds: number;
};

export const MainScreen = () => {
  //const [currentSong, setCurrentSong] = useState(mockSongs[0]);
  //const [nextSong, setNextSong] = useState(mockSongs[1]);

  //const [currentView, setCurrentView] = useState("main"); // 'main' or 'control'

  // const qrCodeUrl = `${window.location.origin}${window.location.pathname}?view=control`;

  // Functions

  // Check URL params for view
  // useEffect(() => {
  //   const urlParams = new URLSearchParams(window.location.search);
  //   const viewParam = urlParams.get("view");
  //   if (viewParam === "control") {
  //     setCurrentView("control");
  //   }
  // }, []);

  const [mode, setMode] = useState("1");
  const [youtubeId, setYoutubeId] = useState("");
  const [playerState, setPlayerState] = useState(true); // true: play, false: pause
  const [volume, setVolume] = useState(0.8);
  const playerRef = useRef<any>(null);

  // Firebase Realtime Database - YouTube ID
  useEffect(() => {
    const youtubeIdRef = ref(database, "youtubeUrl"); // key "youtubeId"
    get(youtubeIdRef).then((snapshot) => {
      if (snapshot.exists()) {
        setYoutubeId(snapshot.val());
      }
    });
    const unsubscribe = onValue(youtubeIdRef, (snapshot) => {
      const value = snapshot.val();
      if (value) setYoutubeId(value);
    });

    console.log("YouTube ID from Firebase:", youtubeId);
    return () => unsubscribe(); // cleanup
  }, []);

  // Firebase Realtime Database - Display Mode
  useEffect(() => {
    get(ref(database, "displayMode")).then((snapshot) => {
      if (snapshot.exists()) {
        setMode(snapshot.val());
      }
    });
    get(ref(database, "playerState")).then((snapshot) => {
      if (snapshot.exists()) {
        setPlayerState(snapshot.val());
      }
    });
    const unsubscribeMode = onValue(
      ref(database, "displayMode"),
      (snapshot) => {
        const value = snapshot.val();
        if (value) setMode(value.toString());
      }
    );
    const unsubscribeState = onValue(
      ref(database, "playerState"),
      (snapshot) => {
        const value = snapshot.val();
        if (value === true) setPlayerState(true);
        if (value === false) setPlayerState(false);
      }
    );
    const volumeRef = ref(database, "volume");
    const unsubVolume = onValue(volumeRef, (snapshot) => {
      const value = snapshot.val();
      if (typeof value === "number") setVolume(value);
    });

    const seekRef = ref(database, "seekTo");
    const unsubSeek = onValue(seekRef, (snapshot) => {
      const value = snapshot.val();
      if (typeof value === "number" && playerRef.current) {
        playerRef.current.seekTo(value, "seconds");
        set(ref(database, "seekTo"), null); // reset tránh lặp
      }
    });

    return () => {
      unsubscribeMode();
      unsubscribeState();
      unsubVolume();
      unsubSeek();
    };
  }, []);

  // lưu thời gian hiện tại liên tục lên firebase (cho control đọc)
  const handleProgress = (state: ProgressState) => {
    set(ref(database, "currentTime"), state.playedSeconds);
  };

  const scrollStyle =
    mode === "1"
      ? { backgroundColor: "rgb(0 0 0 / 0.5)" }
      : mode === "2"
      ? { backgroundColor: "rgb(0 0 0 / 0.8)" }
      : { display: "none" }; // mode 3: ẩn

  // nếu mode = 2 thì thêm padding-top cho video
  const videoClass = mode === "2" ? "pt-16" : "";

  return (
    <div className="min-h-screen bg-black text-white relative overflow-hidden">
      {/* Scrolling text for current and next song */}

      <div
        className="absolute top-0 left-0 w-full py-4 z-30 "
        style={scrollStyle}
      >
        <div className="flex animate-pulse">
          <div className="whitespace-nowrap animate-marquee">
            <span className="text-2xl font-bold text-yellow-400">
              🎤 ĐANG PHÁT:{" "}
            </span>
            <span className="text-xl">
              {/* {currentSong.title} - {currentSong.artist} */}
            </span>
            <span className="text-2xl font-bold text-green-400 ml-16">
              ⏭️ TIẾP THEO:{" "}
            </span>
            <span className="text-xl">
              {/* {nextSong.title} - {nextSong.artist} */}
            </span>
          </div>
        </div>
      </div>

      {/* YouTube Video Player - Full Screen Background */}
      <div className={`absolute inset-0 w-full h-full ${videoClass}`}>
        <ReactPlayer
          src={youtubeId}
          //url={url}
          playing={playerState}
          controls={true}
          muted={false}
          volume={volume}
          width="100%"
          height="100%"
          onProgress={handleProgress as any}
          //style={{ pointerEvents: "none" }} // chặn click vào video
        />
      </div>

      {/* QR Code - Top Left Corner1 */}
    </div>
  );
};
