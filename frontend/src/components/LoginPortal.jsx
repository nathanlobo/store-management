import { useState } from 'react';

function LoginPortal({ onLogin, errorMessage, loading }) {
  const [name, setName] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  function handleSubmit(event) {
    event.preventDefault();
    onLogin(name, password);
  }

  return (
    <div className="relative min-h-screen neon-grid px-4 py-10 sm:px-8">
      <div className="mx-auto flex min-h-[85vh] max-w-6xl items-center justify-center">
        <section className="panel animate-riseIn w-full max-w-md rounded-2xl p-7 shadow-[0_0_35px_rgba(0,240,255,0.24)]">
          <p className="mb-2 font-title text-xs uppercase tracking-[0.45em] text-neonCyan/80">Access Gateway</p>
          <h1 className="mb-1 font-title text-3xl font-bold uppercase tracking-wider text-white sm:text-4xl">Store 101</h1>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="mb-1 block text-sm uppercase tracking-widest text-neonCyan">Employee Name</label>
              <input
                className="w-full rounded-md border border-neonCyan/40 bg-[#091018] px-3 py-2 text-base text-cyan-100 outline-none transition focus:border-neonCyan focus:shadow-[0_0_15px_rgba(0,240,255,0.45)]"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="manager / cashier"
                autoComplete="username"
                required
              />
            </div>

            <div>
              <label className="mb-1 block text-sm uppercase tracking-widest text-neonCyan">Password</label>
              <div className="relative">
                <input
                  className="w-full rounded-md border border-neonCyan/40 bg-[#091018] px-3 py-2 pr-10 text-base text-cyan-100 outline-none transition focus:border-neonCyan focus:shadow-[0_0_15px_rgba(0,240,255,0.45)]"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-neonCyan/60 hover:text-neonCyan focus:outline-none"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? (
                    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 19c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"></path><line x1="1" y1="1" x2="23" y2="23"></line></svg>
                  ) : (
                    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle></svg>
                  )}
                </button>
              </div>
            </div>

            {errorMessage ? (
              <div className="rounded-md border border-neonPink/50 bg-neonPink/10 px-3 py-2 text-sm text-neonPink shadow-[0_0_15px_rgba(255,0,127,0.35)]">
                {errorMessage}
              </div>
            ) : null}

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-md border border-neonCyan bg-neonCyan/10 px-4 py-2 font-title text-sm uppercase tracking-[0.2em] text-neonCyan shadow-[0_0_15px_rgba(0,240,255,0.45)] transition hover:bg-neonCyan/20 disabled:opacity-50"
            >
              {loading ? 'Authenticating...' : 'Enter Neon Portal'}
            </button>
          </form>
        </section>
      </div>
    </div>
  );
}

export default LoginPortal;
