import { useState } from "react";
import "./PasswordRecoveryPage.css";
import PasswordResetForm from "@/features/Auth/PasswordResetForm";
import PasswordResetConfirmForm from "@/features/Auth/PasswordResetConfirmForm";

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

