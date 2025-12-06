import {useDispatch, useSelector} from "react-redux";
import styles from "./ProfilePage.module.css"
import AuthorizedButton from "../../components/Button/AuthorizedButton.jsx";
import ProfilePhoto from "../../components/FilePicker/FilePicker.jsx";
import {updateShowAvaPopup} from "../../store/userSlice.js";
import React, {useEffect, useRef, useState} from "react";
import {getProfile, updateUser} from "../../apiSevises/users.js";
import "../../components/RegistrationForm/RegistrationForm.css";


export default function ProfilePage() {
    const dispatch = useDispatch();
    const pickAva = useSelector(state => state.users.showAvaPopup)
    const [loginEdit, setLoginEdit] = useState(false);
    const [validLogin, setValidLogin] = useState(false);
    const [newLogin, setNewLogin] = useState(false);

    const [fullNameEdit, setFullNameEdit] = useState(false);
    const [newFullName, setNewFullName] = useState(false);

    const [passEdit, setPassEdit] = useState(false);

    let user = useSelector((state) => state.auth.user) || {
        login: "no_name",
        email: "no_name",
        full_name: "no_name",
        profile_picture: null
    }

    const {
        _id: id,
        login,
        full_name,
        email,
        avatar,
    } = user

    const updatedLogin = useSelector(state => state.users.newUser)
    
    // Завантажуємо профіль один раз при монтуванні, якщо дані ще не завантажені
    useEffect(() => {
        // Завантажуємо профіль тільки якщо:
        // 1. Є id
        // 2. Дані ще не завантажені (login === "no_name" - це placeholder)
        // Це зупиняє цикл, бо після першого успішного завантаження login стане нормальним значенням
        if (id && user.login === "no_name") {
            dispatch(getProfile(id, "profile/getSuccess"));
        }
        setLoginEdit(false)
        setFullNameEdit(false)
        setPassEdit(false)
    }, []) // Порожній масив = виконати 1 раз при відкритті сторінки



    return (
        <div className={styles.profilePage}>
            <div className={styles.profileContainer}>
                <h1 className={styles.pageTitle}>Profile Settings</h1>
                
                {/* Avatar Section */}
                <div className={styles.profileCard}>
                    <div className={styles.avatarSection}>
                        <div className={styles.avatarWrapper}>
                            <img className={styles.avatarImage}
                                 src={avatar ? `/api/upload/${avatar}` : "https://avatarfiles.alphacoders.com/377/thumb-1920-377617.png"}
                                 alt="Profile"/>
                            <div className={styles.avatarOverlay}>
                                <span className={styles.avatarLabel}>Change Photo</span>
                            </div>
                        </div>
                        <AuthorizedButton className={styles.editBtn} onChange={() => {
                            console.log(("clicked"));
                            dispatch(updateShowAvaPopup(true))
                        }}>Edit Avatar</AuthorizedButton>
                    </div>
                </div>

                {pickAva && (
                    <ProfilePhoto
                        currentPhoto={avatar ? `/api/upload/${avatar}` : "https://avatarfiles.alphacoders.com/377/thumb-1920-377617.png"}
                        onClose={() => dispatch(updateShowAvaPopup(false))}
                        onUpload={() => dispatch(getProfile(id, "profile/getSuccess"))}
                    />
                )}

                {/* Personal Information Section */}
                <div className={styles.profileCard}>
                    <h2 className={styles.sectionTitle}>Personal Information</h2>
                    
                    <div className={styles.profileField}>
                        <div className={styles.fieldInfo}>
                            <span className={styles.fieldLabel}>Login</span>
                            <span className={styles.fieldValue}>{login}</span>
                        </div>
                        {!loginEdit && (
                            <AuthorizedButton className={styles.editBtn} onChange={() => setLoginEdit(true)}>Edit</AuthorizedButton>
                        )}
                    </div>
                    {loginEdit && (
                        <div className={styles.editSection}>
                            <LoginEditField cur_login={login} setValidLogin={setValidLogin} setNewLogin={setNewLogin} />
                            <div className={styles.actions}>
                                <AuthorizedButton className={styles.saveBtn} onChange={() => {
                                    dispatch(updateUser(id, {login: newLogin}, "login/updateSuccess", "login/updateError"));
                                    setLoginEdit(false);
                                    setTimeout(() => {
                                        dispatch(getProfile(id, "profile/getSuccess"));
                                    }, 500);
                                }} disabled={!validLogin}>Save</AuthorizedButton>
                                <AuthorizedButton className={styles.cancelBtn} onChange={() => setLoginEdit(false)}>Cancel</AuthorizedButton>
                            </div>
                        </div>
                    )}

                    <div className={styles.profileField}>
                        <div className={styles.fieldInfo}>
                            <span className={styles.fieldLabel}>Full Name</span>
                            <span className={styles.fieldValue}>{full_name}</span>
                        </div>
                        {!fullNameEdit && (
                            <AuthorizedButton className={styles.editBtn} onChange={() => setFullNameEdit(true)}>Edit</AuthorizedButton>
                        )}
                    </div>
                    {fullNameEdit && (
                        <div className={styles.editSection}>
                            <FullNameEditField cur_name={full_name} newFullName={newFullName} setNewFullName={setNewFullName} />
                            <div className={styles.actions}>
                                <AuthorizedButton className={styles.saveBtn} onChange={() => {
                                    dispatch(updateUser(id, {full_name: newFullName}, "login/updateSuccess", "login/updateError"));
                                    setFullNameEdit(false);
                                    setTimeout(() => {
                                        dispatch(getProfile(id, "profile/getSuccess"));
                                    }, 500);
                                }} disabled={!newFullName}>Save</AuthorizedButton>
                                <AuthorizedButton className={styles.cancelBtn} onChange={() => setFullNameEdit(false)}>Cancel</AuthorizedButton>
                            </div>
                        </div>
                    )}

                    <div className={styles.profileField}>
                        <div className={styles.fieldInfo}>
                            <span className={styles.fieldLabel}>E-mail</span>
                            <span className={styles.fieldValue}>{email}</span>
                        </div>
                        <span className={styles.readOnlyBadge}>Read-only</span>
                    </div>
                </div>

                {/* Security Section */}
                <div className={styles.profileCard}>
                    <h2 className={styles.sectionTitle}>Security</h2>
                    {!passEdit && (
                        <AuthorizedButton className={styles.changePasswordBtn} onChange={() => setPassEdit(true)}>Change Password</AuthorizedButton>
                    )}
                    {passEdit && (
                        <div className={styles.editSection}>
                            <PasswordEditFields id={id} onClose={setPassEdit} />
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}


export function LoginEditField({cur_login, setValidLogin, setNewLogin}) {

    const loginPattern = "^[\\-a-zA-Z0-9_]{6,64}$";
    const handleLoginBlur = async (e) => {
        const {validity, value} = e.target;
        const input = e.target;
        const tip = document.querySelector("#login_tip");
        input.setCustomValidity("");
        tip.hidden = true;

        if (!validity.valid) {
            input.setCustomValidity("Use A-z, 0-9,  _-, 6-64 Symbols");
            tip.textContent = "Use A-z, 0-9,  _-, 6-64 Symbols";
            tip.hidden = false;
            setValidLogin(false);
            return;
        }

        // If login hasn't changed, skip the API check
        if (value === cur_login) {
            input.setCustomValidity("")
            tip.hidden = true;
            setValidLogin(true);
            setNewLogin(value);
            return;
        }

        try {
            const res = await fetch(`/api/auth/check-login?login=${encodeURIComponent(value)}`);
            const body = await res.json();
            if (!body.success) {
                input.setCustomValidity(body.message);
                tip.textContent = body.message;
                tip.hidden = false;
                setValidLogin(false);

            } else {
                input.setCustomValidity("")
                tip.hidden = true;
                setValidLogin(true);
                setNewLogin(value)
            }

        } catch (err) {
            console.error("Check login error ", err);
            setValidLogin(false);

        }
    };
    return (
        <label className="field">
            <span className="label-text">Login</span>
            <input
                name="login"
                type="text"
                pattern={loginPattern}
                required
                onChange={handleLoginBlur}
                className="input"
                placeholder={cur_login}
            />
            <div className="error">
                            <span id="login_tip"
                                  className="err-when-valid"
                                  hidden={true}
                            ></span>
            </div>

        </label>
    )
}

function FullNameEditField({cur_name, setNewFullName, newFullName}) {

    const fullNamePattern = "^(?=(?:.*[A-Za-z]){2,}).{2,32}$";
    const handleChange = (e) => {
        if (e.target.validity.valid) {
            setNewFullName(e.target.value);
        } else {
            setNewFullName(null)
        }
    }


    return (
        <label className="field">
            <span className="label-text">Full Name</span>
            <input
                name="full_name"
                type="text"
                pattern={fullNamePattern}
                required
                onChange={handleChange}
                className="input"
                placeholder={cur_name}
            />
            <div className="error">
                {!newFullName && (
                    <span>At least 2 letters</span>
                )}
            </div>

        </label>
    )
}

function PasswordEditFields({id, onClose}
) {
    const formRef = useRef(null);
    const dispatch = useDispatch();
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirm, setShowConfirm] = useState(false);
    const [passwordError, setPasswordError] = useState(false);


    const checkPasswordMatch = () => {
        const form = formRef.current;

        if (!form) return;
        const password = form.elements.password.value;
        const confirm = form.elements.confirmPassword.value;
        if (confirm && password !== confirm) {
            form.elements.confirmPassword.setCustomValidity("password doesn't match");
            setPasswordError(false);
        } else {
            form.elements.confirmPassword.setCustomValidity("");
            setPasswordError(true);
        }
    };

    const handlePasswordInput = () => {
        checkPasswordMatch();
    };

    const handleSubmit = (e) => {
        e.preventDefault();

        dispatch(updateUser(id, {
            password: formRef.current.elements.password.value,
            confirmation: formRef.current.elements.confirmPassword.value,
        }, "login/updateSuccess", "login/updateError"));
        
        onClose(false);
        formRef.current?.reset();
    }
    return (

        <>
            <form ref={formRef} onSubmit={handleSubmit}>
                <label className="field">
                    <span className="label-text">Password</span>
                    <div className="password-wrapper">

                        <input
                            name="password"
                            type={showPassword ? "text" : "password"}
                            minLength={8}
                            maxLength={16}
                            required
                            onInput={handlePasswordInput}
                            className="input"
                        />
                        <button
                            type="button"
                            className="toggle-visibility"
                            onClick={() => setShowPassword(prev => !prev)}
                        >
                            {showPassword ? "🙈" : "👁️"}
                        </button>
                    </div>
                    <div className="error">
                        {!passwordError && (
                            <span> 8-16 sym.Required at least 1 Upper, 1 lowercase 1 number.</span>
                        )}
                    </div>

                </label>

                <label className="field">
                    <span className="label-text">Confirm password</span>
                    <div className="password-wrapper">
                        <input
                            name="confirmPassword"
                            type={showConfirm ? "text" : "password"}
                            required
                            onInput={handlePasswordInput}
                            className="input"
                        />
                        <button
                            type="button"
                            className="toggle-visibility"
                            onClick={() => setShowConfirm(prev => !prev)}
                        >
                            {showConfirm ? "🙈" : "👁️"}
                        </button>
                    </div>
                    <div className="error">
                        {!passwordError && (
                            <span>Password does not match.</span>
                        )}
                    </div>

                </label>
                <div className={styles.actions}>
                    <AuthorizedButton
                        type="submit"
                        className={styles.saveBtn}
                        disabled={!passwordError}
                    >Save</AuthorizedButton>
                    <AuthorizedButton
                        type="button"
                        className={styles.cancelBtn}
                        onChange={() => {
                            onClose(false)
                        }}
                    >Cancel</AuthorizedButton>
                </div>
            </form>
        </>


    )


}




