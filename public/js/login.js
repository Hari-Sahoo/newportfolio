document.addEventListener('DOMContentLoaded', () => {
    const logoutBtn = document.getElementById('logoutBtn');
    const saveBtn = document.getElementById('saveChangesBtn');

    if (logoutBtn) {
        logoutBtn.addEventListener('click', async () => {
            if (confirm("Logout karna chahte hain?")) {
                const response = await fetch('/logout');
                if (response.ok) {
                    window.location.href = "/"; // Login page par bhejein
                }
            }
        });
    }

    if (saveBtn) {
        saveBtn.addEventListener('click', () => {
            alert("Settings saved successfully!");
        });
    }
});