# Turns the filmed frames (out/frames, evenly spaced) into the final files:
# out/preamar-demo.mp4 (1080p, 60 fps, under 10 MB) and out/preamar-demo.gif (small, for the README).
# Uses the ffmpeg from the imageio-ffmpeg Python package.
#
# Run on its own to re-encode the last take: python demo-video/export.py

import subprocess

import imageio_ffmpeg

from browser import OUT

FFMPEG = imageio_ffmpeg.get_ffmpeg_exe()


def run(*args):
    """Runs ffmpeg with the given arguments and stops on an error."""
    subprocess.run([FFMPEG, "-hide_banner", "-loglevel", "error", "-y", *args], check=True)


def export(fps=60, count=None):
    """Encodes out/frames/00000.jpg, 00001.jpg, ... into the MP4 and the GIF."""
    frames = str(OUT / "frames" / "%05d.jpg")
    mp4 = OUT / "preamar-demo.mp4"
    gif = OUT / "preamar-demo.gif"
    run("-framerate", str(fps), "-i", frames,
        # veryslow + animation tuning + crf 22: still sharp, and under GitHub's 10 MB video limit
        "-c:v", "libx264", "-preset", "veryslow", "-tune", "animation", "-crf", "22",
        "-pix_fmt", "yuv420p", "-movflags", "+faststart",
        str(mp4))
    run("-i", str(mp4), "-vf",
        "fps=12,scale=720:-1:flags=lanczos,split[a][b];[a]palettegen=max_colors=96:stats_mode=diff[p];"
        "[b][p]paletteuse=dither=bayer:bayer_scale=5:diff_mode=rectangle",
        str(gif))
    seconds = f" ({count / fps:.1f}s)" if count else ""
    print(f"Wrote {mp4} and {gif}{seconds}")


if __name__ == "__main__":
    export()
