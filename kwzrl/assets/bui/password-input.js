// Password input, adapted from the supplied React component.
import { Bui, say } from './index.js';

class PasswordInput extends Bui {
    // This panel is a local interaction demo, with an overridable verifier.
    verifyPassword = (password) => password === 'originkit';

    static css = `
        :host { display: grid; place-items: center; width: 100%; height: 100%; }
        form { width: 100%; max-width: 288px; }
        label { display: block; margin-bottom: 6px; font-size: 12px; font-weight: 500; color: var(--ink-2); }
        .field { position: relative; }
        input { width: 100%; height: 40px; padding: 0 40px 0 12px; border: 1px solid var(--line-strong); border-radius: var(--radius); background: var(--ground); color: var(--ink); font: inherit; font-size: 13px; box-shadow: 0 1px 2px #00000008; outline: none; transition: border-color .15s, box-shadow .15s; }
        input::placeholder { color: var(--ink-3); }
        input:focus { border-color: var(--ink-3); box-shadow: 0 0 0 2px var(--hover); }
        input[aria-invalid="true"] { border-color: var(--bad); }
        input[aria-invalid="true"]:focus { box-shadow: 0 0 0 2px var(--bad-tint); }
        .success { position: absolute; right: 12px; top: 12px; display: grid; place-items: center; width: 16px; height: 16px; border-radius: 50%; color: var(--ground); background: var(--good); opacity: 0; transform: scale(.7); filter: blur(2px); transition: opacity .18s, transform .18s, filter .18s; }
        .success[data-visible] { opacity: 1; transform: scale(1); filter: blur(0); }
        .feedback { height: 32px; padding-top: 4px; }
        .error { margin: 0; font-size: 12px; color: var(--bad); opacity: 0; transform: translateY(-2px); filter: blur(3px); transition: opacity .18s, transform .18s, filter .18s; }
        .error[data-visible] { opacity: 1; transform: none; filter: blur(0); }
        button { display: block; width: 100%; height: 36px; border: 0; border-radius: var(--radius); background: var(--accent); color: var(--accent-on); font: inherit; font-size: 13px; font-weight: 500; cursor: pointer; transition: background .15s, transform .15s; }
        button:hover { background: var(--ink-2); }
        button:active { transform: scale(.98); }
        button:focus-visible { outline: 2px solid var(--accent); outline-offset: 3px; }
        .sr-only { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
        @media (prefers-reduced-motion: reduce) { input, .success, .error, button { transition: none; } button:active { transform: none; } }
    `;

    render(root) {
        root.innerHTML = `
            <form novalidate>
                <label for="password" ${say({ en: 'Password', de: 'Passwort' })}></label>
                <div class="field">
                    <input id="password" name="password" type="password" autocomplete="current-password" aria-invalid="false">
                    <span class="success" aria-hidden="true"><svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" aria-hidden="true"><path d="m5 12 4 4L19 6"/></svg></span>
                </div>
                <div class="feedback"><p class="error" id="password-error" role="alert"></p></div>
                <button type="submit" ${say({ en: 'Continue', de: 'Weiter' })}></button>
                <span class="sr-only" role="status"></span>
            </form>`;
        const input = root.querySelector('input');
        const error = root.querySelector('.error');
        const success = root.querySelector('.success');
        const status = root.querySelector('[role="status"]');
        const reset = () => {
            input.setAttribute('aria-invalid', 'false');
            input.removeAttribute('aria-describedby');
            error.removeAttribute('data-visible');
            error.textContent = '';
            success.removeAttribute('data-visible');
            status.textContent = '';
        };
        input.addEventListener('input', reset);
        root.querySelector('form').addEventListener('submit', (event) => {
            event.preventDefault();
            reset();
            const german = this.dataset.lang === 'de';
            if (this.verifyPassword(input.value)) {
                success.setAttribute('data-visible', '');
                status.textContent = german ? 'Passwort korrekt' : 'Password correct';
            } else {
                input.setAttribute('aria-invalid', 'true');
                input.setAttribute('aria-describedby', 'password-error');
                error.textContent = german ? 'Passwort falsch' : 'Password incorrect';
                error.setAttribute('data-visible', '');
                if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
                    this.shake?.cancel();
                    this.shake = root.querySelector('.field').animate(
                        [0, -4, 3, -2, 1, 0].map(x => ({ transform: `translateX(${x}px)` })),
                        { duration: 260, easing: 'ease-out' }
                    );
                }
            }
        });
    }

    setLang(lang) {
        super.setLang(lang);
        const input = this.shadowRoot?.querySelector('input');
        if (!input) return;
        input.placeholder = lang === 'de' ? 'Passwort eingeben' : 'Enter your password';
        if (input.getAttribute('aria-invalid') === 'true') this.shadowRoot.querySelector('.error').textContent = lang === 'de' ? 'Passwort falsch' : 'Password incorrect';
        if (this.shadowRoot.querySelector('.success').hasAttribute('data-visible')) this.shadowRoot.querySelector('[role="status"]').textContent = lang === 'de' ? 'Passwort korrekt' : 'Password correct';
    }
}

customElements.define('bui-password-input', PasswordInput);
