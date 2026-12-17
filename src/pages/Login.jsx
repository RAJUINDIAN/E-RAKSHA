
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Lock, User, Eye, EyeOff, Languages, ShieldCheck
} from 'lucide-react';
import './Login.css';

const DEMO_ADMIN_ID = 'ERAKSHA-ADMIN-001';
const DEMO_PASSWORD = 'ER@Ksha#Demo2026!';

export default function Login() {
  const navigate = useNavigate();

  const [language, setLanguage] = useState('en');
  const [showPassword, setShowPassword] = useState(false);
  const [adminId, setAdminId] = useState('');
  const [password, setPassword] = useState('');
  const [notice, setNotice] = useState('');

  const isKannada = language === 'kn';


  const handleSubmit = async (event) => {
    event.preventDefault();
    setNotice('');

    if (
      adminId.trim() === DEMO_ADMIN_ID &&
      password === DEMO_PASSWORD
    ) {
      try {
        const response = await fetch('https://e-raksha-czrt.onrender.com/api/activities/', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            admin_id: DEMO_ADMIN_ID,
            action: 'Login',
            module: 'Admin Portal',
            description: 'Administrator successfully logged into E-RAKSHA.',
            risk_level: 'Low',
            status: 'Normal',
            ip_address: '127.0.0.1',
          }),
        });

        if (!response.ok) {
          throw new Error('Failed to record login activity');
        }

        sessionStorage.setItem('eraksha_admin_authenticated', 'true');
        navigate('/admin/dashboard', { replace: true });

      } catch (error) {
        console.error('Login activity error:', error);
        setNotice(
          isKannada
            ? 'ಲಾಗಿನ್ ಚಟುವಟಿಕೆಯನ್ನು ದಾಖಲಿಸಲಾಗಲಿಲ್ಲ. ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.'
            : 'Could not record login activity. Please try again.'
        );
      }
    } else {
      setNotice(
        isKannada
          ? 'ತಪ್ಪಾದ ನಿರ್ವಾಹಕ ಐಡಿ ಅಥವಾ ಪಾಸ್‌ವರ್ಡ್.'
          : 'Invalid Admin ID or password. Please try again.'
      );
    }
  };

  return (
    <main className="login-page">

      {/* LEFT SIDE - KARNATAKA MAP */}
      <section className="login-brand">
        <div className="map-container">
          <img
            src="/images/CUTOUT.png"
            alt="Karnataka state map"
            className="karnataka-map"
          />
        </div>

        <div className="brand-content">
          <h1>E-RAKSHA</h1>
          <p className="brand-kannada">ಕರ್ನಾಟಕ ಸರ್ಕಾರ</p>
          <p className="brand-english">Government of Karnataka</p>
          <span className="brand-line"></span>
          <p className="brand-description">
            Intelligent E-Governance Fraud Detection System
          </p>
         
        </div>
      </section>

      {/* RIGHT SIDE - LOGIN */}
      <section className="login-form-section">
        <div className="login-card">

          <div className="language-switch">
            <Languages size={17} />
            <button
              type="button"
              className={language === 'en' ? 'active-language' : ''}
              onClick={() => {
                setLanguage('en');
                setNotice('');
              }}
            >
              English
            </button>
            <span>|</span>
            <button
              type="button"
              className={language === 'kn' ? 'active-language' : ''}
              onClick={() => {
                setLanguage('kn');
                setNotice('');
              }}
            >
              ಕನ್ನಡ
            </button>
          </div>

          <div className="login-heading">
            <div className="login-icon">
              <ShieldCheck size={30} />
            </div>

            <h2>{isKannada ? 'ನಿರ್ವಾಹಕ ಲಾಗಿನ್' : 'Admin Login'}</h2>

            <p>
              {isKannada
                ? 'ಮುಂದುವರಿಯಲು ನಿಮ್ಮ ಖಾತೆಗೆ ಸೈನ್ ಇನ್ ಮಾಡಿ'
                : 'Welcome back. Sign in to continue.'}
            </p>
          </div>

          <form onSubmit={handleSubmit}>
            <label>
              {isKannada ? 'ನಿರ್ವಾಹಕ ಐಡಿ' : 'Admin ID'}
            </label>

            <div className="login-input">
              <User size={19} />
              <input
                type="text"
                name="adminId"
                placeholder={isKannada ? 'ನಿಮ್ಮ ಐಡಿ ನಮೂದಿಸಿ' : 'Enter your Admin ID'}
                value={adminId}
                onChange={(event) => setAdminId(event.target.value)}
                autoComplete="username"
                required
              />
            </div>

            <label>
              {isKannada ? 'ಪಾಸ್‌ವರ್ಡ್' : 'Password'}
            </label>

            <div className="login-input">
              <Lock size={19} />
              <input
                type={showPassword ? 'text' : 'password'}
                name="password"
                placeholder={isKannada ? 'ನಿಮ್ಮ ಪಾಸ್‌ವರ್ಡ್ ನಮೂದಿಸಿ' : 'Enter your password'}
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                autoComplete="current-password"
                required
              />

              <button
                type="button"
                className="password-toggle"
                onClick={() => setShowPassword(!showPassword)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
              </button>
            </div>

            <button
              type="button"
              className="forgot-password"
              onClick={() => setNotice(
                isKannada
                  ? 'ಪಾಸ್‌ವರ್ಡ್ ಮರುಪಡೆಯುವಿಕೆ ಇನ್ನೂ ಲಭ್ಯವಿಲ್ಲ.'
                  : 'Password recovery is not available in this demo.'
              )}
            >
              {isKannada ? 'ಪಾಸ್‌ವರ್ಡ್ ಮರೆತಿರಾ?' : 'Forgot password?'}
            </button>

            <button type="submit" className="sign-in-button">
              {isKannada ? 'ಲಾಗಿನ್ ಮಾಡಿ' : 'SIGN IN'}
            </button>
          </form>

          <p className="login-notice" role="alert">
            {notice}
          </p>

          <div className="login-footer">
           
          </div>

        </div>
      </section>
    </main>
  );
}
