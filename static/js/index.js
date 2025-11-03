document.addEventListener('DOMContentLoaded', async () => {
    // Get DOM elements
    const greetingEl = document.getElementById('greeting');
    const logoutBtn = document.getElementById('logoutBtn');

    try {
        const authResponse = await fetch('/auth/me');
        const authData = await authResponse.json();

        if (!authResponse.ok || authData.status !== 'success') {
            throw new Error(authData.message || 'User not authenticated');
        }

        const { username, role } = authData.user;
        greetingEl.textContent = `Welcome, ${username} (${role})!`;
        logoutBtn.style.display = 'inline-block'; // Show logout button

        logoutBtn.addEventListener('click', async () => {
            // Show confirm dialog
            const confirmLogout = confirm('Confirm to logout?');
            if (!confirmLogout) return; // Abort if user clicks "Cancel"

            try {
                const logoutResponse = await fetch('/auth/logout', {
                    method: 'POST',
                    // No body needed for logout — session is tied to cookies
                    headers: {
                        'Content-Type': 'application/json',
                    },
                });

                // Handle logout success/failure
                if (logoutResponse.ok) {
                    // Success: Redirect to login page
                    window.location.href = '/login.html';
                } else {
                    // Failure: Show error alert
                    const logoutData = await logoutResponse.json();
                    alert(logoutData.message || 'Logout failed. Please try again.');
                }
            } catch (error) {
                // Network error (e.g., server down)
                console.error('Logout network error:', error);
                alert('Unknown error during logout. Please try again.');
            }
        });

    } catch (error) {
        alert('Please login');
        window.location.href = '/login.html'; // Redirect to login
    }
});