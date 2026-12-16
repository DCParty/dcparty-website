"use client";

import { useEffect, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";

/**
 * Hero 10 秒形象輪播影片。
 * 規格：playsinline muted autoplay loop＋poster（iOS／Android 才能自動播放）。
 * 無障礙：會動超過 5 秒的內容要能暫停（WCAG 2.2.2），所以右下角放暫停鍵；
 * 使用者系統設定「減少動態效果」時不自動播放，只顯示 poster。
 */
export function Showreel({ src, poster }: { src: string; poster: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(true);

  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    // 暫停後 onPause 事件會把按鈕狀態同步成「播放」
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) v.pause();
  }, []);

  const toggle = () => {
    const v = ref.current;
    if (!v) return;
    if (v.paused) void v.play();
    else v.pause();
  };

  return (
    <div className="relative w-full overflow-hidden rounded-[20px] bg-black shadow-[0_30px_80px_rgba(0,0,0,0.55)]">
      <video ref={ref} className="block aspect-video h-auto w-full object-cover" src={src} poster={poster} muted loop autoPlay playsInline preload="metadata" onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} aria-label="DCParty × DC Films 形象輪播影片（無聲）" />
      <button
        type="button"
        onClick={toggle}
        aria-label={playing ? "暫停影片" : "播放影片"}
        className="absolute bottom-3 right-3 inline-flex h-11 w-11 items-center justify-center rounded-full bg-black/60 text-white backdrop-blur transition hover:bg-black/80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
      >
        {playing ? <Pause className="h-4 w-4" aria-hidden /> : <Play className="h-4 w-4" aria-hidden />}
      </button>
    </div>
  );
}
