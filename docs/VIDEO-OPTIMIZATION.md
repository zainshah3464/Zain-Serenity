# Hero video optimization

The repository currently retains the original `public/videos/hero-video.mp4` as the fallback source. The source binary was not available in this GitHub editing environment, so no output rendition is claimed as generated or optimized in this change.

The component preserves poster-first, IntersectionObserver-based lazy source assignment, reduced-motion/data-saver autoplay avoidance, offscreen pause, manual playback and scene selection. A failed media source can now be reset and requested again by the visible retry control.

## Inspect the original on Windows

Run from the project root:

```powershell
ffprobe -v error -show_entries format=duration,size,bit_rate -show_entries stream=codec_name,width,height,avg_frame_rate,pix_fmt -of json .\public\videos\hero-video.mp4
```

Record the exact source dimensions and duration before conversion. The scale filters below preserve aspect ratio and never upscale beyond the stated width.

## Generate test renditions

Desktop H.264 MP4:

```powershell
ffmpeg -i .\public\videos\hero-video.mp4 -an -vf "scale='min(1920,iw)':-2" -c:v libx264 -preset slow -crf 25 -pix_fmt yuv420p -movflags +faststart .\public\videos\hero-video-optimized.mp4
```

Smaller mobile H.264 MP4:

```powershell
ffmpeg -i .\public\videos\hero-video.mp4 -an -vf "scale='min(960,iw)':-2" -c:v libx264 -preset slow -crf 25 -pix_fmt yuv420p -movflags +faststart .\public\videos\hero-video-mobile.mp4
```

Optional VP9 WebM desktop:

```powershell
ffmpeg -i .\public\videos\hero-video.mp4 -an -vf "scale='min(1920,iw)':-2" -c:v libvpx-vp9 -crf 32 -b:v 0 -row-mt 1 -deadline good .\public\videos\hero-video-optimized.webm
```

The source video is decorative and muted in the UI, so `-an` removes unused audio. If the source has required audio in a later design change, remove `-an` and review the accessible playback controls.

Measure each output with `ffprobe`, compare full-screen frames against the original, and test the poster-to-video transition at 320px, 375px and desktop widths before changing `data-src`. Keep the original MP4 and poster until the optimized assets have been committed and verified. Do not point production code at a rendition that has not actually been generated.
