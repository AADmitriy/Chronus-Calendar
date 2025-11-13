import { useState } from "react";
import "./PasswordRecoveryPage.css";
import PasswordResetForm from "../../components/PasswordResetForm/PasswordResetForm.jsx";
import PasswordResetConfirmForm from "../../components/PasswordResetConfirmForm/PasswordResetConfirmForm.jsx";

export default function PasswordRecoveryPage() {
    const [step, setStep] = useState("request");

    return (
        <div className="registration-page">
            <div 
                className="form-step"
                style={{ 
                    display: step === "request" ? "block" : "none"
                }}
            >
                <PasswordResetForm onSubmit={() => setStep("confirm")} />
            </div>

            <div 
                className="form-step"
                style={{ 
                    display: step === "confirm" ? "block" : "none"
                }}
            >
                <PasswordResetConfirmForm onBack={() => setStep("request")} />
            </div>
        </div>
    );
}

