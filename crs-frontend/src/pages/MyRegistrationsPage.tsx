import { useEffect, useState } from 'react';
import axios from 'axios';

import {
    getMyRegistrations,
    cancelRegistration,
    type Registration,
} from '../api/registrationApi';

import { getCourseById } from '../api/courseApi';
import { useToast } from '../hooks/useToast';
import Toast from '../components/Toast';

interface RegistrationWithCourse extends Registration {
    tenMonHoc?: string;
    soTinChi?: number;
}

export default function MyRegistrationsPage() {
    const [registrations, setRegistrations] = useState<RegistrationWithCourse[]>([]);
    const [loading, setLoading] = useState(true);
    const [errorMessage, setErrorMessage] = useState('');
    const [cancellingId, setCancellingId] = useState<number | null>(null);

    const { toast, showToast, clearToast } = useToast();

    const loadRegistrations = async () => {
        try {
            setLoading(true);
            setErrorMessage('');

            const response = await getMyRegistrations();

            const activeRegistrations = response.data.filter(
                (item) => item.trangThai === 'DA_DANG_KY'
            );

            const result = await Promise.all(
                activeRegistrations.map(async (registration) => {
                    try {
                        const courseResponse = await getCourseById(
                            registration.courseId
                        );

                        return {
                            ...registration,
                            tenMonHoc: courseResponse.data.tenMonHoc,
                            soTinChi: courseResponse.data.soTinChi,
                        };
                    } catch {
                        return registration;
                    }
                })
            );

            setRegistrations(result);
        } catch (err) {
            if (
                axios.isAxiosError(err) &&
                err.response?.data?.message
            ) {
                setErrorMessage(err.response.data.message);
            } else {
                setErrorMessage(
                    'Không thể tải danh sách môn học đã đăng ký.'
                );
            }
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadRegistrations();
    }, []);

    const handleCancel = async (registrationId: number) => {
        setCancellingId(registrationId);

        try {
            await cancelRegistration(registrationId);

            showToast(
                'Hủy đăng ký học phần thành công.',
                'success'
            );

            await loadRegistrations();
        } catch (err) {
            let message = 'Hủy đăng ký không thành công.';

            if (
                axios.isAxiosError<{ message?: string }>(err) &&
                err.response?.data?.message
            ) {
                message = err.response.data.message;
            }

            showToast(message, 'error');
        } finally {
            setCancellingId(null);
        }
    };

    if (loading) {
        return (
            <div style={{ padding: 24 }}>
                <h1>Môn học đã đăng ký</h1>
                <p>Đang tải...</p>
            </div>
        );
    }

    return (
        <div
            style={{
                padding: 24,
                maxWidth: 1000,
                margin: '0 auto',
            }}
        >
            <h1>Môn học đã đăng ký</h1>

            {errorMessage && (
                <div style={{ color: '#b91c1c', marginBottom: 16 }}>
                    <p>{errorMessage}</p>

                    <button onClick={loadRegistrations}>
                        Thử lại
                    </button>
                </div>
            )}

            {!errorMessage && registrations.length === 0 && (
                <p>Bạn chưa đăng ký môn học nào.</p>
            )}

            {registrations.length > 0 && (
                <table
                    style={{
                        width: '100%',
                        borderCollapse: 'collapse',
                    }}
                >
                    <thead>
                    <tr>
                        <th style={{ padding: 10, borderBottom: '1px solid #ddd' }}>
                            Tên môn học
                        </th>

                        <th style={{ padding: 10, borderBottom: '1px solid #ddd' }}>
                            Tín chỉ
                        </th>

                        <th style={{ padding: 10, borderBottom: '1px solid #ddd' }}>
                            Ngày đăng ký
                        </th>

                        <th style={{ padding: 10, borderBottom: '1px solid #ddd' }}>
                            Trạng thái
                        </th>

                        <th style={{ padding: 10, borderBottom: '1px solid #ddd' }}>
                            Thao tác
                        </th>
                    </tr>
                    </thead>

                    <tbody>
                    {registrations.map((registration) => (
                        <tr key={registration.id}>
                            <td style={{ padding: 10 }}>
                                {registration.tenMonHoc ??
                                    `Môn học #${registration.courseId}`}
                            </td>

                            <td style={{ padding: 10 }}>
                                {registration.soTinChi ?? '-'}
                            </td>

                            <td style={{ padding: 10 }}>
                                {new Date(
                                    registration.ngayDangKy
                                ).toLocaleString('vi-VN')}
                            </td>

                            <td style={{ padding: 10 }}>
                                {registration.trangThai}
                            </td>

                            <td style={{ padding: 10 }}>
                                <button
                                    onClick={() =>
                                        handleCancel(registration.id)
                                    }
                                    disabled={
                                        cancellingId === registration.id
                                    }
                                >
                                    {cancellingId === registration.id
                                        ? 'Đang hủy...'
                                        : 'Hủy đăng ký'}
                                </button>
                            </td>
                        </tr>
                    ))}
                    </tbody>
                </table>
            )}

            {toast && (
                <Toast
                    message={toast.message}
                    type={toast.type}
                    onClose={clearToast}
                />
            )}
        </div>
    );
}