import { useState, useEffect } from 'react';

export default function Typewriter({
  texts,
  speed = 80,
  pause = 2000,
  className = '',
}: {
  texts: string[];
  speed?: number;
  pause?: number;
  className?: string;
}) {
  const [currentTextIdx, setCurrentTextIdx] = useState(0);
  const [currentCharIdx, setCurrentCharIdx] = useState(0);
  const [isDeleting, setIsDeleting] = useState(false);
  const [displayed, setDisplayed] = useState('');

  useEffect(() => {
    const text = texts[currentTextIdx];

    const timeout = setTimeout(
      () => {
        if (!isDeleting) {
          setDisplayed(text.slice(0, currentCharIdx + 1));
          if (currentCharIdx + 1 === text.length) {
            setTimeout(() => setIsDeleting(true), pause);
            return;
          }
          setCurrentCharIdx((c) => c + 1);
        } else {
          setDisplayed(text.slice(0, currentCharIdx - 1));
          if (currentCharIdx - 1 === 0) {
            setIsDeleting(false);
            setCurrentTextIdx((i) => (i + 1) % texts.length);
            return;
          }
          setCurrentCharIdx((c) => c - 1);
        }
      },
      isDeleting ? speed / 2 : speed,
    );

    return () => clearTimeout(timeout);
  }, [currentTextIdx, currentCharIdx, isDeleting, texts, speed, pause]);

  return (
    <span className={`typewriter ${className}`}>
      {displayed}
      <span className="typewriter-cursor">▌</span>
    </span>
  );
}
