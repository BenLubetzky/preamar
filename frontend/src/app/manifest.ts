// The web app manifest: tells the browser Preamar can be installed as an app (desktop shortcut, own window).
// Next.js finds this file by its name and serves it at /manifest.webmanifest. The icon is app/icon.svg.

import type { MetadataRoute } from "next";

/** Returns Preamar's install details: name, icon, colors, and to open in its own window. */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Preamar",
    short_name: "Preamar",
    description: "Tell it how much free time you have, and it tells you which tasks to do.",
    start_url: "/",
    display: "standalone",
    background_color: "#1a140c",
    theme_color: "#1a140c",
    icons: [
      {
        src: "/icon.svg",
        sizes: "any",
        type: "image/svg+xml",
      },
    ],
  };
}
