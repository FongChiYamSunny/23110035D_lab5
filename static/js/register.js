// static/js/register.js
(() => {
    const form = document.getElementById('registerForm');
    const btn = document.querySelector('#registerForm .btn.btn-primary'); // the "Register" button
    const usernameEl = document.getElementById('username');
    const passwordEl = document.getElementById('password');
    const repeatPasswordEl = document.getElementById('repeatPassword');
    const roleEl = document.getElementById('role');

    if (!form || !btn) return;

    function alertAndFocus(message, el) {
        alert(message);
        if (el && typeof el.focus === 'function') el.focus();
    }

    async function handleRegisterClick() {
        const username = (usernameEl.value || '').trim();
        const password = passwordEl.value || '';
        const repeatPassword = repeatPasswordEl.value || '';
        const role = roleEl.value || '';

        // 1) Username and password non-empty
        if (!username || !password) {
            alertAndFocus('Username and password cannot be empty', !username ? usernameEl : passwordEl);
            return;
        }

        // 2) Passwords match
        if (password !== repeatPassword) {
            alertAndFocus('Password mismatch!', repeatPasswordEl);
            return;
        }

        // 3) Role selected
        if (!role) {
            alertAndFocus('Please select your role', roleEl);
            return;
        }

        // 4) Submit via fetch with FormData
        try {
            const fd = new FormData(form);
            // Ensure fields are present as expected by backend
            fd.set('username', username);
            fd.set('password', password);
            fd.set('repeatPassword', repeatPassword);
            fd.set('role', role);

            const resp = await fetch('/auth/register', {
                method: 'POST',
                body: fd,
            });

            let data;
            const text = await resp.text();
            try {
                data = text ? JSON.parse(text) : {};
            } catch {
                data = { status: 'failed', message: 'Invalid server response' };
            }

            // Determine success by HTTP status or data.status
            const ok = resp.ok && data && data.status === 'success';

            if (ok) {
                const uname = data.user?.username || username;
                alert(`Welcome, ${uname}!\nYou can login with your account now!`);
                window.location.href = '/login.html';
                return;
            }

            // Failure: show server-provided message or generic
            const errMsg = data?.message || `Registration failed (HTTP ${resp.status})`;
            alert(errMsg);
        } catch (err) {
            console.error('Registration error:', err);
            alert('Network or server error during registration. Please try again.');
        }
    }

    // Attach click listener
    btn.addEventListener('click', handleRegisterClick);

    // Optional UX: Enter key on any field triggers the same handler
    form.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
            e.preventDefault(); // prevent default form submit
            handleRegisterClick();
        }
    });
})();