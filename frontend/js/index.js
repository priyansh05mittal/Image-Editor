function signUpUser() {
    const username = document.getElementById("username").value.trim();
    const password = document.getElementById("password").value.trim();

    // Client-side validation
    if (username.length < 5 || username.length > 20) {
        alert("Username must be between 5 to 20 characters.");
        return;
    }
    if (password.length < 5 || password.length > 15) {
        alert("Password must be between 5 to 15 characters.");
        return;
    }

    fetch(`${API_URL}/signup`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password })
    })
    .then(response => response.json())
    .then(data => {
        alert(data.message);
        if (data.message === "Signup successful!") {
            localStorage.setItem("user", username); window.location.href = "edit.html"; // Redirect on success
        }
    })
    .catch(() => alert("Can't reach the server. Wait a minute and try again."));
}

function loginUser() {
    const username = document.getElementById("username").value.trim();
    const password = document.getElementById("password").value.trim();

    // Client-side validation
    if (username.length < 5 || username.length > 20) {
        alert("Username must be between 5 to 20 characters.");
        return;
    }
    if (password.length < 5 || password.length > 15) {
        alert("Password must be between 5 to 15 characters.");
        return;
    }

    fetch(`${API_URL}/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password })
    })
    .then(response => response.json())
    .then(data => {
        alert(data.message);
        if (data.message === "Login successful!") {
            localStorage.setItem("user", username); window.location.href = "edit.html"; // Redirect on success
        }
    })
    .catch(() => alert("Can't reach the server. Wait a minute and try again."));
}