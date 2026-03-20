(() => {
  'use strict';

  // ============================================
  // CLOCKS (XP + Symbian)
  // ============================================
  const clockEl = document.getElementById('clock');
  const symClockEl = document.getElementById('symClock');

  function updateClock() {
    const now = new Date();
    const h = now.getHours();
    const m = now.getMinutes().toString().padStart(2, '0');
    const ampm = h >= 12 ? 'PM' : 'AM';
    const h12 = h % 12 || 12;
    if (clockEl) clockEl.textContent = `${h12}:${m} ${ampm}`;
    if (symClockEl) symClockEl.textContent = `${h.toString().padStart(2, '0')}:${m}`;
  }

  updateClock();
  setInterval(updateClock, 10000);

  // ============================================
  // XP WINDOW MANAGEMENT (desktop only)
  // ============================================
  let zIndex = 100;
  const windows = document.querySelectorAll('.xp-window');
  const taskbarBtns = document.querySelectorAll('.taskbar__win-btn');
  const desktopIcons = document.querySelectorAll('.desktop-icon');

  function focusWindow(win) {
    windows.forEach((w) => w.classList.remove('focused'));
    win.classList.remove('minimized');
    zIndex++;
    win.style.zIndex = zIndex;
    win.classList.add('focused');

    const id = win.getAttribute('data-id');
    taskbarBtns.forEach((btn) => {
      btn.classList.toggle('taskbar__win-btn--active',
        btn.getAttribute('data-target') === id && !win.classList.contains('minimized'));
      btn.classList.toggle('taskbar__win-btn--minimized',
        btn.getAttribute('data-target') === id && win.classList.contains('minimized'));
    });
  }

  windows.forEach((win) => {
    win.addEventListener('mousedown', () => focusWindow(win));
  });

  desktopIcons.forEach((icon) => {
    icon.addEventListener('dblclick', () => {
      const win = document.getElementById('win-' + icon.getAttribute('data-window'));
      if (win) { win.classList.remove('minimized'); focusWindow(win); }
    });
    icon.addEventListener('click', () => {
      const win = document.getElementById('win-' + icon.getAttribute('data-window'));
      if (win) { win.classList.remove('minimized'); focusWindow(win); }
    });
  });

  taskbarBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const win = document.getElementById('win-' + btn.getAttribute('data-target'));
      if (!win) return;
      if (win.classList.contains('minimized')) {
        win.classList.remove('minimized');
        focusWindow(win);
        btn.classList.remove('taskbar__win-btn--minimized');
        btn.classList.add('taskbar__win-btn--active');
      } else if (win.classList.contains('focused')) {
        win.classList.add('minimized');
        win.classList.remove('focused');
        btn.classList.add('taskbar__win-btn--minimized');
        btn.classList.remove('taskbar__win-btn--active');
      } else {
        focusWindow(win);
      }
    });
  });

  document.querySelectorAll('.xp-window__controls button').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const win = btn.closest('.xp-window');
      const id = win.getAttribute('data-id');
      win.classList.add('minimized');
      win.classList.remove('focused');
      const tbBtn = document.querySelector(`.taskbar__win-btn[data-target="${id}"]`);
      if (tbBtn) {
        tbBtn.classList.add('taskbar__win-btn--minimized');
        tbBtn.classList.remove('taskbar__win-btn--active');
      }
    });
  });

  // Draggable windows (desktop)
  if (window.matchMedia('(min-width: 901px)').matches) {
    windows.forEach((win) => {
      const titlebar = win.querySelector('.xp-window__titlebar');
      let isDragging = false;
      let offsetX, offsetY;

      titlebar.addEventListener('mousedown', (e) => {
        if (e.target.closest('.xp-window__controls')) return;
        isDragging = true;
        offsetX = e.clientX - win.offsetLeft;
        offsetY = e.clientY - win.offsetTop;
        focusWindow(win);
        e.preventDefault();
      });

      document.addEventListener('mousemove', (e) => {
        if (!isDragging) return;
        win.style.left = Math.max(0, Math.min(e.clientX - offsetX, window.innerWidth - 100)) + 'px';
        win.style.top = Math.max(0, Math.min(e.clientY - offsetY, window.innerHeight - 80)) + 'px';
      });

      document.addEventListener('mouseup', () => { isDragging = false; });
    });
  }

  const profileWin = document.getElementById('win-profile');
  if (profileWin) focusWindow(profileWin);

  // ============================================
  // SYMBIAN NAVIGATION
  // ============================================
  const symScreen = document.getElementById('symScreen');
  if (!symScreen) return;

  let currentView = 'symHome';
  const viewHistory = [];

  function navigateTo(viewId) {
    const current = document.getElementById(currentView);
    const next = document.getElementById(viewId);
    if (!current || !next || viewId === currentView) return;

    viewHistory.push(currentView);

    // Animate out old
    current.classList.remove('sym-view--active');
    current.classList.add('sym-view--exit');

    // Animate in new
    next.classList.add('sym-view--enter');

    setTimeout(() => {
      current.classList.remove('sym-view--exit');
      current.style.display = 'none';
    }, 200);

    setTimeout(() => {
      next.classList.remove('sym-view--enter');
      next.classList.add('sym-view--active');
    }, 250);

    currentView = viewId;
    updateSoftkeys();
  }

  function goBack() {
    if (viewHistory.length === 0) return;
    const prevId = viewHistory.pop();
    const current = document.getElementById(currentView);
    const prev = document.getElementById(prevId);
    if (!current || !prev) return;

    current.classList.remove('sym-view--active');
    current.style.display = 'none';

    prev.style.display = '';
    prev.classList.add('sym-view--active');

    currentView = prevId;
    updateSoftkeys();
  }

  function updateSoftkeys() {
    const leftKey = document.getElementById('symSoftkeyLeft');
    const rightKey = document.getElementById('symSoftkeyRight');
    if (currentView === 'symHome') {
      leftKey.textContent = 'Options';
      rightKey.textContent = '';
    } else {
      leftKey.textContent = 'Select';
      rightKey.textContent = 'Back';
    }
  }

  // App grid buttons
  document.querySelectorAll('.sym-app[data-view]').forEach((btn) => {
    btn.addEventListener('click', () => {
      navigateTo(btn.getAttribute('data-view'));
    });
  });

  // Back buttons (in topbar)
  document.querySelectorAll('[data-back]').forEach((btn) => {
    btn.addEventListener('click', goBack);
  });

  // Right softkey = Back
  const rightSoftkey = document.getElementById('symSoftkeyRight');
  if (rightSoftkey) {
    rightSoftkey.addEventListener('click', goBack);
  }

  // Center softkey = go home
  const centerSoftkey = document.getElementById('symSoftkeyCenter');
  if (centerSoftkey) {
    centerSoftkey.addEventListener('click', () => {
      if (currentView !== 'symHome') {
        // Reset all views
        document.querySelectorAll('.sym-view').forEach((v) => {
          v.classList.remove('sym-view--active', 'sym-view--enter', 'sym-view--exit');
          v.style.display = 'none';
        });
        const home = document.getElementById('symHome');
        home.style.display = '';
        home.classList.add('sym-view--active');
        currentView = 'symHome';
        viewHistory.length = 0;
        updateSoftkeys();
      }
    });
  }

})();
