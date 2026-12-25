/** The night sky, lights, falling snow and drift behind the Christmas share image. */
export function ogScene(w: number, h: number) {
  // A fixed seed, so every build draws the same snow.
  let seed = 24;
  const rand = (a: number, b: number) => {
    seed = (seed * 16807) % 2147483647;
    return a + (seed / 2147483647) * (b - a);
  };

  let flakes = "";
  for (let i = 0; i < 95; i++) {
    const x = rand(0, w);
    const y = rand(110, h - 70);
    const near = rand(0, 1) ** 1.8;
    // Keep the name and role clear.
    if (x > 60 && x < 540 && y > 290) continue;
    flakes += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(1.8 + near * 5).toFixed(1)}" fill="#fff" fill-opacity="${(0.5 + near * 0.45).toFixed(2)}"/>`;
  }

  let drift = `M0 ${h}`;
  for (let x = 0; x <= w; x += 10) {
    drift += `L${x} ${(h - 46 - 11 * Math.sin(x / 130 + 1) - 5 * Math.sin(x / 47)).toFixed(1)}`;
  }

  const swag = 400;
  const colors = ["#e5484d", "#f5b83d", "#2f9e64", "#f5b83d"];
  let lights = "";
  for (let start = -swag / 2; start < w; start += swag) {
    lights += `<path d="M${start} -4Q${start + swag / 2} 92 ${start + swag} -4" fill="none" stroke="#6f7f8f" stroke-width="2"/>`;
    colors.forEach((color, i) => {
      const t = (i + 0.5) / colors.length;
      const x = start + t * swag;
      const y = -4 + 192 * t * (1 - t);
      lights +=
        `<circle cx="${x}" cy="${y + 14}" r="34" fill="url(#g${i})"/>` +
        `<rect x="${x - 4}" y="${y - 2}" width="8" height="8" rx="2" fill="#53616f"/>` +
        `<path transform="translate(${x} ${y + 5}) scale(2)" d="M0 0c3.600 0 4.200 3 3.600 5.200-.6 2.600-2.200 4.600-3.600 5.600-1.400-1-3-3-3.600-5.600-.6-2.200 0-5.200 3.600-5.200z" fill="${color}"/>`;
    });
  }
  const glows = colors
    .map(
      (c, i) =>
        `<radialGradient id="g${i}"><stop offset="0" stop-color="${c}" stop-opacity=".6"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient>`
    )
    .join("");

  return svgSrc(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><defs>${glows}</defs><rect width="${w}" height="${h}" fill="#0d141d"/>${flakes}<path d="${drift}L${w} ${h}Z" fill="#f6faff"/>${lights}</svg>`
  );
}

/** The hat from the profile photo, as an image. */
export const ogHat = svgSrc(
  `<svg xmlns="http://www.w3.org/2000/svg" width="68" height="56" viewBox="0 0 34 28"><path d="M4 20C5 10 11 3 19 3c6 0 10 4 11 12l-3 1c-1-3-2.500-4.500-4.500-5 1.500 3 2.500 6 2.500 9z" fill="#d92d33"/><path d="M19.500 7.500c1.500 1 2.400 2.200 3 3.500 1.500 3 2.500 6 2.500 9h-4c0-5-.5-9-1.500-12.500z" fill="#b01f27"/><circle cx="28.700" cy="17" r="3.300" fill="#fff"/><rect x="1.500" y="18.500" width="25.500" height="6.500" rx="3.250" fill="#fff"/></svg>`
);

function svgSrc(svg: string) {
  return `data:image/svg+xml;base64,${Buffer.from(svg).toString("base64")}`;
}
