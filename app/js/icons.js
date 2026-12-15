/* ============================================================
 * NexHigh — professional vector icon system
 * Hand-crafted SVG glyphs (24x24, 1.7px stroke, currentColor).
 * Every app gets its own distinct mark + brand color.
 * No emoji. Works in the browser and in the Node asset generator.
 * ============================================================ */
(function(root){
  'use strict';

  /* the official NexHigh Accounts hexagonal knot logo (exact SVG) */
  const BRAND_SVG = "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 64 64\" width=\"64\" height=\"64\" role=\"img\" aria-label=\"NexHigh Accounts\">\n  <defs>\n    <!-- One band of the tessellation; the other five are exact 60° rotations -->\n    <path id=\"band\" d=\"M32 8 L43 15 L35 29 L24 22 Z\" fill=\"#22C55E\"/>\n  </defs>\n\n  <!-- Black hexagonal field -->\n  <path d=\"M32 2 L59 17 V47 L32 62 L5 47 V17 Z\" fill=\"#000000\" stroke=\"#22C55E\" stroke-width=\"2\"/>\n\n  <!-- Six-fold symmetric interlocking knot -->\n  <use href=\"#band\"/>\n  <use href=\"#band\" transform=\"rotate(60 32 32)\"/>\n  <use href=\"#band\" transform=\"rotate(120 32 32)\"/>\n  <use href=\"#band\" transform=\"rotate(180 32 32)\"/>\n  <use href=\"#band\" transform=\"rotate(240 32 32)\"/>\n  <use href=\"#band\" transform=\"rotate(300 32 32)\"/>\n\n  <!-- Central negative-space core -->\n  <circle cx=\"32\" cy=\"32\" r=\"4.5\" fill=\"#000000\"/>\n</svg>";

  const G = {
    /* --- system / files --- */
    terminal:'<rect x="2.5" y="3.5" width="19" height="17"/><path d="M6.5 9l3 3-3 3"/><path d="M12 15h5"/>',
    code:'<path d="M8 7 3 12l5 5M16 7l5 5-5 5M14 4l-4 16"/>',
    braces:'<path d="M8 3H6a2 2 0 0 0-2 2v3a2 2 0 0 1-2 2 2 2 0 0 1 2 2v3a2 2 0 0 0 2 2h2M16 3h2a2 2 0 0 1 2 2v3a2 2 0 0 0 2 2 2 2 0 0 0-2 2v3a2 2 0 0 1-2 2h-2"/>',
    grid:'<rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/>',
    layers:'<path d="M12 3 22 8 12 13 2 8z"/><path d="M2 13l10 5 10-5M2 18l10 5 10-5"/>',
    box:'<path d="M12 2.5 21 7v10l-9 4.5L3 17V7z"/><path d="M3 7l9 4.5L21 7M12 11.5v10"/>',
    folder:'<path d="M3 6.5h6l2 2h10v11H3z"/><path d="M3 6.5V4h7l2 2"/>',
    file:'<path d="M6 2.5h8l4 4V21H6z"/><path d="M14 2.5v4h4"/><path d="M9 12h6M9 16h6"/>',
    archive:'<rect x="3" y="4" width="18" height="4"/><path d="M5 8v12h14V8M10 12h4"/>',
    copy:'<rect x="8" y="8" width="12" height="12"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/>',
    clipboard:'<rect x="5" y="4" width="14" height="17"/><rect x="9" y="2.5" width="6" height="3.5"/><path d="M9 11h6M9 15h6"/>',
    link:'<path d="M10 13a5 5 0 0 0 7 .5l2-2a5 5 0 0 0-7-7l-1 1"/><path d="M14 11a5 5 0 0 0-7-.5l-2 2a5 5 0 0 0 7 7l1-1"/>',
    tag:'<path d="M3 12V4h8l10 10-8 8z"/><circle cx="7.5" cy="7.5" r="1.3"/>',
    search:'<circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5 21 21"/>',
    filter:'<path d="M3 5h18l-7 8v6l-4 2v-8z"/>',
    sliders:'<path d="M4 7h10M18 7h2M4 17h2M10 17h10"/><rect x="14" y="4" width="4" height="6"/><rect x="6" y="14" width="4" height="6"/>',
    settings:'<circle cx="12" cy="12" r="3.2"/><path d="M12 2v3M12 19v3M4.2 4.2l2.1 2.1M17.7 17.7l2.1 2.1M2 12h3M19 12h3M4.2 19.8l2.1-2.1M17.7 6.3l2.1-2.1"/>',
    wrench:'<path d="M14 6a4 4 0 0 0-5 5l-6 6a2 2 0 0 0 3 3l6-6a4 4 0 0 0 5-5l-3 3-3-3z"/>',
    power:'<path d="M12 3v9"/><path d="M6.5 6.5a9 9 0 1 0 11 0"/>',
    refresh:'<path d="M20 7a9 9 0 0 0-15-3L3 6M3 3v3h3M4 17a9 9 0 0 0 15 3l2-2M21 21v-3h-3"/>',
    download:'<path d="M12 3v12M7 11l5 5 5-5M4 20h16"/>',
    upload:'<path d="M12 16V4M7 9l5-5 5 5M4 20h16"/>',
    cloud:'<path d="M7 18h10a4 4 0 0 0 .5-8A6 6 0 0 0 6 10.5 3.8 3.8 0 0 0 7 18z"/>',
    database:'<ellipse cx="12" cy="5.5" ry="3"/><path d="M4 5.5v13c0 1.7 3.6 3 8 3s8-1.3 8-3v-13"/><path d="M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3"/>',
    server:'<rect x="3" y="3" width="18" height="7"/><rect x="3" y="14" width="18" height="7"/><path d="M7 6.5h.01M7 17.5h.01M11 6.5h6M11 17.5h6"/>',
    monitor:'<rect x="2.5" y="3.5" width="19" height="13"/><path d="M8 20h8M12 16.5v3.5"/>',
    cpu:'<rect x="6" y="6" width="12" height="12"/><rect x="9" y="9" width="6" height="6"/><path d="M9 2v4M15 2v4M9 18v4M15 18v4M2 9h4M2 15h4M18 9h4M18 15h4"/>',
    memory:'<rect x="3" y="7" width="18" height="10"/><path d="M7 7v10M12 7v10M17 7v10M6 4v3M10 4v3M14 4v3M18 4v3"/>',
    battery:'<rect x="2" y="7" width="18" height="10"/><path d="M22 10v4"/><path d="M5 10v4M9 10v4M13 10v4"/>',
    wifi:'<path d="M2 8a15 15 0 0 1 20 0M5 12a10 10 0 0 1 14 0M8.5 16a5 5 0 0 1 7 0"/><circle cx="12" cy="20" r="1"/>',
    antenna:'<path d="M12 21v-8M8 21h8M12 10a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM5 5a9 9 0 0 0 0 10M19 5a9 9 0 0 1 0 10M7.5 7.5a5 5 0 0 0 0 6M16.5 7.5a5 5 0 0 1 0 6"/>',
    satellite:'<path d="M6 13 3 10l3-3 3 3-3 3zM18 17l-3-3 3-3 3 3-3 3zM8.5 10.5l6 3M4 20c5-3 8-6 11-11M14 4c4 0 6 3 6 6"/>',
    plug:'<path d="M9 3v5M15 3v5M7 8h10v4a5 5 0 0 1-10 0zM12 17v4"/>',
    cable:'<path d="M4 4c0 5 6 3 6 8s-6 3-6 8M20 4c0 5-6 3-6 8s6 3 6 8M8 9h8M8 15h8"/>',
    trash:'<path d="M4 7h16M9 7V4h6v3M6 7l1 14h10l1-14M10 11v6M14 11v6"/>',
    edit:'<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13 6l4 4"/>',
    pin:'<path d="M12 21s7-6 7-11a7 7 0 1 0-14 0c0 5 7 11 7 11z"/><circle cx="12" cy="10" r="2.5"/>',
    map:'<path d="M3 6l6-3 6 3 6-3v15l-6 3-6-3-6 3z"/><path d="M9 3v15M15 6v15"/>',
    compass:'<circle cx="12" cy="12" r="9"/><path d="M15.5 8.5l-2 5-5 2 2-5z"/>',
    globe:'<circle cx="12" cy="12" r="9"/><path d="M3 12h18"/><path d="M12 3a15 15 0 0 1 0 18 15 15 0 0 1 0-18z"/>',
    network:'<circle cx="5" cy="6" r="2.2"/><circle cx="19" cy="6" r="2.2"/><circle cx="12" cy="18" r="2.2"/><path d="M6.7 7.6 10.8 16M17.3 7.6 13.2 16M7.2 6h9.6"/>',
    route:'<circle cx="5" cy="6" r="2"/><circle cx="19" cy="18" r="2"/><path d="M7 6h6a3 3 0 0 1 0 6h-2a3 3 0 0 0 0 6h6"/>',
    git:'<circle cx="6" cy="5" r="2"/><circle cx="6" cy="19" r="2"/><circle cx="18" cy="7" r="2"/><path d="M6 7v10M8 5h4a4 4 0 0 1 4 4"/>',
    eye:'<path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    scan:'<path d="M4 8V5a1 1 0 0 1 1-1h3M16 4h3a1 1 0 0 1 1 1v3M20 16v3a1 1 0 0 1-1 1h-3M8 20H5a1 1 0 0 1-1-1v-3M4 12h16"/>',

    /* --- security / identity --- */
    lock:'<rect x="4.5" y="10.5" width="15" height="11"/><path d="M8 10.5V7a4 4 0 0 1 8 0v3.5"/><circle cx="12" cy="16" r="1.2"/>',
    unlock:'<rect x="4.5" y="10.5" width="15" height="11"/><path d="M8 10.5V7a4 4 0 0 1 7.5-2"/>',
    key:'<circle cx="8" cy="15" r="4"/><path d="M11 12l9-9"/><path d="M17 6l2 2M14.5 8.5l2 2"/>',
    shield:'<path d="M12 2.5 20 6v6c0 5-3.5 8.3-8 9.5-4.5-1.2-8-4.5-8-9.5V6z"/><path d="M9 12l2 2 4-4"/>',
    fingerprint:'<path d="M12 4a8 8 0 0 0-8 8v2M12 8a4 4 0 0 0-4 4v3M16 12a4 4 0 0 1 4 4v1M12 20v-3"/>',
    user:'<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
    users:'<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0"/><circle cx="17" cy="9" r="2.5"/><path d="M16 14a6 6 0 0 1 5.5 6"/>',
    identity:'<rect x="3" y="5" width="18" height="14"/><circle cx="8.5" cy="11" r="2"/><path d="M5.5 16a3 3 0 0 1 6 0M14 10h5M14 14h5"/>',
    target:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.5"/>',
    bell:'<path d="M6 9a6 6 0 0 1 12 0c0 7 3 7 3 9H3c0-2 3-2 3-9z"/><path d="M10 21h4"/>',
    radiation:'<circle cx="12" cy="12" r="2"/><path d="M12 10a8 8 0 0 1 6.9 4M12 14a8 8 0 0 1-6.9-4M10.3 12.9a8 8 0 0 1 1.4-7.8M13.7 11.1a8 8 0 0 1-1.4 7.8"/><path d="M18 14a8 8 0 0 1-6 3M6 10a8 8 0 0 1 6-3"/>',

    /* --- data / math --- */
    hash:'<path d="M9 3 7 21M17 3l-2 18M3 9h18M2 15h18"/>',
    binary:'<circle cx="6.5" cy="12" r="4"/><rect x="13" y="6" width="3" height="12"/><path d="M16 9l4 6M20 9l-4 6"/>',
    calculator:'<rect x="4" y="2.5" width="16" height="19"/><path d="M7 7h10M7 11h2M12 11h2M17 11h.01M7 15h2M12 15h2M17 15h.01M7 19h5M15 19h2"/>',
    chart:'<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
    pie:'<path d="M12 3v9h9"/><path d="M12 3a9 9 0 1 0 9 9h-9z"/>',
    trending:'<path d="M3 17l6-6 4 4 8-8M15 7h6v6"/>',
    activity:'<path d="M2 12h4l3-8 4 16 3-8h6"/>',
    clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2"/>',
    calendar:'<rect x="3.5" y="5" width="17" height="16"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
    hourglass:'<path d="M6 3h12M6 21h12M7 3v3l5 5 5-5V3M7 21v-3l5-5 5 5v3"/>',
    history:'<path d="M3 12a9 9 0 1 0 3-6.7L3 8M3 3v5h5M12 7v5l3 2"/>',
    dice:'<rect x="3" y="3" width="18" height="18"/><circle cx="8" cy="8" r="1.3"/><circle cx="16" cy="8" r="1.3"/><circle cx="12" cy="12" r="1.3"/><circle cx="8" cy="16" r="1.3"/><circle cx="16" cy="16" r="1.3"/>',
    shuffle:'<path d="M3 7h4c5 0 5 10 10 10h4M17 14l3 3-3 3M3 17h4c2 0 3-2 4-4M14 9c1-1 2-2 3-2h4M17 4l3 3-3 3"/>',
    repeat:'<path d="M17 2l4 4-4 4M3 11V9a4 4 0 0 1 4-4h14M7 22l-4-4 4-4M21 13v2a4 4 0 0 1-4 4H3"/>',
    scissors:'<circle cx="6" cy="6" r="2.5"/><circle cx="6" cy="18" r="2.5"/><path d="M8 7.5 20 18M8 16.5 20 6"/>',
    puzzle:'<path d="M9 3h6v3a2 2 0 1 0 4 0V3h3v6h-3a2 2 0 1 0 0 4h3v8H9v-3a2 2 0 1 0-4 0v3H3v-6h3a2 2 0 1 0 0-4H3V3h6z"/>',
    ruler:'<path d="M3 15 15 3l6 6L9 21z"/><path d="M11 7l2 2M8 10l2 2M14 5l2 2"/>',

    /* --- media / imaging --- */
    image:'<rect x="3" y="4" width="18" height="16"/><circle cx="8.5" cy="9" r="1.5"/><path d="M4 17l5-5 4 4 3-3 4 4"/>',
    camera:'<path d="M3 8h4l1.5-2h7L17 8h4v12H3z"/><circle cx="12" cy="13.5" r="3.5"/>',
    audio:'<path d="M3 12h2l2-6 3 12 3-9 2 6 2-3h4"/>',
    mic:'<rect x="9" y="2.5" width="6" height="12"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21M9 21h6"/>',
    headphones:'<path d="M4 14v-2a8 8 0 0 1 16 0v2"/><rect x="3" y="13" width="4" height="7"/><rect x="17" y="13" width="4" height="7"/>',
    video:'<rect x="2.5" y="5" width="14" height="14"/><path d="M16.5 10l5-3v10l-5-3z"/>',
    palette:'<path d="M12 3a9 9 0 1 0 0 18h1.5a2 2 0 0 0 0-4H12a2 2 0 0 1 0-4h3a4 4 0 0 0 4-4 4 4 0 0 0-4-4z"/><circle cx="7" cy="9" r="1"/><circle cx="11" cy="6.5" r="1"/><circle cx="16" cy="8" r="1"/>',
    brush:'<path d="M14 4l6 6-8 8-6-6z"/><path d="M6 12c-2 1-3 3-3 6 3 0 5-1 6-3"/>',

    /* --- science / lab --- */
    flask:'<path d="M9 2.5h6M10 2.5v7L4.5 19a2 2 0 0 0 1.8 3h11.4a2 2 0 0 0 1.8-3L14 9.5v-7"/><path d="M7 15h10"/>',
    microscope:'<path d="M6 20h12M9 20v-3M15 20v-3M10 3h4l-1 8h-2z"/><circle cx="12" cy="14" r="2.5"/>',
    bug:'<rect x="7" y="7" width="10" height="13"/><path d="M7 12H3M21 12h-4M8 7 6 4M16 7l2-3M9 20l-2 2M15 20l2 2"/>',
    dna:'<path d="M7 3c0 6 10 12 10 18M17 3c0 6-10 12-10 18M8 6h8M7 10h10M7 14h10M8 18h8"/>',
    gauge:'<path d="M4 18a9 9 0 1 1 16 0"/><path d="M12 14l4-5"/><circle cx="12" cy="14" r="1.3"/>',
    thermometer:'<path d="M10 14V5a2 2 0 0 1 4 0v9a4 4 0 1 1-4 0z"/><path d="M12 10v7"/>',
    scale:'<path d="M12 3v18M7 21h10M5 7h14M5 7l-3 6h6zM19 7l-3 6h6z"/>',
    rocket:'<path d="M12 2c4 3 6 7 6 12l-6 4-6-4c0-5 2-9 6-12z"/><circle cx="12" cy="10" r="2"/><path d="M9 18l-2 4 5-2 5 2-2-4"/>',
    anchor:'<circle cx="12" cy="5" r="2.5"/><path d="M12 7.5V21M5 13a7 7 0 0 0 14 0M3 13h4M17 13h4"/>',

    /* --- combat / recon (defensive framing) --- */
    sword:'<path d="M14 3l7 7-9 9-7-7z"/><path d="M5 12l-2 7 7-2M14 3l-4 4M17 6l-4 4"/>',
    radar:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><path d="M12 12l6-6"/><circle cx="12" cy="12" r="1"/>',
    crosshair:'<circle cx="12" cy="12" r="8"/><path d="M12 2v5M12 17v5M2 12h5M17 12h5"/>',
    flame:'<path d="M12 22a7 7 0 0 0 7-7c0-5-4-6-4-11 0 0-3 2-3 6-2-1-3-3-3-5-2 2-4 5-4 10a7 7 0 0 0 7 7z"/>',
    bolt:'<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>',
    star:'<path d="M12 2.5 15 9l7 1-5 5 1.2 7L12 18.5 5.8 22 7 15l-5-5 7-1z"/>',
    flag:'<path d="M5 21V4M5 5h13l-3 4 3 4H5"/>',
    crown:'<path d="M3 7l4 4 5-7 5 7 4-4-2 12H5z"/>',
    gem:'<path d="M7 3h10l4 6-9 12L3 9z"/><path d="M3 9h18M7 3l2 6 3 12 3-12 2-6"/>',
    shieldcheck:'<path d="M12 2.5 20 6v6c0 5-3.5 8.3-8 9.5-4.5-1.2-8-4.5-8-9.5V6z"/><path d="M8.5 12l2.5 2.5 4.5-5"/>',
    shielderr:'<path d="M12 2.5 20 6v6c0 5-3.5 8.3-8 9.5-4.5-1.2-8-4.5-8-9.5V6z"/><path d="M9.5 9.5l5 5M14.5 9.5l-5 5"/>',

    /* --- misc --- */
    book:'<path d="M4 4h7a3 3 0 0 1 3 3v14a3 3 0 0 0-3-3H4zM20 4h-3a3 3 0 0 0-3 3v14a3 3 0 0 1 3-3h3z"/>',
    list:'<path d="M9 6h12M9 12h12M9 18h12"/><circle cx="4.5" cy="6" r="1"/><circle cx="4.5" cy="12" r="1"/><circle cx="4.5" cy="18" r="1"/>',
    mail:'<rect x="3" y="5" width="18" height="14"/><path d="M3 7l9 6 9-6"/>',
    send:'<path d="M21 3 3 10l7 3 3 7z"/><path d="M10 13 21 3"/>',
    leaf:'<path d="M20 4C10 4 4 8 4 15a5 5 0 0 0 5 5c7 0 11-6 11-16z"/><path d="M4 20c3-5 7-8 12-10"/>',
    droplet:'<path d="M12 3s6 7 6 11a6 6 0 0 1-12 0c0-4 6-11 6-11z"/>',
    sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1 7 17M17 7l2.1-2.1"/>',
    moon:'<path d="M20 15A9 9 0 0 1 9 4a9 9 0 1 0 11 11z"/>',
    sparkles:'<path d="M12 3l1.5 4.5L18 9l-4.5 1.5L12 15l-1.5-4.5L6 9l4.5-1.5z"/><path d="M18 15l.7 2.3L21 18l-2.3.7L18 21l-.7-2.3L15 18l2.3-.7z"/>',
    heart:'<path d="M12 20s-8-5-8-11a4.5 4.5 0 0 1 8-3 4.5 4.5 0 0 1 8 3c0 6-8 11-8 11z"/>',
    dragon:'<path d="M12 3 4 7l2 5-3 4 6 1 3 5 3-5 6-1-3-4 2-5z"/><circle cx="9.5" cy="10" r="1"/><circle cx="14.5" cy="10" r="1"/><path d="M10 14h4"/>',
    info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.5"/>',
    boltcircle:'<circle cx="12" cy="12" r="9"/><path d="M13 7l-4 6h3l-1 4 4-6h-3z"/>',
    /* one common brand mark: a square frame with a stylised N */
    brand:'<defs><linearGradient id="nxBrandGrad" x1="0" y1="0" x2="1" y2="1">'+
      '<stop offset="0" stop-color="#22d3ee"/><stop offset=".45" stop-color="#a855f7"/>'+
      '<stop offset="1" stop-color="#ef4444"/></linearGradient></defs>'+
      '<rect x="3" y="3" width="18" height="18" stroke="url(#nxBrandGrad)"/>'+
      '<path d="M8 17V7l8 10V7" stroke="url(#nxBrandGrad)"/>'
  };

  /* app id -> [glyph, brand-color class] */
  const M = {
    terminal:['terminal','c-lime'], embedded:['globe','c-blue'], browser:['globe','c-blue'],
    files:['folder','c-blue'], vpnkit:['shield','c-blue'], searchfiles:['search','c-cyan'], stickies:['clipboard','c-violet'], snapshots:['history','c-blue'], netpower:['wifi','c-cyan'], controlpanel:['settings','c-green'], diskclean:['trash','c-blue'], soundrec:['mic','c-violet'], camera:['camera','c-blue'], magnifier:['search','c-cyan'], osk:['keyboard','c-violet'], kernellab:['cpu','c-green'], notepad:['edit','c-green'], paint:['palette','c-violet'], capture:['camera','c-blue'], charmap:['star','c-violet'], eventviewer:['list','c-blue'], devicemgr:['cpu','c-cyan'], sysprops:['monitor','c-green'], settings:['settings','c-white'], about:['dragon','c-green'],
    hub_security:['shield','c-green'], hub_network:['network','c-cyan'],
    hub_forensics:['microscope','c-amber'], hub_investigation:['search','c-rose'],
    hub_education:['shield','c-blue'], questionbank:['clipboard','c-green'], classreport:['file','c-blue'], sessionerrors:['activity','c-red'], studentmode:['shield','c-blue'], teacherconsole:['users','c-violet'],
    hub_developer:['download','c-green'], codeeditor:['code','c-green'], distrodownloader:['download','c-blue'], botshield:['shield','c-red'], webfilter:['filter','c-blue'], liveassistant:['dragon','c-green'], heavydownloads:['download','c-blue'], gamestore:['dice','c-green'], kalilive:['bolt','c-red'], debiancompat:['box','c-blue'], appinstaller:['download','c-green'], devhub:['code','c-green'], debinspect:['archive','c-blue'], semverlab:['tag','c-violet'],
    hub_utilities:['wrench','c-blue'], hub_games:['dice','c-orange'],
    arcade:['dice','c-orange'], gamelibrary:['archive','c-amber'],

    /* security */
    hashlab:['hash','c-violet'], vault:['lock','c-green'], cipher:['braces','c-violet'],
    keyforge:['key','c-amber'], jwtstudio:['identity','c-blue'], ciphernotes:['book','c-violet'],
    filevault:['lock','c-green'], csprng:['dice','c-violet'], passaudit:['shieldcheck','c-rose'],
    hashbench:['gauge','c-violet'], certparser:['shield','c-blue'], checklab:['calculator','c-violet'],
    multicoder:['repeat','c-violet'], encoding:['binary','c-violet'], freqanalysis:['chart','c-violet'],
    randtests:['dice','c-amber'], uuidstudio:['identity','c-cyan'],

    /* network */
    nmap:['radar','c-cyan'], webrecon:['crosshair','c-cyan'], osintel:['eye','c-rose'],
    httpforge:['rocket','c-cyan'], urlstudio:['link','c-blue'], snoop:['antenna','c-cyan'],
    dnsdecode:['network','c-cyan'], ipv6tk:['globe','c-cyan'], cidr:['calculator','c-cyan'],
    punycode:['braces','c-amber'], hdranalyzer:['shieldcheck','c-cyan'], packetforge:['box','c-cyan'],
    threatgraph:['network','c-rose'], protocolref:['book','c-blue'], mactool:['tag','c-cyan'],

    /* forensics */
    forensics:['microscope','c-amber'], pcap:['activity','c-cyan'], disklab:['database','c-amber'],
    logx:['list','c-amber'], stego:['image','c-violet'], imagelab:['image','c-amber'],
    imgconvert:['palette','c-amber'], filetypes:['file','c-amber'], encdetect:['binary','c-amber'],
    audiolab:['audio','c-amber'], peparser:['cpu','c-amber'], zipreader:['archive','c-amber'],
    bindiff:['scissors','c-amber'], fim:['shieldcheck','c-amber'], streamzip:['layers','c-cyan'],
    lineendings:['repeat','c-blue'],

    /* investigation */
    ledger:['link','c-rose'], timeline:['clock','c-rose'], iocscan:['search','c-rose'],
    beacon:['antenna','c-rose'], irreport:['file','c-rose'],

    /* utilities */
    report:['file','c-blue'], kalicat:['book','c-green'], simlab:['flask','c-green'],
    bootlab:['power','c-blue'], diffstudio:['scissors','c-blue'], regexlab:['braces','c-blue'],
    cronlab:['clock','c-blue'], cronnext:['calendar','c-blue'], archives:['archive','c-blue'],
    tarwriter:['archive','c-blue'], csvexplorer:['grid','c-blue'], epochconv:['hourglass','c-blue'],
    jsonbeautify:['braces','c-cyan'], usermgr:['users','c-blue'], protonvpn:['shield','c-cyan'],
    hostbridge:['cable','c-blue'], nexuslauncher:['compass','c-green'],

    /* exploits lab (defensive study) */
    payload:['bolt','c-orange'], wordlist:['list','c-orange'], shellforge:['terminal','c-orange'],

    /* sub-tool containers added later */
    elfparser:['binary','c-lime'], bencodereader:['braces','c-violet'], permcalc:['key','c-cyan'],
    calculator:['calculator','c-green'], calendar:['calendar','c-blue'], recyclebin:['trash','c-rose'],
    diskusage:['pie','c-violet'], hostapps:['grid','c-green'], cloudidentity:['cloud','c-blue'], passkeylab:['key','c-violet'], memoryguard:['memory','c-green'],
    voicereader:['audio','c-green'], clipboard:['clipboard','c-blue'], websocket:['plug','c-cyan'], textlab:['edit','c-violet'],
    hexviewer:['binary','c-blue'], filesplit:['scissors','c-violet'], markdown:['book','c-green'], treeexport:['list','c-blue'],
    checkverify:['shieldcheck','c-green'], geotools:['compass','c-blue'], brandpalette:['palette','c-violet'],
    basen:['binary','c-violet'], statslab:['chart','c-amber'], units:['ruler','c-blue'],
    codelab:['layers','c-violet'], binworkshop:['cpu','c-amber'], carvingkit:['scan','c-amber']
  };

  function wrap(inner, cls){
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" '+
      'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">'+
      (inner||G.info)+'</svg>';
  }
  function glyphOf(id){ const m=M[id]; return m?m[0]:'info'; }
  /* ONE common colour scheme: every app uses the phosphor-green brand tone.
     Distinct glyphs remain for identification; colour no longer fragments the UI. */
  function colorOf(id){ const m=M[id]; return m&&m[1] ? m[1] : 'c-green'; }
  function brandHTML(){ return '<span class="nx-brand">'+BRAND_SVG+'</span>'; }
  function brandEl(){ const s=document.createElement('span');s.className='nx-brand';s.innerHTML=BRAND_SVG;return s; }
  function html(id, extra){
    return '<span class="nx-ic '+(extra||'')+' '+colorOf(id)+'">'+wrap(G[glyphOf(id)])+'</span>';
  }
  function elIcon(id, extra){
    const s=document.createElement('span');
    s.className='nx-ic '+(extra||'')+' '+colorOf(id);
    s.innerHTML=wrap(G[glyphOf(id)]);
    return s;
  }
  function svgFile(id){
    const g=G[glyphOf(id)];
    const col=(function(k){return {'c-cyan':'#22d3ee','c-violet':'#a855f7','c-amber':'#a855f7',
      'c-rose':'#ef4444','c-blue':'#60a5fa','c-orange':'#ef4444','c-lime':'#00ff66',
      'c-white':'#c8ffdc'}[k]||'#00ff66';})(colorOf(id));
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" width="48" height="48">\n'+
      '  <defs><linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">'+
      '<stop offset="0" stop-color="#082414"/><stop offset="1" stop-color="#020604"/></linearGradient></defs>\n'+
      '  <rect x="1" y="1" width="46" height="46" fill="url(#bg)" stroke="'+col+'" stroke-opacity=".55" stroke-width="1.5"/>\n'+
      '  <g transform="translate(6 6) scale(1.5)" fill="none" stroke="'+col+'" stroke-width="1.7" '+
      'stroke-linecap="round" stroke-linejoin="round">'+(g||G.info)+'</g>\n</svg>\n';
  }

  const api={G,M,wrap,glyphOf,colorOf,html,elIcon,svgFile,brandHTML,brandEl,BRAND_SVG};
  if(typeof module!=='undefined'&&module.exports) module.exports=api;
  root.NX_ICONS=api;
  if(root.NX){
    root.NX.iconHTML=html;
    root.NX.iconEl=elIcon;
    root.NX.brandHTML=brandHTML;
    root.NX.brandEl=brandEl;
    root.NX.icons=api;
  }
})(typeof window!=='undefined'?window:globalThis);
