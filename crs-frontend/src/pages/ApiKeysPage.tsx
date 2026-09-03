import { useEffect, useState } from 'react';
import {
    getApiKeys,
    createApiKey,
    revokeApiKey,
} from '../api/apiKeyApi';

import type {
    ApiKey,
} from '../types/apiKey';

export default function ApiKeysPage() {

    const [apiKeys, setApiKeys] = useState<ApiKey[]>([]);
    const [ownerName, setOwnerName] = useState('');
    const [scopes, setScopes] = useState('courses:read');
    const [validDays, setValidDays] = useState(30);
    const [newKey, setNewKey] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const loadApiKeys = async () => {
        try {
            const response = await getApiKeys();
            setApiKeys(response.data);
        } catch (err) {
            console.error(err);
            setError('Không thể tải danh sách API Key');
        }
    };

    useEffect(() => {
        loadApiKeys();
    }, []);

    const handleCreate = async (
        e: React.FormEvent
    ) => {
        e.preventDefault();

        if (!ownerName.trim()) {
            setError('Vui lòng nhập tên đối tác');
            return;
        }

        try {
            setLoading(true);
            setError('');
            setNewKey('');

            const response = await createApiKey({
                ownerName,
                scopes,
                validDays,
            });

            setNewKey(response.data.keyValue);
            setOwnerName('');
            setValidDays(30);

            await loadApiKeys();

        } catch (err) {
            console.error(err);
            setError('Không thể tạo API Key');
        } finally {
            setLoading(false);
        }
    };

    const handleRevoke = async (id: number) => {

        if (!window.confirm(
            'Bạn có chắc muốn thu hồi API Key này?'
        )) {
            return;
        }

        try {
            setError('');

            await revokeApiKey(id);

            await loadApiKeys();

        } catch (err) {
            console.error(err);
            setError('Không thể thu hồi API Key');
        }
    };

    const formatDate = (
        value: string | null
    ) => {
        if (!value) {
            return 'Không giới hạn';
        }

        return new Date(value).toLocaleString(
            'vi-VN'
        );
    };

    return (
        <div
            style={{
                maxWidth: 1100,
                margin: '30px auto',
                padding: '20px',
            }}
        >
            <h1>Quản lý API Key</h1>

            {error && (
                <div
                    style={{
                        color: 'red',
                        marginBottom: 15,
                    }}
                >
                    {error}
                </div>
            )}

            {newKey && (
                <div
                    style={{
                        padding: 15,
                        marginBottom: 20,
                        border: '1px solid #ccc',
                        borderRadius: 8,
                    }}
                >
                    <h3>API Key mới</h3>

                    <p>
                        Hãy lưu API Key này.
                        Key chỉ được hiển thị ngay sau khi tạo.
                    </p>

                    <input
                        value={newKey}
                        readOnly
                        style={{
                            width: '100%',
                            padding: 10,
                            fontFamily: 'monospace',
                        }}
                    />
                </div>
            )}

            <form
                onSubmit={handleCreate}
                style={{
                    padding: 20,
                    border: '1px solid #ddd',
                    borderRadius: 8,
                    marginBottom: 30,
                }}
            >
                <h2>Cấp API Key</h2>

                <div style={{ marginBottom: 15 }}>
                    <label>
                        Tên đối tác
                    </label>

                    <input
                        value={ownerName}
                        onChange={(e) =>
                            setOwnerName(e.target.value)
                        }
                        placeholder="Ví dụ: Doi tac ABC"
                        style={{
                            display: 'block',
                            width: '100%',
                            padding: 10,
                            marginTop: 5,
                        }}
                    />
                </div>

                <div style={{ marginBottom: 15 }}>
                    <label>
                        Scope
                    </label>

                    <input
                        value={scopes}
                        onChange={(e) =>
                            setScopes(e.target.value)
                        }
                        style={{
                            display: 'block',
                            width: '100%',
                            padding: 10,
                            marginTop: 5,
                        }}
                    />
                </div>

                <div style={{ marginBottom: 15 }}>
                    <label>
                        Thời hạn (ngày)
                    </label>

                    <input
                        type="number"
                        min="1"
                        value={validDays}
                        onChange={(e) =>
                            setValidDays(
                                Number(e.target.value)
                            )
                        }
                        style={{
                            display: 'block',
                            width: 150,
                            padding: 10,
                            marginTop: 5,
                        }}
                    />
                </div>

                <button
                    type="submit"
                    disabled={loading}
                >
                    {loading
                        ? 'Đang tạo...'
                        : 'Tạo API Key'}
                </button>
            </form>

            <h2>Danh sách API Key</h2>

            <table
                style={{
                    width: '100%',
                    borderCollapse: 'collapse',
                }}
            >
                <thead>
                <tr>
                    <th>Đối tác</th>
                    <th>Scope</th>
                    <th>Trạng thái</th>
                    <th>Hết hạn</th>
                    <th>Ngày tạo</th>
                    <th>Thao tác</th>
                </tr>
                </thead>

                <tbody>
                {apiKeys.map((apiKey) => (
                    <tr key={apiKey.id}>
                        <td>{apiKey.ownerName}</td>

                        <td>{apiKey.scopes}</td>

                        <td>
                            {apiKey.status}
                        </td>

                        <td>
                            {formatDate(
                                apiKey.expiresAt
                            )}
                        </td>

                        <td>
                            {formatDate(
                                apiKey.createdAt
                            )}
                        </td>

                        <td>
                            {apiKey.status ===
                                'ACTIVE' && (
                                    <button
                                        onClick={() =>
                                            handleRevoke(
                                                apiKey.id
                                            )
                                        }
                                    >
                                        Thu hồi
                                    </button>
                                )}
                        </td>
                    </tr>
                ))}

                {apiKeys.length === 0 && (
                    <tr>
                        <td
                            colSpan={6}
                            style={{
                                textAlign: 'center',
                                padding: 20,
                            }}
                        >
                            Chưa có API Key
                        </td>
                    </tr>
                )}
                </tbody>
            </table>
        </div>
    );
}