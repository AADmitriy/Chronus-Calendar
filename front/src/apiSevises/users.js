export async function getUsers() {
    const res = await fetch(`/api/users`);
    if (!res.ok) throw new Error("Users loading error");
    return res.json();
}

export async function getUserById(id, bearerToken) {
    const res = await fetch(`/api/users/${id}`, {
            method: "GET",
            headers: {
                // 'Content-Type': 'application/json',
                'Authorization': `Bearer ${bearerToken}`
            },        
            credentials: "include"
        }
    );
    console.log(res)
    if (!res.ok) throw new Error("User loading error");
    return res.json();
}

export const searchUsers = (mail, onSuccess, onError) => ({
    type: "api/call",
    payload: {
        request: {
            url: `/api/users?mail=${encodeURIComponent(mail)}`,
            options: {
                method: "GET",
            }
        },
        onSuccess,
        onError
    }
});


export const uploadAvatar = (formData, onSuccess, onError) => ({
    type: "api/call",
    payload: {
        request: {
            url: "/api/users/avatar",
            options: {
                method: "PATCH",
                body: formData,
            }
        },
        onSuccess, // ← передаём функцию
        onError
    }
});

export const getProfile = (id, onSuccess, onError) => ({
    type: "api/call",
    payload: {
        request: {
            url: `/api/users/${id}`,
            options: {
                method: "GET",
            }
        },
        onSuccess, // ← передаём функцию
        onError
    }
});

export const updateUser = (id, body, onSuccess, onError) => ({
    type: "api/call",
    payload: {
        request: {
            url: `/api/users/${id}`,
            options: {
                method: "PATCH",
                headers: {"Content-Type": "application/json"},
                body: JSON.stringify(body),
            }
        },
        onSuccess, // ← передаём функцию
        onError
    }
});