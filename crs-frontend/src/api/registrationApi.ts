import axiosClient from './axiosClient';

export interface RegistrationRequest {
    studentId: number;
    courseId: number;
}

export interface Registration {
    id: number;
    studentId: number;
    courseId: number;
    trangThai: string;
    ngayDangKy: string;
}

export const registerCourse = (payload: RegistrationRequest) => {
    return axiosClient.post<Registration>(
        '/api/registrations',
        payload
    );
};

export const getMyRegistrations = () => {
    return axiosClient.get<Registration[]>(
        '/api/registrations/my'
    );
};

export const cancelRegistration = (id: number) => {
    return axiosClient.delete(
        `/api/registrations/${id}`
    );
};