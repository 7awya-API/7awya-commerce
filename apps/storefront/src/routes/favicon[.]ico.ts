import { createFileRoute } from "@tanstack/react-router";

// Hawiya Store favicon.ico bundling the 16/32/48 sizes legacy browsers request.
const DATA_BASE64 =
  "AAABAAMAEBAAAAAAIAB+AQAANgAAACAgAAAAACAAQwIAALQBAAAwMAAAAAAgABMBAAD3AwAAiVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAIAAACQkWg2AAABRUlEQVR4Xo1SvUoDQRCemb0QcwkJeKJgRMRSsbC00srK1sY38AWs/Cli5YPY+BIqPoNoIyLGQjghIeYSvN2V3Vn3jvUEP4aD/ea+mW+GwYXDZ7AQBAigAaRiopqMfG6YqVwaWWuGPDkYK6kgEtCsO9IJtIbdjThp0TDTNw+Z1kaCCHubzXYD05G6e5wgGtIJlNa9/dm1bu0llVtnr9IKCOHiIFlOxH3/a7vXF1YRdh+MSxOAs1QmC4EgF7aztWQ3weFRDM3QGqa55kVJMs8AhYBs5dX56PZ00WzXtliZMz9wilFq9j8UHZSt+vSe75y/sSVBcH3cXV+qcYoRzoAI9QhzK4jIPAMUlqRy4cvxmXBUzNCJSZD5lkv+Jp0lQjy5+uDT8I6VhqPLlE+Dfsyhv9bPacXxjSZ/HB8AtBtm3cF5d+KQ/AbbxYpZlFIUMAAAAABJRU5ErkJggolQTkcNChoKAAAADUlIRFIAAAAgAAAAIAgCAAAA/BjtowAAAgpJREFUeF7VVjFLHFEQnnm767qnmzNcIQjXiI0iQopAOolgZZXeykKwsUmbvxDwH4hg4y+wEAyxtQvBdBIQ7A5yrrq37t0bmTvzdr2d3T3FTfBjq3tz75v5Zt7M4PTWb6gSqsrLGZUT2NkILAWIaH4nop6W4xzFUiC4CqkT98yVYxb6nhzonxt91yNjOe6oCTfxbIBHBIgQd2lzxV9Z8DQBICv44+Ju57CdCukBRPDl09ul5hiHR6AQjs/CvZPAsZES0kwEmuD9rLv2rmb8avjWzmFb1OjjgvdhzjVHQUfvfg+GLAWJriPqatYdkf1q3+ZkAPioq0kTR2Mp/mPWD4FAIdiKJRkQWPmFZim2NARqWP9/UqaVv4PKCYQcZIHI3/NQTqAJopjEd8BvpQxFBAOn52ecr+sN8Z75GQf4OUIBUSFBn6HZsDeW/QJH2Syf4b8mmYi9u2h1j36GYgSri16zYac7z0gv2aDf7uDXZfx5vyUm+WB7mgkK81xeRQrBddIDIummYm8ob3ZZiCIUK2NQeZJfP4GQZE2QHjh5Ex+Aj8zAIZA7h0Aw6aKt0P4rXr2WK2O9puxUJU1mJv7w0Oc9CeH0PPLHVXro5xX6t7OwFfQj7A/90/MoW7iYXR1vIurEyRwuWFuC8IlrywBvPKzXEukKFq+pCVW6ogk5eIh5BIximZvAl0LlBPe+c8HPa1ugZQAAAABJRU5ErkJggolQTkcNChoKAAAADUlIRFIAAAAwAAAAMAgCAAAA2GBu0AAAANpJREFUeF7t2CsOwkAUheGW0NSMqxiJGY8jTegucEAXgIdVwC54OHYBCWENFVhEXQ3BEEwF7cwhV11xPj1tb/6ZpE1ju3pEmgw0DfPFgRAWQlgIGQYWlIXZzrPugsO1WR9rdOdot8iWU9NdtjnV+0vju5xbhrAQwkIICyEshLAQEnq5+jiblEXPW/OHswl6eg/JQLlLc5cKHvYPniFEXSHJGbpVr/Pd+8nXmk2M4KhJBqqe78A3aGs8kpx9dVvGgRAWQlgIYSGEhRB1hWL+pwbUbRkHQlgIUVfoA1pVHOc7pidaAAAAAElFTkSuQmCC";

let cached: Uint8Array<ArrayBuffer> | undefined;

function bytes() {
  if (!cached) {
    const bin = atob(DATA_BASE64);
    const out = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i += 1) out[i] = bin.charCodeAt(i);
    cached = out;
  }
  return cached;
}

export const Route = createFileRoute("/favicon.ico")({
  server: {
    handlers: {
      GET: () =>
        new Response(bytes(), {
          headers: {
            "content-type": "image/x-icon",
            "cache-control": "public, max-age=604800, stale-while-revalidate=86400",
          },
        }),
    },
  },
});
