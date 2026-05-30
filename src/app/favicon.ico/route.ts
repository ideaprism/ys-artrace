const SVG_ICON = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
  <rect width="64" height="64" rx="12" fill="#263333"/>
  <path d="M18 44c10-20 18-28 28-24-8 5-13 13-15 24H18Z" fill="#f5f3ee"/>
  <circle cx="43" cy="21" r="5" fill="#8a6f42"/>
</svg>`;

export function GET() {
  return new Response(SVG_ICON, {
    headers: {
      "Content-Type": "image/svg+xml",
      "Cache-Control": "public, max-age=86400",
    },
  });
}
