"""Sample the delivered brand artwork for the hero's first particle formation."""
from pathlib import Path
import json
import random
from PIL import Image

root = Path(__file__).resolve().parents[1]
image = Image.open(root / 'research/salesifyme/source/logo-without-bg.png').convert('RGBA')
points = []
for y in range(0, image.height, 6):
    for x in range(0, image.width, 6):
        r, g, b, a = image.getpixel((x, y))
        if a > 200 and max(r, g, b) > 65 and max(r, g, b) - min(r, g, b) > 45:
            points.append([round((x / image.width - .5) * 2.2, 4), round((.5 - y / image.height) * 2.2 * image.height / image.width, 4), int(r > b), int(y > 940)])
random.Random(4173).shuffle(points)
wordmark = [p for p in points if p[3]][:3000]
symbol = [p for p in points if not p[3]][:3000]
points = wordmark + symbol
random.Random(4173).shuffle(points)
target = root / 'framer/SalesifyHero.tsx'
source = target.read_text(encoding='utf-8')
start = source.index('// Brand geometry sampled' if '// Brand geometry sampled' in source else '// Original procedural geometry:')
end = source.index("// Adapted from the user's supplied KineticGrid", start) if "// Adapted from the user's supplied KineticGrid" in source else source.index('\n/**', start)
geometry = '// Brand geometry sampled from the original SalesifyMe logo; no runtime asset fetch.\n'
geometry += 'const logoPoints: number[][] = ' + json.dumps(points, separators=(',', ':')) + '\n'
geometry += '''function logoPoint(i: number, count: number): Point {
    const p = logoPoints[Math.floor(i / count * logoPoints.length)]
    const seed = ((i * 16807 + 17) % 2147483647) / 2147483647
    return { x: p[0], y: p[1], z: Math.sin(i * 2.399963) * .025, seed, orange: Boolean(p[2]), wordmark: Boolean(p[3]) }
}
'''
source = source[:start] + geometry + source[end:]
source = source.replace('z: number; seed: number }', 'z: number; seed: number; orange?: boolean }')
source = source.replace('brainPoint(i, count)', 'logoPoint(i, count)')
source = source.replace('const rotate = reduced || paused ? -0.18 : -0.18 + Math.sin(elapsed * 0.16) * 0.12 + pointer.x * 0.12', 'const rotate = reduced || paused ? 0 : Math.sin(elapsed * 0.16) * 0.035 + pointer.x * 0.08')
source = source.replace('ctx.fillStyle = i % 5 === 0 ?', 'ctx.fillStyle = !b.orange && dissolve < 0.5 ? `rgba(146,183,244,${Math.min(1, alpha * 1.6)})` : i % 5 === 0 ?')
target.write_text(source, encoding='utf-8')
print(f'Sampled {len(points)} brand points from {image.width}x{image.height} original logo')
