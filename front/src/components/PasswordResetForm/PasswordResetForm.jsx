import React, {useState} from "react";
import "./PasswordResetForm.css";
import {requestPasswordReset} from "../../apiSevises/authorization.js";

export default function PasswordResetForm({onSubmit}) {
    const [email, setEmail] = useState("");
    const [serverError, setServerError] = useState("");
    const [isLoading, setIsLoading] = useState(false);

    const emailPattern = "^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\\.[A-Za-z]{2,}$";

    const handleSubmit = async (e) => {
        e.preventDefault();
        setServerError("");
        setIsLoading(true);

        try {
            const res = await requestPasswordReset(email);
            if (!res.success) {
                setServerError(res.message || "Failed to send reset code");
            } else {
                onSubmit();
            }
        } catch (err) {
            setServerError(err.message || "An error occurred");
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="registration-container">
            <form className="registration-form" onSubmit={handleSubmit}>
                <h2 className="h2">Password Recovery</h2>
                <div className="info">
                    Enter your email address and we'll send you a code to reset your password.
                </div>
                <label className="field">
                    <span className="label-text">Email</span>
                    <input
                        className="input"
                        type="email"
                        pattern={emailPattern}
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="Enter your email"
                        required
                        disabled={isLoading}
                    />
                </label>
                {serverError && <div className="server-error">{serverError}</div>}
                <div className="actions">
                    <button className="btn" type="submit" disabled={isLoading}>
                        {isLoading ? "Sending..." : "Send Reset Code"}
                    </button>
                </div>
            </form>
        </div>
    );
}

