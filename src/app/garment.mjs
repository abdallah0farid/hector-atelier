// Design-forward garment silhouettes, used on tiles where no clean photograph
// exists. Line art, so it reads as art direction rather than a placeholder.
const PATHS = {
  hoodies: `<path d="M40 34c0-8 6-14 20-14s20 6 20 14l14 10-8 14-8-6v40H42V52l-8 6-8-14 14-10Z"/><path d="M52 30c0 8 3 12 8 12s8-4 8-12"/><path d="M60 42v34"/><path d="M66 76h16"/>`,
  sweatshirts: `<path d="M40 36c0-8 6-13 20-13s20 5 20 13l14 10-8 13-8-6v38H42V53l-8 6-8-13 14-10Z"/><path d="M52 30c4 4 16 4 20 0"/><path d="M48 72h24"/>`,
  jackets: `<path d="M40 34 56 26h8l16 8 12 12-8 12-8-6v42H44V52l-8 6-8-12 12-12Z"/><path d="M56 26 60 92M64 26 60 92"/><path d="M44 60h8M68 60h8"/>`,
  tshirts: `<path d="M42 34 58 28h4l16 6 10 12-9 9-7-6v43H48V49l-7 6-9-9 10-12Z"/><path d="M54 30c3 4 9 4 12 0"/>`,
  shirts: `<path d="M42 34 58 28h4l16 6 10 12-9 9-7-6v43H48V49l-7 6-9-9 10-12Z"/><path d="M58 28l2 10 2-10"/><path d="M60 40v54"/><circle cx="60" cy="56" r="1.6"/><circle cx="60" cy="68" r="1.6"/>`,
  pants: `<path d="M40 28h40l-3 30-4 38H58l2-40-2 40H45l-4-38-3-30Z"/><path d="M40 40h40"/><path d="M60 28v24"/>`,
  sneakers: `<path d="M24 64c8-4 14-10 18-18l10 4c4 10 10 16 22 18l10 2v10H24V64Z"/><path d="M24 70h60"/><path d="M40 52l6 4M46 48l6 4M52 44l6 4"/>`,
  accessories: `<circle cx="60" cy="58" r="20"/><path d="M52 44c2-10 14-10 16 0"/><path d="M60 58v8"/>`,
};
export function garmentSvg(kind = 'hoodies') {
  const path = PATHS[kind] || PATHS.hoodies;
  return `<svg class="garment" viewBox="18 16 84 84" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">${path}</svg>`;
}
