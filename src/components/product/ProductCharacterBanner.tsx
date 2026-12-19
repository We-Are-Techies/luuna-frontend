import Image from "next/image";
import { Package } from "lucide-react";

interface ProductCharacterBannerProps {
  title: string;
  image: string | undefined;
  isBatman: boolean;
  imageIsBlurred: boolean;
}

export default function ProductCharacterBanner({
  title,
  image,
  isBatman,
  imageIsBlurred,
}: ProductCharacterBannerProps) {
  return (
    <div className="w-full bg-[#fffdf7] text-[#140824]">
      <div className="mx-auto flex min-h-20 max-w-7xl items-center justify-between gap-4 px-5 sm:min-h-24 sm:px-10 lg:min-h-[clamp(110px,9.5vw,136px)] lg:px-16">
        <p className="min-w-0 break-words text-xl font-black uppercase tracking-[0.12em] sm:text-3xl lg:text-5xl">
          {isBatman ? (
            <>
              B<span className="text-[#e00000]">A</span>TMAN
            </>
          ) : (
            title
          )}
        </p>

        <div className="flex shrink-0 items-center justify-center">
          {isBatman ? (
            <svg
              className="h-16 w-auto sm:h-20 lg:h-[clamp(110px,9.5vw,136px)]"
              viewBox="0 0 160 140"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              aria-label="Batman Character"
              role="img"
            >
              {/* Batman Head, Mask & Winged Cape Silhouette */}
              <path
                d="M80 32
                 C88 32 94 33 97 35
                 L102 6
                 L107 42
                 C110 52 111 65 108 78
                 L134 88
                 C148 94 154 103 150 110
                 C138 105 127 112 121 120
                 C111 112 102 117 96 122
                 L80 122
                 L64 122
                 C58 117 49 112 39 120
                 C33 112 22 105 10 110
                 C6 103 12 94 26 88
                 L52 78
                 C49 65 50 52 53 42
                 L58 6
                 L63 35
                 C66 33 72 32 80 32 Z"
                fill="#0A0A0E"
              />
              {/* Angular White Cowl Eyes */}
              <polygon points="68,60 76,64 75,67 66,64" fill="#FFFFFF" />
              <polygon points="92,60 84,64 85,67 94,64" fill="#FFFFFF" />
              {/* Cowl Nose Ridge & Brow Accents */}
              <path
                d="M80 56 L80 72 M76 58 L80 61 L84 58"
                stroke="#FFFFFF"
                strokeWidth="1.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              {/* Cowl Face / Chin Opening */}
              <path d="M73 78 L87 78 L85 93 L80 97 L75 93 Z" fill="#FFFFFF" />
              {/* Mouth Line & Shadow */}
              <path
                d="M76 86 L84 86 M78 91 L82 91"
                stroke="#0A0A0E"
                strokeWidth="1.2"
                strokeLinecap="round"
              />
            </svg>
          ) : image ? (
            <div className="relative size-14 overflow-hidden sm:size-20 lg:size-28">
              <Image
                src={image}
                alt=""
                fill
                unoptimized
                className={`object-contain ${imageIsBlurred ? "blur-sm" : ""}`}
              />
            </div>
          ) : (
            <Package className="size-10 sm:size-14" aria-hidden="true" />
          )}
        </div>
      </div>
    </div>
  );
}
