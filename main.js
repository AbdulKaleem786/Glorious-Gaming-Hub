// Canvas Setup
const canvas = document.getElementById('animation-canvas');
const ctx = canvas.getContext('2d');

// Frame Details
const frameCount = 210;
const currentFrame = index => `/public/frames/ezgif-frame-${index.toString().padStart(3, '0')}.jpg`;

// Cache Preloaded Images
const images = [];
const frameIndexState = { frame: 0 };


// Preload Images
function preloadImages(callback) {
  let loadedCount = 0;
  const progressBar = document.getElementById('progress-bar');
  const loaderStatus = document.getElementById('loader-status');
  const loaderOverlay = document.getElementById('loader-overlay');

  for (let i = 1; i <= frameCount; i++) {
    const img = new Image();
    img.src = currentFrame(i);
    img.onload = () => {
      loadedCount++;
      const progressPercent = Math.round((loadedCount / frameCount) * 100);
      progressBar.style.width = `${progressPercent}%`;
      loaderStatus.textContent = `Preloading frames... ${progressPercent}% (${loadedCount}/${frameCount})`;

      if (loadedCount === frameCount) {
        // Complete preload transition
        setTimeout(() => {
          loaderOverlay.style.opacity = '0';
          loaderOverlay.style.visibility = 'hidden';
          if (callback) callback();
        }, 600);
      }
    };
    img.onerror = () => {
      // Safe fallback if an image fails to load
      console.warn(`Failed to load frame: ${i}`);
      loadedCount++;
      if (loadedCount === frameCount && callback) callback();
    };
    images.push(img);
  }
}

// Adjust canvas resolution dynamically to match screen
function resizeCanvas() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
  // Redraw the current frame upon resizing
  drawFrame(frameIndexState.frame);
}

// Draw Frame on Canvas with cover scaling (preserving aspect ratio)
function drawFrame(index) {
  const img = images[index];
  if (!img) return;

  const canvasWidth = canvas.width;
  const canvasHeight = canvas.height;
  const imgWidth = img.width;
  const imgHeight = img.height;

  if (imgWidth === 0 || imgHeight === 0) return; // Image not fully loaded in memory

  const imgRatio = imgWidth / imgHeight;
  const canvasRatio = canvasWidth / canvasHeight;

  let drawWidth, drawHeight, drawX, drawY;

  if (canvasRatio > imgRatio) {
    // Screen is relatively wider than the image format
    drawWidth = canvasWidth;
    drawHeight = canvasWidth / imgRatio;
    drawX = 0;
    drawY = (canvasHeight - drawHeight) / 2;
  } else {
    // Screen is relatively taller than the image format
    drawWidth = canvasHeight * imgRatio;
    drawHeight = canvasHeight;
    drawX = (canvasWidth - drawWidth) / 2;
    drawY = 0;
  }

  ctx.clearRect(0, 0, canvasWidth, canvasHeight);
  ctx.drawImage(img, drawX, drawY, drawWidth, drawHeight);
}

// Handle scroll updates
function handleScroll() {
  const scrollTop = window.scrollY;
  const scrollContainer = document.getElementById('scroll-container');
  if (!scrollContainer) return;
  const containerTop = scrollContainer.offsetTop;
  const containerHeight = scrollContainer.offsetHeight;
  const maxScrollInContainer = containerHeight - window.innerHeight;

  // Calculate progress relative to scroll-container depth
  const relativeScroll = scrollTop - containerTop;
  const scrollFraction = maxScrollInContainer <= 0 ? 0 : Math.max(0, Math.min(1, relativeScroll / maxScrollInContainer));

  // Map scrollFraction to 0 - 209 index range
  const targetFrameIndex = Math.min(
    frameCount - 1,
    Math.floor(scrollFraction * frameCount)
  );

  // Update canvas only if frame changed
  if (frameIndexState.frame !== targetFrameIndex) {
    frameIndexState.frame = targetFrameIndex;
    requestAnimationFrame(() => drawFrame(targetFrameIndex));
  }

  // Handle smooth scroll-linked fade for intro hero heading (story-hero) between 0% and 30% scroll
  const introEl = document.getElementById('story-hero');
  if (introEl) {
    introEl.style.transition = 'none'; // Prevent CSS transitions from lagging JS updates
    if (scrollFraction <= 0.3) {
      const opacity = 1 - (scrollFraction / 0.3);
      introEl.style.opacity = opacity;
      introEl.style.transform = `translateY(${-40 * (1 - opacity)}px) scale(${0.95 + 0.05 * opacity})`;
      introEl.style.pointerEvents = opacity > 0.05 ? 'auto' : 'none';
      introEl.style.display = 'flex';
    } else {
      introEl.style.opacity = 0;
      introEl.style.transform = 'translateY(-40px) scale(0.95)';
      introEl.style.pointerEvents = 'none';
      introEl.style.display = 'none'; // Completely hide to prevent layout interference
    }
  }



  // Handle scroll hint visibility (fade out after initial scrolling)
  const scrollHint = document.getElementById('scroll-hint');
  if (scrollHint) {
    if (targetFrameIndex > 3) {
      scrollHint.style.opacity = '0';
    } else {
      scrollHint.style.opacity = '1';
    }
  }
}

// Initializing event handlers
function init() {
  // Bind resize event
  window.addEventListener('resize', resizeCanvas);
  
  // Bind scroll event
  window.addEventListener('scroll', handleScroll);



  // Setup initial dimensions & draw
  resizeCanvas();
  
  // Render first frame
  drawFrame(0);

  // Initialize scroll states for overlays immediately on load
  handleScroll();
}

// Start preloader
preloadImages(init);
