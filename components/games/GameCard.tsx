"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { IconVolume, IconVolumeOff } from "@tabler/icons-react";
import { PlaceholderImage } from "@/components/ui/PlaceholderMedia";
import { getYoutubeEmbedUrl } from "@/lib/youtube";
import type { GameData } from "@/lib/queries/games";

const STATUS_STYLE: Record<GameData["status"], string> = {
  RELEASED: "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300",
  UPCOMING: "bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300",
  IN_DEVELOPMENT: "bg-neutral-200 text-neutral-700 dark:bg-neutral-800 dark:text-neutral-300",
};

function StatusBadge({ status }: { status: GameData["status"] }) {
  return (
    <span
      className={`inline-block rounded-full px-2.5 py-0.5 font-display text-xs font-medium ${STATUS_STYLE[status]}`}
    >
      {status.replace(/_/g, " ")}
    </span>
  );
}

export function GameCard({
  game,
  featured = false,
}: {
  game: GameData;
  featured?: boolean;
}) {
  const youtubeEmbedUrl = getYoutubeEmbedUrl(game.playLinks);
  // The player is mounted only while a mouse is over the card, so opening the
  // page doesn't load YouTube or autoplay hidden trailers.
  const [hovered, setHovered] = useState(false);
  const showTrailer = hovered && youtubeEmbedUrl !== null;
  const playerRef = useRef<HTMLIFrameElement>(null);
  const [playerLoaded, setPlayerLoaded] = useState(false);
  const [soundOn, setSoundOn] = useState(false);

  function hideTrailer() {
    setHovered(false);
    setPlayerLoaded(false);
    setSoundOn(false);
  }

  // Browsers only autoplay muted video, so sound starts from this click.
  function toggleSound() {
    playerRef.current?.contentWindow?.postMessage(
      JSON.stringify({ event: "command", func: soundOn ? "mute" : "unMute", args: [] }),
      "https://www.youtube-nocookie.com"
    );
    setSoundOn(!soundOn);
  }

  return (
    <div
      onPointerEnter={(e) => setHovered(e.pointerType === "mouse")}
      onPointerLeave={hideTrailer}
      className="relative pixel-border press-btn game-hover"
    >
      <Link
        href={`/games/${game.slug}`}
        className="flex h-full flex-col overflow-visible"
      >
        <div className="-m-2 overflow-hidden relative group aspect-[16/9]">
          {game.coverImage ? (
            <Image
              src={game.coverImage}
              alt={game.coverImageAlt}
              fill
              sizes="(max-width: 768px) 100vw, 33vw"
              className={`object-cover transition-opacity duration-300 ${showTrailer ? "opacity-30" : ""}`}
            />
          ) : (
            <PlaceholderImage label={game.title} className="h-full w-full" />
          )}

          {/* Decorative preview: pointer-events-none keeps the whole card a link. */}
          {showTrailer && (
            <iframe
              ref={playerRef}
              onLoad={() => setPlayerLoaded(true)}
              className="slide-up pointer-events-none absolute inset-0 h-full w-full"
              src={`${youtubeEmbedUrl}?autoplay=1&mute=1&rel=0&modestbranding=1&controls=0&enablejsapi=1`}
              title={`${game.title} preview`}
              allow="autoplay; encrypted-media; picture-in-picture"
              tabIndex={-1}
            />
          )}
        </div>
        <div className={featured ? "p-6" : "p-4"}>
          <h3 className={featured ? "font-display text-3xl tracking-wide" : "font-display text-2xl tracking-wide"}>
            {game.title}
          </h3>
          <div className="mt-1.5">
            <StatusBadge status={game.status} />
          </div>
          <p
            className={`mt-2 font-display text-xl text-neutral-600 dark:text-neutral-400 ${
              featured ? "line-clamp-3 md:line-clamp-5" : "line-clamp-2"
            }`}
          >
            {game.shortDesc}
          </p>
        </div>
      </Link>

      {/* Outside the link: a button inside a link is invalid and would open the game. */}
      {showTrailer && playerLoaded && (
        <button
          type="button"
          onClick={toggleSound}
          aria-pressed={soundOn}
          aria-label={soundOn ? "Mute trailer" : "Turn on trailer sound"}
          title={soundOn ? "Mute trailer" : "Turn on trailer sound"}
          className="absolute right-2 top-2 flex h-11 w-11 items-center justify-center rounded-full bg-neutral-900/80 text-white transition-colors hover:bg-neutral-900"
        >
          {soundOn ? <IconVolume size={22} /> : <IconVolumeOff size={22} />}
        </button>
      )}
    </div>
  );
}
