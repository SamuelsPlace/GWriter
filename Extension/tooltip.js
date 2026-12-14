(() => {
  const TOOLTIP_CSS = `
    .gw-tooltip {
      position: fixed;
      left: 0;
      top: 0;
      z-index: 2147483647;
      display: none;
      max-width: 236px;
      min-width: 72px;
      width: max-content;
      padding: 7px 10px;
      border-radius: 7px;
      background: rgba(24, 25, 29, 0.96);
      color: #f8f9fa;
      border: 1px solid rgba(255, 255, 255, 0.14);
      box-shadow: 0 6px 20px rgba(0, 0, 0, 0.28);
      font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto,
        "Apple SD Gothic Neo", "Malgun Gothic", "Noto Sans KR",
        "Hiragino Sans", "Hiragino Kaku Gothic ProN", "Noto Sans JP",
        "Microsoft JhengHei", "PingFang TC", "Microsoft YaHei", "PingFang SC", sans-serif;
      font-size: 11.5px;
      font-weight: 500;
      line-height: 1.48;
      letter-spacing: 0.01em;
      direction: ltr;
      text-align: left;
      writing-mode: horizontal-tb;
      white-space: normal;
      word-break: normal;
      overflow-wrap: break-word;
      line-break: strict;
      text-wrap: pretty;
      pointer-events: none;
      opacity: 0;
      transform: translateY(2px);
      transition: opacity 0.12s ease, transform 0.12s ease;
    }

    .gw-tooltip.visible {
      opacity: 1;
      transform: translateY(0);
    }

    :host([data-lang="ko"]) .gw-tooltip,
    :lang(ko) .gw-tooltip,
    .gw-tooltip[lang="ko"],
    .gw-tooltip[lang^="ko-"] {
      word-break: keep-all;
      overflow-wrap: break-word;
    }
  `;

  function isElementVisible(el) {
    if (!el || !el.isConnected) return false;
    const style = window.getComputedStyle(el);
    if (style.display === 'none' || style.visibility === 'hidden' || style.opacity === '0') {
      return false;
    }
    const r = el.getBoundingClientRect();
    return r.width > 0 && r.height > 0;
  }

  function findTipTarget(rawTarget, rootNode) {
    let cur = rawTarget;
    while (cur && cur !== rootNode && cur !== document) {
      if (cur.nodeType === 1 && cur.hasAttribute && cur.hasAttribute('data-gw-tip')) {
        return cur;
      }
      cur = cur.parentNode || cur.host || null;
    }
    return null;
  }

  function computePosition(r, tipRect, vw, vh, prefer) {
    const margin = 8;
    const gap = 8;
    const tw = Math.min(tipRect.width, vw - margin * 2);
    const th = tipRect.height;

    let x;
    let y;

    const canFitLeft = r.left - tw - gap >= margin;
    const isRightZone = r.right >= vw - 320 && vw >= 520;
    const spaceAbove = r.top - margin;
    const spaceBelow = vh - r.bottom - margin;

    if (prefer === 'left' && canFitLeft) {
      x = r.left - tw - gap;
      y = r.top + (r.height - th) / 2;
    } else if (prefer === 'top') {
      y = spaceAbove >= th + gap || spaceAbove >= spaceBelow ? r.top - th - gap : r.bottom + gap;
      x = isRightZone || r.left + tw + margin > vw ? r.right - tw : r.left;
    } else if (isRightZone && canFitLeft && r.top < vh - 96) {
      // Right-hand Google Docs panel / focus circles open cleanly to the left
      x = r.left - tw - gap;
      y = r.top + (r.height - th) / 2;
    } else {
      // Flip upward near bottom edge; expand leftward near right edge
      if (spaceBelow < th + gap && spaceAbove >= spaceBelow) {
        y = r.top - th - gap;
      } else {
        y = r.bottom + gap;
      }

      if (r.right >= vw - 220 || r.left + tw + margin > vw) {
        x = r.right - tw;
      } else {
        x = r.left;
      }
    }

    const maxX = Math.max(margin, vw - tw - margin);
    const maxY = Math.max(margin, vh - th - margin);
    return {
      left: Math.round(Math.min(Math.max(margin, x), maxX)),
      top: Math.round(Math.min(Math.max(margin, y), maxY))
    };
  }

  function attach(options) {
    const {
      rootNode,
      container,
      delayMs = 270,
      shouldHide = null
    } = options;

    const tipEl = document.createElement('div');
    tipEl.className = 'gw-tooltip';
    tipEl.setAttribute('role', 'tooltip');
    tipEl.setAttribute('dir', 'ltr');
    const resolvedLang = options?.lang || document.documentElement?.lang || navigator.language || '';
    if (resolvedLang) {
      tipEl.setAttribute('lang', String(resolvedLang).replace('_', '-'));
    }
    container.appendChild(tipEl);

    let hoverTimer = null;
    let activeTarget = null;

    function hideNow() {
      clearTimeout(hoverTimer);
      hoverTimer = null;
      activeTarget = null;
      tipEl.classList.remove('visible');
      tipEl.style.display = 'none';
    }

    function showFor(target) {
      if (!target || !isElementVisible(target)) {
        hideNow();
        return;
      }
      if (shouldHide && shouldHide()) {
        hideNow();
        return;
      }
      if (target.hasAttribute('title')) {
        target.removeAttribute('title');
      }
      const text = (target.getAttribute('data-gw-tip') || '').trim();
      if (!text) {
        hideNow();
        return;
      }

      tipEl.textContent = text;
      tipEl.classList.remove('visible');
      tipEl.style.visibility = 'hidden';
      tipEl.style.display = 'block';
      tipEl.style.left = '-9999px';
      tipEl.style.top = '-9999px';

      const tipRect = tipEl.getBoundingClientRect();
      const targetRect = target.getBoundingClientRect();
      const vw = window.innerWidth || document.documentElement.clientWidth || 800;
      const vh = window.innerHeight || document.documentElement.clientHeight || 600;
      const prefer = target.getAttribute('data-tip-prefer') || 'auto';
      const pos = computePosition(targetRect, tipRect, vw, vh, prefer);

      tipEl.style.left = `${pos.left}px`;
      tipEl.style.top = `${pos.top}px`;
      tipEl.style.visibility = 'visible';
      requestAnimationFrame(() => {
        if (activeTarget === target) {
          tipEl.classList.add('visible');
        }
      });
    }

    function scheduleFor(target) {
      const text = (target.getAttribute('data-gw-tip') || '').trim();
      if (!text) {
        hideNow();
        return;
      }
      if (activeTarget === target && (hoverTimer || tipEl.style.display === 'block')) {
        return;
      }
      hideNow();
      activeTarget = target;
      hoverTimer = setTimeout(() => {
        hoverTimer = null;
        if (activeTarget === target) showFor(target);
      }, delayMs);
    }

    function onPointerOver(e) {
      if (e.pointerType === 'touch') return;
      const target = findTipTarget(e.target, rootNode);
      if (!target) {
        if (activeTarget) hideNow();
        return;
      }
      if (target.hasAttribute('title')) target.removeAttribute('title');
      scheduleFor(target);
    }

    function onPointerOut(e) {
      if (!activeTarget) return;
      const next = e.relatedTarget ? findTipTarget(e.relatedTarget, rootNode) : null;
      if (next !== activeTarget) {
        hideNow();
      }
    }

    function onFocusIn(e) {
      const target = findTipTarget(e.target, rootNode);
      if (!target) return;
      // Show tooltip only on keyboard focus navigation
      try {
        if (target.matches(':focus-visible')) scheduleFor(target);
      } catch {
        // Ignore if unsupported
      }
    }

    rootNode.addEventListener('pointerover', onPointerOver, true);
    rootNode.addEventListener('pointerout', onPointerOut, true);
    rootNode.addEventListener('pointerdown', hideNow, true);
    rootNode.addEventListener('click', hideNow, true);
    rootNode.addEventListener('focusin', onFocusIn, true);
    rootNode.addEventListener('focusout', hideNow, true);

    window.addEventListener('pointerdown', hideNow, true);
    window.addEventListener('keydown', hideNow, true);
    window.addEventListener('scroll', hideNow, true);
    window.addEventListener('resize', hideNow);
    window.addEventListener('blur', hideNow);
    document.addEventListener('visibilitychange', hideNow);

    return {
      hide: hideNow,
      refreshActive: () => {
        if (activeTarget && tipEl.style.display === 'block') {
          showFor(activeTarget);
        }
      },
      destroy: () => {
        hideNow();
        rootNode.removeEventListener('pointerover', onPointerOver, true);
        rootNode.removeEventListener('pointerout', onPointerOut, true);
        rootNode.removeEventListener('pointerdown', hideNow, true);
        rootNode.removeEventListener('click', hideNow, true);
        rootNode.removeEventListener('focusin', onFocusIn, true);
        rootNode.removeEventListener('focusout', hideNow, true);
        window.removeEventListener('pointerdown', hideNow, true);
        window.removeEventListener('keydown', hideNow, true);
        window.removeEventListener('scroll', hideNow, true);
        window.removeEventListener('resize', hideNow);
        window.removeEventListener('blur', hideNow);
        document.removeEventListener('visibilitychange', hideNow);
        tipEl.remove();
      }
    };
  }

  window.GWriterTooltip = {
    TOOLTIP_CSS,
    attach,
    computePosition
  };
})();
