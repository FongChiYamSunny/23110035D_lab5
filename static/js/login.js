document.addEventListener('DOMContentLoaded', () => {
    const loginBtn = document.getElementById('loginBtn');
    const usernameInput = document.getElementById('username');
    const passwordInput = document.getElementById('password');

    loginBtn.addEventListener('click', async () => {
        const username = usernameInput.value.trim();
        const password = passwordInput.value.trim();

        // Check if fields are empty
        if (!username || !password) {
            alert('Username and password cannot be empty');
            return;
        }

        // Prepare form data
        const formData = new FormData();
        formData.append('username', username);
        formData.append('password', password);

        try {
            // Submit data to /auth/login via fetch
            const response = await fetch('/auth/login', {
                method: 'POST',
                body: formData,
            });

            const data = await response.json();

            if (response.ok && data.status === 'success') {
                // Login successful
                alert(`Logged as \`${data.user.username}\` (${data.user.role})`);
                window.location.href = '/index.html';
            } else {
                // Login failed
                alert(data.message || 'Login failed');
            }
        } catch (error) {
            // Handle network or other errors
            alert('Unknown error');
            console.error('Login error:', error);
        }
    });
});