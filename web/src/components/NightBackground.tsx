import Image from "next/image";

const coverClasses =
  "absolute inset-0 -z-10 size-full object-cover object-[30%_100%] lg:object-bottom";

// The still image paints first; the looping video starts on top of it.
// The video is skipped entirely when the user prefers reduced motion, and
// during a call, where the device is busy decoding the avatar video.
export function NightBackground({ animated = true }: { animated?: boolean }) {
  return (
    <>
      <Image
        src="/images/night-village.webp"
        alt=""
        fill
        preload
        sizes="100vw"
        className={coverClasses}
      />
      {animated && (
        <video
          autoPlay
          muted
          loop
          playsInline
          disablePictureInPicture
          aria-hidden="true"
          tabIndex={-1}
          className={coverClasses}
        >
          <source
            src="/videos/night-village.mp4"
            type="video/mp4"
            media="(prefers-reduced-motion: no-preference)"
          />
        </video>
      )}
    </>
  );
}
