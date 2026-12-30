/* Makes js/ballpark-size.js: the things of Ballpark's "Real size", each with its picture and true size.   node tools/ballpark/pictures.js   (needs Playwright; also saves a sheet to .preview/bp-sizes.png)
   Pictures: tools/ballpark/noto/*.svg are from Google's Noto Emoji (Apache licence 2.0); the rest is drawn here. Every picture is cut to its edges, so that the picture is exactly as tall (or long) as the thing.
   T: id | name | which way it is measured | metres | small note (whose size) */
const fs = require('fs'), path = require('path'), {chromium} = require('playwright'), R = path.join(__dirname, '../..');
const ball = (c, x = '') => `<circle cx="50" cy="50" r="50" fill="${c}"/>${x}<path d="M50 0a50 50 0 0 1 0 100a60 60 0 0 0 0-100z" fill="#000" opacity=".12"/>`;
const planet = (c, x = '') => `<defs><clipPath id="IDc"><circle cx="50" cy="50" r="50"/></clipPath></defs><g clip-path="url(#IDc)"><rect width="100" height="100" fill="${c}"/>${x}<path d="M50 0a50 50 0 0 1 0 100a70 70 0 0 0 0-100z" fill="#000" opacity=".22"/></g>`;
const bands = (...a) => a.map(([y, h, c]) => `<rect y="${y}" width="100" height="${h}" fill="${c}"/>`).join('');
const grid = (x, y, w, h, nx, ny, c, k = .55) => { let s = ''; for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) s += `M${+(x + w * (i + (1 - k) / 2) / nx).toFixed(2)} ${+(y + h * (j + (1 - k) / 2) / ny).toFixed(2)}h${+(w / nx * k).toFixed(2)}v${+(h / ny * k).toFixed(2)}h-${+(w / nx * k).toFixed(2)}z`; return `<path d="${s}" fill="${c}"/>`; };
const OWN = {
 quarter: `<circle cx="50" cy="50" r="50" fill="#9aa3ab"/><circle cx="50" cy="50" r="44" fill="#ccd3d9"/><path d="M44 78V58c-8-2-12-9-12-18 0-12 8-20 18-20s17 7 17 16l5 8-5 3v8c0 4-4 6-9 5v18z" fill="#8b949c"/>`,
 golf: ball('#f4f4ee', '<g fill="#cfd2cc">' + [[30,25],[50,20],[70,25],[20,43],[40,40],[60,40],[80,43],[30,58],[50,60],[70,58],[22,74],[40,78],[60,78],[78,73]].map(p => `<circle cx="${p[0]}" cy="${p[1]}" r="5"/>`).join('') + '</g>'),
 baseball: ball('#fbf7ea', '<path d="M17 14c20 20 20 52 0 72M83 14c-20 20-20 52 0 72" fill="none" stroke="#c8322b" stroke-width="3"/><path d="M20 26l9-4M26 40l10-2M27 54l10 1M23 70l9 4M80 26l-9-4M74 40l-10-2M73 54l-10 1M77 70l-9 4" stroke="#c8322b" stroke-width="2.4"/>'),
 tennis: ball('#d3e64a', '<path d="M12 18c22 14 22 50 0 64M88 18c-22 14-22 50 0 64" fill="none" stroke="#fbfff0" stroke-width="5"/>'),
 bowling: ball('#2f55b8', '<circle cx="42" cy="26" r="5" fill="#12265c"/><circle cx="58" cy="26" r="5" fill="#12265c"/><circle cx="51" cy="42" r="6" fill="#12265c"/><path d="M14 40a40 40 0 0 1 14-22" stroke="#86a4ee" stroke-width="5" fill="none" stroke-linecap="round"/>'),
 cd: `<circle cx="50" cy="50" r="50" fill="#c6d3dd"/><path d="M50 50L15 14A50 50 0 0 1 50 0z" fill="#f3d6ee"/><path d="M50 50L85 86A50 50 0 0 1 50 100z" fill="#bfeed8"/><circle cx="50" cy="50" r="17" fill="#eef3f6"/><circle cx="50" cy="50" r="6.5" fill="#0a2118"/>`,
 vinyl: `<circle cx="50" cy="50" r="50" fill="#23232b"/><g fill="none" stroke="#4a4a57" stroke-width="1"><circle cx="50" cy="50" r="44"/><circle cx="50" cy="50" r="37"/><circle cx="50" cy="50" r="30"/><circle cx="50" cy="50" r="23"/></g><circle cx="50" cy="50" r="17" fill="#e4572e"/><circle cx="50" cy="50" r="2" fill="#fff"/>`,
 card: `<rect width="85.6" height="54" rx="3.2" fill="#3c6fd1"/><rect y="0" width="85.6" height="54" rx="3.2" fill="#fff" opacity=".08"/><rect x="8" y="18" width="12" height="9" rx="1.6" fill="#f2c14e"/><path d="M8 36h40M8 43h26" stroke="#dfe8fb" stroke-width="3.4"/><circle cx="69" cy="42" r="6" fill="#ef6f5b"/><circle cx="76" cy="42" r="6" fill="#f7b538" opacity=".9"/>`,
 bill: `<rect width="156" height="66.3" fill="#a9bd98"/><rect x="5" y="5" width="146" height="56.3" fill="none" stroke="#4d6b48" stroke-width="2.4"/><ellipse cx="78" cy="33" rx="18" ry="23" fill="#dfe6d2" stroke="#4d6b48" stroke-width="2"/><path d="M70 50c0-8 2-10 4-12-4-9 0-17 5-17s9 7 5 16c4 3 5 6 5 13z" fill="#4d6b48"/><g font-family="Georgia" font-size="16" font-weight="700" fill="#3b5938"><text x="10" y="22">1</text><text x="137" y="22">1</text><text x="10" y="57">1</text><text x="137" y="57">1</text></g>`,
 can: `<path d="M6 6L10 0h46l4 6v107l-4 6H10l-4-6z" fill="#c9d0d6"/><rect x="6" y="9" width="54" height="102" fill="#d83a34"/><path d="M6 72c20-26 34 8 54-18v16C40 96 26 60 6 88z" fill="#fff"/><rect x="50" y="9" width="10" height="102" fill="#000" opacity=".15"/>`,
 wine: `<path d="M29 0h18v5h-1v80c0 22 24 24 24 48v152c0 9-4 12-12 12H18c-8 0-12-3-12-12V133c0-24 24-26 24-48V5h-1z" fill="#3f7a4b"/><path d="M28 0h20v44H28z" fill="#8f2438"/><rect x="6" y="165" width="64" height="76" fill="#f4ecd6"/><path d="M16 182h44M22 194h32M22 226h32" stroke="#8f2438" stroke-width="5"/>`,
 pin: `<path d="M50 0c12 0 18 10 18 22 0 16-7 24-6 40 2 22 24 36 24 82 0 40-12 70-16 94H30c-4-24-16-54-16-94 0-46 22-60 24-82 1-16-6-24-6-40C32 10 38 0 50 0z" fill="#f7f4ec"/><path d="M38 52h24v7H38zM38 66h25v7H37z" fill="#d83a34"/><path d="M62 62c2 22 24 36 24 82 0 40-12 70-16 94h-9c20-60 14-130 1-176z" fill="#000" opacity=".1"/>`,
 pencil: `<path d="M6 0h12v10H6z" fill="#ec8f9c"/><path d="M6 10h12v12H6z" fill="#b9c2c9"/><path d="M6 22h12v138H6z" fill="#f4b731"/><path d="M14 22h4v138h-4z" fill="#d0901a"/><path d="M6 160h12l-6 26z" fill="#f0d6ae"/><path d="M10 177h4l-2 9z" fill="#2b2b33"/>`,
 ostrichegg: `<path d="M50 0c26 0 42 34 42 66s-18 54-42 54S8 98 8 66 24 0 50 0z" fill="#f1e6cb"/><path d="M50 0c26 0 42 34 42 66s-18 54-42 54c24-14 30-34 30-60S70 14 50 0z" fill="#d9c9a3"/>`,
 phonebox: `<path d="M4 12c10-8 72-8 82 0v8H4z" fill="#a81e1e"/><rect x="2" y="18" width="86" height="222" fill="#d32f2f"/><rect x="10" y="24" width="70" height="14" fill="#fff6e0"/><text x="45" y="35.5" font-size="11" font-family="Georgia" font-weight="700" text-anchor="middle" fill="#222">TELEPHONE</text>${grid(12, 46, 66, 166, 3, 8, '#cfe8ee', .8)}<rect x="0" y="232" width="90" height="8" fill="#8f1717"/>`,
 hoop: `<rect x="86" y="70" width="10" height="235" fill="#6d7780"/><path d="M60 78h30v10H60z" fill="#6d7780"/><rect x="0" y="0" width="62" height="0" /><rect x="54" y="-32" width="8" height="107" fill="#f6f6f2"/><rect x="54" y="-32" width="8" height="107" fill="none" stroke="#c0392b" stroke-width="2"/><path d="M8 0" /><rect x="8" y="58" width="46" height="4" fill="#e4572e"/><path d="M10 62l8 40h26l8-40M20 62l10 40M32 62l-6 40M42 62l-14 40" fill="none" stroke="#fff" stroke-width="2"/>`,
 goal: `<g stroke="#dfe6ea" stroke-width="1.6" opacity=".7"><path d="${Array.from({length: 25}, (_, i) => `M${12 + i * 29.5} 6V244`).join('')}${Array.from({length: 8}, (_, i) => `M6 ${12 + i * 30}H738`).join('')}"/></g><path d="M0 244V0h744v244h-12V12H12v232z" fill="#fff"/>`,
 bus: `<rect x="0" y="0" width="1120" height="400" rx="40" fill="#d7282f"/><path d="M40 40h1040v110H40z" fill="#20343f"/><path d="M40 215h1040v95H40z" fill="#20343f"/><path d="M178 40v110M326 40v110M474 40v110M622 40v110M770 40v110M918 40v110M178 215v95M326 215v95M474 215v95M622 215v95M770 215v95" stroke="#d7282f" stroke-width="16"/><rect x="860" y="205" width="110" height="185" fill="#2d4a57" stroke="#a11a20" stroke-width="8"/><path d="M0 172h1120v18H0z" fill="#fff2df"/><g fill="#16181c"><circle cx="230" cy="385" r="55"/><circle cx="800" cy="385" r="55"/></g><g fill="#aab4bb"><circle cx="230" cy="385" r="24"/><circle cx="800" cy="385" r="24"/></g>`,
 eiffel: `<path d="M49 0h2l1 22 2 40h3v5h-3l5 60 6 58h5v7h-4c6 34 18 74 34 108H78c-4-30-14-46-28-46S26 270 22 300H0c16-34 28-74 34-108h-4v-7h5l6-58 5-60h-3v-5h3l2-40z" fill="#a9784b" transform="translate(0 0)"/><path d="M41 192h18l2 14H39zM46 130h8l3 48H43z" fill="#0a2118" opacity=".55"/><path d="M27 236h46v7H27z" fill="#7d5430"/>`,
 pyramid: `<path d="M115 0l115 139H0z" fill="#e2b866"/><path d="M115 0l115 139h-80z" fill="#b98a3d"/><path d="M92 28h36M69 56h68M46 84h95M23 111h124" stroke="#b98a3d" stroke-width="2"/>`,
 bigben: `<path d="M29 0h2l1 9h3l9 22v8H16v-8l9-22h3z" fill="#4d5b57"/><rect x="13" y="38" width="34" height="38" fill="#d9b978"/><circle cx="30" cy="57" r="14" fill="#fdfaf0" stroke="#3d4a46" stroke-width="2.4"/><path d="M30 57V47M30 57l6 4" stroke="#222" stroke-width="2"/><rect x="16" y="76" width="28" height="214" fill="#c9a562"/><path d="M20 82v204M25 82v204M30 82v204M35 82v204M40 82v204" stroke="#9c7a3e" stroke-width="1.8"/><path d="M13 76h34v5H13zM14 150h32v4H14zM14 222h32v4H14zM12 284h36v8H12z" fill="#a98447"/>`,
 pisa: `<g transform="rotate(4 40 280)"><rect x="18" y="0" width="44" height="34" fill="#f2ebdc"/>${[34, 64, 94, 124, 154, 184].map(y => `<rect x="10" y="${y}" width="60" height="30" fill="#efe6d3"/><path d="M8 ${y}h64v4H8z" fill="#c4b694"/><path d="M17 ${y + 30}V${y + 12}a4 4 0 0 1 8 0v18zM31 ${y + 30}V${y + 12}a4 4 0 0 1 8 0v18zM45 ${y + 30}V${y + 12}a4 4 0 0 1 8 0v18zM58 ${y + 30}V${y + 12}a4 4 0 0 1 8 0v18z" fill="#8f8368"/>`).join('')}<rect x="8" y="214" width="64" height="60" fill="#e6dbc2"/><path d="M30 274v-28a10 10 0 0 1 20 0v28z" fill="#6f654e"/><path d="M26 34V16a5 5 0 0 1 10 0v18zM44 34V16a5 5 0 0 1 10 0v18z" fill="#8f8368"/></g>`,
 burj: `<path d="M69 0h2l1 120h4v110h7v110h8v120h9v110h10v120h12v138H18V690h12V570h10V460h9V340h8V230h7V120h4z" fill="#b8cbd6"/><path d="M71 0l1 120h4v110h7v110h8v120h9v110h10v120h12v138H74z" fill="#7f9aa9"/><path d="M57 340h26M49 460h42M40 570h60M30 690h80M64 230h12" stroke="#5b7685" stroke-width="4"/>`,
 empire: `<path d="M58 0h4v60h4v24h8v34h8v32h10v90h12v150h16v53H0v-53h16V240h12v-90h10v-32h8V84h8V60h4z" fill="#c9c0ac"/>${grid(30, 158, 60, 232, 9, 26, '#7f7763', .5)}${grid(2, 396, 116, 44, 15, 5, '#7f7763', .5)}<path d="M92 150v90h12v150h16v53H98V150z" fill="#000" opacity=".14"/>`,
 monument: `<path d="M20 0l9 17 5 152H6l5-152z" fill="#efeadd"/><path d="M20 0l9 17 5 152H20z" fill="#cfc7b2"/>`,
 eye: `<path d="M67 68L38 135M67 68l29 67" stroke="#e9eef2" stroke-width="4"/><circle cx="67" cy="67" r="60" fill="none" stroke="#e9eef2" stroke-width="3.4"/><g stroke="#aebac3" stroke-width=".9">${Array.from({length: 16}, (_, i) => `<path d="M67 67L${(67 + 60 * Math.cos(i * Math.PI / 8)).toFixed(1)} ${(67 + 60 * Math.sin(i * Math.PI / 8)).toFixed(1)}"/>`).join('')}</g><g fill="#6fb7e6">${Array.from({length: 32}, (_, i) => `<circle cx="${(67 + 64 * Math.cos(i * Math.PI / 16)).toFixed(1)}" cy="${(67 + 64 * Math.sin(i * Math.PI / 16)).toFixed(1)}" r="3"/>`).join('')}</g><circle cx="67" cy="67" r="4" fill="#e9eef2"/>`,
 arch: `<path d="M0 192C22 90 58 0 96 0s74 90 96 192h-17C156 104 124 12 96 12S36 104 17 192z" fill="#cdd6dc"/><path d="M96 0c38 0 74 90 96 192h-17C156 104 124 12 96 12z" fill="#94a2ac"/>`,
 gate: `<path d="M10 0h12l2 40 1 60 2 127H4L6 100l1-60zM58 0h12l3 40 1 60 2 127H53l2-127 1-60z" fill="#d8472b"/><path d="M12 6h56v16H12zM11 52h58v16H11zM10 100h60v17H10zM8 146h64v13H8z" fill="#b93820"/><path d="M0 160h80v8H0z" fill="#8f2a17"/><path d="M7 172l64 50M73 172L9 222" stroke="#b93820" stroke-width="7"/>`,
 sequoia: `<path d="M44 34h16l5 170 9 76 10 14H20l10-14 9-76z" fill="#a4532f"/><path d="M52 34h8l5 170 9 76 10 14H58z" fill="#7d3c20"/><path d="M52 0c14 0 18 14 16 22 16-2 24 14 14 24 14 6 12 24-2 26 6 12-8 22-18 16-2 10-18 10-20 0-12 6-24-6-18-18-14-2-14-20 0-26-10-12 0-26 14-22C36 12 40 0 52 0z" fill="#3f8a4a"/><path d="M52 0c14 0 18 14 16 22 16-2 24 14 14 24 14 6 12 24-2 26 6 12-8 22-18 16C76 60 70 24 52 0z" fill="#2c6b37"/><path d="M66 112c12-6 24 4 18 14-6 8-18 4-18-2zM38 134c-10-8-24 0-20 12 4 8 18 6 20-2z" fill="#3f8a4a"/>`,
 saturn: `<path d="M19 0h2v10h3v8l5 14v20l6 12v240H5V64l6-12V32l5-14v-8h3z" fill="#f3f4f2"/><path d="M5 100h30v12H5zM5 176h30v14H5zM5 176h8v60H5zM27 236h8v40h-8zM5 290h30v14H5z" fill="#20242b"/><path d="M5 276l-5 30h10zM35 276l5 30H30zM14 304h12l3 12H11z" fill="#8d969e"/><path d="M17 206h6v24h-6z" fill="#d83a34"/>`,
 titanic: `<path d="M0 100h269l-7 26H14z" fill="#24262d"/><path d="M12 126h250l-3 9H18z" fill="#b3392c"/><path d="M38 84h190v16H38zM54 72h150v12H54z" fill="#f5f1e4"/><g fill="#e0a53a"><path d="M72 40h12l2 32H70zM104 40h12l2 32h-16zM136 40h12l2 32h-16zM168 40h12l2 32h-16z"/></g><path d="M72 40h12v8H72zM104 40h12v8h-12zM136 40h12v8h-12zM168 40h12v8h-12z" fill="#24262d"/><path d="M44 90h178M62 78h136" stroke="#4d5b63" stroke-width="2.4" stroke-dasharray="3 3"/><path d="M34 100V22M232 100V22" stroke="#c9a56a" stroke-width="2"/>`,
 container: `<path d="M0 60h400l-10 40H16z" fill="#2a5d8f"/><path d="M14 90h380l-4 10H16z" fill="#a63a2e"/><path d="M322 8h26v52h-26z" fill="#f2f0e8"/><path d="M322 14h26v6h-26z" fill="#2b3a44"/><path d="M364 16h14v44h-14z" fill="#e0a53a"/>${Array.from({length: 4}, (_, r) => Array.from({length: 14}, (_, i) => `<rect x="${22 + i * 21}" y="${20 + r * 10}" width="20" height="9.2" fill="${['#e4572e', '#f2c14e', '#4d9de0', '#6bbf59', '#c9c9c9', '#a24fb0'][(i * 5 + r * 3) % 6]}"/>`).join('')).join('')}`,
 jumbo: `<path d="M0 104c4-14 24-22 52-24h470l70-74h44l-26 78 60 8c30 6 40 12 38 18-10 8-90 14-140 14H70C30 124 4 120 0 104z" fill="#f1f4f6"/><path d="M8 94c10-10 26-14 44-14h50c40-30 90-26 130 0h-30L70 92z" fill="#dfe6ea"/><path d="M0 108c20 6 60 6 706 0-20 10-90 16-138 16H70C30 124 4 120 0 108z" fill="#8ea0ac"/><path d="M592 6h44l-26 78h-90z" fill="#2a5d8f"/><path d="M250 112h110l110 44h-50z" fill="#b9c6cf"/><path d="M280 128h64v20h-64zM380 140h50v14h-50z" fill="#6c7d88"/><path d="M80 98h500" stroke="#33454f" stroke-width="6" stroke-dasharray="7 6"/><path d="M110 74h100" stroke="#33454f" stroke-width="5" stroke-dasharray="6 6"/>`,
 oscar: `<path d="M24 0c6 0 9 5 8 11l-2 7 10 6 3 26-8 14-3 40-2 60H18l-2-60-3-40-8-14 3-26 10-6-2-7C15 5 18 0 24 0z" fill="#e7b83a"/><path d="M24 0c6 0 9 5 8 11l-2 7 10 6 3 26-8 14-3 40-2 60h-6z" fill="#bb8a1c"/><path d="M8 164h32v12H8z" fill="#bb8a1c"/><path d="M2 176h44v24H2z" fill="#26262c"/>`,
 stanley: `<path d="M18 0h44c2 14-8 24-14 28v8H32v-8C26 24 16 14 18 0z" fill="#dfe5ea"/><path d="M28 36h24v26H28zM24 62h32v14H24zM20 76h40v14H20zM8 90h64v89H8z" fill="#c5ced5"/><path d="M8 106h64M8 122h64M8 138h64M8 154h64M8 168h64M28 49h24" stroke="#8a97a1" stroke-width="3"/><path d="M54 90h18v89H54z" fill="#000" opacity=".14"/>`,
 hollywood: `<path d="M0 0h26v52h38V0h26v137H64V78H26v59H0z" fill="#fbfbf7"/><path d="M26 52h38v6H26zM0 131h26v6H0zM64 131h26v6H64z" fill="#c9ccc6"/>`,
 cone: '',
 moon: planet('#c9c8c3', '<g fill="#a5a49f"><circle cx="34" cy="30" r="13"/><circle cx="62" cy="24" r="8"/><circle cx="56" cy="60" r="15"/><circle cx="25" cy="66" r="7"/></g>'),
 mercury: planet('#9b8f86', '<g fill="#7d726a"><circle cx="30" cy="36" r="9"/><circle cx="60" cy="54" r="12"/><circle cx="48" cy="20" r="5"/><circle cx="34" cy="74" r="7"/></g>'),
 venus: planet('#e8c988', bands([18, 10, '#d9b36a'], [44, 12, '#f3dca6'], [72, 9, '#d9b36a'])),
 earth: planet('#3f8edb', '<path d="M18 20c16-10 30-6 34 4s-10 14-12 24-14 6-18-4-14-14-4-24zM44 58c10-4 20 2 18 14s-10 22-14 14-12-22-4-28zM70 24c12 0 22 14 24 28-10 2-20-2-24-10s-6-18 0-18z" fill="#58b368"/><path d="M20 8h60M10 90h70" stroke="#fff" stroke-width="7" stroke-linecap="round"/>'),
 mars: planet('#d0633a', '<path d="M20 46c20-10 40 6 62-4v14c-22 10-40-6-62 4z" fill="#a84a28"/><ellipse cx="50" cy="4" rx="16" ry="6" fill="#fff3e8"/>'),
 jupiter: planet('#e3c8a4', bands([12, 9, '#c58d5f'], [30, 12, '#b9784b'], [50, 7, '#f3e3cb'], [62, 11, '#c58d5f'], [82, 7, '#d8ad82']) + '<ellipse cx="34" cy="68" rx="11" ry="6.5" fill="#c9462c"/>'),
 neptune: planet('#3b63d8', bands([26, 8, '#5b82ee'], [58, 10, '#2f50b8']) + '<ellipse cx="38" cy="48" rx="9" ry="5" fill="#243f98"/>'),
 pluto: planet('#d9bfa3', '<path d="M34 44c-10 10 6 34 18 38 12-8 24-30 12-38-8-6-12 2-14 4-4-4-10-10-16-4z" fill="#f6ead9"/><path d="M4 40c10 6 16 14 14 26H4z" fill="#8d6a50"/>'),
};
delete OWN.cone;
const T = `
ladybug|A ladybug|long|0.007|noto:lady-beetle
bee|A honey bee|long|0.013|noto:honeybee
quarter|A US quarter|across|0.02426
golf|A golf ball|across|0.0427
egg|A hen's egg|tall|0.057|noto:egg
tennis|A tennis ball|across|0.067
baseball|A baseball|across|0.074
card|A bank card|long|0.0856
cd|A CD|across|0.12
can|A can of cola (355 ml)|tall|0.122
ostrichegg|An ostrich egg|tall|0.15
bill|A dollar bill|long|0.156
pencil|A new pencil|tall|0.19
bowling|A bowling ball|across|0.216
soccer|A soccer ball|across|0.22|noto:soccer-ball
basketball|A basketball|across|0.24|noto:basketball
wine|A bottle of wine|tall|0.30
vinyl|A vinyl record (LP)|across|0.302
oscar|An Oscar|tall|0.343
pin|A bowling pin|tall|0.38
stanley|The Stanley Cup|tall|0.8954
penguin|An emperor penguin|tall|1.15|noto:penguin
flamingo|A greater flamingo|tall|1.4|noto:flamingo
kangaroo|A big red kangaroo|tall|1.7|noto:kangaroo
rhino|A white rhinoceros|tall|1.75|noto:rhinoceros
man|A man of average height|tall|1.75|noto:man-standing
bison|An American bison|tall|1.85|noto:bison
door|A front door|tall|2.03|noto:door
camel|A two-humped camel|tall|2.15|noto:two-hump-camel
phonebox|A red London phone box|tall|2.51
goal|A soccer goal|across|7.32
elephant|An African elephant|tall|3.3|noto:elephant
moai|A typical Easter Island statue|tall|4|noto:moai
bus|A London double-decker bus|tall|4.4
car|A family car|long|4.5|noto:automobile
giraffe|A male giraffe|tall|5.5|noto:giraffe
trex|A T. rex|long|12.3|noto:t-rex
hollywood|A letter of the Hollywood sign|tall|13.7
diplodocus|A Diplodocus|long|26|noto:sauropod
whale|A blue whale|long|27|noto:whale
pisa|The Leaning Tower of Pisa|tall|56
jumbo|A Boeing 747-400|long|70.7
sequoia|General Sherman, the biggest tree|tall|83.8
bigben|Big Ben's tower|tall|96
saturn|The Saturn V Moon rocket|tall|110.6
eye|The London Eye|tall|135
pyramid|The Great Pyramid of Giza|tall|139
monument|The Washington Monument|tall|169
arch|The Gateway Arch|tall|192
gate|A tower of the Golden Gate Bridge|tall|227
titanic|The Titanic|long|269
eiffel|The Eiffel Tower|tall|330
tokyo|Tokyo Tower|tall|333|noto:tokyo-tower
container|A giant container ship|long|400
empire|The Empire State Building, with antenna|tall|443
burj|The Burj Khalifa|tall|828
pluto|Pluto|across|2377000
moon|The Moon|across|3474000
mercury|Mercury|across|4879000
mars|Mars|across|6779000
venus|Venus|across|12104000
earth|The Earth|across|12742000
neptune|Neptune|across|49244000
jupiter|Jupiter|across|139820000
`.trim().split('\n').map(l => { const [id, name, way, m, pic] = l.split('|'); return {id, name, way, m: +m, pic}; });
(async () => {
  const b = await chromium.launch(), p = await b.newPage({viewport: {width: 1300, height: 900}});
  T.forEach(t => { let s; if (t.pic){ s = fs.readFileSync(path.join(__dirname, 'noto', t.pic.slice(5) + '.svg'), 'utf8').replace(/^<svg[^>]*>/, '').replace(/<\/svg>\s*$/, ''); } else s = OWN[t.id]; if (!s) throw 'no picture ' + t.id;
    const ids = [...s.matchAll(/\bid="([^"]+)"/g)].map(m => m[1]); ids.forEach((i, k) => { s = s.split(`"${i}"`).join(`"bz${t.id}${k}"`).split(`#${i})`).join(`#bz${t.id}${k})`).split(`"#${i}"`).join(`"#bz${t.id}${k}"`); }); t.s = s; });
  await p.setContent('<body>' + T.map(t => `<svg id="q_${t.id}" xmlns="http://www.w3.org/2000/svg" width="100" height="100"><g>${t.s}</g></svg>`).join(''));
  // the painted edges, measured on the pixels (strokes and clips count)
  for (const t of T){
    const r = await p.evaluate(async id => { const g = document.querySelector('#q_' + id + ' g'), bb = g.getBBox({stroke: true}), S = 1000 / Math.max(bb.width, bb.height), pad = Math.max(bb.width, bb.height) * .08;
      const x = bb.x - pad, y = bb.y - pad, w = bb.width + 2 * pad, h = bb.height + 2 * pad, W = Math.round(w * S), H = Math.round(h * S);
      const im = new Image(); im.src = 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${W}" height="${H}" viewBox="${x} ${y} ${w} ${h}">${g.innerHTML}</svg>`); await im.decode();
      const c = document.createElement('canvas'); c.width = W; c.height = H; const k = c.getContext('2d'); k.drawImage(im, 0, 0); const d = k.getImageData(0, 0, W, H).data; let a = W, b = H, e = 0, f = 0;
      for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) if (d[(j * W + i) * 4 + 3] > 40){ if (i < a) a = i; if (i > e) e = i; if (j < b) b = j; if (j > f) f = j; }
      return [x + a / S, y + b / S, (e - a + 1) / S, (f - b + 1) / S].map(v => +v.toFixed(2)); }, t.id);
    t.vb = r;
  }
  const out = T.map(t => ({id: t.id, name: t.name, way: t.way, m: t.m, vb: t.vb.join(' '), ar: +(t.vb[2] / t.vb[3]).toFixed(4), svg: t.s.replace(/>\s+</g, '><')}));
  fs.writeFileSync(R + '/js/ballpark-size.js', '/* made by tools/ballpark/pictures.js: things with their true size (metres) and picture. Some pictures: Noto Emoji by Google, Apache licence 2.0. */\nwindow.BP_THINGS = ' + JSON.stringify(out).replace(/\},\{/g, '},\n{') + ';\n');
  await p.setContent(`<style>body{background:#0a2118;color:#fff;font:11px sans-serif;margin:8px;display:grid;grid-template-columns:repeat(12,1fr);gap:8px}svg{width:92px;height:110px}div{overflow:hidden}</style>` + out.map(t => `<div><svg viewBox="${t.vb}">${t.svg}</svg><br>${t.name} ${t.m}</div>`).join(''));
  fs.mkdirSync(R + '/.preview', {recursive: true}); await p.screenshot({path: R + '/.preview/bp-sizes.png', fullPage: true}); await b.close(); console.log(out.length, 'things', fs.statSync(R + '/js/ballpark-size.js').size >> 10, 'KB');
})();
