import React, {useState, useRef} from "react";
import "./PasswordResetConfirmForm.css";
import {confirmPasswordReset} from "../../apiSevises/authorization.js";
import {useNavigate} from "react-router-dom";

export default function PasswordResetConfirmForm({onBack}) {
    const [code, setCode] = useState("");
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirm, setShowConfirm] = useState(false);
    const [serverError, setServerError] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const formRef = useRef(null);
    const navigate = useNavigate();

    const checkPasswordMatch = () => {
        const form = formRef.current;
        if (!form) return;
        const passwordValue = form.elements.password.value;
        const confirmValue = form.elements.confirmPassword.value;
        if (confirmValue && passwordValue !== confirmValue) {
            form.elements.confirmPassword.setCustomValidity("Passwords don't match");
        } else {
            form.elements.confirmPassword.setCustomValidity("");
        }
    };

    const handlePasswordInput = () => {
        checkPasswordMatch();
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setServerError("");
        setIsLoading(true);

        if (password !== confirmPassword) {
            setServerError("Passwords don't match");
            setIsLoading(false);
            return;
        }

        try {
            const res = await confirmPasswordReset(code, password);
            if (!res.success) {
                setServerError(res.message || "Failed to reset password");
            } else {
                // Success - redirect to login
                navigate("/");
            }
        } catch (err) {
            setServerError(err.message || "An error occurred");
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="registration-container">
            <form ref={formRef} className="registration-form confirmation-form" onSubmit={handleSubmit}>
                <h2>Confirm Password Reset</h2>
                <div className="info">
                    Reset code has been successfully sent to your email.
                    Please check your e-mail and enter the code along with your new password.
                </div>
                <label className="field">
                    <span className="label-text">Confirmation Code</span>
                    <input
                        className="input"
                        type="text"
                        value={code}
                        maxLength={6}
                        onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))}
                        placeholder="Enter code from email"
                        required
                        disabled={isLoading}
                    />
                </label>
                <label className="field">
                    <span className="label-text">New Password</span>
                    <div className="password-wrapper">
                        <input
                            name="password"
                            className="input"
                            type={showPassword ? "text" : "password"}
                            minLength={8}
                            maxLength={16}
                            value={password}
                            onChange={(e) => {
                                setPassword(e.target.value);
                                handlePasswordInput();
                            }}
                            placeholder="Enter new password"
                            required
                            disabled={isLoading}
                        />
                        <button
                            type="button"
                            className="toggle-visibility"
                            onClick={() => setShowPassword(!showPassword)}
                            disabled={isLoading}
                        >
                            {showPassword ? "👁️" : "👁️‍🗨️"}
                        </button>
                    </div>
                    <div className="error">
                        <span>8-16 sym. Required at least 1 Upper, 1 lowercase 1 number.</span>
                    </div>
                </label>
                <label className="field">
                    <span className="label-text">Confirm New Password</span>
                    <div className="password-wrapper">
                        <input
                            name="confirmPassword"
                            className="input"
                            type={showConfirm ? "text" : "password"}
                            value={confirmPassword}
                            onChange={(e) => {
                                setConfirmPassword(e.target.value);
                                handlePasswordInput();
                            }}
                            placeholder="Confirm new password"
                            required
                            disabled={isLoading}
                        />
                        <button
                            type="button"
                            className="toggle-visibility"
                            onClick={() => setShowConfirm(!showConfirm)}
                            disabled={isLoading}
                        >
                            {showConfirm ? "👁️" : "👁️‍🗨️"}
                        </button>
                    </div>
                </label>
                {serverError && <div className="server-error">{serverError}</div>}
                <div className="actions">
                    <button className="btn" type="submit" disabled={isLoading}>
                        {isLoading ? "Resetting..." : "Reset Password"}
                    </button>
                    <button className="btn" type="button" onClick={onBack} disabled={isLoading}>
                        Back
                    </button>
                </div>
            </form>
        </div>
    );
}

