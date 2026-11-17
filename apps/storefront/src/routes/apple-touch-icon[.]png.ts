import { createFileRoute } from "@tanstack/react-router";

// 120x120 touch icon, served from the Worker (no binary asset in the repo).
const PNG_BASE64 = [
  "iVBORw0KGgoAAAANSUhEUgAAAHgAAAB4CAMAAAAOusbgAAAAGFBMVEUKFkkMHW4R",
  "J58aNtZo0O+ou+rf6v4HETtdjR7xAAAC5ElEQVRo3u3a3ZKDMAgFYEmCff833rHd",
  "/pgQOIC2N3Lbjt8ekqB1dlmuuuqqq646pqiUUndVwCKKqx2J1wv/DRujw2y/Fj6a",
  "wqywBxx0PK6492D5YLeUgrlxdn7WvrqtnN0+xQXk+H42JtlpC2zO0JMaDQzvUwIP",
  "TPVFjgYeleaLfFybBbgcHVhyqwTTsYHFndSa627h4Bpv1eawp9fY8Gi87ovHdK2J",
  "kRNLPKj/Nncr3MTIFIVl9d/uAktyFF71qru8UrdncDzuO/RbFegQbLvbNpMqBwPs",
  "PXOXuEEPu8m8z26LYYMw6j52WPXu6myj76WcY3LDDvdxnsXJRefC62RWE/lhcYXv",
  "N4nZKo8wRWBBfU2p0eYi3I/pGPjzquOnj15LrhNmMdNcHmEy4ALC3X5l/eMPNwv3",
  "FzZgOg3uvsAzNg1zL9+/VsSiI+G1FbQoAzflHPtc76OPOBkZwOkM+H9sVo/rhY27",
  "MTeQ9cIFuDtxRVwfvM0/W1aPbwiWRoRNUxZ+TgjwoavqLg6/ZxMos+rCsDKQNdnr",
  "DvB+m0I7bJMpCw8nEwtds7A0FBixk62ejMFq25yB1dlfWdUzMHDHm72VUHq9mDDg",
  "ase7Ot0XDLuTrc5O9wkPsYw/hSF4MWHjujzKCLxYsB3I/gY73Q0GOmlPNPaxG4ws",
  "Ibthy10mR2a1ZOM4me4EHq7by8YAsd0ZLPz2Zu3T1evi8PNNhDyy2evOYN+7l12n",
  "IXYKo089Y2DQncK+yNXtTmFXZPa7c9ghR1wFhmW23ix5YfhHTMRVYUjmEGvA9q8Y",
  "bkH3/o89WjX12TK0rTB4/lTNXP1jA+71Kzd36P7n0vzytxS8Xfv9v1bwG6XNTcGk",
  "1xJygUXOuApsRaawe7vpMP3I1SMnXR2mH7lK5KxrwUvMXdLupNnZuLYryuk2Q/Ao",
  "f8kd5K+5nZx3UXbZ7e30dna579DnHyOR/m6bP+ykG1MVPHXBq6666qqrvPUHYqdl",
  "PFnRsVQAAAAASUVORK5CYII=",
].join("");

let cached: Uint8Array<ArrayBuffer> | undefined;

function bytes() {
  if (!cached) {
    const bin = atob(PNG_BASE64);
    const out = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i += 1) out[i] = bin.charCodeAt(i);
    cached = out;
  }
  return cached;
}

export const Route = createFileRoute("/apple-touch-icon.png")({
  server: {
    handlers: {
      GET: () =>
        new Response(bytes(), {
          headers: {
            "content-type": "image/png",
            "cache-control": "public, max-age=31536000, immutable",
          },
        }),
    },
  },
});
