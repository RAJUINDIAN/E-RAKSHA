// Initial splash screen: floating logo, title and a minimal progress line.
import { useEffect } from 'react';
import '../styles/LoadingScreen.css';

export default function LoadingScreen({ onFinish, duration = 3200 }) {
  useEffect(() => {
    const timer = setTimeout(onFinish, duration);
    return () => clearTimeout(timer);
  }, [onFinish, duration]);

  return (
    <main className="loading-screen">
      <div className="loading-logo-frame">
        <img
          className="loading-logo"
          src="/images/e-raksha-logo.webp"
          alt="E-RAKSHA guardian logo"
          // Avoid a broken-image icon until the logo file has been added.
          onError={(event) => {
            event.currentTarget.style.visibility = 'hidden';
          }}
        />
      </div>
      <h1 className="loading-title">E-RAKSHA</h1>
      <div className="loading-track" role="progressbar" aria-label="Loading E-RAKSHA">
        <div className="loading-bar" style={{ animationDuration: `${duration}ms` }} />
      </div>
    </main>
  );
}
