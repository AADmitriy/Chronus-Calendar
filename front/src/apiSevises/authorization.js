export const login = async (username, password) => {
  const res = await fetch("/api/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "include", // Required for cookies (refresh_token)
    body: JSON.stringify({login: username, password:password }),
  });
  try {
    if (res.status === 401 || res.ok) {
      return await res.json();
    }
    // Non-JSON responses (like text/plain on 500)
    const text = await res.text().catch(() => "");
    return { success: false, message: text || res.statusText };
  } catch (_) {
    const text = await res.text().catch(() => "");
    return { success: false, message: text || res.statusText };
  }
};

export const registration = async (payload) => {
  const res = await fetch("/api/auth/register", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "include", // Required for cookies (registration_token)
    body: JSON.stringify(payload),
  });
  try {
    if (res.status === 400 || res.ok) {
      return await res.json();
    }
    // Non-JSON responses (like text/plain on 500)
    const text = await res.text().catch(() => "");
    return { success: false, message: text || res.statusText };
  } catch (_) {
    const text = await res.text().catch(() => "");
    return { success: false, message: text || res.statusText };
  }
};

export const confirmEmail = async (payload) => {
  const res = await fetch("/api/auth/register/confirm", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "include", // Required for cookies (registration_token)
    body: JSON.stringify(payload),
  });
  try {
    if (res.status === 400 || res.status === 401 || res.ok) {
      return await res.json();
    }
    // Non-JSON responses (like text/plain on 500)
    const text = await res.text().catch(() => "");
    return { success: false, message: text || res.statusText };
  } catch (_) {
    const text = await res.text().catch(() => "");
    return { success: false, message: text || res.statusText };
  }
};

export const logoutUser = async () => {
  const res = await fetch("/api/auth/logout", {
    method: "POST",
    credentials: "include", // Required for cookies (refresh_token)
  });
  try {
    if (res.status === 400 || res.status === 401 || res.ok) {
      return await res.json();
    }
    // Non-JSON responses (like text/plain on 500)
    const text = await res.text().catch(() => "");
    return { success: false, message: text || res.statusText };
  } catch (_) {
    const text = await res.text().catch(() => "");
    return { success: false, message: text || res.statusText };
  }
};



export async function refreshToken() {
  const res = await fetch("/api/auth/refresh", {
    credentials: 'include'
  });
  if (!res.ok) {
    const errorData = await res.json().catch(() => ({ message: 'Failed to refresh token' }));
    throw new Error(errorData.message || 'Failed to refresh token');
  }
  return res.json();
}

export const requestPasswordReset = async (email) => {
  const res = await fetch("/api/auth/password-reset", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "include", // Required for cookies (registration_token)
    body: JSON.stringify({ email }),
  });
  try {
    if (res.status === 400 || res.status === 404 || res.ok) {
      return await res.json();
    }
    // Non-JSON responses (like text/plain on 500)
    const text = await res.text().catch(() => "");
    return { success: false, message: text || res.statusText };
  } catch (_) {
    const text = await res.text().catch(() => "");
    return { success: false, message: text || res.statusText };
  }
};

export const confirmPasswordReset = async (code, password) => {
  const res = await fetch("/api/auth/password-reset/confirm", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "include", // Required for cookies (registration_token)
    body: JSON.stringify({ code: Number(code), password }),
  });
  try {
    if (res.status === 400 || res.status === 401 || res.ok) {
      return await res.json();
    }
    // Non-JSON responses (like text/plain on 500)
    const text = await res.text().catch(() => "");
    return { success: false, message: text || res.statusText };
  } catch (_) {
    const text = await res.text().catch(() => "");
    return { success: false, message: text || res.statusText };
  }
};