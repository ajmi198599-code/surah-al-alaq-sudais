<div dir="rtl" align="center">

# سورة العلق

تلاوة الشيخ عبد الرحمن السديس برواية حفص عن عاصم

تتحرّك الآيات من أسفل الشاشة إلى أعلاها، وتضيء الآية مع بدء تلاوتها.

<a href="https://github.com/ajmi198599-code/surah-al-alaq-sudais/raw/refs/heads/main/output/Al-Alaq-Sudais.mp4"><img src="output/Al-Alaq-cover.jpg" alt="غلاف سورة العلق بصوت الشيخ عبد الرحمن السديس" width="273"></a>

[الفيديو الكامل](https://github.com/ajmi198599-code/surah-al-alaq-sudais/raw/refs/heads/main/output/Al-Alaq-Sudais.mp4) · [الغلاف](output/Al-Alaq-cover.jpg) · [التلاوة](assets/096-sudais.mp3) · [ملف الترجمة العربية](data/096-ar.srt)

</div>

## Using the video

The [vertical video](output/Al-Alaq-Sudais.mp4) contains the basmala and all 19 ayat. It runs for 67 seconds at 1080 × 1920 and 30 fps with H.264 video and AAC audio. The original recitation plays continuously with a 7 dB volume reduction to leave headroom. No music is mixed in.

To edit the sequence in CapCut, import the [MP3](assets/096-sudais.mp3) and [Arabic SRT](data/096-ar.srt) at the beginning of the timeline. The SRT contains plain timed text. The scrolling and highlights are built into the exported MP4.

## Rendering a fresh copy

Use Node.js 18 or newer with FFmpeg and FFprobe on the system path. FFmpeg needs the libx264 and AAC encoders. Run these commands in the project folder.

```sh
npm ci
npm run render
```

The renderer writes a higher bitrate master and its cover to `output/`. The repository includes a smaller 1080p copy for quick downloads. Run `npm run proof` to check six frames before rendering. After installation the render works offline.

The [timing file](data/096.json) contains each verse and its start and end in milliseconds. The opening cue is the basmala. The renderer checks the recording against a stored digest, keeps the active verse near the middle of the screen and holds the last verse through the closing echo.

[MP3Quran](https://www.mp3quran.net/ar/sds/96) supplied the recitation and timings. The Uthmani text is from [Tanzil Project](https://tanzil.net/). See [credits and usage terms](CREDITS.md) for the text, recording, font and photograph.
