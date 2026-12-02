import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { BorderBeam } from 'border-beam';

const composer = document.getElementById('composer');
const send = document.getElementById('send');
const mount = document.createElement('div');
mount.id = 'composer-beam';
composer.before(mount);

function ComposerCard() {
  const ref = useRef(null);
  useLayoutEffect(() => {
    ref.current.appendChild(composer);
  }, []);
  return <div ref={ref} style={{ borderRadius: 24 }} />;
}

function ComposerBeam() {
  const [focused, setFocused] = useState(false);
  const [processing, setProcessing] = useState(send.getAttribute('aria-label') === '停止生成');
  const [dark, setDark] = useState(document.body.classList.contains('dark'));
  const [reducedMotion, setReducedMotion] = useState(matchMedia('(prefers-reduced-motion: reduce)').matches);

  useEffect(() => {
    const focusIn = () => setFocused(true);
    const focusOut = () => queueMicrotask(() => setFocused(composer.contains(document.activeElement)));
    composer.addEventListener('focusin', focusIn);
    composer.addEventListener('focusout', focusOut);
    const stateObserver = new MutationObserver(() => setProcessing(send.getAttribute('aria-label') === '停止生成'));
    stateObserver.observe(send, { attributes: true, attributeFilter: ['aria-label'] });
    const themeObserver = new MutationObserver(() => setDark(document.body.classList.contains('dark')));
    themeObserver.observe(document.body, { attributes: true, attributeFilter: ['class'] });
    const preference = matchMedia('(prefers-reduced-motion: reduce)');
    const preferenceChanged = event => setReducedMotion(event.matches);
    preference.addEventListener('change', preferenceChanged);
    return () => {
      composer.removeEventListener('focusin', focusIn);
      composer.removeEventListener('focusout', focusOut);
      stateObserver.disconnect();
      themeObserver.disconnect();
      preference.removeEventListener('change', preferenceChanged);
    };
  }, []);

  return (
    <BorderBeam
      size="md"
      colorVariant="colorful"
      strength={0.7}
      active={(focused || processing) && !reducedMotion}
      theme={dark ? 'dark' : 'light'}
      borderRadius={24}
      className="composer-beam-frame"
      style={{
        display: 'block',
        width: '100%',
        borderRadius: 24,
        boxShadow: '0 2px 20px rgba(0, 0, 0, 0.07)',
      }}
    >
      <ComposerCard />
    </BorderBeam>
  );
}

createRoot(mount).render(<ComposerBeam />);
