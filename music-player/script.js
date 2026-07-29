(() => {
  'use strict';

  const TRACKS = [
    { title: 'Drift Point',      artist: 'Halden Reyes',     src: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3' },
    { title: 'Low Static',       artist: 'Marlowe & Vance',  src: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3' },
    { title: 'Coastal Standard', artist: 'Nine Rivers',      src: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3' },
    { title: 'Amber Hour',       artist: 'Halden Reyes',     src: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-4.mp3' },
    { title: 'Second Skyline',   artist: 'Odile Park',       src: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-5.mp3' },
    { title: 'Slow Ferry',       artist: 'Marlowe & Vance',  src: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-6.mp3' },
  ];

  const audio = document.getElementById('audio');
  const platter = document.getElementById('platter');
  const vinyl = document.getElementById('vinyl');
  const tonearm = document.getElementById('tonearm');
  const vinylInitial = document.getElementById('vinylInitial');

  const trackTitle = document.getElementById('trackTitle');
  const trackArtist = document.getElementById('trackArtist');
  const modeBadge = document.getElementById('modeBadge');

  const playBtn = document.getElementById('playBtn');
  const playIcon = document.getElementById('playIcon');
  const pauseIcon = document.getElementById('pauseIcon');
  const prevBtn = document.getElementById('prevBtn');
  const nextBtn = document.getElementById('nextBtn');
  const shuffleBtn = document.getElementById('shuffleBtn');
  const repeatBtn = document.getElementById('repeatBtn');

  const progressTrack = document.getElementById('progressTrack');
  const progressFill = document.getElementById('progressFill');
  const progressHandle = document.getElementById('progressHandle');
  const currentTimeEl = document.getElementById('currentTime');
  const durationTimeEl = document.getElementById('durationTime');

  const muteBtn = document.getElementById('muteBtn');
  const volIcon = document.getElementById('volIcon');
  const muteIcon = document.getElementById('muteIcon');
  const volumeTrack = document.getElementById('volumeTrack');
  const volumeFill = document.getElementById('volumeFill');
  const volumeHandle = document.getElementById('volumeHandle');

  const autoplayToggle = document.getElementById('autoplayToggle');
  const playlistList = document.getElementById('playlistList');

  let currentIndex = 0;
  let isShuffled = false;
  let isRepeating = false;
  let lastVolume = 0.7;
  let isDraggingProgress = false;

  function formatTime(seconds) {
    if (!isFinite(seconds) || seconds < 0) return '0:00';
    const m = Math.floor(seconds / 60);
    const s = Math.floor(seconds % 60);
    return `${m}:${String(s).padStart(2, '0')}`;
  }

  function renderPlaylist() {
    playlistList.innerHTML = '';
    TRACKS.forEach((track, i) => {
      const item = document.createElement('li');
      item.className = 'playlist-item';
      item.dataset.index = i;
      item.innerHTML = `
        <span class="playlist-index">${String(i + 1).padStart(2, '0')}</span>
        <span class="playlist-meta">
          <p class="playlist-song">${track.title}</p>
          <p class="playlist-artist">${track.artist}</p>
        </span>
        <span class="playlist-eq"><span></span><span></span><span></span></span>
        <span class="playlist-duration" data-duration-for="${i}">--:--</span>
      `;
      item.addEventListener('click', () => loadTrack(i, true));
      playlistList.appendChild(item);
    });
    updateActivePlaylistItem();
  }

  function updateActivePlaylistItem() {
    Array.from(playlistList.children).forEach((item, i) => {
      item.classList.toggle('is-active', i === currentIndex);
    });
  }

  function loadTrack(index, autoplay) {
    currentIndex = (index + TRACKS.length) % TRACKS.length;
    const track = TRACKS[currentIndex];

    audio.src = track.src;
    trackTitle.textContent = track.title;
    trackArtist.textContent = track.artist;
    vinylInitial.textContent = track.title.charAt(0).toUpperCase();
    modeBadge.textContent = `Track ${String(currentIndex + 1).padStart(2, '0')} / ${String(TRACKS.length).padStart(2, '0')}`;

    progressFill.style.width = '0%';
    progressHandle.style.left = '0%';
    currentTimeEl.textContent = '0:00';
    durationTimeEl.textContent = '0:00';

    updateActivePlaylistItem();

    if (autoplay) {
      audio.play().catch(() => {});
    }
  }

  function setPlayingState(playing) {
    playIcon.hidden = playing;
    pauseIcon.hidden = !playing;
    vinyl.classList.toggle('is-spinning', playing);
    tonearm.classList.toggle('is-active', playing);
    playBtn.setAttribute('aria-label', playing ? 'Pause' : 'Play');
  }

  function togglePlay() {
    if (audio.paused) {
      audio.play().catch(() => {});
    } else {
      audio.pause();
    }
  }

  function pickNextIndex() {
    if (isShuffled) {
      if (TRACKS.length === 1) return 0;
      let next;
      do {
        next = Math.floor(Math.random() * TRACKS.length);
      } while (next === currentIndex);
      return next;
    }
    return (currentIndex + 1) % TRACKS.length;
  }

  function goNext(autoplay) {
    loadTrack(pickNextIndex(), autoplay);
  }

  function goPrev() {
    if (audio.currentTime > 3) {
      audio.currentTime = 0;
      return;
    }
    loadTrack((currentIndex - 1 + TRACKS.length) % TRACKS.length, !audio.paused);
  }

  playBtn.addEventListener('click', togglePlay);
  nextBtn.addEventListener('click', () => goNext(!audio.paused));
  prevBtn.addEventListener('click', goPrev);

  shuffleBtn.addEventListener('click', () => {
    isShuffled = !isShuffled;
    shuffleBtn.classList.toggle('is-toggled', isShuffled);
  });

  repeatBtn.addEventListener('click', () => {
    isRepeating = !isRepeating;
    repeatBtn.classList.toggle('is-toggled', isRepeating);
  });

  audio.addEventListener('play', () => setPlayingState(true));
  audio.addEventListener('pause', () => setPlayingState(false));

  audio.addEventListener('loadedmetadata', () => {
    durationTimeEl.textContent = formatTime(audio.duration);
    const durationCell = document.querySelector(`[data-duration-for="${currentIndex}"]`);
    if (durationCell) durationCell.textContent = formatTime(audio.duration);
  });

  audio.addEventListener('timeupdate', () => {
    if (isDraggingProgress) return;
    const pct = audio.duration ? (audio.currentTime / audio.duration) * 100 : 0;
    progressFill.style.width = `${pct}%`;
    progressHandle.style.left = `${pct}%`;
    currentTimeEl.textContent = formatTime(audio.currentTime);
  });

  audio.addEventListener('ended', () => {
    if (isRepeating) {
      audio.currentTime = 0;
      audio.play().catch(() => {});
      return;
    }
    if (autoplayToggle.checked) {
      goNext(true);
    } else {
      setPlayingState(false);
    }
  });

  function seekFromEvent(clientX) {
    const rect = progressTrack.getBoundingClientRect();
    const pct = Math.min(1, Math.max(0, (clientX - rect.left) / rect.width));
    progressFill.style.width = `${pct * 100}%`;
    progressHandle.style.left = `${pct * 100}%`;
    if (audio.duration) {
      audio.currentTime = pct * audio.duration;
      currentTimeEl.textContent = formatTime(audio.currentTime);
    }
  }

  progressTrack.addEventListener('pointerdown', (e) => {
    isDraggingProgress = true;
    seekFromEvent(e.clientX);
  });

  window.addEventListener('pointermove', (e) => {
    if (isDraggingProgress) seekFromEvent(e.clientX);
  });

  window.addEventListener('pointerup', () => {
    isDraggingProgress = false;
  });

  function setVolumeFromEvent(clientX) {
    const rect = volumeTrack.getBoundingClientRect();
    const pct = Math.min(1, Math.max(0, (clientX - rect.left) / rect.width));
    audio.volume = pct;
    volumeFill.style.width = `${pct * 100}%`;
    volumeHandle.style.left = `${pct * 100}%`;
    updateMuteIcon();
  }

  let isDraggingVolume = false;

  volumeTrack.addEventListener('pointerdown', (e) => {
    isDraggingVolume = true;
    setVolumeFromEvent(e.clientX);
  });

  window.addEventListener('pointermove', (e) => {
    if (isDraggingVolume) setVolumeFromEvent(e.clientX);
  });

  window.addEventListener('pointerup', () => {
    isDraggingVolume = false;
  });

  function updateMuteIcon() {
    const muted = audio.volume === 0 || audio.muted;
    volIcon.hidden = muted;
    muteIcon.hidden = !muted;
  }

  muteBtn.addEventListener('click', () => {
    if (audio.volume > 0) {
      lastVolume = audio.volume;
      audio.volume = 0;
    } else {
      audio.volume = lastVolume || 0.7;
    }
    volumeFill.style.width = `${audio.volume * 100}%`;
    volumeHandle.style.left = `${audio.volume * 100}%`;
    updateMuteIcon();
  });

  document.addEventListener('keydown', (e) => {
    if (e.target.tagName === 'INPUT') return;
    if (e.code === 'Space') {
      e.preventDefault();
      togglePlay();
    }
    if (e.code === 'ArrowRight') goNext(!audio.paused);
    if (e.code === 'ArrowLeft') goPrev();
  });

  audio.volume = 0.7;
  renderPlaylist();
  loadTrack(0, false);
})();
