// Redux middleware

import {showLoginModal, updateToken} from "../authSlice";// action для открытия попапа
import {refreshToken} from "../../apiSevises/authorization.js";

// middleware — это функция, которая возвращает функцию, которая возвращает функцию
export const authMiddleware = (storeAPI) => (next) => async (action) => {

    // Если это не наш специальный API action — пропускаем дальше
    if (action.type !== "api/call") {
        return next(action);
    }

    // Здесь будем обрабатывать action с fetch и токеном
    const {request, onSuccess, onError} = action.payload;
    // console.log("what insaid",  typeof onSuccess);

    const state = storeAPI.getState();
    const token = state.auth.token;

    try {
        // Check if body is FormData - don't set Content-Type header for FormData
        const isFormData = request.options.body instanceof FormData;
        const headers = isFormData 
            ? { Authorization: `Bearer ${token}` }
            : {
                ...request.options.headers,
                Authorization: `Bearer ${token}`,
            };

        // fetch с токеном
        let res = await fetch(request.url, {
            ...request.options,
            headers,
        });

        // дальше будем обрабатывать 403/401 и повтор запроса
        // Check if error is 403 or 401, and if request hasn't been retried yet
        if ((res.status === 403 || res.status === 401) && !request._isRetry) {
            // Mark request as retried to prevent infinite loop
            request._isRetry = true;
            
            let refreshRes
            try {
                refreshRes = await refreshToken();
            } catch (error) {
                storeAPI.dispatch(showLoginModal(true));
                console.error(error);
                return storeAPI.dispatch({type: onError, payload: "auth_required"});
            }

            storeAPI.dispatch(updateToken({token: refreshRes.token}));

            // Повторяем исходный запрос с новым токеном
            const retryHeaders = isFormData
                ? { Authorization: `Bearer ${refreshRes.token}` }
                : {
                    ...request.options.headers,
                    Authorization: `Bearer ${refreshRes.token}`,
                };

            res = await fetch(request.url, {
                ...request.options,
                headers: retryHeaders,
            });
            
            // If retry also fails with 403/401, handle error without retrying again
            if (res.status === 403 || res.status === 401) {
                const errData = await res.json().catch(() => ({ message: 'Authentication failed' }));
                storeAPI.dispatch(showLoginModal(true));
                return storeAPI.dispatch({type: onError, payload: errData.message || "auth_required"});
            }
        } else if (!res.ok) {
            const errData = await res.json();
            const errorMessage = errData.message || res.status;
            // Use global modal if available, otherwise fall back to alert
            if (typeof window !== 'undefined' && window.showGlobalModal) {
                window.showGlobalModal('Error', `Response ERROR: ${errorMessage}`, 'error');
            } else {
                alert(`response ERROR: ${errorMessage}`);
            }
            storeAPI.dispatch({type: onError, payload: errData.message});
            return; // завершить middleware
        }


        // если успешный ответ
        const data = await res.json();
        // storeAPI.dispatch(onSuccess(data));
        if (onSuccess) {
            try {
                console.log("middleware do it", onSuccess)
                storeAPI.dispatch({type: onSuccess, payload: data})
                console.log(data)
            } catch (error) {
                console.error(error);
            }
        }
    } catch (err) {
        if (onError) storeAPI.dispatch({type: onError, payload: err.message});
    }
};