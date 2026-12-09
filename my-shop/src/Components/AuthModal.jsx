import { useState } from 'react';
import './AuthModal.css';

function AuthModal({ isOpen, onClose, currentUser, onAuthSuccess, onLogout }) {
  const [isRegisterMode, setIsRegisterMode] = useState(false);
  const [login, setLogin] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const [editName, setEditName] = useState(currentUser?.displayName || '');
  const [editAvatar, setEditAvatar] = useState(currentUser?.avatar || '👤');
  const [editPassword, setEditPassword] = useState('');
  const [savedNotify, setSavedNotify] = useState(false);

  if (!isOpen) return null;

  const avatars = ['👤', '🐥', '🦊', '🐼', '🐱', '🚀', '👑', '🛠️'];

  const handleAuthSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    const endpoint = isRegisterMode
      ? 'http://localhost:5107/api/auth/register'
      : 'http://localhost:5107/api/auth/login';

    const payload = isRegisterMode
      ? { login, password, displayName: displayName || login, avatar: '👤' }
      : { login, password };

    const res = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });

    if (!res.ok) {
      const text = await res.text();
      setErrorMsg(text || 'Ошибка авторизации');
      return;
    }

    const userData = await res.json();
    setLogin('');
    setPassword('');
    setDisplayName('');
    onAuthSuccess(userData);
    onClose();
  };

  const handleSaveSettings = async (e) => {
    e.preventDefault();
    const res = await fetch(`http://localhost:5107/api/auth/${currentUser.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        displayName: editName || currentUser.login,
        avatar: editAvatar,
        password: editPassword
      })
    });

    if (res.ok) {
      const updatedUser = await res.json();
      onAuthSuccess(updatedUser);
      setEditPassword('');
      setSavedNotify(true);
      setTimeout(() => setSavedNotify(false), 2000);
    }
  };

  return (
    <div className="auth-backdrop" onClick={onClose}>
      <div className="auth-window" onClick={(e) => e.stopPropagation()}>
        <div className="auth-header">
          <h3>
            {currentUser
              ? 'Настройки аккаунта'
              : isRegisterMode
                ? 'Регистрация'
                : 'Вход в аккаунт'}
          </h3>
          <button className="auth-close" onClick={onClose}>
            ✕
          </button>
        </div>

        {currentUser ? (
          <form onSubmit={handleSaveSettings} className="auth-form">
            <div className="profile-badge-info">
              <span>Логин: <strong>{currentUser.login}</strong></span>
              <span className="role-pill">
                {currentUser.isAdmin ? 'Администратор' : 'Покупатель'}
              </span>
            </div>

            <label className="auth-label">Выберите аватарку</label>
            <div className="avatar-picker">
              {avatars.map((av) => (
                <button
                  type="button"
                  key={av}
                  className={`avatar-option ${editAvatar === av ? 'selected' : ''}`}
                  onClick={() => setEditAvatar(av)}
                >
                  {av}
                </button>
              ))}
            </div>

            <label className="auth-label">Отображаемое имя</label>
            <input
              type="text"
              className="auth-input"
              value={editName}
              onChange={(e) => setEditName(e.target.value)}
              required
            />

            <label className="auth-label">Новый пароль (оставьте пустым, если не меняете)</label>
            <input
              type="password"
              className="auth-input"
              placeholder="••••••"
              value={editPassword}
              onChange={(e) => setEditPassword(e.target.value)}
            />

            {savedNotify && (
              <div className="auth-success-msg">✓ Настройки профиля сохранены!</div>
            )}

            <button type="submit" className="auth-submit-btn">
              Сохранить настройки
            </button>

            <button
              type="button"
              className="auth-logout-btn"
              onClick={() => {
                onLogout();
                onClose();
              }}
            >
              Выйти из аккаунта
            </button>
          </form>
        ) : (
          <>
            <div className="auth-tabs">
              <button
                type="button"
                className={`auth-tab ${!isRegisterMode ? 'active' : ''}`}
                onClick={() => {
                  setIsRegisterMode(false);
                  setErrorMsg('');
                }}
              >
                Вход
              </button>
              <button
                type="button"
                className={`auth-tab ${isRegisterMode ? 'active' : ''}`}
                onClick={() => {
                  setIsRegisterMode(true);
                  setErrorMsg('');
                }}
              >
                Регистрация
              </button>
            </div>

            <form onSubmit={handleAuthSubmit} className="auth-form">
              {isRegisterMode && (
                <>
                  <label className="auth-label">Ваше имя</label>
                  <input
                    type="text"
                    className="auth-input"
                    placeholder="Например: Алексей"
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                  />
                </>
              )}

              <label className="auth-label">Логин</label>
              <input
                type="text"
                className="auth-input"
                placeholder="Введите логин..."
                value={login}
                onChange={(e) => setLogin(e.target.value)}
                required
              />

              <label className="auth-label">Пароль</label>
              <input
                type="password"
                className="auth-input"
                placeholder="Введите пароль..."
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />

              {errorMsg && <div className="auth-error-msg">{errorMsg}</div>}

              <button type="submit" className="auth-submit-btn">
                {isRegisterMode ? 'Создать аккаунт' : 'Войти'}
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
}

export default AuthModal;
