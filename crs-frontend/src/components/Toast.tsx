import type { ToastType } from '../hooks/useToast';

interface ToastProps {
    message: string;
    type: ToastType;
    onClose: () => void;
}

export default function Toast({
                                  message,
                                  type,
                                  onClose,
                              }: ToastProps) {
    return (
        <div
            style={{
                position: 'fixed',
                right: 24,
                bottom: 24,
                padding: '12px 16px',
                borderRadius: 6,
                backgroundColor:
                    type === 'success'
                        ? '#166534'
                        : '#b91c1c',
                color: '#fff',
                boxShadow:
                    '0 4px 12px rgba(0, 0, 0, 0.2)',
                display: 'flex',
                alignItems: 'center',
                gap: 12,
                zIndex: 9999,
            }}
        >
            <span>{message}</span>

            <button
                onClick={onClose}
                style={{
                    border: 'none',
                    background: 'transparent',
                    color: '#fff',
                    cursor: 'pointer',
                    fontSize: 18,
                }}
            >
                ×
            </button>
        </div>
    );
}