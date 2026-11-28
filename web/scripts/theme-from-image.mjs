import { existsSync } from 'node:fs';
import { mkdir, rm, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import sharp from 'sharp';

const root = process.cwd();
const input = join(root, 'public', 'img', 'bg.jpg');
const themeFile = join(root, 'app', 'theme.generated.css');
const mobileOutput = join(root, 'public', 'img', 'bg-blur-800.webp');
const desktopOutput = join(root, 'public', 'img', 'bg-blur-1600.webp');

const fallbackPalette = {
  page: '#0B0C10',
  surface: '#121319',
  text: '#ECE8E1',
  muted: '#A09B92',
  accent: '#D9A85B',
};

function cssForPalette(palette) {
  return `:root {
  --page: ${palette.page};
  --surface: ${palette.surface};
  --text: ${palette.text};
  --muted: ${palette.muted};
  --accent: ${palette.accent};
  --line: color-mix(in srgb, var(--text) 14%, transparent);
}
`;
}

if (!existsSync(input)) {
  await mkdir(dirname(themeFile), { recursive: true });
  await writeFile(themeFile, cssForPalette(fallbackPalette));
  await Promise.all([
    rm(mobileOutput, { force: true }),
    rm(desktopOutput, { force: true }),
  ]);
  process.exit(0);
}

function luminance([red, green, blue]) {
  const linear = (channel) => {
    const value = channel / 255;
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * linear(red) + 0.7152 * linear(green) + 0.0722 * linear(blue);
}

function contrast(first, second) {
  const values = [luminance(first), luminance(second)].sort((a, b) => b - a);
  return (values[0] + 0.05) / (values[1] + 0.05);
}

function mix(first, second, amount) {
  return first.map((channel, index) => channel * (1 - amount) + second[index] * amount);
}

function hex(color) {
  return `#${color.map((channel) => Math.round(channel).toString(16).padStart(2, '0')).join('')}`.toUpperCase();
}

function saturation([red, green, blue]) {
  const maximum = Math.max(red, green, blue);
  const minimum = Math.min(red, green, blue);
  return maximum === 0 ? 0 : (maximum - minimum) / maximum;
}

function raiseContrast(color, background, target, candidates) {
  if (contrast(color, background) >= target) return color;

  const options = candidates
    .filter((candidate) => contrast(candidate, background) >= target)
    .map((candidate) => {
      let low = 0;
      let high = 1;
      for (let attempt = 0; attempt < 24; attempt += 1) {
        const middle = (low + high) / 2;
        if (contrast(mix(color, candidate, middle), background) >= target) {
          high = middle;
        } else {
          low = middle;
        }
      }
      return { color: mix(color, candidate, high), amount: high };
    })
    .sort((first, second) => first.amount - second.amount);

  if (!options[0]) throw new Error(`Unable to reach ${target}:1 contrast.`);
  return options[0].color;
}

async function quantize() {
  const { data, info } = await sharp(input)
    .resize(48, 48, { fit: 'fill' })
    .removeAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  const pixels = Array.from({ length: info.width * info.height }, (_, index) => [
    data[index * 3],
    data[index * 3 + 1],
    data[index * 3 + 2],
  ]);
  const count = 6;
  let centers = Array.from({ length: count }, (_, index) => {
    const pixel = pixels[Math.floor(((index + 0.5) * pixels.length) / count)];
    return [...pixel];
  });

  for (let iteration = 0; iteration < 20; iteration += 1) {
    const totals = Array.from({ length: count }, () => [0, 0, 0, 0]);
    for (const pixel of pixels) {
      let best = 0;
      let bestDistance = Number.POSITIVE_INFINITY;
      centers.forEach((center, index) => {
        const distance = pixel.reduce(
          (sum, channel, channelIndex) => sum + (channel - center[channelIndex]) ** 2,
          0,
        );
        if (distance < bestDistance) {
          best = index;
          bestDistance = distance;
        }
      });
      totals[best][0] += pixel[0];
      totals[best][1] += pixel[1];
      totals[best][2] += pixel[2];
      totals[best][3] += 1;
    }

    centers = totals.map((total, index) => (
      total[3] === 0
        ? centers[index]
        : [total[0] / total[3], total[1] / total[3], total[2] / total[3]]
    ));
  }

  return centers;
}

const colors = await quantize();
const sortedByLightness = [...colors].sort((first, second) => luminance(first) - luminance(second));
const page = sortedByLightness[0];
const surface = mix(page, [255, 255, 255], 0.06);
const light = sortedByLightness.at(-1);
const lightness = luminance(light);
const grey = [lightness * 255, lightness * 255, lightness * 255];
const desaturatedText = mix(light, grey, 0.45);
const text = raiseContrast(desaturatedText, page, 7, [[255, 255, 255], [0, 0, 0]]);
const mutedBase = mix(page, text, 0.4);
const muted = raiseContrast(mutedBase, page, 4.5, [text]);
const midtones = sortedByLightness.slice(1, -1);
const accentBase = [...midtones].sort((first, second) => saturation(second) - saturation(first))[0];
const accent = raiseContrast(accentBase, page, 4.5, [[255, 255, 255], [0, 0, 0]]);

const palette = {
  page: hex(page),
  surface: hex(surface),
  text: hex(text),
  muted: hex(muted),
  accent: hex(accent),
};

await mkdir(dirname(themeFile), { recursive: true });
await mkdir(dirname(mobileOutput), { recursive: true });
await writeFile(themeFile, cssForPalette(palette));
await Promise.all([
  sharp(input)
    .resize(800)
    .blur(24)
    .modulate({ brightness: 0.38, saturation: 1.1 })
    .webp({ quality: 70 })
    .toFile(mobileOutput),
  sharp(input)
    .resize(1600)
    .blur(24)
    .modulate({ brightness: 0.38, saturation: 1.1 })
    .webp({ quality: 70 })
    .toFile(desktopOutput),
]);

console.log(JSON.stringify({
  palette,
  contrast: {
    textOnPage: Number(contrast(text, page).toFixed(2)),
    mutedOnPage: Number(contrast(muted, page).toFixed(2)),
    accentOnPage: Number(contrast(accent, page).toFixed(2)),
  },
}, null, 2));
