import { useEffect, useRef, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  LoaderCircle,
  Maximize,
  Minimize,
  Play,
  X,
  ZoomIn,
  ZoomOut,
} from "lucide-react";

import { appConfig } from "@/config";
import type { Claim } from "@/services/replacement";

const source = (id: string) =>
  appConfig.apiBaseUrl + "/replacements/media/" + id;
const control = "rounded-lg p-2 hover:bg-white/15 disabled:opacity-30";
type Files = Claim["media"];

export function Evidence({ files }: { files: Files }) {
  const [index, setIndex] = useState<number | null>(null);
  return (
    <>
      <div className="flex flex-wrap gap-3">
        {files.map((file, i) => (
          <button
            key={file.id}
            aria-label={"View evidence " + (i + 1)}
            onClick={() => setIndex(i)}
            className="grid h-24 w-28 place-items-center overflow-hidden rounded-xl border border-border-custom bg-slate-50 hover:ring-2 hover:ring-primary"
          >
            {file.mime.startsWith("video") ? (
              <span className="grid justify-items-center gap-1 text-xs text-primary">
                <Play size={24} />
                Play video
              </span>
            ) : (
              <img
                className="h-24 w-28 object-cover"
                alt={"Photo " + (i + 1)}
                src={source(file.id)}
              />
            )}
          </button>
        ))}
      </div>
      {index !== null && (
        <Viewer files={files} index={index} change={setIndex} />
      )}
    </>
  );
}

function Viewer({
  files,
  index,
  change,
}: {
  files: Files;
  index: number;
  change: (i: number | null) => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const frame = useRef<HTMLDivElement>(null);
  const [full, setFull] = useState(false);
  const [zoom, setZoom] = useState(1);
  const [state, setState] = useState("loading");
  const file = files[index]!;
  const video = file.mime.startsWith("video");
  useEffect(() => {
    const node = dialog.current!;
    node.showModal();
    const update = () => setFull(document.fullscreenElement === frame.current);
    document.addEventListener("fullscreenchange", update);
    return () => {
      document.removeEventListener("fullscreenchange", update);
      node.close();
    };
  }, []);
  function go(i: number) {
    if (i === index || i < 0 || i >= files.length) return;
    setZoom(1);
    setState("loading");
    change(i);
  }
  async function expand() {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else if (full) setFull(false);
      else await frame.current!.requestFullscreen();
    } catch {
      setFull(!full);
    }
  }
  return (
    <dialog
      ref={dialog}
      aria-label="Evidence viewer"
      onCancel={(e) => {
        e.preventDefault();
        change(null);
      }}
      onKeyDown={(e) => {
        if (e.target instanceof HTMLVideoElement) return;
        if (e.key === "ArrowRight") go(index + 1);
        if (e.key === "ArrowLeft") go(index - 1);
      }}
      className={
        "m-auto overflow-hidden bg-slate-950 text-white backdrop:bg-slate-950/90 " +
        (full
          ? "h-dvh w-screen max-h-none max-w-none"
          : "h-[90dvh] w-[94vw] rounded-xl")
      }
    >
      <div ref={frame} className="flex h-full w-full flex-col bg-slate-950">
        <div className="flex flex-wrap items-center gap-1 p-2 sm:px-5">
          <span className="mr-auto text-sm">
            {index + 1} / {files.length}
          </span>
          {!video && (
            <>
              <button
                className={control}
                aria-label="Zoom out"
                disabled={zoom <= 0.5}
                onClick={() => setZoom(zoom - 0.25)}
              >
                <ZoomOut size={19} />
              </button>
              <button
                className="w-14 text-sm"
                title="Fit image"
                onClick={() => setZoom(1)}
              >
                {zoom * 100}%
              </button>
              <button
                className={control}
                aria-label="Zoom in"
                disabled={zoom >= 5}
                onClick={() => setZoom(zoom + 0.25)}
              >
                <ZoomIn size={19} />
              </button>
            </>
          )}
          <button
            className={control}
            aria-label={full ? "Exit full screen" : "Full screen"}
            onClick={expand}
          >
            {full ? <Minimize size={19} /> : <Maximize size={19} />}
          </button>
          <button
            className={control}
            aria-label="Close viewer"
            onClick={() => change(null)}
          >
            <X size={21} />
          </button>
        </div>
        <div className="relative min-h-0 flex-1 bg-black">
          {state !== "ready" && (
            <div
              role="status"
              className="pointer-events-none absolute inset-0 grid place-items-center"
            >
              {state === "loading" ? (
                <LoaderCircle
                  aria-label="Loading evidence"
                  className="animate-spin"
                />
              ) : (
                "Unable to load this file."
              )}
            </div>
          )}
          {video ? (
            <video
              key={file.id}
              src={source(file.id)}
              className="h-full w-full"
              playsInline
              controls
              autoPlay
              onLoadedData={() => setState("ready")}
              onWaiting={() => setState("loading")}
              onCanPlay={() => setState("ready")}
              onError={() => setState("error")}
            />
          ) : (
            <div
              key={file.id}
              className="flex h-full overflow-auto overscroll-contain"
            >
              <img
                alt={"Evidence " + (index + 1)}
                src={source(file.id)}
                onLoad={() => setState("ready")}
                onError={() => setState("error")}
                onDoubleClick={() => setZoom(zoom === 1 ? 2 : 1)}
                className="m-auto max-w-none shrink-0 object-contain"
                style={{ width: zoom * 100 + "%", height: zoom * 100 + "%" }}
              />
            </div>
          )}
        </div>
        {files.length > 1 && (
          <div className="flex items-center justify-center gap-4 py-2">
            <button
              className={control}
              disabled={!index}
              aria-label="Previous file"
              onClick={() => go(index - 1)}
            >
              <ChevronLeft />
            </button>
            <span className="text-sm">
              {video ? "Video" : "Photo"} {index + 1}
            </span>
            <button
              className={control}
              disabled={index === files.length - 1}
              aria-label="Next file"
              onClick={() => go(index + 1)}
            >
              <ChevronRight />
            </button>
          </div>
        )}
      </div>
    </dialog>
  );
}
