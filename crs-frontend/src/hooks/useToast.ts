import { useState } from 'react';

export type ToastType = 'success' | 'error';

export interface ToastState {
    message: string;
    type: ToastType;
}

export function useToast() {
    const [toast, setToast] = useState<ToastState | null>(null);

    const showToast = (
        message: string,
        type: ToastType
    ) => {
        setToast({
            message,
            type,
        });
    };

    const clearToast = () => {
        setToast(null);
    };

    return {
        toast,
        showToast,
        clearToast,
    };
}