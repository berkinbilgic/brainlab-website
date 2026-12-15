// 8-bit hover effect: while the mouse is over a photo, it is shown as a
// low-resolution image with a 216-color palette (6 levels per RGB channel, so
// every color fits in one byte). Moving the mouse away restores the photo.
// Enable on a page with:  <script src="photo8bit.js" defer></script>
(function () {
  const BLOCKS = 24;  // pixels across the visible width of a photo
  const LEVELS = 6;   // levels per color channel (6^3 = 216 colors)

  function make8bit(img) {
    const w = img.clientWidth, h = img.clientHeight;
    const nw = img.naturalWidth, nh = img.naturalHeight;
    // photos use object-fit:cover, so count blocks across the visible crop
    const k = Math.max(w / nw, h / nh) * BLOCKS / w;
    const c = document.createElement('canvas');
    c.width = Math.max(1, Math.round(nw * k));
    c.height = Math.max(1, Math.round(nh * k));
    const ctx = c.getContext('2d');
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(img, 0, 0, c.width, c.height);
    const px = ctx.getImageData(0, 0, c.width, c.height);
    const step = 255 / (LEVELS - 1);
    for (let i = 0; i < px.data.length; i++) {
      if (i % 4 !== 3) px.data[i] = Math.round(px.data[i] / step) * step;  // skip alpha
    }
    ctx.putImageData(px, 0, 0);
    return c.toDataURL();
  }

  document.querySelectorAll('.member img, .contact-card img').forEach(function (img) {
    const cache = {};
    let original = null;
    img.addEventListener('mouseenter', function () {
      if (original || !img.complete || !img.naturalWidth) return;
      const key = img.clientWidth + 'x' + img.clientHeight;
      try {
        cache[key] = cache[key] || make8bit(img);
      } catch (e) {
        return;  // canvas blocked, e.g. page opened from file://
      }
      original = img.src;
      img.style.imageRendering = 'pixelated';
      img.src = cache[key];
    });
    img.addEventListener('mouseleave', function () {
      if (!original) return;
      img.src = original;
      img.style.imageRendering = '';
      original = null;
    });
  });
})();
